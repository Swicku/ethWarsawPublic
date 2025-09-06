Project: hardhat-sandbox (Hardhat v3 + Ignition v3, Ethers v6, TypeScript ESM)

This document captures project-specific build, test, and development details to speed up future work on this codebase.

1) Build / Configuration

- Node.js and package manager
  - Before running any node-related command ensure to do `nvm use 22`
  - Hard requirement: Node.js >= 22.10 (Hardhat v3 requires Node 22+). Using Node 18/20 causes runtime errors such as TypeError: plugins.toReversed is not a function.
  - Recommended: nvm to pin Node. Example: nvm use 22; nvm install 22 if needed.
  - Use npm (or pnpm) in hardhat-sandbox directory.

- Install
  - cd hardhat-sandbox
  - npm ci
  - If using pnpm: pnpm install

- TypeScript and ESM
  - package.json has "type": "module". Use ESM imports (import ... from "...") in scripts.
  - tsconfig targets ES2022 with moduleResolution node16. Tests and scripts may rely on top-level await.

- Solidity compiler profiles
  - hardhat.config.ts defines solidity.profiles with default and production (optimizer enabled, 200 runs).
  - Select profile via HARDHAT_PROFILE environment variable when compiling.
    - Example (optimized): HARDHAT_PROFILE=production npx hardhat compile
    - Default: npx hardhat compile

- Networks (hardhat.config.ts)
  - EDR simulated networks (no external RPC needed):
    - hardhatMainnet: chainType: "l1"; optional prefunded account via PRIVATE_KEY
    - hardhatOp: chainType: "op"
  - HTTP networks (env-driven):
    - hardhatMainnetConnection: url from HARDHAT_MAINNET_CONNECTION; accounts: [PRIVATE_KEY]
    - sepolia: url from SEPOLIA_RPC_URL; accounts: [SEPOLIA_PRIVATE_KEY]
  - Env variables are loaded with dotenv. Create .env in hardhat-sandbox and set as needed:
    - PRIVATE_KEY=0x...
    - HARDHAT_MAINNET_CONNECTION=https://...
    - SEPOLIA_RPC_URL=https://sepolia.infura.io/v3/<key> (or Alchemy, etc.)
    - SEPOLIA_PRIVATE_KEY=0x...

- Compile
  - npx hardhat compile
  - Types will be generated under hardhat-sandbox/types via TypeChain (bundled in the toolbox).

2) Testing

- Framework
  - Tests are Mocha/Chai through Hardhat v3 with @nomicfoundation/hardhat-toolbox-mocha-ethers and ethers v6.
  - Example test present: test/Counter.ts using the new v3 connection API and ethers v6 deployContract.

- Node version requirement
  - Tests require Node >= 22.10. Running tests on Node 18 fails (we reproduced this), with errors referencing missing Array.prototype.toReversed used by Hardhat 3 internals. Upgrade Node to proceed.

- Running all tests
  - cd hardhat-sandbox
  - npx hardhat test

- Running a specific file / grep
  - npx hardhat test test/Counter.ts
  - npx hardhat test --grep "Increment"

- Adding new tests (TypeScript + ESM + Hardhat v3)
  - Use the Hardhat v3 connection pattern and ethers v6. Minimal skeleton:

    import { expect } from "chai";
    import { network } from "hardhat";

    const { ethers } = await network.connect();

    describe("MyContract", function () {
      it("deploys", async function () {
        const c = await ethers.deployContract("Counter");
        expect(await c.x()).to.equal(0n);
      });
    });

  - Notes:
    - Top-level await is allowed in ESM tests. Keep the connection acquisition (const { ethers } = await network.connect()) at module top.
    - Use BigInt literals (e.g., 1n) with ethers v6 and chai bigint comparisons.

- Demo: run the existing Counter test
  - npx hardhat test test/Counter.ts
  - This deploys Counter and verifies events and state using ethers v6 provider/queryFilter.

