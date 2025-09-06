// SPDX-License-Identifier: MIT
pragma solidity 0.8.25;

import "./BusinessToken.sol";
import "@openzeppelin/contracts/access/Ownable.sol";

contract TokenFactory is Ownable {
    mapping(address => address[]) public tokens;
    
    event TokenCreated(address businessOwner, address indexed token);

    constructor() Ownable(msg.sender) {}

    function createToken(string memory name, string memory symbol) external onlyOwner {
        require(bytes(name).length > 0, "Name cannot be empty");
        require(bytes(symbol).length > 0, "Symbol cannot be empty");

        BusinessToken newToken = new BusinessToken(name, symbol);
        require(address(newToken) != address(0), "Token creation failed");

        newToken.transfer(owner(), newToken.totalSupply());

        tokens[owner()].push(address(newToken));
        
        emit TokenCreated(owner(), address(newToken));
    }

    function getTokenCount(address owner) external view returns (uint256) {
        require(owner != address(0), "Invalid owner address");
        return tokens[owner].length;
    }

    function getTokens(address owner) external view returns (address[] memory) {
        require(owner != address(0), "Invalid owner address");
        address[] memory userTokens = tokens[owner];
        return userTokens;
    }

    function getTokenDetails(
        address owner,
        uint256 index
    ) external view returns (string memory, string memory, uint256) {
        require(index < tokens[owner].length, "Invalid token index");
        BusinessToken token = BusinessToken(tokens[owner][index]);
        return token.getTokenDetails(owner);
    }
}