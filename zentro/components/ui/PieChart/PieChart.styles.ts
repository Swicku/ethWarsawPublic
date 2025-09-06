import {cva, type VariantProps} from 'class-variance-authority';

export const pieChartVariants = cva(
    "mx-auto aspect-square",
    {
        variants: {
            size: {
                sm: "max-h-[200px]",
                default: "max-h-[250px]",
                lg: "max-h-[300px]",
                xl: "max-h-[400px]",
            },
        },
        defaultVariants: {
            size: "default",
        },
    }
)

export type PieChartVariantProps = VariantProps<typeof pieChartVariants>