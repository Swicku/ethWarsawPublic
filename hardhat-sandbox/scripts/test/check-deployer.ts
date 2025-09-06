import { network } from "hardhat";

async function main() {
  const { ethers } = await network.connect({
    network: "hardhatMainnetConnection",
    chainType: "l1",
  });

  // Get deployer
  const [deployer] = await ethers.getSigners();

  // Fetch address
  const address = await deployer.getAddress();
  console.log("Deployer address:", address);

  const provider = deployer.provider;

  if (!provider) throw new Error("Provider is not available");

  // Fetch balance via the provider
  const balanceWei = await provider.getBalance(address);
  console.log("Deployer balance:", ethers.formatEther(balanceWei), "ETH");
}

main().catch(console.error);
