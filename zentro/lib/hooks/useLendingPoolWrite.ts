'use client'

import { useWriteContract, useWaitForTransactionReceipt, useChainId } from 'wagmi'
import { useUser } from '@civic/auth-web3/react'
import { userHasWallet } from '@civic/auth-web3'
import { parseUnits } from 'viem'
import { useState, useEffect } from 'react'
import LendingPoolABI from '@/ABI/contracts/Lending/LendingPool.sol/LendingPool.json'
import { getLendingPoolAddress } from '@/lib/common/shared/constants/contracts'
import { useGolemDBTransactionLogger } from './useGolemDBTransactionLogger'

const LENDING_POOL_ABI = LendingPoolABI.abi

export const useLendingPoolWrite = () => {
    const userContext = useUser()
    const userAddress = userHasWallet(userContext) ? userContext.ethereum.address : null
    const chainId = useChainId()
    const { writeContract, data: hash, isPending: isWritePending, error: writeError } = useWriteContract()
    
    const {
        logTransaction, 
        updateTransactionHash, 
        updateTransactionStatus, 
        markTransactionFailed 
    } = useGolemDBTransactionLogger()
    
    const [currentTransactionId, setCurrentTransactionId] = useState<string | null>(null)

    const { isLoading: isConfirming, isSuccess, error: confirmError } = useWaitForTransactionReceipt({
        hash,
    })

    useEffect(() => {
        if (!currentTransactionId) return

        if (hash && currentTransactionId) {
            updateTransactionHash(currentTransactionId, hash)
        }

        if (isSuccess && currentTransactionId) {
            updateTransactionStatus(currentTransactionId, 'confirmed')
            setCurrentTransactionId(null)
        }

        if ((writeError || confirmError) && currentTransactionId) {
            // Mark transaction as failed
            const errorMessage = writeError?.message || confirmError?.message || 'Transaction failed'
            markTransactionFailed(currentTransactionId, errorMessage)
            setCurrentTransactionId(null) // Clear after failure
        }
    }, [currentTransactionId, hash, isSuccess, writeError, confirmError, updateTransactionHash, updateTransactionStatus, markTransactionFailed])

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
            
            const transactionId = await logTransaction({
                tokenAddress,
                amount,
                amountWei: amountWei.toString(),
                transactionType: 'deposit',
                lendingPoolAddress
            })
            
            if (transactionId) {
                setCurrentTransactionId(transactionId)
            }
            
            writeContract({
                address: lendingPoolAddress as `0x${string}`,
                abi: LENDING_POOL_ABI,
                functionName: 'deposit',
                args: [tokenAddress, amountWei],
            })
        } catch (err) {
            console.error('Failed to deposit:', err)
            if (currentTransactionId) {
                await markTransactionFailed(currentTransactionId, err instanceof Error ? err.message : 'Deposit failed')
                setCurrentTransactionId(null)
            }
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
            
            const transactionId = await logTransaction({
                tokenAddress,
                amount,
                amountWei: amountWei.toString(),
                transactionType: 'borrow',
                lendingPoolAddress
            })
            
            if (transactionId) {
                setCurrentTransactionId(transactionId)
            }
            
            writeContract({
                address: lendingPoolAddress as `0x${string}`,
                abi: LENDING_POOL_ABI,
                functionName: 'borrow',
                args: [tokenAddress, amountWei],
            })
        } catch (err) {
            console.error('Failed to borrow:', err)
            if (currentTransactionId) {
                await markTransactionFailed(currentTransactionId, err instanceof Error ? err.message : 'Borrow failed')
                setCurrentTransactionId(null)
            }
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
            
            const transactionId = await logTransaction({
                tokenAddress,
                amount,
                amountWei: amountWei.toString(),
                transactionType: 'repay',
                lendingPoolAddress
            })
            
            if (transactionId) {
                setCurrentTransactionId(transactionId)
            }
            
            writeContract({
                address: lendingPoolAddress as `0x${string}`,
                abi: LENDING_POOL_ABI,
                functionName: 'repay',
                args: [tokenAddress, amountWei],
            })
        } catch (err) {
            console.error('Failed to repay:', err)
            if (currentTransactionId) {
                await markTransactionFailed(currentTransactionId, err instanceof Error ? err.message : 'Repay failed')
                setCurrentTransactionId(null)
            }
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
            
            const transactionId = await logTransaction({
                tokenAddress,
                amount,
                amountWei: amountWei.toString(),
                transactionType: 'withdraw',
                lendingPoolAddress
            })
            
            if (transactionId) {
                setCurrentTransactionId(transactionId)
            }
            
            writeContract({
                address: lendingPoolAddress as `0x${string}`,
                abi: LENDING_POOL_ABI,
                functionName: 'withdraw',
                args: [tokenAddress, amountWei],
            })
        } catch (err) {
            console.error('Failed to withdraw:', err)
            if (currentTransactionId) {
                await markTransactionFailed(currentTransactionId, err instanceof Error ? err.message : 'Withdraw failed')
                setCurrentTransactionId(null)
            }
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