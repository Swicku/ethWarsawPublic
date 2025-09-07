import { cva, type VariantProps } from 'class-variance-authority';

export const tableVariants = cva(
    "w-full caption-bottom text-sm",
    {
        variants: {
            variant: {
                default: "",
            },
        },
        defaultVariants: {
            variant: "default",
        },
    }
)

export const tableHeaderVariants = cva(
    "[&_tr]:border-b"
)

export const tableBodyVariants = cva(
    "[&_tr:last-child]:border-0"
)

export const tableRowVariants = cva(
    "border-b transition-colors hover:bg-muted/50 data-[state=selected]:bg-muted",
    {
        variants: {
            variant: {
                default: "",
                header: "hover:bg-transparent",
            },
        },
        defaultVariants: {
            variant: "default",
        },
    }
)

export const tableHeadVariants = cva(
    "h-12 px-4 text-left align-middle font-medium text-muted-foreground [&:has([role=checkbox])]:pr-0"
)

export const tableCellVariants = cva(
    "p-4 align-middle [&:has([role=checkbox])]:pr-0",
    {
        variants: {
            variant: {
                default: "",
                numeric: "text-right font-mono",
            },
        },
        defaultVariants: {
            variant: "default",
        },
    }
)

export const tableCaptionVariants = cva(
    "mt-4 text-sm text-muted-foreground"
)

export type TableVariantProps = VariantProps<typeof tableVariants>
export type TableRowVariantProps = VariantProps<typeof tableRowVariants>
export type TableCellVariantProps = VariantProps<typeof tableCellVariants>