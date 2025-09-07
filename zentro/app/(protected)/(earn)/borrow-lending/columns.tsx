'use client'

import { type ColumnDef } from '@tanstack/react-table'
import { SortableHeader } from '@/components/ui/DataTable'
import { Button } from '@/components/ui/Button'
import { type BorrowLendingData } from '@/lib/hooks/useBorrowLendingData'
import { useLendingPoolWrite } from '@/lib/hooks/useLendingPoolWrite'
import { useTokenApproval } from '@/lib/hooks/useTokenApproval'
import { useState } from 'react'
import { useUser } from '@civic/auth-web3/react'
import { userHasWallet } from '@civic/auth-web3'
import { parseUnits } from 'viem'

const ActionButtons = ({ tokenData }: { tokenData: BorrowLendingData }) => {
    const { deposit, borrow, isPending: lendingPending, isSuccess: lendingSuccess, error: lendingError, lendingPoolAddress } = useLendingPoolWrite()
    const { approve, isPending: approvalPending, isSuccess: approvalSuccess, error: approvalError, useAllowance } = useTokenApproval()
    const userContext = useUser()
    const userAddress = userHasWallet(userContext) ? userContext.ethereum.address : null
    const [amount, setAmount] = useState('')
    const [showInput, setShowInput] = useState<'supply' | 'borrow' | null>(null)
    const [needsApproval, setNeedsApproval] = useState(false)

    const { data: allowance } = useAllowance(
        tokenData.token.address,
        userAddress || '0x',
        lendingPoolAddress
    )

    const handleSupply = async () => {
        if (!amount || parseFloat(amount) <= 0) {
            alert('Please enter a valid amount')
            return
        }
        
        if (!userAddress) {
            alert('Please connect your wallet')
            return
        }
        
        try {
            const amountWei = parseUnits(amount, tokenData.token.decimals)
            const currentAllowance = allowance || BigInt(0)
            
            if (currentAllowance < amountWei) {
                setNeedsApproval(true)
                await approve(tokenData.token.address, lendingPoolAddress, amount, tokenData.token.decimals)
                return;
            }
            
            await deposit(tokenData.token.address, amount, tokenData.token.decimals)
            setAmount('')
            setShowInput(null)
            setNeedsApproval(false)
        } catch (err) {
            console.error('Supply failed:', err)
            setNeedsApproval(false)
        }
    }

    if (approvalSuccess && needsApproval && amount) {
        setNeedsApproval(false)
        handleSupply()
    }

    const handleBorrow = async () => {
        if (!amount || parseFloat(amount) <= 0) {
            alert('Please enter a valid amount')
            return
        }
        
        try {
            await borrow(tokenData.token.address, amount, tokenData.token.decimals)
            setAmount('')
            setShowInput(null)
        } catch (err) {
            console.error('Borrow failed:', err)
        }
    }

    const isPending = lendingPending || approvalPending
    const hasError = lendingError || approvalError
    const isSuccess = lendingSuccess || approvalSuccess

    if (showInput) {
        const amountWei = amount ? parseUnits(amount, tokenData.token.decimals) : BigInt(0)
        const currentAllowance = allowance || BigInt(0)
        const needsApprovalForAmount = showInput === 'supply' && amountWei > currentAllowance

        return (
            <div className="flex items-center space-x-2">
                <input
                    type="number"
                    value={amount}
                    onChange={(e) => setAmount(e.target.value)}
                    placeholder="Amount"
                    className="w-20 px-2 py-1 text-xs border rounded"
                    disabled={isPending}
                />
                <Button
                    size="sm"
                    onClick={showInput === 'supply' ? handleSupply : handleBorrow}
                    disabled={isPending || !amount}
                >
                    {isPending ? (
                        needsApproval || approvalPending ? 'Approving...' : 
                        showInput === 'supply' ? 'Supplying...' : 'Borrowing...'
                    ) : (
                        needsApprovalForAmount ? 'Approve & Supply' :
                        showInput === 'supply' ? 'Confirm Supply' : 'Confirm Borrow'
                    )}
                </Button>
                <Button
                    variant="outline"
                    size="sm"
                    onClick={() => {
                        setShowInput(null)
                        setAmount('')
                        setNeedsApproval(false)
                    }}
                    disabled={isPending}
                >
                    Cancel
                </Button>
            </div>
        )
    }

    return (
        <div className="flex items-center space-x-2">
            <Button
                variant="default"
                size="sm"
                onClick={() => setShowInput('supply')}
                disabled={isPending}
            >
                Supply
            </Button>
            <Button
                variant="outline"
                size="sm"
                onClick={() => setShowInput('borrow')}
                disabled={isPending}
            >
                Borrow
            </Button>
            {hasError && (
                <span className="text-xs text-red-500">Error occurred</span>
            )}
            {isSuccess && (
                <span className="text-xs text-green-500">Success!</span>
            )}
        </div>
    )
}

export const createBorrowLendingColumns = (): ColumnDef<BorrowLendingData>[] => [
    {
        accessorKey: "token.symbol",
        header: ({ column }) => (
            <SortableHeader column={column}>Asset</SortableHeader>
        ),
        cell: ({ row }) => (
            <div className="flex items-center space-x-2">
                <div className="font-medium">{row.original.token.symbol}</div>
                <div className="text-sm text-muted-foreground">
                    {row.original.token.name}
                </div>
            </div>
        ),
    },
    {
        accessorKey: "supplyAPY",
        header: ({ column }) => (
            <SortableHeader column={column}>Supply APY</SortableHeader>
        ),
        cell: ({ row }) => (
            <div className="text-green-600 font-medium">
                {row.getValue("supplyAPY")}%
            </div>
        ),
    },
    {
        accessorKey: "borrowAPY",
        header: ({ column }) => (
            <SortableHeader column={column}>Borrow APY</SortableHeader>
        ),
        cell: ({ row }) => (
            <div className="text-red-600 font-medium">
                {row.getValue("borrowAPY")}%
            </div>
        ),
    },
    {
        accessorKey: "totalSupply",
        header: ({ column }) => (
            <SortableHeader column={column}>Total Supply</SortableHeader>
        ),
        cell: ({ row }) => (
            <div className="font-mono">
                ${row.getValue<number>("totalSupply").toLocaleString()}
            </div>
        ),
    },
    {
        accessorKey: "totalBorrow",
        header: ({ column }) => (
            <SortableHeader column={column}>Total Borrow</SortableHeader>
        ),
        cell: ({ row }) => (
            <div className="font-mono">
                ${row.getValue<number>("totalBorrow").toLocaleString()}
            </div>
        ),
    },
    {
        accessorKey: "price",
        header: ({ column }) => (
            <SortableHeader column={column}>Price</SortableHeader>
        ),
        cell: ({ row }) => (
            <div className="font-mono">
                ${row.getValue<number>("price").toFixed(2)}
            </div>
        ),
    },
    {
        accessorKey: "liquidity",
        header: ({ column }) => (
            <SortableHeader column={column}>Liquidity</SortableHeader>
        ),
        cell: ({ row }) => (
            <div className="font-mono">
                ${row.getValue<number>("liquidity").toLocaleString()}
            </div>
        ),
    },
    {
        id: "actions",
        header: "Actions",
        cell: ({ row }) => (
            <ActionButtons tokenData={row.original} />
        ),
    },
]