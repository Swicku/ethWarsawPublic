'use client'

import { useWriteContract, useWaitForTransactionReceipt, useChainId } from 'wagmi'
import { useUser } from '@civic/auth-web3/react'
import { userHasWallet } from '@civic/auth-web3'
import { parseUnits } from 'viem'
import LendingPoolABI from '@/ABI/contracts/Lending/LendingPool.sol/LendingPool.json'
import { getLendingPoolAddress } from '@/lib/common/shared/constants/contracts'

const LENDING_POOL_ABI = LendingPoolABI.abi

export const useLendingPoolWrite = () => {
    const userContext = useUser()
    const userAddress = userHasWallet(userContext) ? userContext.ethereum.address : null
    const chainId = useChainId()
    const { writeContract, data: hash, isPending: isWritePending, error: writeError } = useWriteContract()

    const { isLoading: isConfirming, isSuccess, error: confirmError } = useWaitForTransactionReceipt({
        hash,
    })

    const getLendingPoolAddressSafe = () => {
        try {
            return getLendingPoolAddress(chainId)
        } catch {
            return '0x'
        }
    }

    const lendingPoolAddress = getLendingPoolAddressSafe()
    const isConfigured = lendingPoolAddress !== '0x'

    const deposit = async (tokenAddress: string, amount: string, decimals: number = 18) => {
        if (!isConfigured) {
            throw new Error('LendingPool contract not configured for this network')
        }

        if (!userAddress) {
            throw new Error('Wallet not connected')
        }

        try {
            const amountWei = parseUnits(amount, decimals)
            
            writeContract({
                address: lendingPoolAddress as `0x${string}`,
                abi: LENDING_POOL_ABI,
                functionName: 'deposit',
                args: [tokenAddress, amountWei],
            })
        } catch (err) {
            console.error('Failed to deposit:', err)
            throw err
        }
    }

    const borrow = async (tokenAddress: string, amount: string, decimals: number = 18) => {
        if (!isConfigured) {
            throw new Error('LendingPool contract not configured for this network')
        }

        if (!userAddress) {
            throw new Error('Wallet not connected')
        }

        try {
            const amountWei = parseUnits(amount, decimals)
            
            writeContract({
                address: lendingPoolAddress as `0x${string}`,
                abi: LENDING_POOL_ABI,
                functionName: 'borrow',
                args: [tokenAddress, amountWei],
            })
        } catch (err) {
            console.error('Failed to borrow:', err)
            throw err
        }
    }

    const repay = async (tokenAddress: string, amount: string, decimals: number = 18) => {
        if (!isConfigured) {
            throw new Error('LendingPool contract not configured for this network')
        }

        if (!userAddress) {
            throw new Error('Wallet not connected')
        }

        try {
            const amountWei = parseUnits(amount, decimals)
            
            writeContract({
                address: lendingPoolAddress as `0x${string}`,
                abi: LENDING_POOL_ABI,
                functionName: 'repay',
                args: [tokenAddress, amountWei],
            })
        } catch (err) {
            console.error('Failed to repay:', err)
            throw err
        }
    }

    const withdraw = async (tokenAddress: string, amount: string, decimals: number = 18) => {
        if (!isConfigured) {
            throw new Error('LendingPool contract not configured for this network')
        }

        if (!userAddress) {
            throw new Error('Wallet not connected')
        }

        try {
            const amountWei = parseUnits(amount, decimals)
            
            writeContract({
                address: lendingPoolAddress as `0x${string}`,
                abi: LENDING_POOL_ABI,
                functionName: 'withdraw',
                args: [tokenAddress, amountWei],
            })
        } catch (err) {
            console.error('Failed to withdraw:', err)
            throw err
        }
    }

    return {
        lendingPoolAddress,
        isConfigured,
        userAddress,
        deposit,
        borrow,
        repay,
        withdraw,
        hash,
        isPending: isWritePending || isConfirming,
        isWritePending,
        isConfirming,
        isSuccess,
        error: writeError || confirmError,
    }
}