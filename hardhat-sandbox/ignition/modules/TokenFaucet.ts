import { buildModule } from "@nomicfoundation/hardhat-ignition/modules";

export default buildModule("TokenFaucetModule", (m) => {
  const faucet = m.contract("TokenFaucet");

  return { faucet };
});
