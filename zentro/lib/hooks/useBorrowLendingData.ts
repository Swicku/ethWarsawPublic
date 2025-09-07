"use client"

import { useQuery } from '@tanstack/react-query'
import { NETWORK_TOKENS, type Token } from '@/lib/common/shared/constants/tokens'

export interface BorrowLendingData {
    id: string
    token: Token
    supplyAPY: number
    borrowAPY: number
    totalSupply: number
    totalBorrow: number
    utilization: number
    price: number
    liquidity: number
    collateralFactor: number
}

// Mock function to simulate API call
const fetchBorrowLendingData = async (): Promise<BorrowLendingData[]> => {
    // Simulate API delay
    await new Promise(resolve => setTimeout(resolve, 1000))
    
    // Get tokens for network 11155111 (Sepolia testnet)
    const tokens = NETWORK_TOKENS[11155111] || []
    
    // Generate mock data for each token
    const mockData: BorrowLendingData[] = tokens.map((token, index) => ({
        id: `${token.address}-${index}`,
        token,
        supplyAPY: parseFloat((Math.random() * 15 + 2).toFixed(2)), // 2-17%
        borrowAPY: parseFloat((Math.random() * 10 + 5).toFixed(2)), // 5-15%
        totalSupply: parseFloat((Math.random() * 1000000 + 100000).toFixed(2)), // 100K-1.1M
        totalBorrow: parseFloat((Math.random() * 500000 + 50000).toFixed(2)), // 50K-550K
        utilization: parseFloat((Math.random() * 80 + 10).toFixed(2)), // 10-90%
        price: parseFloat((Math.random() * 500 + 50).toFixed(2)), // $50-$550
        liquidity: parseFloat((Math.random() * 2000000 + 500000).toFixed(2)), // 500K-2.5M
        collateralFactor: parseFloat((Math.random() * 0.3 + 0.6).toFixed(2)), // 0.6-0.9
    }))
    
    return mockData
}

export const useBorrowLendingData = () => {
    return useQuery({
        queryKey: ['borrow-lending-data'],
        queryFn: fetchBorrowLendingData,
        staleTime: 30000, // 30 seconds
        refetchInterval: 60000, // Refetch every minute
    })
}

export type { BorrowLendingData as BorrowLendingDataType }