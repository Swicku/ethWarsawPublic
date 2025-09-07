'use client'

import * as React from 'react'
import { DataTable } from '@/components/ui/DataTable'
import { useBorrowLendingData } from '@/lib/hooks/useBorrowLendingData'
import { createBorrowLendingColumns } from './columns'
import { PageHeader } from '@/lib/common/shared/components/PageHeader'
import { TransactionChart } from '@/components/ui/TransactionChart'
import { useAutoConnect } from '@civic/auth-web3/wagmi'

export default function BorrowLendingPage() {
    useAutoConnect()
    const { data, isLoading, error } = useBorrowLendingData()
    const columns = React.useMemo(() => createBorrowLendingColumns(), [])

    return (
        <div className="container mx-auto py-8">
            <PageHeader 
                title="Borrow & Lending"
                description="Manage your lending and borrowing positions across different assets."
            />
            
            <div className="mb-8">
                <TransactionChart />
            </div>
            
            <DataTable
                columns={columns}
                data={data || []}
                isLoading={isLoading}
                error={error}
                className="w-full"
            />
        </div>
    )
}