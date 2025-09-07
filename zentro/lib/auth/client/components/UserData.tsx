'use client'

import {useAutoConnect} from "@civic/auth-web3/wagmi";
import {useAccount, useBalance, useChainId} from "wagmi";
import {userHasWallet} from "@civic/auth-web3";
import {useUser} from "@civic/auth-web3/react";
import {formatUnits} from "viem";
import type {UseBalanceReturnType} from "wagmi";
import {mainnet, sepolia} from "wagmi/chains";
import {InlineLoader} from "@/components/ui/Loader";
import {NETWORK_TOKENS} from "@/lib/common/shared/constants/tokens";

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

                            <div className="mt-5">
                                <h3>Token Balances:</h3>

                                <div className="mb-2.5">
                                    <strong>Native Token:</strong>
                                    <p>ETH: {
                                        ethBalance?.data
                                            ? `${formatUnits(ethBalance.data.value, 18)} ${ethBalance.data.symbol}`
                                            : <InlineLoader text="Loading..." size="xs"/>
                                    }</p>
                                </div>

                                <div>
                                    <strong>ERC-20 Tokens
                                        ({chainId === mainnet.id ? 'Mainnet' : chainId === sepolia.id ? 'Sepolia' : `Chain ${chainId}`}):</strong>
                                    <div className="ml-5">
                                        {currentNetworkTokens.length === 0 ? (
                                            <p className="text-gray-500 italic">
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
                                    <p className="text-gray-500 italic">
                                        Loading token balances...
                                    </p>
                                )}

                                {(ethBalance.error || tokenBalances.some(({balance}) => balance.error)) && (
                                    <p className="text-red-500">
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