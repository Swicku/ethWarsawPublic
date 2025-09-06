import { network } from "hardhat";

async function main() {
  // Connect to Hardhat network
  const { ethers } = await network.connect({
    network: "hardhatMainnetConnection",
    chainType: "l1",
  });

  // Get deployer / sender
  const [sender] = await ethers.getSigners();
  console.log("Using sender:", sender.address);

  // Replace this with your deployed Counter contract address
  const counterAddress = "0x73511669fd4dE447feD18BB79bAFeAC93aB7F31f";

  // Attach to Counter contract
  const Counter = await ethers.getContractAt("Counter", counterAddress, sender);

  // --- Option 1: Increment by 1 ---
  console.log("Incrementing by 1...");
  const tx1 = await Counter.inc();
  await tx1.wait();
  console.log("Incremented by 1 successfully");

  // --- Option 2: Increment by N ---
  const incrementBy = 5;
  console.log(`Incrementing by ${incrementBy}...`);
  const tx2 = await Counter.incBy(incrementBy);
  await tx2.wait();
  console.log(`Incremented by ${incrementBy} successfully`);

  // Fetch current value
  const currentValue = await Counter.x();
  console.log("Current counter value:", currentValue.toString());
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
