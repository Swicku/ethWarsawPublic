import type { HardhatUserConfig } from "hardhat/config";
import hardhatToolboxMochaEthersPlugin from "@nomicfoundation/hardhat-toolbox-mocha-ethers";
import { configVariable } from "hardhat/config";
import * as dotenv from "dotenv";

dotenv.config();

const config: HardhatUserConfig = {
  plugins: [hardhatToolboxMochaEthersPlugin],
  solidity: {
    profiles: {
      default: {
        version: "0.8.25",
      },
      production: {
        version: "0.8.25",
        settings: {
          optimizer: {
            enabled: true,
            runs: 200,
          },
        },
      },
    },
  },
  networks: {
    hardhatMainnet: {
      type: "edr-simulated",
      chainType: "l1",
      accounts: [
        {
          privateKey: configVariable("PRIVATE_KEY_1"),
          balance: '200000000000000000000',
        },
        {
          privateKey: configVariable("PRIVATE_KEY_2"),
          balance: '200000000000000000000',
        },
        {
          privateKey: configVariable("PRIVATE_KEY_3"),
          balance: '200000000000000000000',
        },
        {
          privateKey: configVariable("PRIVATE_KEY_4"),
          balance: '200000000000000000000',
        },
        {
          privateKey: configVariable("PRIVATE_KEY_5"),
          balance: '200000000000000000000',
        }
      ]
    },
    hardhatMainnetConnection: {
      type: "http",
      chainType: "l1",
      url: configVariable("HARDHAT_MAINNET_CONNECTION"),
      accounts: [
          configVariable("PRIVATE_KEY_1"),
          configVariable("PRIVATE_KEY_2"),
          configVariable("PRIVATE_KEY_3"),
          configVariable("PRIVATE_KEY_4"),
          configVariable("PRIVATE_KEY_5"),
      ],
    },
    hardhatOp: {
      type: "edr-simulated",
      chainType: "op",
    },
    sepolia: {
      type: "http",
      chainType: "l1",
      url: configVariable("SEPOLIA_RPC_URL"),
      accounts: [configVariable("SEPOLIA_PRIVATE_KEY")],
    },
    
  },
};

export default config;
