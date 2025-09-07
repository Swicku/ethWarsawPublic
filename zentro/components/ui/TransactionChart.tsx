'use client'

import * as React from 'react'
import {
    BarChart,
    Bar,
    LineChart,
    Line,
    PieChart,
    Pie,
    Cell,
    XAxis,
    YAxis,
    CartesianGrid,
    Tooltip,
    Legend,
    ResponsiveContainer
} from 'recharts'
import {useGolemDBTransactionLogger} from '@/lib/hooks/useGolemDBTransactionLogger'
import {TransactionData} from '@/lib/services/golemdb'
import {Card, CardContent, CardDescription, CardHeader, CardTitle} from '@/components/ui/Card'
import {Button} from '@/components/ui/Button'
import {TrendingUp, TrendingDown, DollarSign, Activity} from 'lucide-react'
import {CenteredLoader} from "@/components/ui/Loader";

const TRANSACTION_COLORS = {
    deposit: '#10b981',
    withdraw: '#f59e0b',
    borrow: '#ef4444',
    repay: '#3b82f6',
} as const

interface TransactionStatsData {
    name: string
    value: number
    color: string
}

interface TimeSeriesData {
    date: string
    deposits: number
    borrows: number
    repays: number
    withdraws: number
}

type ChartView = 'overview' | 'distribution' | 'timeline'

