"use client"

import * as React from "react"
import { cn } from "@/lib/common/shared/utils"

export interface PortfolioLegendData {
    name: string
    value: number
    fill?: string
    color?: string
    logo?: string
}

export interface PortfolioLegendProps {
    data: PortfolioLegendData[]
    className?: string
    showValues?: boolean
    totalValue?: number
}

export const PortfolioLegend = ({
    data,
    className,
    showValues = true,
    totalValue
}: PortfolioLegendProps) => {
    if (!data?.length) {
        return null
    }

    const total = totalValue || data.reduce((sum, item) => sum + item.value, 0)

    return (
        <div className={cn("space-y-3", className)}>
            <div className="text-sm font-medium text-muted-foreground mb-4">
                Portfolio Breakdown
            </div>
            {data.map((item, index) => {
                const percentage = total > 0 ? ((item.value / total) * 100).toFixed(1) : 0
                
                return (
                    <div
                        key={`${item.name}-${index}`}
                        className="flex items-center justify-between py-2 px-3 rounded-lg hover:bg-muted/50 transition-colors"
                    >
                        <div className="flex items-center gap-3 flex-1 min-w-0">
                            <div className="flex items-center justify-center h-6 w-6 rounded-full shrink-0 bg-muted/50 overflow-hidden">
                                {item.logo ? (
                                    <img 
                                        src={item.logo} 
                                        alt={item.name} 
                                        className="w-4 h-4 object-contain"
                                    />
                                ) : (
                                    <div
                                        className="h-3 w-3 rounded-full"
                                        style={{
                                            backgroundColor: item.color || item.fill || `hsl(${index * 60}, 70%, 50%)`
                                        }}
                                    />
                                )}
                            </div>
                            <div className="flex-1 min-w-0">
                                <div className="text-sm font-medium truncate">
                                    {item.name}
                                </div>
                                <div className="text-xs text-muted-foreground">
                                    {percentage}% of portfolio
                                </div>
                            </div>
                        </div>
                        {showValues && (
                            <div className="text-sm font-mono font-medium text-right ml-2">
                                {item.value.toFixed(2)}
                            </div>
                        )}
                    </div>
                )
            })}
        </div>
    )
}