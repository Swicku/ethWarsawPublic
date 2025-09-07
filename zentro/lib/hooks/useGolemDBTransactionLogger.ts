'use client'

import { useEffect, useCallback } from 'react'
import { useChainId, useWaitForTransactionReceipt } from 'wagmi'
import { useUser } from '@civic/auth-web3/react'
import { userHasWallet } from '@civic/auth-web3'
import golemBaseService, { type TransactionData } from '@/lib/services/golemdb'
import { NETWORK_TOKENS } from '@/lib/common/shared/constants/tokens'

interface LogTransactionParams {
  tokenAddress: string
  amount: string
  amountWei: string
  transactionType: 'deposit' | 'borrow' | 'repay' | 'withdraw'
  lendingPoolAddress: string
}

export const useGolemDBTransactionLogger = () => {
  const userContext = useUser()
  const userAddress = userHasWallet(userContext) ? userContext.ethereum.address : null
  const chainId = useChainId()

  useEffect(() => {
    const initializeDB = async () => {
      try {
        const privateKey = process.env.NEXT_PUBLIC_GOLEM_PRIVATE_KEY
        const isConnected = await golemBaseService.initialize(privateKey)
        
        if (isConnected) {
          await golemBaseService.createTransactionTable()
          console.log('GolemBase initialized successfully')
        } else {
          console.warn('Failed to initialize GolemBase connection')
        }
      } catch (error) {
        console.error('Error initializing GolemBase:', error)
      }
    }

    initializeDB()
  }, [])

  const generateTransactionId = useCallback((
    userAddr: string,
    tokenAddr: string,
    type: string,
    timestamp: number
  ): string => {
    return `${userAddr}-${tokenAddr}-${type}-${timestamp}`
  }, [])

  const getTokenSymbol = useCallback((tokenAddress: string): string => {
    const tokens = NETWORK_TOKENS[chainId as keyof typeof NETWORK_TOKENS] || []
    const token = tokens.find(t => t.address.toLowerCase() === tokenAddress.toLowerCase())
    return token?.symbol || 'UNKNOWN'
  }, [chainId])

  const logTransaction = useCallback(async (
    params: LogTransactionParams
  ): Promise<string | null> => {
    if (!userAddress) {
      console.warn('Cannot log transaction: user not connected')
      return null
    }

    try {
      const timestamp = Date.now()
      const transactionId = generateTransactionId(
        userAddress,
        params.tokenAddress,
        params.transactionType,
        timestamp
      )

      const transactionData: TransactionData = {
        id: transactionId,
        userAddress,
        tokenAddress: params.tokenAddress,
        tokenSymbol: getTokenSymbol(params.tokenAddress),
        amount: params.amount,
        amountWei: params.amountWei,
        transactionType: params.transactionType,
        timestamp,
        chainId,
        lendingPoolAddress: params.lendingPoolAddress,
        status: 'pending'
      }

      const success = await golemBaseService.logTransaction(transactionData)
      
      if (success) {
        console.log('Transaction logged to GolemDB:', transactionId)
        return transactionId
      } else {
        console.error('Failed to log transaction to GolemDB')
        return null
      }
    } catch (error) {
      console.error('Error logging transaction to GolemDB:', error)
      return null
    }
  }, [userAddress, chainId, generateTransactionId, getTokenSymbol])

  const updateTransactionHash = useCallback(async (
    transactionId: string,
    transactionHash: string
  ): Promise<boolean> => {
    try {
      const success = await golemBaseService.updateTransactionStatus(
        transactionId,
        'pending',
        { transactionHash }
      )
      
      if (success) {
        console.log('Transaction hash updated in GolemDB:', transactionId, transactionHash)
      }
      
      return success
    } catch (error) {
      console.error('Error updating transaction hash:', error)
      return false
    }
  }, [])

  const updateTransactionStatus = useCallback(async (
    transactionId: string,
    status: TransactionData['status'],
    receipt?: { blockNumber?: number; gasUsed?: bigint; effectiveGasPrice?: bigint }
  ): Promise<boolean> => {
    try {
      const updates: Partial<TransactionData> = { status }
      
      if (receipt && status === 'confirmed') {
        updates.blockNumber = receipt.blockNumber
        updates.gasUsed = receipt.gasUsed?.toString()
        updates.gasPrice = receipt.effectiveGasPrice?.toString()
      }

      const success = await golemBaseService.updateTransactionStatus(
        transactionId,
        status,
        updates
      )
      
      if (success) {
        console.log('Transaction status updated in GolemDB:', transactionId, status)
      }
      
      return success
    } catch (error) {
      console.error('Error updating transaction status:', error)
      return false
    }
  }, [])

  const markTransactionFailed = useCallback(async (
    transactionId: string,
    error: string
  ): Promise<boolean> => {
    try {
      const success = await golemBaseService.updateTransactionStatus(
        transactionId,
        'failed',
        { error }
      )
      
      if (success) {
        console.log('Transaction marked as failed in GolemDB:', transactionId)
      }
      
      return success
    } catch (error) {
      console.error('Error marking transaction as failed:', error)
      return false
    }
  }, [])

  const getUserTransactions = useCallback(async (
    limit = 50
  ): Promise<TransactionData[]> => {
    if (!userAddress) return []

    try {
      return await golemBaseService.getUserTransactions(userAddress, limit)
    } catch (error) {
      console.error('Error fetching user transactions:', error)
      return []
    }
  }, [userAddress])

  const getUserStats = useCallback(async () => {
    if (!userAddress) {
      return {
        totalDeposits: 0,
        totalBorrows: 0,
        totalRepays: 0,
        totalWithdraws: 0,
        totalVolume: 0
      }
    }

    try {
      return await golemBaseService.getTransactionStats(userAddress)
    } catch (error) {
      console.error('Error fetching user stats:', error)
      return {
        totalDeposits: 0,
        totalBorrows: 0,
        totalRepays: 0,
        totalWithdraws: 0,
        totalVolume: 0
      }
    }
  }, [userAddress])

  return {
    logTransaction,
    updateTransactionHash,
    updateTransactionStatus,
    markTransactionFailed,
    
    getUserTransactions,
    getUserStats,
    
    isConnected: !!userAddress,
    userAddress
  }
}

export const useTransactionReceiptTracker = (
  transactionHash: `0x${string}` | undefined,
  transactionId: string | null
) => {
  const { updateTransactionStatus, markTransactionFailed } = useGolemDBTransactionLogger()
  
  const { 
    data: receipt, 
    isLoading, 
    isSuccess, 
    error 
  } = useWaitForTransactionReceipt({
    hash: transactionHash,
  })

  useEffect(() => {
    if (!transactionId) return

    if (isSuccess && receipt) {
      // Transaction confirmed - convert bigint values to expected types
      const receiptData = {
        blockNumber: Number(receipt.blockNumber),
        gasUsed: receipt.gasUsed,
        effectiveGasPrice: receipt.effectiveGasPrice
      }
      updateTransactionStatus(transactionId, 'confirmed', receiptData)
    } else if (error) {
      // Transaction failed
      markTransactionFailed(transactionId, error.message)
    }
  }, [transactionId, isSuccess, receipt, error, updateTransactionStatus, markTransactionFailed])

  return {
    receipt,
    isLoading,
    isSuccess,
    error
  }
}