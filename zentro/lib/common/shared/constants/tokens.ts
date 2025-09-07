import type { UseBalanceReturnType } from 'wagmi'

export const NETWORK_TOKENS = {
    11155111: [
        {
            address: '0xE2Fe66d9AC1dFDd45861b47f4E971c031F234A30' as const,
            symbol: 'BNVDA',
            decimals: 18,
            name: 'NVIDIA',
            logo: '/NVDA.webp'
        },
        {
            address: '0xEaeD3bA1fe1CbCfeEaF7E8aF1fF6Ae17c2E11B21' as const,
            symbol: 'BTSLA',
            decimals: 18,
            name: 'Tesla',
            logo: '/TSLA.webp'
        },
        {
            address: '0x23832A58eF9dB8D130961c18E3404dE12decF911' as const,
            symbol: 'BMSTR',
            decimals: 18,
            name: 'MicroStrategy',
            logo: '/MSTR.png'
        },
        {
            address: '0x50a420DE278e722dC7029E35313B141F3BaD8102' as const,
            symbol: 'BCOIN',
            decimals: 18,
            name: 'Coinbase',
            logo: '/COIN.png'
        },
        {
            address: '0x889f033A69Cea97F9Acc4Ba453b115F64AAfd286' as const,
            symbol: 'BCSPX',
            decimals: 18,
            name: 'S&P 500',
            logo: '/PLUS.L.png'
        },
        {
            address: '0x9446f866dBa491465F6e1Ffafd3cBF3D0B8fB2C5' as const,
            symbol: 'BMSFT',
            decimals: 18,
            name: 'Microsoft',
            logo: '/MSFT.webp'
        },
        {
            address: '0x4710B887E7AC03B324F86eDe56eB2FB32e4904Ca' as const,
            symbol: 'BGOOGL',
            decimals: 18,
            name: 'Google',
            logo: '/GOOG.webp'
        },
        {
            address: '0xBa7bA5d9B63250a95d9E1B3CED7A91563C1b26e0' as const,
            symbol: 'BGME',
            decimals: 18,
            name: 'GameStop',
            logo: '/GME.png'
        }
    ]
}

export type Token = {
    address: string
    symbol: string
    decimals: number
    name: string
    logo?: string
}

export type TokenBalance = {
    token: Token
    balance: UseBalanceReturnType
}