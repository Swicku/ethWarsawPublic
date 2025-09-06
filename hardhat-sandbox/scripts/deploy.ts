import hre from "hardhat";
import CounterModule from "../ignition/modules/Counter.js"; // no .ts extension needed

async function main() {
  // Connect to the Hardhat network
  const connection = await hre.network.connect();

  // Deploy the Ignition module
  const deployed = await connection.ignition.deploy(CounterModule);

  // Access the deployed contract
  // Assuming your module defines a contract named `counter`
  const { counter } = deployed;

  console.log(`Counter deployed to: ${await counter.getAddress()}`);
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});


