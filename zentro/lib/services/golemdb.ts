'use client'

import {
  createClient, 
  createROClient,
  type GolemBaseClient, 
  type GolemBaseROClient,
  type GolemBaseCreate,
  Annotation,
  type Hex,
  type AccountData,
  Tagged
} from 'golem-base-sdk'
import { Logger, type ILogObj } from 'tslog'

export interface TransactionData {
  id: string
  userAddress: string
  tokenAddress: string
  tokenSymbol: string
  amount: string
  amountWei: string
  transactionType: 'deposit' | 'borrow' | 'repay' | 'withdraw'
  transactionHash?: string
  timestamp: number
  chainId: number
  lendingPoolAddress: string
  status: 'pending' | 'confirmed' | 'failed'
  blockNumber?: number
  gasUsed?: string
  gasPrice?: string
  error?: string
}

class GolemBaseService {
  private client: GolemBaseClient | null = null
  private roClient: GolemBaseROClient | null = null
  private logger: Logger<ILogObj>
  private chainId: number
  private rpcUrl: string
  private wsUrl: string

  constructor() {
    this.logger = new Logger({ name: 'GolemBaseService' })
    this.chainId = parseInt(process.env.NEXT_PUBLIC_GOLEM_CHAIN_ID || '11155111')
    this.rpcUrl = process.env.NEXT_PUBLIC_GOLEM_RPC_URL || 'http://localhost:8545'
    this.wsUrl = process.env.NEXT_PUBLIC_GOLEM_WS_URL || 'ws://localhost:8546'
  }

  async initialize(privateKey?: string): Promise<boolean> {
    try {
      this.roClient = createROClient(this.chainId, this.rpcUrl, this.wsUrl, this.logger)
      
      if (privateKey) {
        const accountData: AccountData = new Tagged("privatekey", Buffer.from(privateKey.replace('0x', ''), 'hex'))
        this.client = await createClient(this.chainId, accountData, this.rpcUrl, this.wsUrl, this.logger)
      }
      
      const entityCount = await this.roClient.getEntityCount()
      this.logger.info(`GolemBase initialized successfully. Entity count: ${entityCount}`)
      
      return true
    } catch (error) {
      this.logger.error('Failed to initialize GolemBase connection:', error)
      return false
    }
  }

  async createTransactionTable(): Promise<boolean> {
    this.logger.info('GolemBase entities are created on-demand, no table setup needed')
    return true
  }

  async logTransaction(transaction: TransactionData): Promise<boolean> {
    if (!this.client) {
      this.logger.error('GolemBase client not initialized for writing')
      return false
    }

    try {
      const transactionJson = JSON.stringify(transaction)
      const data = new TextEncoder().encode(transactionJson)

      const stringAnnotations = [
        new Annotation('id', transaction.id),
        new Annotation('userAddress', transaction.userAddress),
        new Annotation('tokenAddress', transaction.tokenAddress),
        new Annotation('tokenSymbol', transaction.tokenSymbol),
        new Annotation('transactionType', transaction.transactionType),
        new Annotation('status', transaction.status)
      ]

      if (transaction.transactionHash) {
        stringAnnotations.push(new Annotation('transactionHash', transaction.transactionHash))
      }

      const numericAnnotations = [
        new Annotation('timestamp', transaction.timestamp),
        new Annotation('chainId', transaction.chainId)
      ]

      if (transaction.blockNumber) {
        numericAnnotations.push(new Annotation('blockNumber', transaction.blockNumber))
      }

      const entityToCreate: GolemBaseCreate = {
        data,
        btl: 50000,
        stringAnnotations,
        numericAnnotations
      }

      const receipts = await this.client.createEntities([entityToCreate])
      
      if (receipts.length > 0) {
        this.logger.info(`Transaction logged successfully: ${transaction.id}, entityKey: ${receipts[0].entityKey}`)
        return true
      }
      
      return false
    } catch (error) {
      this.logger.error('Error logging transaction:', error)
      return false
    }
  }

  async updateTransactionStatus(
    transactionId: string, 
    status: TransactionData['status'],
    updates: Partial<TransactionData> = {}
  ): Promise<boolean> {
    if (!this.client || !this.roClient) {
      this.logger.error('GolemBase client not initialized')
      return false
    }

    try {
      const query = `id="${transactionId}"`
      const entities = await this.roClient.queryEntities(query)
      
      if (entities.length === 0) {
        this.logger.error(`Transaction not found: ${transactionId}`)
        return false
      }

      const originalData = new TextDecoder().decode(entities[0].storageValue)
      const originalTransaction: TransactionData = JSON.parse(originalData)

      const updatedTransaction: TransactionData = {
        ...originalTransaction,
        status,
        ...updates
      }

      const transactionJson = JSON.stringify(updatedTransaction)
      const data = new TextEncoder().encode(transactionJson)

      const stringAnnotations = [
        new Annotation('id', updatedTransaction.id),
        new Annotation('userAddress', updatedTransaction.userAddress),
        new Annotation('tokenAddress', updatedTransaction.tokenAddress),
        new Annotation('tokenSymbol', updatedTransaction.tokenSymbol),
        new Annotation('transactionType', updatedTransaction.transactionType),
        new Annotation('status', updatedTransaction.status)
      ]

      if (updatedTransaction.transactionHash) {
        stringAnnotations.push(new Annotation('transactionHash', updatedTransaction.transactionHash))
      }
      if (updatedTransaction.error) {
        stringAnnotations.push(new Annotation('error', updatedTransaction.error))
      }

      const numericAnnotations = [
        new Annotation('timestamp', updatedTransaction.timestamp),
        new Annotation('chainId', updatedTransaction.chainId)
      ]

      if (updatedTransaction.blockNumber) {
        numericAnnotations.push(new Annotation('blockNumber', updatedTransaction.blockNumber))
      }

      const entityToCreate: GolemBaseCreate = {
        data,
        btl: 50000,
        stringAnnotations,
        numericAnnotations
      }

      const receipts = await this.client.createEntities([entityToCreate])
      
      if (receipts.length > 0) {
        this.logger.info(`Transaction status updated: ${transactionId} -> ${status}`)
        return true
      }
      
      return false
    } catch (error) {
      this.logger.error('Error updating transaction status:', error)
      return false
    }
  }

