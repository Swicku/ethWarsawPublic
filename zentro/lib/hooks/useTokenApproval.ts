'use client'

import { useWriteContract, useWaitForTransactionReceipt, useReadContract } from 'wagmi'
import { parseUnits, erc20Abi } from 'viem'

export const useTokenApproval = () => {
    const { writeContract, data: hash, isPending: isWritePending, error: writeError } = useWriteContract()

    const { isLoading: isConfirming, isSuccess, error: confirmError } = useWaitForTransactionReceipt({
        hash,
    })

    const useAllowance = (tokenAddress: string, owner: string, spender: string) => {
        return useReadContract({
            address: tokenAddress as `0x${string}`,
            abi: erc20Abi,
            functionName: 'allowance',
            args: [owner as `0x${string}`, spender as `0x${string}`],
            query: {
                enabled: !!tokenAddress && !!owner && !!spender,
            }
        })
    }

    const approve = async (tokenAddress: string, spender: string, amount: string, decimals: number = 18) => {
        try {
            const amountWei = parseUnits(amount, decimals)
            
            writeContract({
                address: tokenAddress as `0x${string}`,
                abi: erc20Abi,
                functionName: 'approve',
                args: [spender as `0x${string}`, amountWei],
            })
        } catch (err) {
            console.error('Failed to approve:', err)
            throw err
        }
    }

    const approveMax = async (tokenAddress: string, spender: string) => {
        try {
            const maxAmount = BigInt('0xffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffff')
            
            writeContract({
                address: tokenAddress as `0x${string}`,
                abi: erc20Abi,
                functionName: 'approve',
                args: [spender as `0x${string}`, maxAmount],
            })
        } catch (err) {
            console.error('Failed to approve max:', err)
            throw err
        }
    }

    return {
        approve,
        approveMax,
        useAllowance,
        hash,
        isPending: isWritePending || isConfirming,
        isWritePending,
        isConfirming,
        isSuccess,
        error: writeError || confirmError,
    }
}