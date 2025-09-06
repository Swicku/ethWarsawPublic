import { cva, type VariantProps } from 'class-variance-authority';

export const loaderVariants = cva(
    "animate-spin",
    {
        variants: {
            size: {
                xs: "h-3 w-3",
                sm: "h-4 w-4",
                default: "h-5 w-5",
                md: "h-6 w-6",
                lg: "h-8 w-8",
                xl: "h-10 w-10",
            },
            color: {
                default: "text-current",
                muted: "text-muted-foreground",
                primary: "text-primary",
                destructive: "text-destructive",
                white: "text-white",
            },
        },
        defaultVariants: {
            size: "default",
            color: "default",
        },
    }
)

export const loaderContainerVariants = cva(
    "flex items-center gap-2",
    {
        variants: {
            justify: {
                start: "justify-start",
                center: "justify-center",
                end: "justify-end",
            },
        },
        defaultVariants: {
            justify: "start",
        },
    }
)

export type LoaderVariantProps = VariantProps<typeof loaderVariants>
export type LoaderContainerVariantProps = VariantProps<typeof loaderContainerVariants>