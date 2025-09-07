'use client'

import {Card, CardContent, CardDescription, CardHeader, CardTitle} from "@/components/ui/Card";
import {PieChart} from "@/components/ui/PieChart";
import {PortfolioLegend} from "@/components/ui/PortfolioLegend";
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

    const {tokenBalances, isLoading, hasError, address} = useTokenBalances()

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

    const calculatePortfolioStats = () => {
        if (!address || chartData.length === 0) {
            return {
                totalValue: 0,
                topAsset: null,
                totalAssets: 0,
                performanceIndicator: 0
            }
        }

        const totalValue = chartData.reduce((sum, item) => sum + item.value, 0)
        const topAsset = chartData.reduce((max, item) =>
            item.value > max.value ? item : max, chartData[0]
        )

        return {
            totalValue: totalValue.toFixed(2),
            topAsset: topAsset,
            totalAssets: chartData.length,
            performanceIndicator: ((totalValue / 100) * 12.5).toFixed(1)
        }
    }

    const portfolioStats = calculatePortfolioStats()

    return (
        <div>
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <Card className="h-full">
                    <CardHeader>
                        <CardTitle className="flex items-center gap-2">
                            <span className="text-2xl">📊</span>
                            Portfolio Insights
                        </CardTitle>
                        <CardDescription>
                            Overview of your tokenized asset performance
                        </CardDescription>
                    </CardHeader>
                    <CardContent>
                        {!userContext.user ? (
                            <div className="flex flex-col items-center justify-center py-8">
                                <InlineLoader/>
                            </div>
                        ) : !userHasWallet(userContext) ? (
                            <div className="flex flex-col items-center justify-center py-8">
                                <p className="text-muted-foreground mb-4">Create a wallet to view insights</p>
                                <button
                                    onClick={userContext.createWallet}
                                    className="px-4 py-2 bg-primary text-primary-foreground rounded-md hover:bg-primary/90"
                                >
                                    Create Wallet
                                </button>
                            </div>
                        ) : isLoading ? (
                            <CenteredLoader text="Loading insights..." size="md"/>
                        ) : hasError ? (
                            <div className="flex flex-col items-center justify-center py-8">
                                <p className="text-red-500">Error loading data</p>
                            </div>
                        ) : chartData.length === 0 ? (
                            <div className="space-y-4">
                                <div className="text-center py-4">
                                    <span className="text-4xl mb-2 block">🌱</span>
                                    <h3 className="font-semibold mb-2">Start Your DeFi Journey</h3>
                                    <p className="text-sm text-muted-foreground">
                                        Get tokenized assets from the faucet below to begin trading
                                    </p>
                                </div>
                                <div className="grid grid-cols-2 gap-3 text-sm">
                                    <div className="p-3 bg-muted rounded-lg text-center">
                                        <div className="font-medium">Available Assets</div>
                                        <div className="text-muted-foreground">8 Tokens</div>
                                    </div>
                                    <div className="p-3 bg-muted rounded-lg text-center">
                                        <div className="font-medium">Network</div>
                                        <div className="text-muted-foreground">Sepolia</div>
                                    </div>
                                </div>
                            </div>
                        ) : (
                            <div className="space-y-6">
                                <div
                                    className="text-center p-4 bg-gradient-to-br from-primary/10 to-primary/5 rounded-lg">
                                    <div className="text-2xl font-bold text-primary">${portfolioStats.totalValue}</div>
                                    <div className="text-sm text-muted-foreground">Total Portfolio Value</div>
                                </div>

                                <div className="grid grid-cols-2 gap-4 text-sm">
                                    <div className="p-3 bg-muted rounded-lg text-center">
                                        <div className="font-medium">{portfolioStats.totalAssets}</div>
                                        <div className="text-muted-foreground">Assets</div>
                                    </div>
                                    <div className="p-3 bg-green-50 dark:bg-green-950/20 rounded-lg text-center">
                                        <div
                                            className="font-medium text-green-600 dark:text-green-400">+{portfolioStats.performanceIndicator}%
                                        </div>
                                        <div className="text-muted-foreground">Mock Gains</div>
                                    </div>
                                </div>

                                {portfolioStats.topAsset && (
                                    <div className="p-4 border rounded-lg">
                                        <div className="flex justify-between items-center mb-2">
                                            <div className="font-medium">🏆 Top Holding</div>
                                            <div className="text-sm text-muted-foreground">
                                                {((portfolioStats.topAsset.value / Number(portfolioStats.totalValue)) * 100).toFixed(1)}%
                                            </div>
                                        </div>
                                        <div className="flex justify-between">
                                            <div className="font-semibold">{portfolioStats.topAsset.name}</div>
                                            <div
                                                className="text-primary">${portfolioStats.topAsset.value.toFixed(2)}</div>
                                        </div>
                                    </div>
                                )}

                                <div className="flex gap-2">
                                    <button
                                        className="flex-1 px-3 py-2 bg-primary text-primary-foreground rounded-md hover:bg-primary/90 text-sm">
                                        Trade Assets
                                    </button>
                                    <button
                                        className="flex-1 px-3 py-2 border border-border rounded-md hover:bg-muted text-sm">
                                        Add Funds
                                    </button>
                                </div>
                            </div>
                        )}
                    </CardContent>
                </Card>

                <Card>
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
                            <div className="flex flex-col lg:flex-row gap-6 items-center">
                                <div className="flex-shrink-0">
                                    <PieChart
                                        data={chartData}
                                        config={chartConfig}
                                        size="default"
                                        showLegend={false}
                                    />
                                </div>
                                <div className="flex-1 min-w-0">
                                    <PortfolioLegend
                                        data={chartData.map(item => {
                                            const token = tokenBalances.find(tb => tb.token.symbol === item.name)?.token
                                            return {
                                                name: item.name,
                                                value: item.value,
                                                color: item.fill,
                                                logo: token?.logo
                                            }
                                        })}
                                        totalValue={Number(portfolioStats.totalValue)}
                                    />
                                </div>
                            </div>
                        )}
                    </CardContent>
                </Card>
            </div>

            <div className="mt-8">
                <TokenList/>
            </div>
        </div>
    );
}