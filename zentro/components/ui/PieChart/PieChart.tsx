"use client"

import * as React from "react"
import {Pie, PieChart as RechartsPieChart} from "recharts"
import {PieChartVariantProps, pieChartVariants} from "./PieChart.styles"
import {cn} from "@/lib/common/shared/utils"
import {
    ChartConfig,
    ChartContainer,
    ChartTooltip,
    ChartTooltipContent,
    ChartLegend,
    ChartLegendContent,
} from "@/components/ui/Chart"

export interface PieChartData {
    name: string
    value: number
    fill?: string
}

export interface PieChartProps extends PieChartVariantProps {
    data: PieChartData[]
    config: ChartConfig
    className?: string
    innerRadius?: number
    dataKey?: string
    nameKey?: string
    showTooltip?: boolean
    showLegend?: boolean
}

export const PieChart = ({
                             data,
                             config,
                             className,
                             size,
                             innerRadius = 60,
                             dataKey = "value",
                             nameKey = "name",
                             showTooltip = true,
                             showLegend = false,
                             ...props
                         }: PieChartProps) => {
    return (
        <ChartContainer
            config={config}
            className={cn(pieChartVariants({size, className}))}
            {...props}
        >
            <RechartsPieChart>
                {showTooltip && (
                    <ChartTooltip
                        cursor={false}
                        content={<ChartTooltipContent hideLabel/>}
                    />
                )}
                {showLegend && (
                    <ChartLegend content={<ChartLegendContent/>}/>
                )}
                <Pie
                    data={data}
                    dataKey={dataKey}
                    nameKey={nameKey}
                    innerRadius={innerRadius}
                />
            </RechartsPieChart>
        </ChartContainer>
    )
}