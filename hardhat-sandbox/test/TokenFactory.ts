import { expect } from "chai";
import { network } from "hardhat";

const { ethers } = await network.connect();

describe("TokenFactory", function () {
  it("Should revert when getTokens is called with zero address", async function () {
    const factory = await ethers.deployContract("TokenFactory");
    
    await expect(factory.getTokens(ethers.ZeroAddress))
      .to.be.revertedWith("Invalid owner address");
  });

  it("Should return empty array for address with no tokens", async function () {
    const factory = await ethers.deployContract("TokenFactory");
    const [, addr1] = await ethers.getSigners();
    
    const tokens = await factory.getTokens(addr1.address);
    expect(tokens).to.deep.equal([]);
  });

  it("Should track all owners who create tokens", async function () {
    const factory = await ethers.deployContract("TokenFactory");
    
    // Initially no owners
    let allOwners = await factory.getAllOwners();
    expect(allOwners.length).to.equal(0);
    
    // Create some tokens
    await factory.createToken("Test Token 1", "TT1");
    await factory.createToken("Test Token 2", "TT2");
    
    // Should have one owner (the contract owner who created tokens)
    allOwners = await factory.getAllOwners();
    expect(allOwners.length).to.equal(1);
    expect(allOwners[0]).to.equal(await factory.owner());
  });

  it("Should return correct tokens for owner after creation", async function () {
    const factory = await ethers.deployContract("TokenFactory");
    const owner = await factory.owner();
    
    // Create tokens
    await factory.createToken("Test Token 1", "TT1");
    await factory.createToken("Test Token 2", "TT2");
    
    const tokens = await factory.getTokens(owner);
    expect(tokens.length).to.equal(2);
    
    // Verify tokens are valid addresses
    tokens.forEach(tokenAddress => {
      expect(ethers.isAddress(tokenAddress)).to.be.true;
      expect(tokenAddress).to.not.equal(ethers.ZeroAddress);
    });
  });

  it("Should not duplicate owner in allOwners array", async function () {
    const factory = await ethers.deployContract("TokenFactory");
    
    // Create multiple tokens by the same owner
    await factory.createToken("Test Token 1", "TT1");
    await factory.createToken("Test Token 2", "TT2");
    await factory.createToken("Test Token 3", "TT3");
    
    // Should still have only one owner
    const allOwners = await factory.getAllOwners();
    expect(allOwners.length).to.equal(1);
    expect(allOwners[0]).to.equal(await factory.owner());
  });
});