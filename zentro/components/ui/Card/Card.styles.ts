import {cva, type VariantProps} from 'class-variance-authority';

export const cardVariants = cva(
    "bg-card text-card-foreground flex flex-col gap-6 rounded-xl border py-6 shadow-sm",
    {
        variants: {
            variant: {
                default: "border",
                elevated: "border shadow-md",
                outlined: "border-2",
                ghost: "border-transparent shadow-none",
            },
            size: {
                sm: "py-4 gap-4",
                default: "py-6 gap-6",
                lg: "py-8 gap-8",
            },
        },
        defaultVariants: {
            variant: "default",
            size: "default",
        },
    }
)

export const cardHeaderVariants = cva(
    "@container/card-header grid auto-rows-min grid-rows-[auto_auto] items-start gap-1.5 px-6 has-data-[slot=card-action]:grid-cols-[1fr_auto] [.border-b]:pb-6",
    {
        variants: {
            spacing: {
                sm: "px-4 gap-1",
                default: "px-6 gap-1.5",
                lg: "px-8 gap-2",
            },
        },
        defaultVariants: {
            spacing: "default",
        },
    }
)

export const cardTitleVariants = cva(
    "leading-none font-semibold",
    {
        variants: {
            size: {
                sm: "text-sm",
                default: "text-base",
                lg: "text-lg",
                xl: "text-xl",
            },
        },
        defaultVariants: {
            size: "default",
        },
    }
)

export const cardDescriptionVariants = cva(
    "text-muted-foreground",
    {
        variants: {
            size: {
                sm: "text-xs",
                default: "text-sm",
                lg: "text-base",
            },
        },
        defaultVariants: {
            size: "default",
        },
    }
)

export const cardContentVariants = cva(
    "",
    {
        variants: {
            spacing: {
                sm: "px-4",
                default: "px-6",
                lg: "px-8",
            },
        },
        defaultVariants: {
            spacing: "default",
        },
    }
)

export const cardFooterVariants = cva(
    "flex items-center [.border-t]:pt-6",
    {
        variants: {
            spacing: {
                sm: "px-4",
                default: "px-6", 
                lg: "px-8",
            },
            justify: {
                start: "justify-start",
                center: "justify-center",
                end: "justify-end",
                between: "justify-between",
            },
        },
        defaultVariants: {
            spacing: "default",
            justify: "start",
        },
    }
)

export const cardActionVariants = cva(
    "col-start-2 row-span-2 row-start-1 self-start justify-self-end"
)

export type CardVariantProps = VariantProps<typeof cardVariants>
export type CardHeaderVariantProps = VariantProps<typeof cardHeaderVariants>
export type CardTitleVariantProps = VariantProps<typeof cardTitleVariants>
export type CardDescriptionVariantProps = VariantProps<typeof cardDescriptionVariants>
export type CardContentVariantProps = VariantProps<typeof cardContentVariants>
export type CardFooterVariantProps = VariantProps<typeof cardFooterVariants>
export type CardActionVariantProps = VariantProps<typeof cardActionVariants>