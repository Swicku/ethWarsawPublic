'use client'

import {useAutoConnect} from "@civic/auth-web3/wagmi";
import {useAccount, useBalance, useChainId} from "wagmi";
import {userHasWallet} from "@civic/auth-web3";
import {useUser} from "@civic/auth-web3/react";
import {formatUnits} from "viem";
import type {UseBalanceReturnType} from "wagmi";
import {mainnet, sepolia} from "wagmi/chains";

const NETWORK_TOKENS = {
    [mainnet.id]: [
        {
            address: '0xA0b86a33E6441D78cc2C9f16C0FCb5fA6A94C38d' as const,
            symbol: 'USDC',
            decimals: 6,
            name: 'USD Coin'
        },
        {
            address: '0xdAC17F958D2ee523a2206206994597C13D831ec7' as const,
            symbol: 'USDT',
            decimals: 6,
            name: 'Tether USD'
        },
        {
            address: '0x6B175474E89094C44Da98b954EedeAC495271d0F' as const,
            symbol: 'DAI',
            decimals: 18,
            name: 'Dai Stablecoin'
        },
        {
            address: '0x2260FAC5E5542a773Aa44fBCfeDf7C193bc2C599' as const,
            symbol: 'WBTC',
            decimals: 8,
            name: 'Wrapped Bitcoin'
        }
    ],
    [sepolia.id]: [
        {
            address: '0x1f9840a85d5aF5bf1D1762F925BDADdC4201F984' as const,
            symbol: 'UNI',
            decimals: 18,
            name: 'Uniswap Token'
        },
        {
            address: '0x779877A7B0D9E8603169DdbD7836e478b4624789' as const,
            symbol: 'LINK',
            decimals: 18,
            name: 'ChainLink Token'
        }
    ]
};

export const UserData = () => {
    const userContext = useUser();
    useAutoConnect();

    const {address} = useAccount();
    const chainId = useChainId();

    const ethBalance = useBalance({address});

    const currentNetworkTokens = NETWORK_TOKENS[chainId] || [];

    const token1Balance = useBalance({
        address,
        token: currentNetworkTokens[0]?.address,
        query: {enabled: !!currentNetworkTokens[0]}
    });

    const token2Balance = useBalance({
        address,
        token: currentNetworkTokens[1]?.address,
        query: {enabled: !!currentNetworkTokens[1]}
    });

    const token3Balance = useBalance({
        address,
        token: currentNetworkTokens[2]?.address,
        query: {enabled: !!currentNetworkTokens[2]}
    });

    const token4Balance = useBalance({
        address,
        token: currentNetworkTokens[3]?.address,
        query: {enabled: !!currentNetworkTokens[3]}
    });

    const tokenBalances = [
        {token: currentNetworkTokens[0], balance: token1Balance},
        {token: currentNetworkTokens[1], balance: token2Balance},
        {token: currentNetworkTokens[2], balance: token3Balance},
        {token: currentNetworkTokens[3], balance: token4Balance},
    ].filter(item => item.token);

    const formatTokenBalance = (balance: UseBalanceReturnType, decimals: number, symbol: string) => {
        if (!balance?.data) return "0";
        return `${formatUnits(balance.data.value, decimals)} ${symbol}`;
    };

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

                            <div style={{marginTop: '20px'}}>
                                <h3>Token Balances:</h3>

                                {/* Native ETH Balance */}
                                <div style={{marginBottom: '10px'}}>
                                    <strong>Native Token:</strong>
                                    <p>ETH: {
                                        ethBalance?.data
                                            ? `${formatUnits(ethBalance.data.value, 18)} ${ethBalance.data.symbol}`
                                            : "Loading..."
                                    }</p>
                                </div>

                                <div>
                                    <strong>ERC-20 Tokens
                                        ({chainId === mainnet.id ? 'Mainnet' : chainId === sepolia.id ? 'Sepolia' : `Chain ${chainId}`}):</strong>
                                    <div style={{marginLeft: '20px'}}>
                                        {currentNetworkTokens.length === 0 ? (
                                            <p style={{color: '#666', fontStyle: 'italic'}}>
                                                No tokens configured for this network
                                            </p>
                                        ) : (
                                            tokenBalances.map(({token, balance}) => (
                                                <p key={token.address}>
                                                    {token.symbol}: {formatTokenBalance(balance, token.decimals, token.symbol)}
                                                </p>
                                            ))
                                        )}
                                    </div>
                                </div>

                                {(ethBalance.isLoading || tokenBalances.some(({balance}) => balance.isLoading)) && (
                                    <p style={{color: '#666', fontStyle: 'italic'}}>
                                        Loading token balances...
                                    </p>
                                )}

                                {(ethBalance.error || tokenBalances.some(({balance}) => balance.error)) && (
                                    <p style={{color: 'red'}}>
                                        Error loading some token balances
                                        {chainId && !NETWORK_TOKENS[chainId] && (
                                            <span> (Network {chainId} not fully supported)</span>
                                        )}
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