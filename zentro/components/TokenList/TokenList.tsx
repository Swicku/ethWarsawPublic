'use client'

import {useBalance, useChainId} from 'wagmi'
import type {UseBalanceReturnType} from 'wagmi'
import {formatUnits} from 'viem'
import {useAutoConnect} from "@civic/auth-web3/wagmi"
import {userHasWallet} from "@civic/auth-web3"
import {useUser} from "@civic/auth-web3/react"
import {Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle} from '@/components/ui/Card'
import {Button} from '@/components/ui/Button'
import {useTokenFaucet} from '@/lib/hooks/useTokenFaucet'
import {Loader2, CheckCircle, XCircle} from 'lucide-react'
import {useEffect, useState} from 'react'

const NETWORK_TOKENS = {
    11155111: [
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
}

interface TokenItemProps {
    token: {
        address: string
        symbol: string
        decimals: number
        name: string
    }
}

const TokenItem = ({token}: TokenItemProps) => {
    const userContext = useUser()
    const {requestTokens, isPending, isSuccess, error} = useTokenFaucet()
    const [transactionStatus, setTransactionStatus] = useState<'idle' | 'pending' | 'success' | 'error'>('idle')
    const [statusMessage, setStatusMessage] = useState<string>('')

    const address = userHasWallet(userContext) ? userContext.ethereum.address : null
    const balance = useBalance({
        address,
        token: token.address as `0x${string}`,
        query: {enabled: !!address}
    })

    useEffect(() => {
        let timeoutId: NodeJS.Timeout | null = null

        if (isPending) {
            setTransactionStatus('pending')
            setStatusMessage('Processing transaction...')
        } else if (isSuccess) {
            setTransactionStatus('success')
            setStatusMessage('Tokens received successfully!')
            balance.refetch()
            timeoutId = setTimeout(() => {
                setTransactionStatus('idle')
                setStatusMessage('')
            }, 3000)
        } else if (error) {
            setTransactionStatus('error')
            setStatusMessage('Transaction failed. Please try again.')
            timeoutId = setTimeout(() => {
                setTransactionStatus('idle')
                setStatusMessage('')
            }, 5000)
        }

        return () => {
            if (timeoutId) {
                clearTimeout(timeoutId)
            }
        }
    }, [isPending, isSuccess, error, balance.refetch])

    const formatTokenBalance = (balance: UseBalanceReturnType, decimals: number, symbol: string) => {
        if (!balance?.data) return "0"
        return `${formatUnits(balance.data.value, decimals)} ${symbol}`
    }

    const handleFaucetRequest = async () => {
        if (transactionStatus === 'pending') return

        try {
            setTransactionStatus('pending')
            setStatusMessage('Initiating transaction...')
            await requestTokens(token.address)
        } catch (err) {
            console.error('Faucet request failed:', err)
            setTransactionStatus('error')
            setStatusMessage('Failed to initiate transaction.')
        }
    }

    return (
        <Card variant="elevated" size="default">
            <CardHeader>
                <CardTitle size="lg">{token.name}</CardTitle>
                <CardDescription>{token.symbol}</CardDescription>
            </CardHeader>
            <CardContent>
                <div className="space-y-2">
                    <div>
                        <p className="text-sm font-medium text-muted-foreground">Balance:</p>
                        <div className="flex items-center gap-2">
                            <p className="text-lg font-semibold">
                                {balance.isRefetching ? (
                                    <span className="flex items-center gap-2">
                                        <Loader2 className="h-4 w-4 animate-spin"/>
                                        Updating...
                                    </span>
                                ) : (
                                    formatTokenBalance(balance, token.decimals, token.symbol)
                                )}
                            </p>
                        </div>
                    </div>
                    <div>
                        <p className="text-sm font-medium text-muted-foreground">Contract Address:</p>
                        <p className="text-xs font-mono text-muted-foreground break-all">
                            {token.address}
                        </p>
                    </div>

                    {transactionStatus !== 'idle' && statusMessage && (
                        <div className={`flex items-center gap-2 p-2 rounded-md text-sm ${
                            transactionStatus === 'success' ? 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-300' :
                                transactionStatus === 'error' ? 'bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-300' :
                                    'bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-300'
                        }`}>
                            {transactionStatus === 'pending' && <Loader2 className="h-4 w-4 animate-spin"/>}
                            {transactionStatus === 'success' && <CheckCircle className="h-4 w-4"/>}
                            {transactionStatus === 'error' && <XCircle className="h-4 w-4"/>}
                            <span>{statusMessage}</span>
                        </div>
                    )}
                </div>
            </CardContent>
            <CardFooter justify="end">
                <Button
                    onClick={handleFaucetRequest}
                    disabled={transactionStatus === 'pending' || !address}
                    variant="default"
                    size="default"
                    className="min-w-[100px]"
                >
                    {transactionStatus === 'pending' ? (
                        <span className="flex items-center gap-2">
                            <Loader2 className="h-4 w-4 animate-spin"/>
                            Requesting...
                        </span>
                    ) : (
                        'Faucet'
                    )}
                </Button>
            </CardFooter>
        </Card>
    )
}

export const TokenList = () => {
    const userContext = useUser()
    useAutoConnect()
    const chainId = useChainId()

    const currentNetworkTokens = NETWORK_TOKENS[chainId as keyof typeof NETWORK_TOKENS] || []

    if (!userContext.user) {
        return (
            <div className="text-center p-6">
                <p className="text-muted-foreground">Please sign in to view tokens</p>
            </div>
        )
    }

    if (!userHasWallet(userContext)) {
        return (
            <div className="text-center p-6">
                <p className="text-muted-foreground mb-4">You need a wallet to view and manage tokens</p>
                <Button onClick={userContext.createWallet}>
                    Create Wallet
                </Button>
            </div>
        )
    }

    if (currentNetworkTokens.length === 0) {
        return (
            <div className="text-center p-6">
                <p className="text-muted-foreground">
                    No tokens available for chain {chainId}. Please switch to Sepolia network.
                </p>
            </div>
        )
    }

    return (
        <div className="space-y-6">
            <div>
                <h2 className="text-2xl font-bold mb-2">Token Portfolio</h2>
                <p className="text-muted-foreground">
                    Manage your token portfolio and request tokens from the faucet
                </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {currentNetworkTokens.map((token) => (
                    <TokenItem key={token.address} token={token}/>
                ))}
            </div>
        </div>
    )
}