- Writing integration-like tests that need a specific network
  - For local EDR simulation with L1 semantics: use network.connect({ network: "hardhatMainnet", chainType: "l1" }) and then deploy/interact.
  - For OP semantics: use network "hardhatOp" with chainType: "op".
  - For Sepolia or your own RPC: set env vars and use network.connect({ network: "sepolia", chainType: "l1" }). Consider forking if needed (configure in hardhat.config.ts as required).

3) Deployment (Ignition v3) and scripts

- Programmatic deployments (preferred in this repo)
  - scripts/deploy.ts demonstrates Hardhat v3 + Ignition v3 programmatic API:

    import hre from "hardhat";
    import TokenFactoryModule from "../ignition/modules/TokenFactory.js";
    import TokenFaucetModule from "../ignition/modules/TokenFaucet.js";

    async function main() {
      const connection = await hre.network.connect();
      const { factory } = await connection.ignition.deploy(TokenFactoryModule);
      const { faucet } = await connection.ignition.deploy(TokenFaucetModule);
      const factoryAddress = await factory.getAddress();
      const faucetAddress = await faucet.getAddress();
      console.log(`TokenFactory deployed to: ${factoryAddress}`);
      console.log(`MultiTokenFaucet deployed to: ${faucetAddress}`);
    }

    main().catch(console.error);

  - Run (choose a network or the default EDR):
    - Default simulated: npx hardhat run scripts/deploy.ts
    - Sepolia (requires env vars): npx hardhat run --network sepolia scripts/deploy.ts

- Ignition modules
  - ignition/modules/TokenFactory.ts and TokenFaucet.ts define buildModule wrappers for contracts TokenFactory and TokenFaucet. These can also be used via the Ignition CLI if desired:
    - npx hardhat ignition deploy ignition/modules/TokenFactory.ts --network sepolia

- Note on scripts/test/send-op-tx.ts
  - This script currently references an undefined variable (const { tokenFactory } = deployed) and appears to be a WIP. Fix before use (capture the return of connection.ignition.deploy and destructure from that result), or avoid running it as-is.

4) Additional development information / conventions

- Solidity and libraries
  - Solidity version 0.8.25. Production profile enables optimizer with 200 runs.
  - OpenZeppelin contracts ^5.4 are available. Adhere to OZ 5.x upgrade notes (e.g., Ownable constructor changes).

- Ethers v6 specifics
  - Use BigInt for numeric values (1n, 10n). Avoid mixing with Number.
  - Contract deployment uses ethers.deployContract("Name", [args?]). getAddress() returns a promise.
  - queryFilter in v6 takes (filter, fromBlock, toBlock), returns events with BigInt args.

- Hardhat v3 connection API
  - documentation url https://hardhat.org/ignition/docs/guides/creating-modules 
  - Prefer acquiring the connection explicitly in tests/scripts: const connection = await hre.network.connect({ network: "...", chainType: "..." }).
  - In tests you can also destructure tools at module top: const { ethers } = await network.connect();

- Types and TypeChain
  - After compile, import types from hardhat-sandbox/types for strongly-typed contract factories and instances.

- Verification
  - @nomicfoundation/hardhat-verify is installed. To verify on Etherscan-like explorers, set ETHERSCAN_API_KEY and use npx hardhat verify --network sepolia <address> [constructor args]. Ensure the build profile used for deployment matches the verification (optimizer settings).

- Environment hygiene
  - Keep private keys in .env; do not commit .env.
  - When switching networks, verify env variables match the target network.

- Known pitfalls
  - Node < 22 will fail when running Hardhat v3 commands (toReversed not found). Always switch to Node 22+ before running compile/test/deploy.
  - scripts/test/send-op-tx.ts is incomplete as noted above.

Appendix: Quickstart

1) Ensure Node 22+ (nvm use 22)
2) cd hardhat-sandbox && npm ci
3) Create .env with required vars (if deploying to remote networks)
4) Compile: npx hardhat compile (or HARDHAT_PROFILE=production npx hardhat compile)
5) Run tests: npx hardhat test (or npx hardhat test test/Counter.ts)
6) Deploy locally: npx hardhat run scripts/deploy.ts
7) Deploy to Sepolia: npx hardhat run --network sepolia scripts/deploy.ts
