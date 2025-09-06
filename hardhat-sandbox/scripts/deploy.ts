import hre from "hardhat";

async function main() {
    const connection = await hre.network.connect({
        network: "hardhatMainnetConnection",
        chainType: "l1"
    });
    const {ethers} = connection;

    console.log("Deploying contracts...");
    const factory = await ethers.deployContract("TokenFactory");
    await factory.waitForDeployment();
    
    const faucet = await ethers.deployContract("TokenFaucet");
    await faucet.waitForDeployment();

    const lendingPool = await ethers.deployContract("LendingPool");
    await lendingPool.waitForDeployment();

    // Resolve deployer signer
    const [owner] = await ethers.getSigners();

    // Create tokens
    const txTTH = await factory.createToken("Testherium", "TTH");
    await txTTH.wait();
    const txWWH = await factory.createToken("Warsawirium", "WWH");
    await txWWH.wait();
    const txHHH = await factory.createToken("Hackathirium", "HHH");
    await txHHH.wait();

    // Retrieve the created token addresses (after tokens are created)
    const created = await factory.getTokens(owner.address);

    const factoryAddress = await factory.getAddress();
    const faucetAddress = await faucet.getAddress();
    const lendingPoolAddress = await lendingPool.getAddress();

    console.log(`TokenFactory deployed to: ${factoryAddress}`);
    console.log(`MultiTokenFaucet deployed to: ${faucetAddress}`);
    console.log(`LendingPool deployed to: ${lendingPoolAddress}`);

// Optional: Add verification
    console.log(`Deployer: ${owner.address}`);

    if (!created || created.length !== 3) {
        throw new Error("Expected 3 tokens to be created by deployer");
    }
    const [tthAddress, wwhAddress, hhhAddress] = created;
    console.log(`Testherium (TTH) token address: ${tthAddress}`);
    console.log(`Warsawirium (WWH) token address: ${wwhAddress}`);
    console.log(`Hackathirium (HHH) token address: ${hhhAddress}`);

    // Testing fragment: print all possible addresses that have created tokens
    console.log("\n=== Testing Fragment: All Possible Addresses ===");

    // Configure faucet for all three tokens
    const drip = 100n * 10n ** 18n;
    const cooldown = 3600;
    const depositAmount = 5000n * 10n ** 18n; // 5,000 tokens per token type

    const tokens = [
        {address: tthAddress, name: "Testherium", symbol: "TTH"},
        {address: wwhAddress, name: "Warsawirium", symbol: "WWH"},
        {address: hhhAddress, name: "Hackathirium", symbol: "HHH"}
    ];

    for (const tokenInfo of tokens) {
        console.log(`\nConfiguring faucet for ${tokenInfo.name} (${tokenInfo.symbol})...`);

        // Attach BusinessToken instance
        const token = await ethers.getContractAt("BusinessToken", tokenInfo.address, owner);

        // Configure faucet: set token with drip amount and cooldown
        const txSet = await faucet.setToken(tokenInfo.address, drip, cooldown);
        await txSet.wait();
        console.log(`Faucet configured for ${tokenInfo.symbol} with drip=${drip} and cooldown=${cooldown}s`);

        // Approve and deposit tokens into the faucet (must be >= drip * 10 per contract requirement)
        const txApprove = await token.approve(faucetAddress, depositAmount);
        await txApprove.wait();
        const txDeposit = await faucet.depositTokens(tokenInfo.address, depositAmount);
        await txDeposit.wait();
        console.log(`Deposited ${depositAmount} ${tokenInfo.symbol} tokens into faucet.`);

        const faucetBal = await token.balanceOf(faucetAddress);
        console.log(`Faucet balance for ${tokenInfo.symbol}: ${faucetBal.toString()} wei`);
    }

    // Configure LendingPool markets for all tokens
    console.log("\n=== Configuring LendingPool Markets ===");
    
    const collateralFactor = 75n * 10n ** 16n; // 75% collateral factor
    const initialPrice = 1n * 10n ** 18n; // $1 initial price for all tokens
    const reserveFactor = 10n * 10n ** 16n; // 10% reserve factor
    
    for (const tokenInfo of tokens) {
        console.log(`\nAdding market for ${tokenInfo.name} (${tokenInfo.symbol}) to LendingPool...`);
        
        const txAddMarket = await lendingPool.addMarket(
            tokenInfo.address,
            collateralFactor,
            initialPrice,
            reserveFactor
        );
        await txAddMarket.wait();
        console.log(`Market added for ${tokenInfo.symbol} with collateral factor: ${collateralFactor}, price: ${initialPrice}, and reserve factor: ${reserveFactor}`);
    }

    console.log("\n=== Deployment Complete ===");
    console.log("All contracts deployed and configured successfully!");
    console.log(`\nContract Addresses:`);
    console.log(`TokenFactory: ${factoryAddress}`);
    console.log(`TokenFaucet: ${faucetAddress}`);
    console.log(`LendingPool: ${lendingPoolAddress}`);
    console.log(`\nToken Addresses:`);
    console.log(`TTH (Testherium): ${tokens[0].address}`);
    console.log(`WWH (Warsawirium): ${tokens[1].address}`);
    console.log(`HHH (Hackathirium): ${tokens[2].address}`);
}

main().catch((e) => {
    console.error(e);
    process.exitCode = 1;
});