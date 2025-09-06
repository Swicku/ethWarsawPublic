'use client'

import {useAutoConnect} from "@civic/auth-web3/wagmi";
import {useAccount, useBalance} from "wagmi";
import {userHasWallet} from "@civic/auth-web3";
import {useUser} from "@civic/auth-web3/react";
import {formatUnits} from "viem";
import type {UseBalanceReturnType} from "wagmi";

// Popular ERC-20 token addresses on Ethereum mainnet
const DEFAULT_TOKENS = [
    {
        address: '0xA0b86a33E6441D78cc2C9f16C0FCB5fA6A94C38d' as const, // USDC
        symbol: 'USDC',
        decimals: 6,
        name: 'USD Coin'
    },
    {
        address: '0xdAC17F958D2ee523a2206206994597C13D831ec7' as const, // USDT
        symbol: 'USDT',
        decimals: 6,
        name: 'Tether USD'
    },
    {
        address: '0x6B175474E89094C44Da98b954EedeAC495271d0F' as const, // DAI
        symbol: 'DAI',
        decimals: 18,
        name: 'Dai Stablecoin'
    },
    {
        address: '0x2260FAC5E5542a773Aa44fBCfeDf7C193bc2C599' as const, // WBTC
        symbol: 'WBTC',
        decimals: 8,
        name: 'Wrapped Bitcoin'
    }
];

export const UserData = () => {
    const userContext = useUser();
    useAutoConnect();

    const {address} = useAccount();
    
    // Get native ETH balance
    const ethBalance = useBalance({address});
    
    // Get ERC-20 token balances
    const usdcBalance = useBalance({
        address,
        token: DEFAULT_TOKENS[0].address,
    });
    
    const usdtBalance = useBalance({
        address,
        token: DEFAULT_TOKENS[1].address,
    });
    
    const daiBalance = useBalance({
        address,
        token: DEFAULT_TOKENS[2].address,
    });
    
    const wbtcBalance = useBalance({
        address,
        token: DEFAULT_TOKENS[3].address,
    });

    const formatTokenBalance = (balance: UseBalanceReturnType, decimals: number, symbol: string) => {
        if (!balance?.data) return "0";
        return `${formatUnits(balance.data.value, decimals)} ${symbol}`;
    };

    console.log('Balances:', {
        eth: ethBalance.data,
        usdc: usdcBalance.data,
        usdt: usdtBalance.data,
        dai: daiBalance.data,
        wbtc: wbtcBalance.data
    });

    return (
        <>
            {userContext.user &&
                <div>
                    {!userHasWallet(userContext) &&
                        <p>
                            <button onClick={userContext.createWallet}>Create Wallet</button>
                        </p>
                    }
                    {userHasWallet(userContext) &&
                        <>
                            <p>Wallet address: {userContext.ethereum.address}</p>
                            
                            <div style={{ marginTop: '20px' }}>
                                <h3>Token Balances:</h3>
                                
                                {/* Native ETH Balance */}
                                <div style={{ marginBottom: '10px' }}>
                                    <strong>Native Token:</strong>
                                    <p>ETH: {
                                        ethBalance?.data
                                            ? `${formatUnits(ethBalance.data.value, 18)} ${ethBalance.data.symbol}`
                                            : "Loading..."
                                    }</p>
                                </div>
                                
                                {/* ERC-20 Token Balances */}
                                <div>
                                    <strong>ERC-20 Tokens:</strong>
                                    <div style={{ marginLeft: '20px' }}>
                                        <p>USDC: {formatTokenBalance(usdcBalance, 6, 'USDC')}</p>
                                        <p>USDT: {formatTokenBalance(usdtBalance, 6, 'USDT')}</p>
                                        <p>DAI: {formatTokenBalance(daiBalance, 18, 'DAI')}</p>
                                        <p>WBTC: {formatTokenBalance(wbtcBalance, 8, 'WBTC')}</p>
                                    </div>
                                </div>
                                
                                {/* Loading states */}
                                {(ethBalance.isLoading || usdcBalance.isLoading || usdtBalance.isLoading || 
                                  daiBalance.isLoading || wbtcBalance.isLoading) && (
                                    <p style={{ color: '#666', fontStyle: 'italic' }}>
                                        Loading token balances...
                                    </p>
                                )}
                                
                                {/* Error states */}
                                {(ethBalance.error || usdcBalance.error || usdtBalance.error || 
                                  daiBalance.error || wbtcBalance.error) && (
                                    <p style={{ color: 'red' }}>
                                        Error loading some token balances
                                    </p>
                                )}
                            </div>
                        </>
                    }
                </div>
            }
        </>
    )
}