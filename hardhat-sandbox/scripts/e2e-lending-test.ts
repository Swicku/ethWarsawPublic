import hre from "hardhat";

async function main() {
    const connection = await hre.network.connect({
        network: "hardhatMainnet",
        chainType: "l1"
    });
    const { ethers } = connection;

    console.log("=== END-TO-END LENDING/BORROWING SIMULATION ===\n");

    // Get signers - we'll use multiple accounts to simulate different users
    const signers = await ethers.getSigners();
    console.log(`Available signers: ${signers.length}`);
    
    if (signers.length < 5) {
        throw new Error(`Need at least 5 signers, but only ${signers.length} available. Try using default hardhat network or add more accounts to config.`);
    }
    
    const [deployer, alice, bob, charlie, liquidator] = signers;
    
    console.log("👥 Setting up user accounts:");
    console.log(`Deployer: ${deployer.address}`);
    console.log(`Alice (Lender): ${alice.address}`);
    console.log(`Bob (Borrower): ${bob.address}`);
    console.log(`Charlie (Mixed User): ${charlie.address}`);
    console.log(`Liquidator: ${liquidator.address}\n`);

    // Deploy contracts
    console.log("🚀 Deploying contracts...");
    const factory = await ethers.deployContract("TokenFactory");
    await factory.waitForDeployment();
    
    const faucet = await ethers.deployContract("TokenFaucet");
    await faucet.waitForDeployment();

    const lendingPool = await ethers.deployContract("LendingPool");
    await lendingPool.waitForDeployment();

    // Create tokens
    const txTTH = await factory.createToken("Testherium", "TTH");
    await txTTH.wait();
    const txWWH = await factory.createToken("Warsawirium", "WWH");
    await txWWH.wait();
    const txHHH = await factory.createToken("Hackathirium", "HHH");
    await txHHH.wait();

    // Get token addresses
    const created = await factory.getTokens(deployer.address);
    const [tthAddress, wwhAddress, hhhAddress] = created;

    const factoryAddress = await factory.getAddress();
    const faucetAddress = await faucet.getAddress();
    const lendingPoolAddress = await lendingPool.getAddress();

    console.log(`✅ Contracts deployed:`);
    console.log(`TokenFactory: ${factoryAddress}`);
    console.log(`TokenFaucet: ${faucetAddress}`);
    console.log(`LendingPool: ${lendingPoolAddress}`);
    console.log(`TTH Token: ${tthAddress}`);
    console.log(`WWH Token: ${wwhAddress}`);
    console.log(`HHH Token: ${hhhAddress}\n`);

    // Setup tokens with different prices for testing
    const tokens = [
        {address: tthAddress, name: "Testherium", symbol: "TTH", price: ethers.parseEther("1")}, // $1
        {address: wwhAddress, name: "Warsawirium", symbol: "WWH", price: ethers.parseEther("2")}, // $2
        {address: hhhAddress, name: "Hackathirium", symbol: "HHH", price: ethers.parseEther("0.5")} // $0.5
    ];

    // Configure faucet and lending pool
    console.log("⚙️ Configuring contracts...");
    const drip = ethers.parseEther("1000"); // 1000 tokens per request
    const cooldown = 1; // Minimal cooldown for testing (1 second)
    const depositAmount = ethers.parseEther("50000"); // 50,000 tokens per token type
    const collateralFactor = 75n * 10n ** 16n; // 75%
    const reserveFactor = 10n * 10n ** 16n; // 10%

    for (const tokenInfo of tokens) {
        // Get token contract
        const token = await ethers.getContractAt("BusinessToken", tokenInfo.address, deployer);

        // Configure faucet
        await faucet.setToken(tokenInfo.address, drip, cooldown);
        await token.approve(faucetAddress, depositAmount);
        await faucet.depositTokens(tokenInfo.address, depositAmount);

        // Add market to lending pool
        await lendingPool.addMarket(
            tokenInfo.address,
            collateralFactor,
            tokenInfo.price,
            reserveFactor
        );

        console.log(`✅ Configured ${tokenInfo.symbol} - Price: $${ethers.formatEther(tokenInfo.price)}`);
    }

    // Function to get tokens from faucet for a user
    async function getTokensForUser(user: any, userAddress: string, userName: string) {
        console.log(`\n💰 Getting tokens for ${userName}:`);
        for (const tokenInfo of tokens) {
            await faucet.connect(user).requestTokens(tokenInfo.address);
            const token = await ethers.getContractAt("BusinessToken", tokenInfo.address, user);
            const balance = await token.balanceOf(userAddress);
            console.log(`  ${tokenInfo.symbol}: ${ethers.formatEther(balance)} tokens`);
        }
    }

    // Function to check user's lending pool status
    async function checkUserStatus(userAddress: string, userName: string) {
        console.log(`\n📊 ${userName}'s Lending Pool Status:`);
        let totalCollateralValue = 0n;
        let totalBorrowValue = 0n;

        for (const tokenInfo of tokens) {
            const depositBalance = await lendingPool.getDepositBalance(tokenInfo.address, userAddress);
            const borrowBalance = await lendingPool.getBorrowBalance(tokenInfo.address, userAddress);
            
            if (depositBalance > 0) {
                const depositValue = depositBalance * tokenInfo.price / ethers.parseEther("1");
                totalCollateralValue += depositValue;
                console.log(`  Deposited ${tokenInfo.symbol}: ${ethers.formatEther(depositBalance)} tokens ($${ethers.formatEther(depositValue)})`);
            }
            
            if (borrowBalance > 0) {
                const borrowValue = borrowBalance * tokenInfo.price / ethers.parseEther("1");
                totalBorrowValue += borrowValue;
                console.log(`  Borrowed ${tokenInfo.symbol}: ${ethers.formatEther(borrowBalance)} tokens ($${ethers.formatEther(borrowValue)})`);
            }
        }

        console.log(`  Total Collateral Value: $${ethers.formatEther(totalCollateralValue)}`);
        console.log(`  Total Borrow Value: $${ethers.formatEther(totalBorrowValue)}`);
        
        if (totalBorrowValue > 0) {
            const healthFactor = await lendingPool.getHealthFactor(userAddress);
            console.log(`  Health Factor: ${ethers.formatEther(healthFactor)}`);
        }
    }

    // Phase 1: Get tokens for all users
    console.log("\n🎯 PHASE 1: Token Distribution");
    await getTokensForUser(alice, alice.address, "Alice");
    await getTokensForUser(bob, bob.address, "Bob");
    await getTokensForUser(charlie, charlie.address, "Charlie");
    await getTokensForUser(liquidator, liquidator.address, "Liquidator");

    // Phase 2: Alice becomes a lender
    console.log("\n🎯 PHASE 2: Alice Provides Liquidity (Lender)");
    
    // Alice deposits TTH and WWH tokens to provide liquidity
    const aliceTTH = await ethers.getContractAt("BusinessToken", tthAddress, alice);
    const aliceWWH = await ethers.getContractAt("BusinessToken", wwhAddress, alice);
    
    const aliceDepositTTH = ethers.parseEther("800");
    const aliceDepositWWH = ethers.parseEther("600");

    await aliceTTH.approve(lendingPoolAddress, aliceDepositTTH);
    await aliceWWH.approve(lendingPoolAddress, aliceDepositWWH);
    
    await lendingPool.connect(alice).deposit(tthAddress, aliceDepositTTH);
    await lendingPool.connect(alice).deposit(wwhAddress, aliceDepositWWH);
    
    console.log(`✅ Alice deposited ${ethers.formatEther(aliceDepositTTH)} TTH and ${ethers.formatEther(aliceDepositWWH)} WWH`);
    await checkUserStatus(alice.address, "Alice");

    // Phase 3: Bob borrows against collateral
    console.log("\n🎯 PHASE 3: Bob Borrows Against Collateral");
    
    // Bob deposits HHH as collateral and borrows TTH
    const bobHHH = await ethers.getContractAt("BusinessToken", hhhAddress, bob);
    const bobCollateral = ethers.parseEther("1000"); // 1000 HHH worth $500
    
    await bobHHH.approve(lendingPoolAddress, bobCollateral);
    await lendingPool.connect(bob).deposit(hhhAddress, bobCollateral);
    
    console.log(`✅ Bob deposited ${ethers.formatEther(bobCollateral)} HHH as collateral`);
    
    // Bob borrows TTH (can borrow up to 75% of $500 = $375 worth of TTH = 375 TTH)
    const bobBorrow = ethers.parseEther("300"); // Borrow 300 TTH ($300)
    await lendingPool.connect(bob).borrow(tthAddress, bobBorrow);
    
    console.log(`✅ Bob borrowed ${ethers.formatEther(bobBorrow)} TTH`);
    await checkUserStatus(bob.address, "Bob");

    // Phase 4: Charlie does mixed operations
    console.log("\n🎯 PHASE 4: Charlie's Mixed Operations");
    
    const charlieTTH = await ethers.getContractAt("BusinessToken", tthAddress, charlie);
    const charlieWWH = await ethers.getContractAt("BusinessToken", wwhAddress, charlie);
    
    // Charlie deposits some TTH and borrows some WWH
    const charlieDepositTTH = ethers.parseEther("400");
    const charlieBorrowWWH = ethers.parseEther("100"); // 100 WWH worth $200
    
    await charlieTTH.approve(lendingPoolAddress, charlieDepositTTH);
    await lendingPool.connect(charlie).deposit(tthAddress, charlieDepositTTH);
    await lendingPool.connect(charlie).borrow(wwhAddress, charlieBorrowWWH);
    
    console.log(`✅ Charlie deposited ${ethers.formatEther(charlieDepositTTH)} TTH and borrowed ${ethers.formatEther(charlieBorrowWWH)} WWH`);
    await checkUserStatus(charlie.address, "Charlie");

    // Phase 5: Time passes - simulate interest accrual
    console.log("\n🎯 PHASE 5: Interest Accrual Simulation");
    
    console.log("⏰ Advancing time by 30 days...");
    await ethers.provider.send("evm_increaseTime", [30 * 24 * 60 * 60]); // 30 days
    await ethers.provider.send("evm_mine", []);
    
    // Trigger interest accrual by making a small transaction
    const aliceTTHForAccrual = await ethers.getContractAt("BusinessToken", tthAddress, alice);
    await aliceTTHForAccrual.approve(lendingPoolAddress, 1);
    await lendingPool.connect(alice).deposit(tthAddress, 1);
    
    console.log("📈 After 30 days of interest accrual:");
    await checkUserStatus(alice.address, "Alice (Lender)");
    await checkUserStatus(bob.address, "Bob (Borrower)");
    await checkUserStatus(charlie.address, "Charlie (Mixed)");

    // Phase 6: Check protocol reserves (dividends)
    console.log("\n🎯 PHASE 6: Protocol Reserves (Dividends)");
    for (const tokenInfo of tokens) {
        const reserve = await lendingPool.reserves(tokenInfo.address);
        if (reserve > 0) {
            const reserveValue = reserve * tokenInfo.price / ethers.parseEther("1");
            console.log(`  ${tokenInfo.symbol} Reserves: ${ethers.formatEther(reserve)} tokens ($${ethers.formatEther(reserveValue)})`);
        }
    }

    // Phase 7: Partial repayment
    console.log("\n🎯 PHASE 7: Partial Repayment");
    
    const bobTTH = await ethers.getContractAt("BusinessToken", tthAddress, bob);
    const repayAmount = ethers.parseEther("150"); // Repay half
    
    await bobTTH.approve(lendingPoolAddress, repayAmount);
    await lendingPool.connect(bob).repay(tthAddress, repayAmount);
    
    console.log(`✅ Bob repaid ${ethers.formatEther(repayAmount)} TTH`);
    await checkUserStatus(bob.address, "Bob after partial repayment");

    // Phase 8: Price manipulation to test liquidation
    console.log("\n🎯 PHASE 8: Price Drop & Liquidation Scenario");
    
    // Drop HHH price to make Bob's position unhealthy
    const newHHHPrice = ethers.parseEther("0.2"); // Drop from $0.5 to $0.2
    await lendingPool.updatePrice(hhhAddress, newHHHPrice);
    
    console.log(`💥 HHH price dropped to $${ethers.formatEther(newHHHPrice)}`);
    await checkUserStatus(bob.address, "Bob after price drop");

    // Check if Bob is liquidatable
    const healthFactor = await lendingPool.getHealthFactor(bob.address);
    console.log(`🚨 Bob's health factor: ${ethers.formatEther(healthFactor)}`);
    
    if (healthFactor < ethers.parseEther("1")) {
        console.log("🔴 Bob is unhealthy - liquidation possible");
        
        // Liquidator performs liquidation
        const liquidatorTTH = await ethers.getContractAt("BusinessToken", tthAddress, liquidator);
        const bobBorrowBalance = await lendingPool.getBorrowBalance(tthAddress, bob.address);
        const liquidateAmount = bobBorrowBalance / 2n; // Can liquidate up to 50%
        
        await liquidatorTTH.approve(lendingPoolAddress, liquidateAmount);
        
        console.log(`⚡ Liquidator attempting to liquidate ${ethers.formatEther(liquidateAmount)} TTH debt...`);
        
        try {
            await lendingPool.connect(liquidator).liquidate(
                bob.address,
                tthAddress,
                hhhAddress,
                liquidateAmount
            );
            console.log(`✅ Liquidation successful!`);
            
            console.log("📊 Post-liquidation status:");
            await checkUserStatus(bob.address, "Bob after liquidation");
            await checkUserStatus(liquidator.address, "Liquidator");
            
        } catch (error: any) {
            console.log(`❌ Liquidation failed: ${error.message}`);
        }
    } else {
        console.log("🟢 Bob is still healthy - no liquidation needed");
    }

    // Phase 9: Alice withdraws earnings
    console.log("\n🎯 PHASE 9: Lender Withdraws Earnings");
    
    const aliceInitialTTH = aliceDepositTTH;
    const aliceCurrentTTH = await lendingPool.getDepositBalance(tthAddress, alice.address);
    const aliceEarnings = aliceCurrentTTH - aliceInitialTTH;
    
    console.log(`💰 Alice's TTH deposit grew from ${ethers.formatEther(aliceInitialTTH)} to ${ethers.formatEther(aliceCurrentTTH)}`);
    console.log(`📈 Alice's earnings: ${ethers.formatEther(aliceEarnings)} TTH`);
    
    // Alice withdraws some earnings
    if (aliceEarnings > 0) {
        const withdrawAmount = aliceEarnings / 2n;
        await lendingPool.connect(alice).withdraw(tthAddress, withdrawAmount);
        console.log(`✅ Alice withdrew ${ethers.formatEther(withdrawAmount)} TTH earnings`);
    }

    // Final status check
    console.log("\n🎯 FINAL STATUS - All Users");
    await checkUserStatus(alice.address, "Alice (Lender)");
    await checkUserStatus(bob.address, "Bob (Borrower)");
    await checkUserStatus(charlie.address, "Charlie (Mixed)");
    await checkUserStatus(liquidator.address, "Liquidator");

    // Protocol summary
    console.log("\n📊 PROTOCOL SUMMARY");
    console.log("===================");
    
    let totalReserves = 0n;
    for (const tokenInfo of tokens) {
        const market = await lendingPool.getMarket(tokenInfo.address);
        const reserves = await lendingPool.reserves(tokenInfo.address);
        
        // Calculate total deposits and borrows from market indices
        const totalDeposits = market.totalDeposits * market.depositIndex / ethers.parseEther("1");
        const totalBorrows = market.totalBorrows * market.borrowIndex / ethers.parseEther("1");
        
        const depositValue = totalDeposits * tokenInfo.price / ethers.parseEther("1");
        const borrowValue = totalBorrows * tokenInfo.price / ethers.parseEther("1");
        const reserveValue = reserves * tokenInfo.price / ethers.parseEther("1");
        
        totalReserves += reserveValue;
        
        console.log(`\n${tokenInfo.symbol} Market:`);
        console.log(`  Total Deposits: ${ethers.formatEther(totalDeposits)} tokens ($${ethers.formatEther(depositValue)})`);
        console.log(`  Total Borrows: ${ethers.formatEther(totalBorrows)} tokens ($${ethers.formatEther(borrowValue)})`);
        console.log(`  Reserves: ${ethers.formatEther(reserves)} tokens ($${ethers.formatEther(reserveValue)})`);
        console.log(`  Utilization: ${totalDeposits > 0 ? (totalBorrows * 100n / totalDeposits).toString() : "0"}%`);
    }
    
    console.log(`\n💼 Total Protocol Reserves: $${ethers.formatEther(totalReserves)}`);
    console.log("\n✅ END-TO-END LENDING/BORROWING SIMULATION COMPLETED!");
}

main().catch((error) => {
    console.error(error);
    process.exitCode = 1;
});