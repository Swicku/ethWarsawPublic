"use client"

import { useQuery } from '@tanstack/react-query'
import { NETWORK_TOKENS, type Token } from '@/lib/common/shared/constants/tokens'
import { useLendingPool } from './useLendingPool'
import { formatUnits } from 'viem'

export interface Market {
    totalDeposits: bigint
    totalBorrows: bigint
    lastUpdateTime: bigint
    borrowIndex: bigint
    depositIndex: bigint
    isActive: boolean
    collateralFactor: bigint
    reserveFactor: bigint
}

export interface BorrowLendingData {
    id: string
    token: Token
    supplyAPY: number
    borrowAPY: number
    totalSupply: number
    totalBorrow: number
    price: number
    liquidity: number
    collateralFactor: number
}

const PRECISION = BigInt('1000000000000000000')
const BASE_RATE = BigInt('20000000000000000')
const OPTIMAL_UTILIZATION = BigInt('800000000000000000')
const MAX_RATE = BigInt('1000000000000000000000000000000000000')

const calculateBorrowRate = (utilizationRate: bigint): number => {
    if (utilizationRate <= OPTIMAL_UTILIZATION) {
        const rate = BASE_RATE + (utilizationRate * BASE_RATE) / OPTIMAL_UTILIZATION
        return parseFloat(formatUnits(rate, 18)) * 100 // Convert to percentage
    } else {
        const excessUtilization = utilizationRate - OPTIMAL_UTILIZATION
        const maxExcess = PRECISION - OPTIMAL_UTILIZATION
        const rate = BASE_RATE * BigInt(2) + (excessUtilization * (MAX_RATE - BASE_RATE * BigInt(2))) / maxExcess
        return Math.min(parseFloat(formatUnits(rate, 18)) * 100, 100) // Cap at 100%
    }
}

const calculateDepositRate = (borrowRate: number, utilizationRate: bigint, reserveFactor: bigint): number => {
    const utilizationRateDecimal = parseFloat(formatUnits(utilizationRate, 18))
    const reserveFactorDecimal = parseFloat(formatUnits(reserveFactor, 18))
    return borrowRate * utilizationRateDecimal * (1 - reserveFactorDecimal)
}

export const useBorrowLendingData = () => {
    const lendingPool = useLendingPool()
    const tokens = NETWORK_TOKENS[11155111] || []
    const tokenAddresses = tokens.map(token => token.address)

    const {
        data: pricesData, 
        isLoading: pricesLoading, 
        error: pricesError 
    } = lendingPool.useTokenPrices(tokenAddresses)

    const {
        data: marketsData, 
        isLoading: marketsLoading, 
        error: marketsError 
    } = lendingPool.useMarketsData(tokenAddresses)

    const transformedData = useQuery({
        queryKey: ['borrow-lending-data', pricesData?.map(p => p.result?.toString()), marketsData?.map(m => JSON.stringify(m.result, (key, value) => typeof value === 'bigint' ? value.toString() : value))],
        queryFn: async (): Promise<BorrowLendingData[]> => {
            if (!pricesData || !marketsData) return []

            return tokens.map((token, index) => {
                const priceResult = pricesData[index]
                const marketResult = marketsData[index]
                
                const contractPrice = priceResult?.result
                    ? parseFloat(formatUnits(priceResult.result as bigint, 18))
                    : parseFloat((Math.random() * 500 + 50).toFixed(2)) // Fallback to mock

                const marketData = marketResult?.result as Market
                const totalDeposits = marketData?.totalDeposits 
                    ? parseFloat(formatUnits(marketData.totalDeposits, 18))
                    : parseFloat((Math.random() * 1000000 + 100000).toFixed(2))
                
                const totalBorrows = marketData?.totalBorrows 
                    ? parseFloat(formatUnits(marketData.totalBorrows, 18))
                    : parseFloat((Math.random() * 500000 + 50000).toFixed(2))

                const collateralFactor = marketData?.collateralFactor 
                    ? parseFloat(formatUnits(marketData.collateralFactor, 18))
                    : parseFloat((Math.random() * 0.3 + 0.6).toFixed(2))

                const reserveFactor = marketData?.reserveFactor || BigInt(0)

                let supplyAPY = 2 + Math.random() * 13 // Fallback
                let borrowAPY = 5 + Math.random() * 8 // Fallback

                if (marketData?.totalDeposits && marketData?.totalBorrows) {
                    const utilizationRateWei = totalDeposits > 0 
                        ? (marketData.totalBorrows * PRECISION) / marketData.totalDeposits
                        : BigInt(0)
                    
                    borrowAPY = calculateBorrowRate(utilizationRateWei)
                    supplyAPY = calculateDepositRate(borrowAPY, utilizationRateWei, reserveFactor)
                }

                const liquidity = Math.max(0, totalDeposits - totalBorrows)

                return {
                    id: `${token.address}-${index}`,
                    token,
                    supplyAPY: parseFloat(supplyAPY.toFixed(2)),
                    borrowAPY: parseFloat(borrowAPY.toFixed(2)),
                    totalSupply: totalDeposits,
                    totalBorrow: totalBorrows,
                    price: contractPrice,
                    liquidity: parseFloat(liquidity.toFixed(2)),
                    collateralFactor,
                }
            })
        },
        enabled: !!pricesData && !!marketsData && lendingPool.isConfigured,
        staleTime: 30000,
        refetchInterval: 60000,
    })

    const isLoading = pricesLoading || marketsLoading || transformedData.isLoading
    const error = pricesError || marketsError || transformedData.error

    return {
        data: transformedData.data || [],
        isLoading,
        error,
    }
}

export type { BorrowLendingData as BorrowLendingDataType }