  async getUserTransactions(userAddress: string, limit = 50): Promise<TransactionData[]> {
    if (!this.roClient) {
      this.logger.error('GolemBase read-only client not initialized')
      return []
    }

    try {
      const query = `userAddress="${userAddress}"`
      const entities = await this.roClient.queryEntities(query)

      const allTransactions: TransactionData[] = entities
        .map(entity => {
          try {
            const data = new TextDecoder().decode(entity.storageValue)
            return JSON.parse(data) as TransactionData
          } catch (error) {
            this.logger.error('Failed to parse transaction entity:', error)
            return null
          }
        })
        .filter((tx): tx is TransactionData => tx !== null)

      const transactionMap = new Map<string, TransactionData>()
      
      allTransactions.forEach(tx => {
        const existing = transactionMap.get(tx.id)
        if (!existing || tx.timestamp > existing.timestamp) {
          transactionMap.set(tx.id, tx)
        }
      })

      const transactions = Array.from(transactionMap.values())
        .sort((a, b) => b.timestamp - a.timestamp)
        .slice(0, limit)

      this.logger.info(`Retrieved ${transactions.length} unique transactions from ${allTransactions.length} total entities`)
      return transactions
    } catch (error) {
      this.logger.error('Error fetching user transactions:', error)
      return []
    }
  }

  async getTransactions(filters: {
    tokenAddress?: string
    transactionType?: string
    status?: string
    limit?: number
  } = {}): Promise<TransactionData[]> {
    if (!this.roClient) {
      this.logger.error('GolemBase read-only client not initialized')
      return []
    }

    try {
      const queryParts: string[] = []
      
      if (filters.tokenAddress) {
        queryParts.push(`tokenAddress="${filters.tokenAddress}"`)
      }
      if (filters.transactionType) {
        queryParts.push(`transactionType="${filters.transactionType}"`)
      }
      if (filters.status) {
        queryParts.push(`status="${filters.status}"`)
      }

      const query = queryParts.length > 0 ? queryParts.join(' AND ') : '*'
      const entities = await this.roClient.queryEntities(query)

      const allTransactions: TransactionData[] = entities
        .map(entity => {
          try {
            const data = new TextDecoder().decode(entity.storageValue)
            return JSON.parse(data) as TransactionData
          } catch (error) {
            this.logger.error('Failed to parse transaction entity:', error)
            return null
          }
        })
        .filter((tx): tx is TransactionData => tx !== null)

      const transactionMap = new Map<string, TransactionData>()
      
      allTransactions.forEach(tx => {
        const existing = transactionMap.get(tx.id)
        if (!existing || tx.timestamp > existing.timestamp) {
          transactionMap.set(tx.id, tx)
        }
      })

      const transactions = Array.from(transactionMap.values())
        .sort((a, b) => b.timestamp - a.timestamp)

      const limit = filters.limit || transactions.length
      const result = transactions.slice(0, limit)

      this.logger.info(`Retrieved ${result.length} unique transactions from ${allTransactions.length} total entities (filtered)`)
      return result
    } catch (error) {
      this.logger.error('Error fetching transactions:', error)
      return []
    }
  }

  async getTransactionStats(userAddress?: string): Promise<{
    totalDeposits: number
    totalBorrows: number
    totalRepays: number
    totalWithdraws: number
    totalVolume: number
  }> {
    try {
      const transactions = userAddress
        ? await this.getUserTransactions(userAddress, 1000)
        : await this.getTransactions({ limit: 1000 })

      const stats = {
        totalDeposits: 0,
        totalBorrows: 0,
        totalRepays: 0,
        totalWithdraws: 0,
        totalVolume: 0
      }

      transactions.forEach(tx => {
        const amount = parseFloat(tx.amount)
        if (!isNaN(amount)) {
          stats.totalVolume += amount

          switch (tx.transactionType) {
            case 'deposit':
              stats.totalDeposits += amount
              break
            case 'borrow':
              stats.totalBorrows += amount
              break
            case 'repay':
              stats.totalRepays += amount
              break
            case 'withdraw':
              stats.totalWithdraws += amount
              break
          }
        }
      })

      return stats
    } catch (error) {
      this.logger.error('Error fetching transaction stats:', error)
      return {
        totalDeposits: 0,
        totalBorrows: 0,
        totalRepays: 0,
        totalWithdraws: 0,
        totalVolume: 0
      }
    }
  }

  getClients() {
    return {
      client: this.client,
      roClient: this.roClient
    }
  }
}

const golemBaseService = new GolemBaseService()

export default golemBaseService
export { GolemBaseService }