import type { UseBalanceReturnType } from 'wagmi'

export const NETWORK_TOKENS = {
    11155111: [
        {
            address: '0x6626D39c537BebeB44392B3389e5a8ddFfC488BE' as const,
            symbol: 'BNVDA',
            decimals: 18,
            name: 'NVIDIA'
        },
        {
            address: '0xDFe183D76aA967078bcE60AD1f1f9BF887756678' as const,
            symbol: 'BTSLA',
            decimals: 18,
            name: 'Tesla'
        },
        {
            address: '0xF3222a664D23f521063048843Db279a3C0c72d48' as const,
            symbol: 'BMSTR',
            decimals: 18,
            name: 'MicroStrategy'
        },
        {
            address: '0x79956C943EA2117eA578817b8A0a6a662a52781e' as const,
            symbol: 'BCOIN',
            decimals: 18,
            name: 'Coinbase'
        },
        {
            address: '0xDa61361C22ECc37336E09921920BC368e5bc1472' as const,
            symbol: 'BCSPX',
            decimals: 18,
            name: 'S&P 500'
        },
        {
            address: '0x9c00941CCB1cdd057B7856220eb00e4C3820BB50' as const,
            symbol: 'BMSFT',
            decimals: 18,
            name: 'Microsoft'
        },
        {
            address: '0x8426F7Cfc843f5Ffa3E25226Ee8899fddA1fcf7D' as const,
            symbol: 'BGOOGL',
            decimals: 18,
            name: 'Google'
        },
        {
            address: '0x31e161Ac5c2E6f7CbfffCeA716FF473129C21bbb' as const,
            symbol: 'BGME',
            decimals: 18,
            name: 'GameStop'
        }
    ]
}

export type Token = {
    address: string
    symbol: string
    decimals: number
    name: string
}

export type TokenBalance = {
    token: Token
    balance: UseBalanceReturnType
}