'use client'

import {Card, CardContent, CardDescription, CardHeader, CardTitle} from "@/components/ui/Card";
import {PieChart} from "@/components/ui/PieChart";
import {TokenList} from "@/lib/common/client/components/TokenList";
import {ChartConfig} from "@/components/ui/Chart";
import {useAutoConnect} from "@civic/auth-web3/wagmi"
import {userHasWallet} from "@civic/auth-web3"
import {useUser} from "@civic/auth-web3/react"
import {formatUnits} from 'viem'
import {CenteredLoader, InlineLoader} from '@/components/ui/Loader'
import {useTokenBalances} from '@/lib/hooks/useTokenBalances'

const chartConfig = {
    bnvda: {
        label: "NVIDIA",
        color: "hsl(118, 69%, 50%)",
    },
    btsla: {
        label: "Tesla",
        color: "hsl(0, 84%, 60%)",
    },
    bmstr: {
        label: "MicroStrategy",
        color: "hsl(39, 85%, 59%)",
    },
    bcoin: {
        label: "Coinbase",
        color: "hsl(217, 91%, 60%)",
    },
    bcspx: {
        label: "S&P 500",
        color: "hsl(262, 83%, 58%)",
    },
    bmsft: {
        label: "Microsoft",
        color: "hsl(200, 98%, 39%)",
    },
    bgoogl: {
        label: "Google",
        color: "hsl(4, 90%, 58%)",
    },
    bgme: {
        label: "GameStop",
        color: "hsl(342, 75%, 48%)",
    },
} satisfies ChartConfig;

export default function PortfolioPage() {
    const userContext = useUser()
    useAutoConnect()
    
    const { tokenBalances, isLoading, hasError, address } = useTokenBalances()

    const createChartData = () => {
        if (!address || tokenBalances.length === 0) {
            return []
        }

        return tokenBalances
            .map(({token, balance}) => {
                const value = balance?.data ? parseFloat(formatUnits(balance.data.value, token.decimals)) : 0
                return {
                    name: token.symbol,
                    value: value,
                    fill: `var(--color-${token.symbol.toLowerCase()})`
                }
            })
            .filter(item => item.value > 0)
    }

    const chartData = createChartData()

    return (
        <div>
            <Card className="mx-auto max-w-md">
                <CardHeader>
                    <CardTitle>Portfolio Allocation</CardTitle>
                    <CardDescription>
                        {address
                            ? "Investment distribution based on your current token balances"
                            : "Connect wallet to view your portfolio allocation"
                        }
                    </CardDescription>
                </CardHeader>
                <CardContent>
                    {!userContext.user ? (
                        <div className="flex flex-col items-center justify-center py-8">
                            <InlineLoader/>
                        </div>
                    ) : !userHasWallet(userContext) ? (
                        <div className="flex flex-col items-center justify-center py-8">
                            <p className="text-muted-foreground mb-4">Create a wallet to view your portfolio</p>
                            <button
                                onClick={userContext.createWallet}
                                className="px-4 py-2 bg-primary text-primary-foreground rounded-md hover:bg-primary/90"
                            >
                                Create Wallet
                            </button>
                        </div>
                    ) : isLoading ? (
                        <CenteredLoader text="Loading portfolio data..." size="md"/>
                    ) : hasError ? (
                        <div className="flex flex-col items-center justify-center py-8">
                            <p className="text-red-500">Error loading portfolio data</p>
                            <p className="text-sm text-muted-foreground mt-2">
                                Please ensure you&apos;re connected to Sepolia network
                            </p>
                        </div>
                    ) : chartData.length === 0 ? (
                        <div className="flex flex-col items-center justify-center py-8">
                            <p className="text-muted-foreground">No tokens in your portfolio</p>
                            <p className="text-sm text-muted-foreground mt-2">
                                Use the faucet below to get some tokens
                            </p>
                        </div>
                    ) : (
                        <PieChart
                            data={chartData}
                            config={chartConfig}
                            size="default"
                            showLegend={true}
                        />
                    )}
                </CardContent>
            </Card>

            <div className="mt-8">
                <TokenList/>
            </div>
        </div>
    );
}