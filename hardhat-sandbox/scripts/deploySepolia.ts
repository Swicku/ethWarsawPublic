import hre from "hardhat";

async function main() {
    const connection = await hre.network.connect({
        network: "sepolia",
        chainType: "l1"
    });
    const {ethers} = connection;

    console.log("Deploying contracts...");
    const factory = await ethers.deployContract("TokenFactory");
    await factory.waitForDeployment();
    console.log("Factory deployed...");
    const faucet = await ethers.deployContract("TokenFaucet");
    await faucet.waitForDeployment();
    console.log("Faucet deployed...");
    const lendingPool = await ethers.deployContract("LendingPool");
    await lendingPool.waitForDeployment();
    console.log("Lending pool deployed...");
    // Resolve deployer signer
    const [owner] = await ethers.getSigners();

    // Create tokens
    const txBNVDA = await factory.createToken("Business NVIDIA", "BNVDA");
    await txBNVDA.wait();
    console.log("Token BNVDA...");
    const txBTSLA = await factory.createToken("Business Tesla", "BTSLA");
    await txBTSLA.wait();
    console.log("Token BTSLA...");
    const txBMSTR = await factory.createToken("Business MicroStrategy", "BMSTR");
    await txBMSTR.wait();
    console.log("Token BMSTR...");
    const txBCOIN = await factory.createToken("Business Coinbase", "BCOIN");
    await txBCOIN.wait();
    console.log("Token BCOIN...");
    const txBCSPX = await factory.createToken("Business S&P 500", "BCSPX");
    await txBCSPX.wait();
    console.log("Token BCSPX...");
    const txBMSFT = await factory.createToken("Business Microsoft", "BMSFT");
    await txBMSFT.wait();
    console.log("Token BMSFT...");
    const txBGOOGL = await factory.createToken("Business Google", "BGOOGL");
    await txBGOOGL.wait();
    console.log("Token BGOOGL...");
    const txBGME = await factory.createToken("Business GameStop", "BGME");
    await txBGME.wait();
    console.log("Token BGME...");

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

    if (!created || created.length !== 8) {
        throw new Error("Expected 8 tokens to be created by deployer");
    }
    const [bnvdaAddress, btslaAddress, bmstrAddress, bcoinAddress, bcspxAddress, bmsftAddress, bgoogleAddress, bgmeAddress] = created;
    console.log(`Business NVIDIA (BNVDA) token address: ${bnvdaAddress}`);
    console.log(`Business Tesla (BTSLA) token address: ${btslaAddress}`);
    console.log(`Business MicroStrategy (BMSTR) token address: ${bmstrAddress}`);
    console.log(`Business Coinbase (BCOIN) token address: ${bcoinAddress}`);
    console.log(`Business S&P 500 (BCSPX) token address: ${bcspxAddress}`);
    console.log(`Business Microsoft (BMSFT) token address: ${bmsftAddress}`);
    console.log(`Business Google (BGOOGL) token address: ${bgoogleAddress}`);
    console.log(`Business GameStop (BGME) token address: ${bgmeAddress}`);

    // Testing fragment: print all possible addresses that have created tokens
    console.log("\n=== Testing Fragment: All Possible Addresses ===");

    // Configure faucet for all eight tokens
    const drip = 100n * 10n ** 18n;
    const cooldown = 3600;
    const depositAmount = 5000n * 10n ** 18n; // 5,000 tokens per token type

    const tokens = [
        {address: bnvdaAddress, name: "Business NVIDIA", symbol: "BNVDA"},
        {address: btslaAddress, name: "Business Tesla", symbol: "BTSLA"},
        {address: bmstrAddress, name: "Business MicroStrategy", symbol: "BMSTR"},
        {address: bcoinAddress, name: "Business Coinbase", symbol: "BCOIN"},
        {address: bcspxAddress, name: "Business S&P 500", symbol: "BCSPX"},
        {address: bmsftAddress, name: "Business Microsoft", symbol: "BMSFT"},
        {address: bgoogleAddress, name: "Business Google", symbol: "BGOOGL"},
        {address: bgmeAddress, name: "Business GameStop", symbol: "BGME"}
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
    console.log(`BNVDA (Business NVIDIA): ${tokens[0].address}`);
    console.log(`BTSLA (Business Tesla): ${tokens[1].address}`);
    console.log(`BMSTR (Business MicroStrategy): ${tokens[2].address}`);
    console.log(`BCOIN (Business Coinbase): ${tokens[3].address}`);
    console.log(`BCSPX (Business S&P 500): ${tokens[4].address}`);
    console.log(`BMSFT (Business Microsoft): ${tokens[5].address}`);
    console.log(`BGOOGL (Business Google): ${tokens[6].address}`);
    console.log(`BGME (Business GameStop): ${tokens[7].address}`);
}

main().catch((e) => {
    console.error(e);
    process.exitCode = 1;
});