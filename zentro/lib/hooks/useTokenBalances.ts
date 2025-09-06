import { useBalance, useChainId } from 'wagmi'
import { NETWORK_TOKENS, type TokenBalance } from '@/lib/common/shared/constants/tokens'
import { userHasWallet } from "@civic/auth-web3"
import { useUser } from "@civic/auth-web3/react"

export const useTokenBalances = () => {
    const userContext = useUser()
    const chainId = useChainId()
    
    const address = userHasWallet(userContext) ? userContext.ethereum.address : null
    const currentNetworkTokens = NETWORK_TOKENS[chainId as keyof typeof NETWORK_TOKENS] || []

    // Call useBalance hooks at top level for each token position
    const token1Balance = useBalance({
        address,
        token: currentNetworkTokens[0]?.address,
        query: { enabled: !!currentNetworkTokens[0] && !!address }
    })

    const token2Balance = useBalance({
        address,
        token: currentNetworkTokens[1]?.address,
        query: { enabled: !!currentNetworkTokens[1] && !!address }
    })

    const token3Balance = useBalance({
        address,
        token: currentNetworkTokens[2]?.address,
        query: { enabled: !!currentNetworkTokens[2] && !!address }
    })

    const token4Balance = useBalance({
        address,
        token: currentNetworkTokens[3]?.address,
        query: { enabled: !!currentNetworkTokens[3] && !!address }
    })

    const token5Balance = useBalance({
        address,
        token: currentNetworkTokens[4]?.address,
        query: { enabled: !!currentNetworkTokens[4] && !!address }
    })

    const token6Balance = useBalance({
        address,
        token: currentNetworkTokens[5]?.address,
        query: { enabled: !!currentNetworkTokens[5] && !!address }
    })

    const token7Balance = useBalance({
        address,
        token: currentNetworkTokens[6]?.address,
        query: { enabled: !!currentNetworkTokens[6] && !!address }
    })

    const token8Balance = useBalance({
        address,
        token: currentNetworkTokens[7]?.address,
        query: { enabled: !!currentNetworkTokens[7] && !!address }
    })

    // Combine tokens with their balances
    const tokenBalances: TokenBalance[] = [
        { token: currentNetworkTokens[0], balance: token1Balance },
        { token: currentNetworkTokens[1], balance: token2Balance },
        { token: currentNetworkTokens[2], balance: token3Balance },
        { token: currentNetworkTokens[3], balance: token4Balance },
        { token: currentNetworkTokens[4], balance: token5Balance },
        { token: currentNetworkTokens[5], balance: token6Balance },
        { token: currentNetworkTokens[6], balance: token7Balance },
        { token: currentNetworkTokens[7], balance: token8Balance },
    ].filter(item => item.token)
    
    const isLoading = tokenBalances.some(({balance}) => balance.isLoading)
    const hasError = tokenBalances.some(({balance}) => balance.error)
    const isRefetching = tokenBalances.some(({balance}) => balance.isRefetching)

    // Helper function to refetch all balances
    const refetchAll = () => {
        tokenBalances.forEach(({balance}) => balance.refetch())
    }

    return {
        tokenBalances,
        currentNetworkTokens,
        isLoading,
        hasError,
        isRefetching,
        address,
        refetchAll
    }
}