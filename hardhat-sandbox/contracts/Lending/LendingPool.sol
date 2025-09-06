// SPDX-License-Identifier: MIT
pragma solidity 0.8.25;

import "@openzeppelin/contracts/token/ERC20/IERC20.sol";
import "@openzeppelin/contracts/token/ERC20/utils/SafeERC20.sol";
import "@openzeppelin/contracts/access/Ownable.sol";
import "@openzeppelin/contracts/utils/ReentrancyGuard.sol";
import "@openzeppelin/contracts/utils/Pausable.sol";
import "@openzeppelin/contracts/utils/math/Math.sol";

contract LendingPool is Ownable, ReentrancyGuard, Pausable {
    using SafeERC20 for IERC20;

    uint256 public constant PRECISION = 1e18;
    
    uint256 public constant MAX_LTV = 80e16; // 80%
    
    uint256 public constant LIQUIDATION_THRESHOLD = 85e16; // 85%
    
    uint256 public constant LIQUIDATION_BONUS = 5e16; // 5%
    
    uint256 public constant BASE_RATE = 2e16; // 2%
    
    uint256 public constant OPTIMAL_UTILIZATION = 80e16; // 80%
    
    uint256 public constant MAX_RATE = 100e16; // 100%

    struct Market {
        uint256 totalDeposits;      
        uint256 totalBorrows;       
        uint256 lastUpdateTime;   
        uint256 borrowIndex;        
        uint256 depositIndex;     
        bool isActive;              
        uint256 collateralFactor;   
        uint256 reserveFactor;     
    }

    struct UserAccount {
        uint256 depositBalance;
        uint256 borrowBalance;
    }

    mapping(address => Market) public markets;
    
    mapping(address => mapping(address => UserAccount)) public userAccounts;
    
    address[] public supportedTokens;
    
    mapping(address => uint256) public tokenPrices;
    
    mapping(address => uint256) public reserves;

    /// @notice Events
    event MarketAdded(address token, uint256 collateralFactor);
    event Deposit(address user, address token, uint256 amount);
    event Withdraw(address user, address token, uint256 amount);
    event Borrow(address user, address token, uint256 amount);
    event Repay(address user, address token, uint256 amount);
    event Liquidation(
        address liquidator,
        address borrower,
        address collateralToken,
        address debtToken,
        uint256 debtAmount,
        uint256 collateralAmount
    );
    event InterestAccrued(address token, uint256 borrowRate, uint256 depositRate);
    event ReserveWithdrawn(address token, uint256 amount);
    event PriceUpdated(address token, uint256 oldPrice, uint256 newPrice);
    event EmergencyPause();
    event EmergencyUnpause();

    constructor() Ownable(msg.sender) {}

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

    function deposit(address token, uint256 amount) external nonReentrant whenNotPaused {
        require(markets[token].isActive, "Market not active");
        require(amount > 0, "Invalid amount");

        _accrueInterest(token);

        Market storage market = markets[token];
        UserAccount storage account = userAccounts[token][msg.sender];

        uint256 currentBalance = _getDepositBalance(token, msg.sender);
        
        IERC20(token).safeTransferFrom(msg.sender, address(this), amount);
        
        account.depositBalance = (currentBalance + amount) * PRECISION / market.depositIndex;
        
        market.totalDeposits += amount * PRECISION / market.depositIndex;

        emit Deposit(msg.sender, token, amount);
    }

    function withdraw(address token, uint256 amount) external nonReentrant whenNotPaused {
        require(markets[token].isActive, "Market not active");
        require(amount > 0, "Invalid amount");

        _accrueInterest(token);

        uint256 currentBalance = _getDepositBalance(token, msg.sender);
        require(currentBalance >= amount, "Insufficient balance");

        bool isHealthy = _simulateWithdrawAndCheckHealth(token, msg.sender, amount);
        require(isHealthy, "Would become undercollateralized");

        Market storage market = markets[token];
        UserAccount storage account = userAccounts[token][msg.sender];
        
        account.depositBalance = (currentBalance - amount) * PRECISION / market.depositIndex;
        market.totalDeposits -= amount * PRECISION / market.depositIndex;

        IERC20(token).safeTransfer(msg.sender, amount);

        emit Withdraw(msg.sender, token, amount);
    }

    function borrow(address token, uint256 amount) external nonReentrant whenNotPaused {
        require(markets[token].isActive, "Market not active");
        require(amount > 0, "Invalid amount");
        require(IERC20(token).balanceOf(address(this)) >= amount, "Insufficient liquidity");

        _accrueInterest(token);

        require(_canBorrow(msg.sender, token, amount), "Exceeds max LTV");

        Market storage market = markets[token];
        UserAccount storage account = userAccounts[token][msg.sender];
        uint256 currentBorrow = _getBorrowBalance(token, msg.sender);
        
        account.borrowBalance = (currentBorrow + amount) * PRECISION / market.borrowIndex;
        market.totalBorrows += amount * PRECISION / market.borrowIndex;

        IERC20(token).safeTransfer(msg.sender, amount);

        emit Borrow(msg.sender, token, amount);
    }

    function repay(address token, uint256 amount) external nonReentrant whenNotPaused {
        require(markets[token].isActive, "Market not active");
        require(amount > 0, "Invalid amount");

        _accrueInterest(token);

        uint256 currentBorrow = _getBorrowBalance(token, msg.sender);
        uint256 repayAmount = Math.min(amount, currentBorrow);
        require(repayAmount > 0, "No debt to repay");

        Market storage market = markets[token];
        UserAccount storage account = userAccounts[token][msg.sender];

        IERC20(token).safeTransferFrom(msg.sender, address(this), repayAmount);

        if (currentBorrow <= repayAmount) {
            account.borrowBalance = 0;
        } else {
            account.borrowBalance = (currentBorrow - repayAmount) * PRECISION / market.borrowIndex;
        }
        
        market.totalBorrows -= repayAmount * PRECISION / market.borrowIndex;

        emit Repay(msg.sender, token, repayAmount);
    }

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

        uint256 maxLiquidation = borrowBalance / 2;
        uint256 actualRepay = Math.min(repayAmount, maxLiquidation);

        uint256 collateralAmountToSeize = _calculateSeizeAmount(debtToken, collateralToken, actualRepay);
        uint256 collateralBalance = _getDepositBalance(collateralToken, borrower);
        require(collateralBalance >= collateralAmountToSeize, "Insufficient collateral");

        IERC20(debtToken).safeTransferFrom(msg.sender, address(this), actualRepay);

        UserAccount storage debtAccount = userAccounts[debtToken][borrower];
        debtAccount.borrowBalance = (borrowBalance - actualRepay) * PRECISION / markets[debtToken].borrowIndex;
        markets[debtToken].totalBorrows -= actualRepay * PRECISION / markets[debtToken].borrowIndex;

        UserAccount storage collateralAccount = userAccounts[collateralToken][borrower];
        collateralAccount.depositBalance = (collateralBalance - collateralAmountToSeize) * PRECISION / markets[collateralToken].depositIndex;
        markets[collateralToken].totalDeposits -= collateralAmountToSeize * PRECISION / markets[collateralToken].depositIndex;

        IERC20(collateralToken).safeTransfer(msg.sender, collateralAmountToSeize);

        emit Liquidation(msg.sender, borrower, collateralToken, debtToken, actualRepay, collateralAmountToSeize);
    }

    function _accrueInterest(address token) internal {
        Market storage market = markets[token];
        uint256 timeDelta = block.timestamp - market.lastUpdateTime;
        
        if (timeDelta == 0) return;

        uint256 currentDeposits = market.totalDeposits * market.depositIndex / PRECISION;
        uint256 currentBorrows = market.totalBorrows * market.borrowIndex / PRECISION;
        uint256 utilizationRate = currentDeposits == 0 ? 0 : 
            (currentBorrows * PRECISION) / currentDeposits;

        uint256 borrowRate = _calculateBorrowRate(utilizationRate);
        uint256 depositRate = borrowRate * utilizationRate / PRECISION;
        depositRate = depositRate * (PRECISION - market.reserveFactor) / PRECISION;

        market.borrowIndex = market.borrowIndex + (market.borrowIndex * borrowRate * timeDelta) / (365 days * PRECISION);
        market.depositIndex = market.depositIndex + (market.depositIndex * depositRate * timeDelta) / (365 days * PRECISION);
        
        uint256 reserveIncrease = (currentBorrows * borrowRate * timeDelta * market.reserveFactor) / (365 days * PRECISION);
        reserves[token] += reserveIncrease;
        
        market.lastUpdateTime = block.timestamp;

        emit InterestAccrued(token, borrowRate, depositRate);
    }

    function _calculateBorrowRate(uint256 utilizationRate) internal pure returns (uint256) {
        if (utilizationRate <= OPTIMAL_UTILIZATION) {
            return BASE_RATE + (utilizationRate * BASE_RATE) / OPTIMAL_UTILIZATION;
        } else {
            uint256 excessUtilization = utilizationRate - OPTIMAL_UTILIZATION;
            uint256 maxExcess = PRECISION - OPTIMAL_UTILIZATION;
            return BASE_RATE * 2 + (excessUtilization * (MAX_RATE - BASE_RATE * 2)) / maxExcess;
        }
    }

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

    function _isAccountHealthy(address user) internal view returns (bool) {
        (uint256 totalCollateral, uint256 totalBorrow) = _getAccountLiquidity(user);
        
        if (totalBorrow == 0) return true;
        
        uint256 collateralValue = totalCollateral * LIQUIDATION_THRESHOLD / PRECISION;
        return collateralValue >= totalBorrow;
    }

    function _canBorrow(address user, address token, uint256 amount) internal view returns (bool) {
        uint256 currentBorrow = _getBorrowBalance(token, user);
        uint256 newBorrow = currentBorrow + amount;
        (uint256 totalCollateral, uint256 totalBorrow) = _getAccountLiquidityWithSimulation(
            user, token, 0, newBorrow
        );
        uint256 maxBorrowValue = totalCollateral * MAX_LTV / PRECISION;
        return maxBorrowValue >= totalBorrow;
    }

    function _getAccountLiquidityWithSimulation(
        address user,
        address simulateToken,
        uint256 simulateDeposit,
        uint256 simulateBorrow
    ) internal view returns (uint256 totalCollateral, uint256 totalBorrow) {
        for (uint256 i = 0; i < supportedTokens.length; i++) {
            address token = supportedTokens[i];
            Market storage market = markets[token];
            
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

    function _getAccountLiquidity(address user) internal view returns (uint256 totalCollateral, uint256 totalBorrow) {
        for (uint256 i = 0; i < supportedTokens.length; i++) {
            address token = supportedTokens[i];
            Market storage market = markets[token];
            
            uint256 deposits = _getDepositBalance(token, user);
            if (deposits > 0) {
                uint256 collateralValue = deposits * tokenPrices[token] * market.collateralFactor / (PRECISION * PRECISION);
                totalCollateral += collateralValue;
            }
            
            uint256 borrows = _getBorrowBalance(token, user);
            if (borrows > 0) {
                uint256 borrowValue = borrows * tokenPrices[token] / PRECISION;
                totalBorrow += borrowValue;
            }
        }
    }

    function _getDepositBalance(address token, address user) internal view returns (uint256) {
        UserAccount storage account = userAccounts[token][user];
        if (account.depositBalance == 0) return 0;
        
        return account.depositBalance * markets[token].depositIndex / PRECISION;
    }

    function _getBorrowBalance(address token, address user) internal view returns (uint256) {
        UserAccount storage account = userAccounts[token][user];
        if (account.borrowBalance == 0) return 0;
        
        return account.borrowBalance * markets[token].borrowIndex / PRECISION;
    }

    function getDepositBalance(address token, address user) external view returns (uint256) {
        return _getDepositBalance(token, user);
    }

    function getBorrowBalance(address token, address user) external view returns (uint256) {
        return _getBorrowBalance(token, user);
    }

    function getHealthFactor(address user) external view returns (uint256) {
        (uint256 totalCollateral, uint256 totalBorrow) = _getAccountLiquidity(user);
        
        if (totalBorrow == 0) return type(uint256).max;
        
        uint256 collateralValue = totalCollateral * LIQUIDATION_THRESHOLD / PRECISION;
        return collateralValue * PRECISION / totalBorrow;
    }

    function emergencyPause() external onlyOwner {
        _pause();
        emit EmergencyPause();
    }
    
    function unpause() external onlyOwner {
        _unpause();
        emit EmergencyUnpause();
    }
    
    function withdrawReserves(address token, uint256 amount) external onlyOwner {
        require(amount <= reserves[token], "Insufficient reserves");
        require(markets[token].isActive, "Market not active");
        
        reserves[token] -= amount;
        IERC20(token).safeTransfer(owner(), amount);
        
        emit ReserveWithdrawn(token, amount);
    }

    function updatePrice(address token, uint256 price) external onlyOwner {
        require(markets[token].isActive, "Market not active");
        require(price > 0, "Invalid price");
        
        uint256 oldPrice = tokenPrices[token];
        tokenPrices[token] = price;
        
        emit PriceUpdated(token, oldPrice, price);
    }

    function getMarket(address token) external view returns (Market memory) {
        return markets[token];
    }

    function getSupportedTokens() external view returns (address[] memory) {
        return supportedTokens;
    }
}