import {cva, type VariantProps} from 'class-variance-authority';

export const chartContainerVariants = cva(
    "[&_.recharts-cartesian-axis-tick_text]:fill-muted-foreground [&_.recharts-cartesian-grid_line[stroke='#ccc']]:stroke-border/50 [&_.recharts-curve.recharts-tooltip-cursor]:stroke-border [&_.recharts-polar-grid_[stroke='#ccc']]:stroke-border [&_.recharts-radial-bar-background-sector]:fill-muted [&_.recharts-rectangle.recharts-tooltip-cursor]:fill-muted [&_.recharts-reference-line_[stroke='#ccc']]:stroke-border flex justify-center text-xs [&_.recharts-dot[stroke='#fff']]:stroke-transparent [&_.recharts-layer]:outline-hidden [&_.recharts-sector]:outline-hidden [&_.recharts-sector[stroke='#fff']]:stroke-transparent [&_.recharts-surface]:outline-hidden",
    {
        variants: {
            aspect: {
                video: "aspect-video",
                square: "aspect-square",
                auto: "aspect-auto",
                portrait: "aspect-[3/4]",
                wide: "aspect-[16/9]",
            },
            size: {
                sm: "h-[200px]",
                default: "h-[350px]",
                lg: "h-[400px]",
                xl: "h-[500px]",
                auto: "h-auto",
            },
        },
        defaultVariants: {
            aspect: "video",
            size: "default",
        },
    }
)

export const chartTooltipVariants = cva(
    "rounded-lg border bg-background p-2 shadow-md",
    {
        variants: {
            variant: {
                default: "border bg-background",
                minimal: "border-none bg-background/80 backdrop-blur-sm",
                outlined: "border-2 bg-background",
            },
            size: {
                sm: "p-1 text-xs",
                default: "p-2 text-sm",
                lg: "p-3 text-base",
            },
        },
        defaultVariants: {
            variant: "default",
            size: "default",
        },
    }
)

export const chartLegendVariants = cva(
    "flex items-center justify-center",
    {
        variants: {
            position: {
                top: "mb-4",
                bottom: "mt-4", 
                left: "mr-4 flex-col",
                right: "ml-4 flex-col",
            },
            alignment: {
                start: "justify-start",
                center: "justify-center",
                end: "justify-end",
            },
        },
        defaultVariants: {
            position: "bottom",
            alignment: "center",
        },
    }
)

export type ChartContainerVariantProps = VariantProps<typeof chartContainerVariants>
export type ChartTooltipVariantProps = VariantProps<typeof chartTooltipVariants>
export type ChartLegendVariantProps = VariantProps<typeof chartLegendVariants>