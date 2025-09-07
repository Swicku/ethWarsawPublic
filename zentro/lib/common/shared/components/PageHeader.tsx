'use client'

import * as React from 'react'

interface PageHeaderProps {
    title: string
    description: string
    className?: string
}

export const PageHeader = ({ title, description, className }: PageHeaderProps) => {
    return (
        <div className={`mb-8 ${className || ''}`}>
            <h1 className="text-3xl font-bold tracking-tight">{title}</h1>
            <p className="text-muted-foreground">
                {description}
            </p>
        </div>
    )
}