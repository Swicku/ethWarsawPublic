'use client'

import {useWriteContract, useWaitForTransactionReceipt} from 'wagmi'
import TokenFaucetABI from '@/ABI/contracts/Token/TokenFaucet.sol/TokenFaucet.json'

const TOKEN_FAUCET_ABI = TokenFaucetABI.abi
const TOKEN_FAUCET_ADDRESS = '0x1a94202293296A00936BCc331919bf9700dDD491'

export const useTokenFaucet = () => {
    const {writeContract, data: hash, isPending, error} = useWriteContract()

    const {isLoading: isConfirming, isSuccess} = useWaitForTransactionReceipt({
        hash,
    })

    const requestTokens = async (tokenAddress: string) => {
        try {
            writeContract({
                address: TOKEN_FAUCET_ADDRESS as `0x${string}`,
                abi: TOKEN_FAUCET_ABI,
                functionName: 'requestTokens',
                args: [tokenAddress],
            })
        } catch (err) {
            console.error('Failed to request tokens:', err)
            throw err
        }
    }

    return {
        requestTokens,
        isPending: isPending || isConfirming,
        isSuccess,
        error,
        hash,
    }
}