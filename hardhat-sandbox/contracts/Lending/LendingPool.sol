// SPDX-License-Identifier: MIT
pragma solidity 0.8.25;

import "@openzeppelin/contracts/token/ERC20/IERC20.sol";
import "@openzeppelin/contracts/token/ERC20/utils/SafeERC20.sol";
import "@openzeppelin/contracts/access/Ownable.sol";
import "@openzeppelin/contracts/utils/ReentrancyGuard.sol";
import "@openzeppelin/contracts/utils/Pausable.sol";
import "@openzeppelin/contracts/utils/math/Math.sol";

/// @title Lending Pool
/// @notice A state-of-the-art lending protocol for depositing, borrowing, and managing collateral
/// @dev Supports multiple tokens with dynamic interest rates and liquidation mechanisms
contract LendingPool is Ownable, ReentrancyGuard, Pausable {
    using SafeERC20 for IERC20;

    /// @notice Precision for calculations (1e18 = 100%)
    uint256 public constant PRECISION = 1e18;
    
    /// @notice Maximum loan-to-value ratio (80%)
    uint256 public constant MAX_LTV = 80e16; // 80%
    
    /// @notice Liquidation threshold (85%)
    uint256 public constant LIQUIDATION_THRESHOLD = 85e16; // 85%
    
    /// @notice Liquidation bonus for liquidators (5%)
    uint256 public constant LIQUIDATION_BONUS = 5e16; // 5%
    
    /// @notice Base interest rate (2% APR)
    uint256 public constant BASE_RATE = 2e16; // 2%
    
    /// @notice Optimal utilization rate (80%)
    uint256 public constant OPTIMAL_UTILIZATION = 80e16; // 80%
    
    /// @notice Maximum interest rate (100% APR)
    uint256 public constant MAX_RATE = 100e16; // 100%

    /// @notice Token market data
    struct Market {
        uint256 totalDeposits;      // Total deposits in this market
        uint256 totalBorrows;       // Total borrows in this market
        uint256 lastUpdateTime;     // Last time interest was accrued
        uint256 borrowIndex;        // Accumulated borrow interest index
        uint256 depositIndex;       // Accumulated deposit interest index
        bool isActive;              // Whether the market is active
        uint256 collateralFactor;   // Collateral factor for this token (0-100%)
        uint256 reserveFactor;      // Reserve factor (portion of interest going to reserves)
    }

    /// @notice User account data
    struct UserAccount {
        uint256 depositBalance;     // User's deposit balance (scaled by deposit index)
        uint256 borrowBalance;      // User's borrow balance (scaled by borrow index)
    }

    /// @notice Mapping of token address to market data
    mapping(address => Market) public markets;
    
    /// @notice Mapping of token => user => account data
    mapping(address => mapping(address => UserAccount)) public userAccounts;
    
    /// @notice List of all supported tokens
    address[] public supportedTokens;
    
    /// @notice Token prices (for demo purposes - in production would use oracle)
    mapping(address => uint256) public tokenPrices;
    
    /// @notice Protocol reserves accumulated from interest
    mapping(address => uint256) public reserves;

    /// @notice Events
    event MarketAdded(address indexed token, uint256 collateralFactor);
    event Deposit(address indexed user, address indexed token, uint256 amount);
    event Withdraw(address indexed user, address indexed token, uint256 amount);
    event Borrow(address indexed user, address indexed token, uint256 amount);
    event Repay(address indexed user, address indexed token, uint256 amount);
    event Liquidation(
        address indexed liquidator,
        address indexed borrower,
        address indexed collateralToken,
        address debtToken,
        uint256 debtAmount,
        uint256 collateralAmount
    );
    event InterestAccrued(address indexed token, uint256 borrowRate, uint256 depositRate);
    event ReserveWithdrawn(address indexed token, uint256 amount);
    event PriceUpdated(address indexed token, uint256 oldPrice, uint256 newPrice);
    event EmergencyPause();
    event EmergencyUnpause();

    constructor() Ownable(msg.sender) {}

    /// @notice Add a new token market
    /// @param token The token address
    /// @param collateralFactor The collateral factor (0-100%)
    /// @param initialPrice Initial price for the token (for demo)
    /// @param reserveFactor The reserve factor (0-100%)
    function addMarket(
        address token,
        uint256 collateralFactor,
        uint256 initialPrice,
        uint256 reserveFactor
    ) external onlyOwner {
        require(token != address(0), "Invalid token");
        require(collateralFactor <= PRECISION, "Invalid collateral factor");
        require(reserveFactor <= PRECISION, "Invalid reserve factor");
        require(initialPrice > 0, "Invalid price");
        require(!markets[token].isActive, "Market already exists");

        markets[token] = Market({
            totalDeposits: 0,
            totalBorrows: 0,
            lastUpdateTime: block.timestamp,
            borrowIndex: PRECISION,
            depositIndex: PRECISION,
            isActive: true,
            collateralFactor: collateralFactor,
            reserveFactor: reserveFactor
        });

        tokenPrices[token] = initialPrice;
        supportedTokens.push(token);

        emit MarketAdded(token, collateralFactor);
    }

    /// @notice Deposit tokens to earn interest
    /// @param token The token to deposit
    /// @param amount The amount to deposit
    function deposit(address token, uint256 amount) external nonReentrant whenNotPaused {
        require(markets[token].isActive, "Market not active");
        require(amount > 0, "Invalid amount");

        _accrueInterest(token);

        Market storage market = markets[token];
        UserAccount storage account = userAccounts[token][msg.sender];

        // Calculate current deposit balance
        uint256 currentBalance = _getDepositBalance(token, msg.sender);
        
        // Transfer tokens
        IERC20(token).safeTransferFrom(msg.sender, address(this), amount);
        
        // Update user account
        account.depositBalance = (currentBalance + amount) * PRECISION / market.depositIndex;
        
        // Update market totals (store as scaled shares)
        market.totalDeposits += amount * PRECISION / market.depositIndex;

        emit Deposit(msg.sender, token, amount);
    }

    /// @notice Withdraw deposited tokens
    /// @param token The token to withdraw
    /// @param amount The amount to withdraw
    function withdraw(address token, uint256 amount) external nonReentrant whenNotPaused {
        require(markets[token].isActive, "Market not active");
        require(amount > 0, "Invalid amount");

        _accrueInterest(token);

        uint256 currentBalance = _getDepositBalance(token, msg.sender);
        require(currentBalance >= amount, "Insufficient balance");

        // SIMULATE the resulting state without writing to storage
        bool isHealthy = _simulateWithdrawAndCheckHealth(token, msg.sender, amount);
        require(isHealthy, "Would become undercollateralized");

        // Only after health check passes, update storage
        Market storage market = markets[token];
        UserAccount storage account = userAccounts[token][msg.sender];
        
        account.depositBalance = (currentBalance - amount) * PRECISION / market.depositIndex;
        market.totalDeposits -= amount * PRECISION / market.depositIndex;

        // Transfer tokens
        IERC20(token).safeTransfer(msg.sender, amount);

        emit Withdraw(msg.sender, token, amount);
    }

    /// @notice Borrow tokens against collateral
    /// @param token The token to borrow
    /// @param amount The amount to borrow
    function borrow(address token, uint256 amount) external nonReentrant whenNotPaused {
        require(markets[token].isActive, "Market not active");
        require(amount > 0, "Invalid amount");
        require(IERC20(token).balanceOf(address(this)) >= amount, "Insufficient liquidity");

        _accrueInterest(token);

        // Check MAX_LTV limit before allowing borrow
        require(_canBorrow(msg.sender, token, amount), "Exceeds max LTV");

        // Only after health check passes, update storage
        Market storage market = markets[token];
        UserAccount storage account = userAccounts[token][msg.sender];
        uint256 currentBorrow = _getBorrowBalance(token, msg.sender);
        
        account.borrowBalance = (currentBorrow + amount) * PRECISION / market.borrowIndex;
        market.totalBorrows += amount * PRECISION / market.borrowIndex;

        // Transfer tokens
        IERC20(token).safeTransfer(msg.sender, amount);

        emit Borrow(msg.sender, token, amount);
    }

    /// @notice Repay borrowed tokens
    /// @param token The token to repay
    /// @param amount The amount to repay
    function repay(address token, uint256 amount) external nonReentrant whenNotPaused {
        require(markets[token].isActive, "Market not active");
        require(amount > 0, "Invalid amount");

        _accrueInterest(token);

        uint256 currentBorrow = _getBorrowBalance(token, msg.sender);
        uint256 repayAmount = Math.min(amount, currentBorrow);
        require(repayAmount > 0, "No debt to repay");

        Market storage market = markets[token];
        UserAccount storage account = userAccounts[token][msg.sender];

        // Transfer tokens
        IERC20(token).safeTransferFrom(msg.sender, address(this), repayAmount);

        // Update user account - ensure no underflow
        if (currentBorrow <= repayAmount) {
            account.borrowBalance = 0;
        } else {
            account.borrowBalance = (currentBorrow - repayAmount) * PRECISION / market.borrowIndex;
        }
        
        // Update market totals (use scaled shares)
        market.totalBorrows -= repayAmount * PRECISION / market.borrowIndex;

        emit Repay(msg.sender, token, repayAmount);
    }

    /// @notice Liquidate an undercollateralized position
    /// @param borrower The borrower to liquidate
    /// @param debtToken The token to repay
    /// @param collateralToken The collateral token to seize
    /// @param repayAmount The amount to repay
    function liquidate(
        address borrower,
        address debtToken,
        address collateralToken,
        uint256 repayAmount
    ) external nonReentrant whenNotPaused {
        require(borrower != msg.sender, "Cannot self-liquidate");
        require(markets[debtToken].isActive && markets[collateralToken].isActive, "Market not active");
        require(!_isAccountHealthy(borrower), "Account is healthy");

        _accrueInterest(debtToken);
        _accrueInterest(collateralToken);

        uint256 borrowBalance = _getBorrowBalance(debtToken, borrower);
        require(borrowBalance > 0, "No debt to liquidate");

        // Calculate maximum liquidation amount (50% of debt)
        uint256 maxLiquidation = borrowBalance / 2;
        uint256 actualRepay = Math.min(repayAmount, maxLiquidation);

        // Calculate collateral to seize
        uint256 collateralAmountToSeize = _calculateSeizeAmount(debtToken, collateralToken, actualRepay);
        uint256 collateralBalance = _getDepositBalance(collateralToken, borrower);
        require(collateralBalance >= collateralAmountToSeize, "Insufficient collateral");

        // Transfer debt token from liquidator
        IERC20(debtToken).safeTransferFrom(msg.sender, address(this), actualRepay);

        // Update borrower's debt
        UserAccount storage debtAccount = userAccounts[debtToken][borrower];
        debtAccount.borrowBalance = (borrowBalance - actualRepay) * PRECISION / markets[debtToken].borrowIndex;
        markets[debtToken].totalBorrows -= actualRepay * PRECISION / markets[debtToken].borrowIndex;

        // Update borrower's collateral
        UserAccount storage collateralAccount = userAccounts[collateralToken][borrower];
        collateralAccount.depositBalance = (collateralBalance - collateralAmountToSeize) * PRECISION / markets[collateralToken].depositIndex;
        markets[collateralToken].totalDeposits -= collateralAmountToSeize * PRECISION / markets[collateralToken].depositIndex;

        // Transfer collateral to liquidator
        IERC20(collateralToken).safeTransfer(msg.sender, collateralAmountToSeize);

        emit Liquidation(msg.sender, borrower, collateralToken, debtToken, actualRepay, collateralAmountToSeize);
    }

    /// @notice Accrue interest for a market
    /// @param token The token market to update
    function _accrueInterest(address token) internal {
        Market storage market = markets[token];
        uint256 timeDelta = block.timestamp - market.lastUpdateTime;
        
        if (timeDelta == 0) return;

        // Calculate utilization using interest-adjusted values
        uint256 currentDeposits = market.totalDeposits * market.depositIndex / PRECISION;
        uint256 currentBorrows = market.totalBorrows * market.borrowIndex / PRECISION;
        uint256 utilizationRate = currentDeposits == 0 ? 0 : 
            (currentBorrows * PRECISION) / currentDeposits;

        // Calculate borrow rate using interest rate model
        uint256 borrowRate = _calculateBorrowRate(utilizationRate);
        uint256 depositRate = borrowRate * utilizationRate / PRECISION;
        depositRate = depositRate * (PRECISION - market.reserveFactor) / PRECISION;

        // Update indices
        market.borrowIndex = market.borrowIndex + (market.borrowIndex * borrowRate * timeDelta) / (365 days * PRECISION);
        market.depositIndex = market.depositIndex + (market.depositIndex * depositRate * timeDelta) / (365 days * PRECISION);
        
        // Accumulate reserves from interest (use interest-adjusted borrows)
        uint256 reserveIncrease = (currentBorrows * borrowRate * timeDelta * market.reserveFactor) / (365 days * PRECISION);
        reserves[token] += reserveIncrease;
        
        market.lastUpdateTime = block.timestamp;

        emit InterestAccrued(token, borrowRate, depositRate);
    }

    /// @notice Calculate borrow rate based on utilization
    /// @param utilizationRate Current utilization rate
    /// @return Borrow rate per second
    function _calculateBorrowRate(uint256 utilizationRate) internal pure returns (uint256) {
        if (utilizationRate <= OPTIMAL_UTILIZATION) {
            // Below optimal: linear increase from base rate
            return BASE_RATE + (utilizationRate * BASE_RATE) / OPTIMAL_UTILIZATION;
        } else {
            // Above optimal: steep increase
            uint256 excessUtilization = utilizationRate - OPTIMAL_UTILIZATION;
            uint256 maxExcess = PRECISION - OPTIMAL_UTILIZATION;
            return BASE_RATE * 2 + (excessUtilization * (MAX_RATE - BASE_RATE * 2)) / maxExcess;
        }
    }

    /// @notice Calculate collateral to seize during liquidation
    /// @param debtToken The debt token being repaid
    /// @param collateralToken The collateral token being seized
    /// @param repayAmount The amount being repaid
    /// @return Amount of collateral to seize
    function _calculateSeizeAmount(
        address debtToken,
        address collateralToken,
        uint256 repayAmount
    ) internal view returns (uint256) {
        uint256 debtValue = repayAmount * tokenPrices[debtToken] / PRECISION;
        uint256 collateralPrice = tokenPrices[collateralToken];
        uint256 seizeValue = debtValue * (PRECISION + LIQUIDATION_BONUS) / PRECISION;
        return seizeValue * PRECISION / collateralPrice;
    }

    /// @notice Simulate withdraw and check if account would remain healthy
    /// @param token The token being withdrawn
    /// @param user The user withdrawing
    /// @param amount The amount to withdraw
    /// @return Whether account would remain healthy
    function _simulateWithdrawAndCheckHealth(
        address token,
        address user,
        uint256 amount
    ) internal view returns (bool) {
        uint256 currentBalance = _getDepositBalance(token, user);
        uint256 newBalance = currentBalance - amount;
        
        (uint256 totalCollateral, uint256 totalBorrow) = _getAccountLiquidityWithSimulation(
            user, token, newBalance, 0
        );
        
        if (totalBorrow == 0) return true;
        
        uint256 maxBorrowValue = totalCollateral * MAX_LTV / PRECISION;
        return maxBorrowValue >= totalBorrow;
    }

    /// @notice Simulate borrow and check if account would remain healthy
    /// @param token The token being borrowed
    /// @param user The user borrowing
    /// @param amount The amount to borrow
    /// @return Whether account would remain healthy
    function _simulateBorrowAndCheckHealth(
        address token,
        address user,
        uint256 amount
    ) internal view returns (bool) {
        uint256 currentBorrow = _getBorrowBalance(token, user);
        uint256 newBorrow = currentBorrow + amount;
        
        (uint256 totalCollateral, uint256 totalBorrow) = _getAccountLiquidityWithSimulation(
            user, token, 0, newBorrow
        );
        
        if (totalBorrow == 0) return true;
        
        uint256 collateralValue = totalCollateral * LIQUIDATION_THRESHOLD / PRECISION;
        return collateralValue >= totalBorrow;
    }

    /// @notice Check if account is healthy (above liquidation threshold)
    /// @param user The user to check
    /// @return Whether the account is healthy
    function _isAccountHealthy(address user) internal view returns (bool) {
        (uint256 totalCollateral, uint256 totalBorrow) = _getAccountLiquidity(user);
        
        if (totalBorrow == 0) return true;
        
        uint256 collateralValue = totalCollateral * LIQUIDATION_THRESHOLD / PRECISION;
        return collateralValue >= totalBorrow;
    }

    /// @notice Check if user can borrow amount without exceeding MAX_LTV
    /// @param user The user to check
    /// @param token The token to borrow
    /// @param amount The amount to borrow
    /// @return Whether the user can borrow this amount
    function _canBorrow(address user, address token, uint256 amount) internal view returns (bool) {
        uint256 currentBorrow = _getBorrowBalance(token, user);
        uint256 newBorrow = currentBorrow + amount;
        (uint256 totalCollateral, uint256 totalBorrow) = _getAccountLiquidityWithSimulation(
            user, token, 0, newBorrow
        );
        uint256 maxBorrowValue = totalCollateral * MAX_LTV / PRECISION;
        return maxBorrowValue >= totalBorrow;
    }

    /// @notice Get account liquidity with simulation for a specific token
    /// @param user The user to check
    /// @param simulateToken The token to simulate changes for
    /// @param simulateDeposit The new deposit balance for simulation token (0 = use current)
    /// @param simulateBorrow The new borrow balance for simulation token (0 = use current)
    /// @return totalCollateral Total collateral value
    /// @return totalBorrow Total borrow value
    function _getAccountLiquidityWithSimulation(
        address user,
        address simulateToken,
        uint256 simulateDeposit,
        uint256 simulateBorrow
    ) internal view returns (uint256 totalCollateral, uint256 totalBorrow) {
        for (uint256 i = 0; i < supportedTokens.length; i++) {
            address token = supportedTokens[i];
            Market storage market = markets[token];
            
            // Calculate deposit value (use simulation if this is the simulate token)
            uint256 deposits;
            if (token == simulateToken) {
                deposits = simulateDeposit;
            } else {
                deposits = _getDepositBalance(token, user);
            }
            
            if (deposits > 0) {
                uint256 collateralValue = deposits * tokenPrices[token] * market.collateralFactor / (PRECISION * PRECISION);
                totalCollateral += collateralValue;
            }
            
            // Calculate borrow value (use simulation if this is the simulate token)
            uint256 borrows;
            if (token == simulateToken) {
                borrows = simulateBorrow;
            } else {
                borrows = _getBorrowBalance(token, user);
            }
            
            if (borrows > 0) {
                uint256 borrowValue = borrows * tokenPrices[token] / PRECISION;
                totalBorrow += borrowValue;
            }
        }
    }

    /// @notice Get account liquidity
    /// @param user The user to check
    /// @return totalCollateral Total collateral value
    /// @return totalBorrow Total borrow value
    function _getAccountLiquidity(address user) internal view returns (uint256 totalCollateral, uint256 totalBorrow) {
        for (uint256 i = 0; i < supportedTokens.length; i++) {
            address token = supportedTokens[i];
            Market storage market = markets[token];
            
            // Calculate deposit value
            uint256 deposits = _getDepositBalance(token, user);
            if (deposits > 0) {
                uint256 collateralValue = deposits * tokenPrices[token] * market.collateralFactor / (PRECISION * PRECISION);
                totalCollateral += collateralValue;
            }
            
            // Calculate borrow value
            uint256 borrows = _getBorrowBalance(token, user);
            if (borrows > 0) {
                uint256 borrowValue = borrows * tokenPrices[token] / PRECISION;
                totalBorrow += borrowValue;
            }
        }
    }

    /// @notice Get user's current deposit balance
    /// @param token The token
    /// @param user The user
    /// @return Current deposit balance
    function _getDepositBalance(address token, address user) internal view returns (uint256) {
        UserAccount storage account = userAccounts[token][user];
        if (account.depositBalance == 0) return 0;
        
        return account.depositBalance * markets[token].depositIndex / PRECISION;
    }

    /// @notice Get user's current borrow balance
    /// @param token The token
    /// @param user The user
    /// @return Current borrow balance
    function _getBorrowBalance(address token, address user) internal view returns (uint256) {
        UserAccount storage account = userAccounts[token][user];
        if (account.borrowBalance == 0) return 0;
        
        return account.borrowBalance * markets[token].borrowIndex / PRECISION;
    }

    /// @notice Get user's deposit balance (external view)
    /// @param token The token
    /// @param user The user
    /// @return Current deposit balance
    function getDepositBalance(address token, address user) external view returns (uint256) {
        return _getDepositBalance(token, user);
    }

    /// @notice Get user's borrow balance (external view)
    /// @param token The token
    /// @param user The user
    /// @return Current borrow balance
    function getBorrowBalance(address token, address user) external view returns (uint256) {
        return _getBorrowBalance(token, user);
    }

    /// @notice Get account health factor
    /// @param user The user
    /// @return Health factor (1e18 = 100%, <1e18 = liquidatable)
    function getHealthFactor(address user) external view returns (uint256) {
        (uint256 totalCollateral, uint256 totalBorrow) = _getAccountLiquidity(user);
        
        if (totalBorrow == 0) return type(uint256).max;
        
        uint256 collateralValue = totalCollateral * LIQUIDATION_THRESHOLD / PRECISION;
        return collateralValue * PRECISION / totalBorrow;
    }

    /// @notice Emergency pause all operations
    function emergencyPause() external onlyOwner {
        _pause();
        emit EmergencyPause();
    }
    
    /// @notice Unpause all operations
    function unpause() external onlyOwner {
        _unpause();
        emit EmergencyUnpause();
    }
    
    /// @notice Withdraw protocol reserves
    /// @param token The token to withdraw reserves for
    /// @param amount The amount to withdraw
    function withdrawReserves(address token, uint256 amount) external onlyOwner {
        require(amount <= reserves[token], "Insufficient reserves");
        require(markets[token].isActive, "Market not active");
        
        reserves[token] -= amount;
        IERC20(token).safeTransfer(owner(), amount);
        
        emit ReserveWithdrawn(token, amount);
    }

    /// @notice Update token price (for demo - in production would use oracle)
    /// @param token The token
    /// @param price The new price
    function updatePrice(address token, uint256 price) external onlyOwner {
        require(markets[token].isActive, "Market not active");
        require(price > 0, "Invalid price");
        
        uint256 oldPrice = tokenPrices[token];
        tokenPrices[token] = price;
        
        emit PriceUpdated(token, oldPrice, price);
    }

    /// @notice Get market information
    /// @param token The token
    /// @return Market data
    function getMarket(address token) external view returns (Market memory) {
        return markets[token];
    }

    /// @notice Get supported tokens list
    /// @return Array of supported token addresses
    function getSupportedTokens() external view returns (address[] memory) {
        return supportedTokens;
    }
}