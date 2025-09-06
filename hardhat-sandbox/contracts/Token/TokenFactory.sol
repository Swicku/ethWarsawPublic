// SPDX-License-Identifier: MIT
pragma solidity 0.8.25;

import "./BusinessToken.sol";
import "@openzeppelin/contracts/access/Ownable.sol";

/// @title Token Factory
/// @notice Allows the owner to create and track ERC20 BusinessToken contracts
/// @dev Only the contract owner can create new tokens
contract TokenFactory is Ownable {
    /// @notice Mapping of owner address to their created token addresses
    mapping(address => address[]) public tokens;
    
    /// @notice Array to track all addresses that have created tokens (for testing purposes)
    address[] public allOwners;
    
    /// @notice Mapping to check if an owner is already tracked
    mapping(address => bool) public isOwnerTracked;

    /// @notice Emitted when a new token is created
    event TokenCreated(address indexed businessOwner, address indexed token);

    constructor() Ownable(msg.sender) {}

    /// @notice Creates a new BusinessToken and transfers its total supply to the owner
    /// @param name The name of the new token
    /// @param symbol The symbol of the new token
    /// @dev Only callable by the contract owner
    function createToken(string memory name, string memory symbol) external onlyOwner {
        require(bytes(name).length > 0, "Name cannot be empty");
        require(bytes(symbol).length > 0, "Symbol cannot be empty");

        BusinessToken newToken = new BusinessToken(name, symbol);
        require(address(newToken) != address(0), "Token creation failed");

        // Transfer all supply to the contract owner
        newToken.transfer(owner(), newToken.totalSupply());

        // Track the token
        tokens[owner()].push(address(newToken));
        
        // Track the owner if not already tracked
        if (!isOwnerTracked[owner()]) {
            allOwners.push(owner());
            isOwnerTracked[owner()] = true;
        }

        emit TokenCreated(owner(), address(newToken));
    }

    /// @notice Gets the count of tokens created by an owner
    /// @param owner The address of the token creator
    /// @return Number of tokens created
    function getTokenCount(address owner) external view returns (uint256) {
        require(owner != address(0), "Invalid owner address");
        return tokens[owner].length;
    }

    /// @notice Retrieves the list of tokens created by an owner
    /// @param owner The address of the token creator
    /// @return Array of token addresses
    function getTokens(address owner) external view returns (address[] memory) {
        require(owner != address(0), "Invalid owner address");
        address[] memory userTokens = tokens[owner];
        return userTokens;
    }

    /// @notice Retrieves all addresses that have created tokens (for testing purposes)
    /// @return Array of all owner addresses
    function getAllOwners() external view returns (address[] memory) {
        return allOwners;
    }

    /// @notice Retrieves details of a specific token created by an owner
    /// @param owner The address of the token creator
    /// @param index The index of the token in the owner's token array
    /// @return name The token's name
    /// @return symbol The token's symbol
    /// @return balance The owner's balance of the token
    function getTokenDetails(
        address owner,
        uint256 index
    ) external view returns (string memory, string memory, uint256) {
        require(index < tokens[owner].length, "Invalid token index");
        BusinessToken token = BusinessToken(tokens[owner][index]);
        return token.getTokenDetails(owner);
    }
}