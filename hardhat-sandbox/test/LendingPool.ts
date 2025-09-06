import { expect } from "chai";
import { network } from "hardhat";

const { ethers } = await network.connect();

describe("LendingPool", function () {
    let lendingPool: any;
    let tokenFactory: any;
    let token1: any;
    let token2: any;
    let owner: any;
    let user1: any;
    let user2: any;
    let liquidator: any;
    
    beforeEach(async function () {
        [owner, user1, user2, liquidator] = await ethers.getSigners();
        
        // Deploy contracts
        tokenFactory = await ethers.deployContract("TokenFactory");
        await tokenFactory.waitForDeployment();
        
        lendingPool = await ethers.deployContract("LendingPool");
        await lendingPool.waitForDeployment();
        
        // Create two test tokens
        await tokenFactory.createToken("TestToken1", "TT1");
        await tokenFactory.createToken("TestToken2", "TT2");
        
        const createdTokens = await tokenFactory.getTokens(owner.address);
        token1 = await ethers.getContractAt("BusinessToken", createdTokens[0]);
        token2 = await ethers.getContractAt("BusinessToken", createdTokens[1]);
        
        // Add markets to lending pool
        const collateralFactor = 75n * 10n ** 16n; // 75%
        const price1 = 1n * 10n ** 18n; // $1
        const price2 = 2n * 10n ** 18n; // $2
        
        const reserveFactor = 10n * 10n ** 16n; // 10%
        await lendingPool.addMarket(await token1.getAddress(), collateralFactor, price1, reserveFactor);
        await lendingPool.addMarket(await token2.getAddress(), collateralFactor, price2, reserveFactor);
        
        // Distribute tokens to users
        const amount = 100000n * 10n ** 18n; // 100k tokens
        await token1.transfer(user1.address, amount);
        await token1.transfer(user2.address, amount);
        await token2.transfer(user1.address, amount);
        await token2.transfer(user2.address, amount);
    });
    
    describe("Market Management", function () {
        it("Should add markets correctly", async function () {
            const market = await lendingPool.getMarket(await token1.getAddress());
            expect(market.isActive).to.be.true;
            expect(market.collateralFactor).to.equal(75n * 10n ** 16n);
        });
        
        it("Should not allow adding duplicate markets", async function () {
            await expect(
                lendingPool.addMarket(await token1.getAddress(), 75n * 10n ** 16n, 1n * 10n ** 18n, 10n * 10n ** 16n)
            ).to.be.revertedWith("Market already exists");
        });
        
        it("Should list supported tokens", async function () {
            const supportedTokens = await lendingPool.getSupportedTokens();
            expect(supportedTokens.length).to.equal(2);
            expect(supportedTokens[0]).to.equal(await token1.getAddress());
            expect(supportedTokens[1]).to.equal(await token2.getAddress());
        });
    });
    
    describe("Deposits", function () {
        it("Should allow users to deposit tokens", async function () {
            const depositAmount = 1000n * 10n ** 18n;
            const token1Address = await token1.getAddress();
            
            // Approve and deposit
            await token1.connect(user1).approve(await lendingPool.getAddress(), depositAmount);
            await expect(lendingPool.connect(user1).deposit(token1Address, depositAmount))
                .to.emit(lendingPool, "Deposit")
                .withArgs(user1.address, token1Address, depositAmount);
            
            // Check balance
            const balance = await lendingPool.getDepositBalance(token1Address, user1.address);
            expect(balance).to.equal(depositAmount);
        });
        
        it("Should not allow deposits to inactive markets", async function () {
            const token3 = await ethers.deployContract("BusinessToken", ["TestToken3", "TT3"]);
            await token3.waitForDeployment();
            
            const depositAmount = 1000n * 10n ** 18n;
            await expect(
                lendingPool.connect(user1).deposit(await token3.getAddress(), depositAmount)
            ).to.be.revertedWith("Market not active");
        });
        
        it("Should not allow zero deposits", async function () {
            const token1Address = await token1.getAddress();
            await expect(
                lendingPool.connect(user1).deposit(token1Address, 0)
            ).to.be.revertedWith("Invalid amount");
        });
    });
    
    describe("Withdrawals", function () {
        beforeEach(async function () {
            const depositAmount = 1000n * 10n ** 18n;
            const token1Address = await token1.getAddress();
            
            await token1.connect(user1).approve(await lendingPool.getAddress(), depositAmount);
            await lendingPool.connect(user1).deposit(token1Address, depositAmount);
        });
        
        it("Should allow users to withdraw deposited tokens", async function () {
            const withdrawAmount = 500n * 10n ** 18n;
            const token1Address = await token1.getAddress();
            
            await expect(lendingPool.connect(user1).withdraw(token1Address, withdrawAmount))
                .to.emit(lendingPool, "Withdraw")
                .withArgs(user1.address, token1Address, withdrawAmount);
            
            const balance = await lendingPool.getDepositBalance(token1Address, user1.address);
            expect(balance).to.equal(500n * 10n ** 18n);
        });
        
        it("Should not allow withdrawing more than deposited", async function () {
            const withdrawAmount = 2000n * 10n ** 18n;
            const token1Address = await token1.getAddress();
            
            await expect(
                lendingPool.connect(user1).withdraw(token1Address, withdrawAmount)
            ).to.be.revertedWith("Insufficient balance");
        });
    });
    
    describe("Borrowing", function () {
        beforeEach(async function () {
            // User1 deposits collateral
            const depositAmount = 10000n * 10n ** 18n;
            const token1Address = await token1.getAddress();
            
            await token1.connect(user1).approve(await lendingPool.getAddress(), depositAmount);
            await lendingPool.connect(user1).deposit(token1Address, depositAmount);
            
            // Owner deposits liquidity for borrowing
            const liquidityAmount = 5000n * 10n ** 18n;
            const token2Address = await token2.getAddress();
            
            await token2.connect(owner).approve(await lendingPool.getAddress(), liquidityAmount);
            await lendingPool.connect(owner).deposit(token2Address, liquidityAmount);
        });
        
        it("Should allow users to borrow against collateral", async function () {
            const borrowAmount = 1000n * 10n ** 18n; // Borrow $2000 worth against $10000 collateral
            const token2Address = await token2.getAddress();
            
            await expect(lendingPool.connect(user1).borrow(token2Address, borrowAmount))
                .to.emit(lendingPool, "Borrow")
                .withArgs(user1.address, token2Address, borrowAmount);
            
            const balance = await lendingPool.getBorrowBalance(token2Address, user1.address);
            expect(balance).to.equal(borrowAmount);
        });
        
        it("Should not allow over-borrowing", async function () {
            // Try to borrow more than allowed by collateral factor
            const borrowAmount = 5000n * 10n ** 18n; // This would exceed LTV
            const token2Address = await token2.getAddress();
            
            await expect(
                lendingPool.connect(user1).borrow(token2Address, borrowAmount)
            ).to.be.revertedWith("Would become undercollateralized");
        });
        
        it("Should not allow borrowing without sufficient liquidity", async function () {
            const borrowAmount = 10000n * 10n ** 18n; // More than available liquidity
            const token2Address = await token2.getAddress();
            
            await expect(
                lendingPool.connect(user1).borrow(token2Address, borrowAmount)
            ).to.be.revertedWith("Insufficient liquidity");
        });
    });
    
    describe("Repayment", function () {
        beforeEach(async function () {
            // Setup borrowing scenario
            const depositAmount = 10000n * 10n ** 18n;
            const borrowAmount = 1000n * 10n ** 18n;
            const token1Address = await token1.getAddress();
            const token2Address = await token2.getAddress();
            
            // User1 deposits collateral
            await token1.connect(user1).approve(await lendingPool.getAddress(), depositAmount);
            await lendingPool.connect(user1).deposit(token1Address, depositAmount);
            
            // Owner provides liquidity
            await token2.connect(owner).approve(await lendingPool.getAddress(), 5000n * 10n ** 18n);
            await lendingPool.connect(owner).deposit(token2Address, 5000n * 10n ** 18n);
            
            // User1 borrows
            await lendingPool.connect(user1).borrow(token2Address, borrowAmount);
        });
        
        it("Should allow users to repay borrowed tokens", async function () {
            const repayAmount = 500n * 10n ** 18n;
            const token2Address = await token2.getAddress();
            
            await token2.connect(user1).approve(await lendingPool.getAddress(), repayAmount);
            await expect(lendingPool.connect(user1).repay(token2Address, repayAmount))
                .to.emit(lendingPool, "Repay")
                .withArgs(user1.address, token2Address, repayAmount);
            
            const balance = await lendingPool.getBorrowBalance(token2Address, user1.address);
            expect(balance).to.equal(500n * 10n ** 18n);
        });
        
        it("Should allow partial repayment", async function () {
            const repayAmount = 1500n * 10n ** 18n; // More than borrowed
            const token2Address = await token2.getAddress();
            
            await token2.connect(user1).approve(await lendingPool.getAddress(), repayAmount);
            await lendingPool.connect(user1).repay(token2Address, repayAmount);
            
            // Should only repay the actual debt amount
            const balance = await lendingPool.getBorrowBalance(token2Address, user1.address);
            expect(balance).to.equal(0n);
        });
    });
    
    describe("Health Factor", function () {
        it("Should calculate health factor correctly", async function () {
            const depositAmount = 10000n * 10n ** 18n;
            const borrowAmount = 1000n * 10n ** 18n;
            const token1Address = await token1.getAddress();
            const token2Address = await token2.getAddress();
            
            // Setup borrowing
            await token1.connect(user1).approve(await lendingPool.getAddress(), depositAmount);
            await lendingPool.connect(user1).deposit(token1Address, depositAmount);
            
            await token2.connect(owner).approve(await lendingPool.getAddress(), 5000n * 10n ** 18n);
            await lendingPool.connect(owner).deposit(token2Address, 5000n * 10n ** 18n);
            
            await lendingPool.connect(user1).borrow(token2Address, borrowAmount);
            
            const healthFactor = await lendingPool.getHealthFactor(user1.address);
            // Health factor should be > 1e18 (healthy)
            expect(healthFactor).to.be.gt(1n * 10n ** 18n);
        });
        
        it("Should return max health factor for users without debt", async function () {
            const healthFactor = await lendingPool.getHealthFactor(user1.address);
            expect(healthFactor).to.equal(ethers.MaxUint256);
        });
    });
    
    describe("Liquidation", function () {
        beforeEach(async function () {
            // Setup a borrowing scenario that can become unhealthy
            const depositAmount = 1000n * 10n ** 18n; // $1000 collateral
            const borrowAmount = 400n * 10n ** 18n; // $800 debt (80% LTV)
            const token1Address = await token1.getAddress();
            const token2Address = await token2.getAddress();
            
            // User1 deposits collateral
            await token1.connect(user1).approve(await lendingPool.getAddress(), depositAmount);
            await lendingPool.connect(user1).deposit(token1Address, depositAmount);
            
            // Owner provides liquidity
            await token2.connect(owner).approve(await lendingPool.getAddress(), 5000n * 10n ** 18n);
            await lendingPool.connect(owner).deposit(token2Address, 5000n * 10n ** 18n);
            
            // User1 borrows
            await lendingPool.connect(user1).borrow(token2Address, borrowAmount);
            
            // Make user1 liquidatable by decreasing token1 price
            await lendingPool.updatePrice(token1Address, 5n * 10n ** 17n); // $0.5
        });
        
        it("Should allow liquidation of unhealthy positions", async function () {
            const token1Address = await token1.getAddress();
            const token2Address = await token2.getAddress();
            const repayAmount = 200n * 10n ** 18n; // Liquidate half the debt
            
            // Liquidator gets tokens to repay debt
            await token2.connect(liquidator).approve(await lendingPool.getAddress(), repayAmount);
            
            await expect(
                lendingPool.connect(liquidator).liquidate(
                    user1.address,
                    token2Address,
                    token1Address,
                    repayAmount
                )
            ).to.emit(lendingPool, "Liquidation");
        });
        
        it("Should not allow liquidation of healthy positions", async function () {
            // Reset price to make position healthy
            const token1Address = await token1.getAddress();
            const token2Address = await token2.getAddress();
            await lendingPool.updatePrice(token1Address, 2n * 10n ** 18n); // $2
            
            const repayAmount = 200n * 10n ** 18n;
            await token2.connect(liquidator).approve(await lendingPool.getAddress(), repayAmount);
            
            await expect(
                lendingPool.connect(liquidator).liquidate(
                    user1.address,
                    token2Address,
                    token1Address,
                    repayAmount
                )
            ).to.be.revertedWith("Account is healthy");
        });
        
        it("Should not allow self-liquidation", async function () {
            const token1Address = await token1.getAddress();
            const token2Address = await token2.getAddress();
            const repayAmount = 200n * 10n ** 18n;
            
            await expect(
                lendingPool.connect(user1).liquidate(
                    user1.address,
                    token2Address,
                    token1Address,
                    repayAmount
                )
            ).to.be.revertedWith("Cannot self-liquidate");
        });
    });
    
    describe("Interest Accrual", function () {
        it("Should accrue interest over time", async function () {
            const depositAmount = 1000n * 10n ** 18n;
            const borrowAmount = 500n * 10n ** 18n;
            const token1Address = await token1.getAddress();
            
            // Setup borrowing
            await token1.connect(user1).approve(await lendingPool.getAddress(), depositAmount);
            await lendingPool.connect(user1).deposit(token1Address, depositAmount);
            
            await token1.connect(owner).approve(await lendingPool.getAddress(), 2000n * 10n ** 18n);
            await lendingPool.connect(owner).deposit(token1Address, 2000n * 10n ** 18n);
            
            await lendingPool.connect(user1).borrow(token1Address, borrowAmount);
            
            const initialBorrow = await lendingPool.getBorrowBalance(token1Address, user1.address);
            
            // Advance time using ethers provider
            await ethers.provider.send("evm_increaseTime", [365 * 24 * 60 * 60]); // 1 year
            await ethers.provider.send("evm_mine", []);
            
            // Trigger interest accrual by making another transaction
            await lendingPool.connect(user1).deposit(token1Address, 1);
            
            const finalBorrow = await lendingPool.getBorrowBalance(token1Address, user1.address);
            expect(finalBorrow).to.be.gt(initialBorrow);
        });
    });
});