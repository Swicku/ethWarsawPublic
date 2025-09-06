import hre from "hardhat";

async function main() {
  console.log("=== Reproducing Critical Accounting Issues ===\n");

  const connection = await hre.network.connect();
  const { ethers } = connection;

  // Deploy LendingPool
  const LendingPool = await ethers.getContractFactory("LendingPool");
  const lendingPool = await LendingPool.deploy();
  await lendingPool.waitForDeployment();

  // Deploy mock ERC20 token
  const MockToken = await ethers.getContractFactory("MockERC20");
  const token = await MockToken.deploy("Test Token", "TEST", ethers.parseEther("1000000"));
  await token.waitForDeployment();

  const tokenAddress = await token.getAddress();
  const lendingPoolAddress = await lendingPool.getAddress();

  console.log("LendingPool deployed to:", lendingPoolAddress);
  console.log("Test Token deployed to:", tokenAddress);

  // Add market
  await lendingPool.addMarket(tokenAddress, ethers.parseEther("0.8"), ethers.parseEther("1")); // 80% collateral factor, $1 price

  // Get accounts
  const [owner, user1, user2] = await ethers.getSigners();
  
  // Give tokens to users
  await token.transfer(user1.address, ethers.parseEther("1000"));
  await token.transfer(user2.address, ethers.parseEther("1000"));
  
  // Approve spending
  await token.connect(user1).approve(lendingPoolAddress, ethers.parseEther("1000"));
  await token.connect(user2).approve(lendingPoolAddress, ethers.parseEther("1000"));

  console.log("\n=== Issue 1: Incorrect Market Totals Accounting ===");
  
  // User1 deposits 100 tokens
  await lendingPool.connect(user1).deposit(tokenAddress, ethers.parseEther("100"));
  let market = await lendingPool.getMarket(tokenAddress);
  console.log("After user1 deposits 100:");
  console.log("- totalDeposits:", ethers.formatEther(market.totalDeposits));
  console.log("- depositIndex:", ethers.formatEther(market.depositIndex));
  console.log("- user1 balance:", ethers.formatEther(await lendingPool.getDepositBalance(tokenAddress, user1.address)));

  // Simulate time passing and interest accrual
  await hre.network.provider.send("evm_increaseTime", [365 * 24 * 60 * 60]); // 1 year
  await hre.network.provider.send("evm_mine");
  
  // User2 borrows 80 tokens (this will accrue interest)
  await lendingPool.connect(user1).borrow(tokenAddress, ethers.parseEther("80"));
  
  // Check market state after interest accrual
  market = await lendingPool.getMarket(tokenAddress);
  console.log("\nAfter 1 year + borrow (interest accrued):");
  console.log("- totalDeposits (raw):", ethers.formatEther(market.totalDeposits));
  console.log("- totalBorrows (raw):", ethers.formatEther(market.totalBorrows));
  console.log("- depositIndex:", ethers.formatEther(market.depositIndex));
  console.log("- borrowIndex:", ethers.formatEther(market.borrowIndex));
  console.log("- user1 deposit balance (with interest):", ethers.formatEther(await lendingPool.getDepositBalance(tokenAddress, user1.address)));
  console.log("- user1 borrow balance (with interest):", ethers.formatEther(await lendingPool.getBorrowBalance(tokenAddress, user1.address)));

  // Calculate what the totals SHOULD be (with interest)
  const actualTotalDeposits = market.totalDeposits * market.depositIndex / ethers.parseEther("1");
  const actualTotalBorrows = market.totalBorrows * market.borrowIndex / ethers.parseEther("1");
  console.log("\nWhat totals SHOULD represent:");
  console.log("- actual total deposits (with interest):", ethers.formatEther(actualTotalDeposits));
  console.log("- actual total borrows (with interest):", ethers.formatEther(actualTotalBorrows));

  // Show broken utilization calculation
  const brokenUtilization = market.totalBorrows * ethers.parseEther("1") / market.totalDeposits;
  const correctUtilization = actualTotalBorrows * ethers.parseEther("1") / actualTotalDeposits;
  console.log("\nUtilization rates:");
  console.log("- BROKEN (using raw totals):", ethers.formatEther(brokenUtilization * 100n) + "%");
  console.log("- CORRECT (using interest-adjusted):", ethers.formatEther(correctUtilization * 100n) + "%");

  console.log("\n=== Issue 2: MAX_LTV Not Enforced ===");
  
  // Try to borrow up to 85% (should be blocked at 80% MAX_LTV)
  const user1DepositBalance = await lendingPool.getDepositBalance(tokenAddress, user1.address);
  const maxLtvAmount = user1DepositBalance * 80n / 100n; // 80% of collateral
  const liquidationThresholdAmount = user1DepositBalance * 85n / 100n; // 85% of collateral
  
  console.log("User1 deposit balance:", ethers.formatEther(user1DepositBalance));
  console.log("Max should borrow (80% LTV):", ethers.formatEther(maxLtvAmount));
  console.log("Current liquidation threshold (85%):", ethers.formatEther(liquidationThresholdAmount));
  
  try {
    // This should fail if MAX_LTV was enforced, but currently passes
    const additionalBorrow = liquidationThresholdAmount - await lendingPool.getBorrowBalance(tokenAddress, user1.address);
    if (additionalBorrow > 0) {
      await lendingPool.connect(user1).borrow(tokenAddress, additionalBorrow);
      console.log("❌ PROBLEM: Could borrow up to liquidation threshold (85%) - MAX_LTV not enforced!");
    }
  } catch (error) {
    console.log("✅ GOOD: Borrowing blocked (but this shouldn't happen with current code)");
  }

  console.log("\n=== Issue 3: Reserve Calculation Error ===");
  
  // Check reserves calculation
  const reserves = await lendingPool.reserves(tokenAddress);
  console.log("Reserves accumulated:", ethers.formatEther(reserves));
  console.log("This value is likely much smaller than it should be due to PRECISION*PRECISION scaling error");
}

main().catch(console.error);