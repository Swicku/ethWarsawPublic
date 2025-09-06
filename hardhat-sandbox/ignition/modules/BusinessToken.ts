import { buildModule } from "@nomicfoundation/hardhat-ignition/modules";

export default buildModule("BusinessTokenModule", (m) => {
  const businessToken = m.contract("BusinessToken");

  return { businessToken };
});
