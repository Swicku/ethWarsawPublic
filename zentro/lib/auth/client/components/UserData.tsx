'use client'

import {useAutoConnect} from "@civic/auth-web3/wagmi";
import {useAccount, useBalance, useChainId} from "wagmi";
import {userHasWallet} from "@civic/auth-web3";
import {useUser} from "@civic/auth-web3/react";
import {formatUnits} from "viem";
import type {UseBalanceReturnType} from "wagmi";
import {mainnet, sepolia} from "wagmi/chains";
import {InlineLoader} from "@/components/ui/Loader";

const NETWORK_TOKENS = {
    [sepolia.id]: [
        {
            address: '0x6626D39c537BebeB44392B3389e5a8ddFfC488BE' as const,
            symbol: 'BNVDA',
            decimals: 18,
            name: 'NVIDIA'
        },
        {
            address: '0xDFe183D76aA967078bcE60AD1f1f9BF887756678' as const,
            symbol: 'BTSLA',
            decimals: 18,
            name: 'Tesla'
        },
        {
            address: '0xF3222a664D23f521063048843Db279a3C0c72d48' as const,
            symbol: 'BMSTR',
            decimals: 18,
            name: 'MicroStrategy'
        },
        {
            address: '0x79956C943EA2117eA578817b8A0a6a662a52781e' as const,
            symbol: 'BCOIN',
            decimals: 18,
            name: 'Coinbase'
        },
        {
            address: '0xDa61361C22ECc37336E09921920BC368e5bc1472' as const,
            symbol: 'BCSPX',
            decimals: 18,
            name: 'S&P 500'
        },
        {
            address: '0x9c00941CCB1cdd057B7856220eb00e4C3820BB50' as const,
            symbol: 'BMSFT',
            decimals: 18,
            name: 'Microsoft'
        },
        {
            address: '0x8426F7Cfc843f5Ffa3E25226Ee8899fddA1fcf7D' as const,
            symbol: 'BGOOGL',
            decimals: 18,
            name: 'Google'
        },
        {
            address: '0x31e161Ac5c2E6f7CbfffCeA716FF473129C21bbb' as const,
            symbol: 'BGME',
            decimals: 18,
            name: 'GameStop'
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
                                            : <InlineLoader text="Loading..." size="xs" />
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