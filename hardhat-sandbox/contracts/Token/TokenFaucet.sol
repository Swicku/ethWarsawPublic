// SPDX-License-Identifier: MIT
pragma solidity 0.8.25;

import "@openzeppelin/contracts/token/ERC20/IERC20.sol";
import "@openzeppelin/contracts/token/ERC20/utils/SafeERC20.sol";
import "@openzeppelin/contracts/access/Ownable.sol";
import "@openzeppelin/contracts/utils/ReentrancyGuard.sol";
import "@openzeppelin/contracts/token/ERC20/extensions/IERC20Metadata.sol";

contract TokenFaucet is Ownable, ReentrancyGuard {
    using SafeERC20 for IERC20;
    struct TokenInfo {
        uint dripAmount;
        uint cooldown;
    }

    mapping(address => TokenInfo) public tokenData;
    mapping(address => mapping(address => uint)) public lastRequest;

    event TokensRequested(address user, address indexed token, uint amount);
    event TokenDeposited(address token, address indexed depositor, uint amount);
    event LowBalance(address token, uint balance);

    constructor() Ownable(msg.sender) {}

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

    function isTokenSupported(address token) public view returns (bool) {
        return tokenData[token].dripAmount > 0;
    }

    function getFaucetBalance(address token) external view returns (uint) {
        return IERC20(token).balanceOf(address(this));
    }

    function depositTokens(address token, uint amount) public {
        require(isTokenSupported(token), "Token not supported");
        require(amount >= tokenData[token].dripAmount * 10, "Deposit too small");
        require(amount > 0, "Amount must be greater than 0");
        
        IERC20(token).safeTransferFrom(msg.sender, address(this), amount);
        emit TokenDeposited(token, msg.sender, amount);
    }

    function requestTokens(address token) external nonReentrant {
        TokenInfo memory info = tokenData[token];
        require(info.dripAmount > 0, "Token not supported");

        uint last = lastRequest[token][msg.sender];
        require(block.timestamp > last + info.cooldown, "Cooldown active");

        uint balance = IERC20(token).balanceOf(address(this));
        require(balance >= info.dripAmount, "Faucet empty");

        if (balance - info.dripAmount < info.dripAmount * 10) {
            emit LowBalance(token, balance - info.dripAmount);
        }

        lastRequest[token][msg.sender] = block.timestamp;

        IERC20(token).safeTransfer(msg.sender, info.dripAmount);

        emit TokensRequested(msg.sender, token, info.dripAmount);
    }
}