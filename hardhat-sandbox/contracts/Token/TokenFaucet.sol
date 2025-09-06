// SPDX-License-Identifier: MIT
pragma solidity 0.8.25;

import "@openzeppelin/contracts/token/ERC20/IERC20.sol";
import "@openzeppelin/contracts/access/Ownable.sol";
import "@openzeppelin/contracts/utils/ReentrancyGuard.sol";
import "@openzeppelin/contracts/token/ERC20/extensions/IERC20Metadata.sol";

/// @title Multi-token ERC20 Faucet
/// @notice Dispenses multiple ERC20 tokens from a single faucet contract
/// @dev Supports owner-configured tokens, deposits of supported tokens, and token requests with cooldown
contract MultiTokenFaucet is Ownable, ReentrancyGuard {
    /// @notice Structure to store token configuration
    struct TokenInfo {
        uint dripAmount;   // Amount of tokens to dispense per request
        uint cooldown;     // Seconds between requests for a user
    }

    /// @notice Mapping of token address to its configuration
    mapping(address => TokenInfo) public tokenData;
    /// @notice Mapping of token address to user address to last request timestamp
    mapping(address => mapping(address => uint)) public lastRequest;

    /// @notice Emitted when tokens are successfully requested
    event TokensRequested(address indexed user, address indexed token, uint amount);
    /// @notice Emitted when tokens are deposited into the faucet
    event TokenDeposited(address indexed token, address indexed depositor, uint amount);
    /// @notice Emitted when the faucet's balance for a token is low
    event LowBalance(address indexed token, uint balance);

    constructor() Ownable(msg.sender) {}

    /// @notice Add or update a token in the faucet
    /// @param token The ERC20 token address
    /// @param dripAmount The amount of tokens to dispense per request
    /// @param cooldownSeconds The cooldown period between requests
    function setToken(
        address token,
        uint dripAmount,
        uint cooldownSeconds
    ) external onlyOwner {
        require(token != address(0), "Invalid token address");
        require(token.code.length > 0, "Token must be a contract");
        require(dripAmount > 0, "Drip amount must be greater than 0");
        require(cooldownSeconds > 0, "Cooldown must be greater than 0");
        require(IERC20Metadata(token).decimals() <= 18, "Unsupported decimals");

        tokenData[token] = TokenInfo({
            dripAmount: dripAmount,
            cooldown: cooldownSeconds
        });
    }

    /// @notice Check if a token is supported by the faucet
    /// @param token The ERC20 token address
    /// @return True if the token is supported, false otherwise
    function isTokenSupported(address token) public view returns (bool) {
        return tokenData[token].dripAmount > 0;
    }

    /// @notice Check the faucet's balance for a token
    /// @param token The ERC20 token address
    /// @return The faucet's balance of the token
    function getFaucetBalance(address token) external view returns (uint) {
        return IERC20(token).balanceOf(address(this));
    }

    /// @notice Deposit tokens into the faucet
    /// @param token The ERC20 token address
    /// @param amount The amount of tokens to deposit
    /// @dev Caller must approve the faucet to spend the tokens
    function depositTokens(address token, uint amount) public {
        require(isTokenSupported(token), "Token not supported");
        require(amount >= tokenData[token].dripAmount * 10, "Deposit too small");
        require(amount > 0, "Amount must be greater than 0");
        require(
            IERC20(token).transferFrom(msg.sender, address(this), amount),
            "Deposit failed"
        );
        emit TokenDeposited(token, msg.sender, amount);
    }

    /// @notice Request tokens from the faucet
    /// @param token The ERC20 token address
    /// @dev Reverts if token is not supported, cooldown is active, or faucet is empty
    function requestTokens(address token) external nonReentrant {
        TokenInfo memory info = tokenData[token];
        require(info.dripAmount > 0, "Token not supported");

        uint last = lastRequest[token][msg.sender];
        require(block.timestamp > last + info.cooldown, "Cooldown active");

        uint balance = IERC20(token).balanceOf(address(this));
        require(balance >= info.dripAmount, "Faucet empty");

        // Emit LowBalance event if balance is low after this request
        if (balance - info.dripAmount < info.dripAmount * 10) {
            emit LowBalance(token, balance - info.dripAmount);
        }

        lastRequest[token][msg.sender] = block.timestamp;

        bool success = IERC20(token).transfer(msg.sender, info.dripAmount);
        require(success, "Transfer failed");

        emit TokensRequested(msg.sender, token, info.dripAmount);
    }
}