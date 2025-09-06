// SPDX-License-Identifier: MIT
pragma solidity 0.8.25;

import "@openzeppelin/contracts/token/ERC20/ERC20.sol";
import "@openzeppelin/contracts/access/Ownable.sol";
import "@openzeppelin/contracts/utils/ReentrancyGuard.sol";

/// @title Multi-token ERC20 Faucet
/// @notice Dispenses multiple ERC20 tokens from a single faucet contract
contract MultiTokenFaucet is Ownable, ReentrancyGuard {
    constructor() Ownable(msg.sender) {}

    struct TokenInfo {
        uint dripAmount; // amount per request
        uint cooldown; // seconds between requests
    }

    // token address => token info
    mapping(address => TokenInfo) public tokenData;
    // token address => user => last request timestamp
    mapping(address => mapping(address => uint)) public lastRequest;

    event TokensRequested(
        address indexed user,
        address indexed token,
        uint amount
    );

    event TokenDeposited(
        address indexed token,
        address indexed depositor,
        uint amount
    );

    function setToken(
        address token,
        uint dripAmount,
        uint cooldownSeconds
    ) external onlyOwner {
        require(token != address(0), "Invalid token address");
        require(dripAmount > 0, "Drip amount must be greater than 0");
        require(cooldownSeconds > 0, "Cooldown must be greater than 0");
        require(token.code.length > 0, "Token must be a contract");
        require(IERC20(token).decimals() <= 18, "Unsupported decimals");
        tokenData[token] = TokenInfo({
            dripAmount: dripAmount,
            cooldown: cooldownSeconds
        });
    }

    function depositTokens(address token, uint amount) external {
        require(isTokenSupported(token), "Token not supported");
        require(amount > 0, "Amount must be greater than 0");
        require(
            IERC20(token).transferFrom(msg.sender, address(this), amount),
            "Deposit failed"
        );
        emit TokenDeposited(token, msg.sender, amount);
    }

    /// @notice Request a token from the faucet
    function requestTokens(address token) external nonReentrant {
        TokenInfo memory info = tokenData[token];
        require(info.dripAmount > 0, "Token not supported");

        uint last = lastRequest[token][msg.sender];
        require(block.timestamp - last >= info.cooldown, "Cooldown active");

        require(
            IERC20(token).balanceOf(address(this)) >= info.dripAmount,
            "Faucet empty"
        );

        lastRequest[token][msg.sender] = block.timestamp;

        bool success = IERC20(token).transfer(msg.sender, info.dripAmount);
        require(success, "Transfer failed");

        emit TokensRequested(msg.sender, token, info.dripAmount);
    }
}