export function TransactionChart() {
    const {getUserTransactions, getUserStats, isConnected} = useGolemDBTransactionLogger()
    const [transactions, setTransactions] = React.useState<TransactionData[]>([])
    const [stats, setStats] = React.useState({
        totalDeposits: 0,
        totalBorrows: 0,
        totalRepays: 0,
        totalWithdraws: 0,
        totalVolume: 0
    })
    const [isLoading, setIsLoading] = React.useState(true)
    const [activeView, setActiveView] = React.useState<ChartView>('overview')

    React.useEffect(() => {
        const fetchData = async () => {
            if (!isConnected) {
                setIsLoading(false)
                return
            }

            setIsLoading(true)
            try {
                const [transactionData, statsData] = await Promise.all([
                    getUserTransactions(100),
                    getUserStats()
                ])

                setTransactions(transactionData)
                setStats(statsData)
            } catch (error) {
                console.error('Error fetching transaction data:', error)
            } finally {
                setIsLoading(false)
            }
        }

        fetchData()
    }, [getUserTransactions, getUserStats, isConnected])

    const pieData: TransactionStatsData[] = React.useMemo(() => {
        return [
            {name: 'Deposits', value: stats.totalDeposits, color: TRANSACTION_COLORS.deposit},
            {name: 'Borrows', value: stats.totalBorrows, color: TRANSACTION_COLORS.borrow},
            {name: 'Repays', value: stats.totalRepays, color: TRANSACTION_COLORS.repay},
            {name: 'Withdraws', value: stats.totalWithdraws, color: TRANSACTION_COLORS.withdraw},
        ].filter(item => item.value > 0)
    }, [stats])

    const barData: TransactionStatsData[] = React.useMemo(() => {
        return [
            {name: 'Deposits', value: stats.totalDeposits, color: TRANSACTION_COLORS.deposit},
            {name: 'Borrows', value: stats.totalBorrows, color: TRANSACTION_COLORS.borrow},
            {name: 'Repays', value: stats.totalRepays, color: TRANSACTION_COLORS.repay},
            {name: 'Withdraws', value: stats.totalWithdraws, color: TRANSACTION_COLORS.withdraw},
        ]
    }, [stats])

    const timeSeriesData: TimeSeriesData[] = React.useMemo(() => {
        const dataMap = new Map<string, TimeSeriesData>()

        transactions.forEach(tx => {
            const date = new Date(tx.timestamp).toLocaleDateString()
            const amount = parseFloat(tx.amount)

            if (!dataMap.has(date)) {
                dataMap.set(date, {
                    date,
                    deposits: 0,
                    borrows: 0,
                    repays: 0,
                    withdraws: 0
                })
            }

            const dayData = dataMap.get(date)!
            dayData[`${tx.transactionType}s` as keyof Omit<TimeSeriesData, 'date'>] += amount
        })

        return Array.from(dataMap.values())
            .sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime())
            .slice(-30)
    }, [transactions])

    if (!isConnected) {
        return (
            <Card>
                <CardHeader>
                    <CardTitle>Transaction Analytics</CardTitle>
                    <CardDescription>Connect your wallet to view transaction analytics</CardDescription>
                </CardHeader>
                <CardContent>
                    <div className="flex items-center justify-center h-32 text-muted-foreground">
                        <CenteredLoader/>
                    </div>
                </CardContent>
            </Card>
        )
    }

    if (isLoading) {
        return (
            <Card>
                <CardHeader>
                    <CardTitle>Transaction Analytics</CardTitle>
                    <CardDescription>Loading your transaction data...</CardDescription>
                </CardHeader>
                <CardContent>
                    <div className="flex items-center justify-center h-64">
                        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
                    </div>
                </CardContent>
            </Card>
        )
    }

    if (transactions.length === 0) {
        return (
            <Card>
                <CardHeader>
                    <CardTitle>Transaction Analytics</CardTitle>
                    <CardDescription>No transactions found</CardDescription>
                </CardHeader>
                <CardContent>
                    <div className="flex items-center justify-center h-32 text-muted-foreground">
                        No transaction data available
                    </div>
                </CardContent>
            </Card>
        )
    }

    return (
        <div className="space-y-6">
            {/* Stats Cards */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                <Card>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium">Total Volume</CardTitle>
                        <DollarSign className="h-4 w-4 text-muted-foreground"/>
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold">${stats.totalVolume.toFixed(2)}</div>
                    </CardContent>
                </Card>

                <Card>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium">Total Deposits</CardTitle>
                        <TrendingUp className="h-4 w-4 text-green-600"/>
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold text-green-600">${stats.totalDeposits.toFixed(2)}</div>
                    </CardContent>
                </Card>

                <Card>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium">Total Borrows</CardTitle>
                        <TrendingDown className="h-4 w-4 text-red-600"/>
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold text-red-600">${stats.totalBorrows.toFixed(2)}</div>
                    </CardContent>
                </Card>

                <Card>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium">Total Transactions</CardTitle>
                        <Activity className="h-4 w-4 text-muted-foreground"/>
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold">{transactions.length}</div>
                    </CardContent>
                </Card>
            </div>

            <Card>
                <CardHeader>
                    <CardTitle>Transaction Analytics</CardTitle>
                    <CardDescription>Visual breakdown of your lending and borrowing activity</CardDescription>
                </CardHeader>
                <CardContent>
                    <div className="w-full">
                        <div className="flex space-x-1 rounded-lg bg-muted p-1 mb-6">
                            <Button
                                variant={activeView === 'overview' ? 'default' : 'ghost'}
                                size="sm"
                                onClick={() => setActiveView('overview')}
                                className="flex-1"
                            >
                                Overview
                            </Button>
                            <Button
                                variant={activeView === 'distribution' ? 'default' : 'ghost'}
                                size="sm"
                                onClick={() => setActiveView('distribution')}
                                className="flex-1"
                            >
                                Distribution
                            </Button>
                            <Button
                                variant={activeView === 'timeline' ? 'default' : 'ghost'}
                                size="sm"
                                onClick={() => setActiveView('timeline')}
                                className="flex-1"
                            >
                                Timeline
                            </Button>
                        </div>

                        {activeView === 'overview' && (
                            <ResponsiveContainer width="100%" height={300}>
                                <BarChart data={barData}>
                                    <CartesianGrid strokeDasharray="3 3"/>
                                    <XAxis dataKey="name"/>
                                    <YAxis/>
                                    <Tooltip formatter={(value) => [`$${Number(value).toFixed(2)}`, 'Amount']}/>
                                    <Bar dataKey="value" fill="#8884d8">
                                        {barData.map((entry, index) => (
                                            <Cell key={`cell-${index}`} fill={entry.color}/>
                                        ))}
                                    </Bar>
                                </BarChart>
                            </ResponsiveContainer>
                        )}

                        {activeView === 'distribution' && (
                            <ResponsiveContainer width="100%" height={300}>
                                <PieChart>
                                    <Pie
                                        data={pieData}
                                        cx="50%"
                                        cy="50%"
                                        labelLine={false}
                                        label={({name, percent}) => `${name} ${(percent * 100).toFixed(0)}%`}
                                        outerRadius={80}
                                        fill="#8884d8"
                                        dataKey="value"
                                    >
                                        {pieData.map((entry, index) => (
                                            <Cell key={`cell-${index}`} fill={entry.color}/>
                                        ))}
                                    </Pie>
                                    <Tooltip formatter={(value) => [`$${Number(value).toFixed(2)}`, 'Amount']}/>
                                </PieChart>
                            </ResponsiveContainer>
                        )}

                        {activeView === 'timeline' && (
                            <ResponsiveContainer width="100%" height={300}>
                                <LineChart data={timeSeriesData}>
                                    <CartesianGrid strokeDasharray="3 3"/>
                                    <XAxis dataKey="date"/>
                                    <YAxis/>
                                    <Tooltip formatter={(value) => [`$${Number(value).toFixed(2)}`, 'Amount']}/>
                                    <Legend/>
                                    <Line
                                        type="monotone"
                                        dataKey="deposits"
                                        stroke={TRANSACTION_COLORS.deposit}
                                        strokeWidth={2}
                                        name="Deposits"
                                    />
                                    <Line
                                        type="monotone"
                                        dataKey="borrows"
                                        stroke={TRANSACTION_COLORS.borrow}
                                        strokeWidth={2}
                                        name="Borrows"
                                    />
                                    <Line
                                        type="monotone"
                                        dataKey="repays"
                                        stroke={TRANSACTION_COLORS.repay}
                                        strokeWidth={2}
                                        name="Repays"
                                    />
                                    <Line
                                        type="monotone"
                                        dataKey="withdraws"
                                        stroke={TRANSACTION_COLORS.withdraw}
                                        strokeWidth={2}
                                        name="Withdraws"
                                    />
                                </LineChart>
                            </ResponsiveContainer>
                        )}
                    </div>
                </CardContent>
            </Card>
        </div>
    )
}