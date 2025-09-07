'use client'

import { useReadContract, useReadContracts, useChainId } from 'wagmi'
import { type Abi } from 'viem'
import LendingPoolABI from '@/ABI/contracts/Lending/LendingPool.sol/LendingPool.json'
import { getLendingPoolAddress } from '@/lib/common/shared/constants/contracts'

const LENDING_POOL_ABI = LendingPoolABI.abi as Abi

export const useLendingPool = () => {
    const chainId = useChainId()
    
    const getLendingPoolAddressSafe = () => {
        try {
            return getLendingPoolAddress(chainId)
        } catch {
            return '0x'
        }
    }

    const lendingPoolAddress = getLendingPoolAddressSafe()
    const isConfigured = lendingPoolAddress !== '0x'

    const useTokenPrice = (tokenAddress: string) => {
        return useReadContract({
            address: lendingPoolAddress as `0x${string}`,
            abi: LENDING_POOL_ABI,
            functionName: 'tokenPrices',
            args: [tokenAddress],
            query: {
                enabled: isConfigured && !!tokenAddress,
            }
        })
    }

    const useMarketData = (tokenAddress: string) => {
        return useReadContract({
            address: lendingPoolAddress as `0x${string}`,
            abi: LENDING_POOL_ABI,
            functionName: 'getMarket',
            args: [tokenAddress],
            query: {
                enabled: isConfigured && !!tokenAddress,
            }
        })
    }

    const useTokenPrices = (tokenAddresses: string[]) => {
        const contracts = tokenAddresses.map(address => ({
            address: lendingPoolAddress as `0x${string}`,
            abi: LENDING_POOL_ABI,
            functionName: 'tokenPrices',
            args: [address],
        }))

        return useReadContracts({
            contracts,
            query: {
                enabled: isConfigured && tokenAddresses.length > 0,
            }
        })
    }

    const useMarketsData = (tokenAddresses: string[]) => {
        const contracts = tokenAddresses.map(address => ({
            address: lendingPoolAddress as `0x${string}`,
            abi: LENDING_POOL_ABI,
            functionName: 'getMarket',
            args: [address],
        }))

        return useReadContracts({
            contracts,
            query: {
                enabled: isConfigured && tokenAddresses.length > 0,
            }
        })
    }

    const useSupportedTokens = () => {
        return useReadContract({
            address: lendingPoolAddress as `0x${string}`,
            abi: LENDING_POOL_ABI,
            functionName: 'getSupportedTokens',
            query: {
                enabled: isConfigured,
            }
        })
    }

    return {
        lendingPoolAddress,
        isConfigured,
        useTokenPrice,
        useMarketData,
        useTokenPrices,
        useMarketsData,
        useSupportedTokens,
    }
}