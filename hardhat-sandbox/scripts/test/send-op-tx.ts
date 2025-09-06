import hre from "hardhat";
import TokenFactoryModule from "../ignition/modules/TokenFactory.js";
import TokenFaucetModule from "../ignition/modules/TokenFaucet.js";

async function main() {
  const connection = await hre.network.connect({
    network: "hardhatMainnetConnection",
    chainType: "l1",
  });

  console.log("Deploying...");

  const factoryContract = await connection.ignition.deploy(TokenFactoryModule);
  const faucetContract = await connection.ignition.deploy(TokenFaucetModule);

  const { tokenFactory } = deployed; // Error: 'deployed' is not defined

  console.log("TokenFactory deployed at:", await tokenFactory.getAddress());
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});