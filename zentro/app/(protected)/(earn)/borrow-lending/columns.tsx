'use client'

import { type ColumnDef } from '@tanstack/react-table'
import { SortableHeader } from '@/components/ui/DataTable'
import { Button } from '@/components/ui/Button'
import { type BorrowLendingData } from '@/lib/hooks/useBorrowLendingData'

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
        accessorKey: "utilization",
        header: ({ column }) => (
            <SortableHeader column={column}>Utilization</SortableHeader>
        ),
        cell: ({ row }) => {
            const utilization = row.getValue<number>("utilization")
            return (
                <div className="flex items-center space-x-2">
                    <div className="w-full bg-muted rounded-full h-2">
                        <div
                            className="bg-primary h-2 rounded-full"
                            style={{ width: `${utilization}%` }}
                        />
                    </div>
                    <span className="text-sm font-medium">{utilization}%</span>
                </div>
            )
        },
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
            <div className="flex items-center space-x-2">
                <Button
                    variant="default"
                    size="sm"
                    onClick={() => {
                        // TODO: Implement supply functionality
                        console.log('Supply clicked for:', row.original.token.symbol)
                    }}
                >
                    Supply
                </Button>
                <Button
                    variant="outline"
                    size="sm"
                    onClick={() => {
                        // TODO: Implement borrow functionality
                        console.log('Borrow clicked for:', row.original.token.symbol)
                    }}
                >
                    Borrow
                </Button>
            </div>
        ),
    },
]