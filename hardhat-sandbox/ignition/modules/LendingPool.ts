import { buildModule } from "@nomicfoundation/hardhat-ignition/modules";

const LendingPoolModule = buildModule("LendingPoolModule", (m) => {
  const lendingPool = m.contract("LendingPool");

  return { lendingPool };
});

export default LendingPoolModule;