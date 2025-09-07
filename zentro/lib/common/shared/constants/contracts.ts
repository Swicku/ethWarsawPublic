export const NETWORK_CONTRACTS = {
    11155111: {
        LENDING_POOL: '0x088632b72d6A48E81A863C9badaaB72f5f63A151' as const,
        TOKEN_FAUCET: '0x38CB95aD495EE5Cec6c9f55E3ec3e549F93ABACe' as const,
    }
} as const

export type NetworkContracts = {
    LENDING_POOL: string
    TOKEN_FAUCET: string
}

export const getLendingPoolAddress = (chainId: number): string => {
    const contracts = NETWORK_CONTRACTS[chainId as keyof typeof NETWORK_CONTRACTS]
    if (!contracts?.LENDING_POOL || contracts.LENDING_POOL === '0x') {
        throw new Error(`LendingPool contract address not configured for network ${chainId}`)
    }
    return contracts.LENDING_POOL
}