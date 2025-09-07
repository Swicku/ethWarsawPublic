"use client"

import * as React from "react"
import { cn } from "@/lib/common/shared/utils"
import {
    tableVariants,
    tableHeaderVariants,
    tableBodyVariants,
    tableRowVariants,
    tableHeadVariants,
    tableCellVariants,
    tableCaptionVariants,
    type TableVariantProps,
    type TableRowVariantProps,
    type TableCellVariantProps
} from "./Table.styles"

export const Table = React.forwardRef<
    HTMLTableElement,
    React.HTMLAttributes<HTMLTableElement> & TableVariantProps
>(({ className, variant, ...props }, ref) => (
    <div className="relative w-full overflow-auto">
        <table
            ref={ref}
            className={cn(tableVariants({ variant, className }))}
            {...props}
        />
    </div>
))
Table.displayName = "Table"

export const TableHeader = React.forwardRef<
    HTMLTableSectionElement,
    React.HTMLAttributes<HTMLTableSectionElement>
>(({ className, ...props }, ref) => (
    <thead
        ref={ref}
        className={cn(tableHeaderVariants(), className)}
        {...props}
    />
))
TableHeader.displayName = "TableHeader"

export const TableBody = React.forwardRef<
    HTMLTableSectionElement,
    React.HTMLAttributes<HTMLTableSectionElement>
>(({ className, ...props }, ref) => (
    <tbody
        ref={ref}
        className={cn(tableBodyVariants(), className)}
        {...props}
    />
))
TableBody.displayName = "TableBody"

export const TableFooter = React.forwardRef<
    HTMLTableSectionElement,
    React.HTMLAttributes<HTMLTableSectionElement>
>(({ className, ...props }, ref) => (
    <tfoot
        ref={ref}
        className={cn("border-t bg-muted/50 font-medium [&>tr]:last:border-b-0", className)}
        {...props}
    />
))
TableFooter.displayName = "TableFooter"

export const TableRow = React.forwardRef<
    HTMLTableRowElement,
    React.HTMLAttributes<HTMLTableRowElement> & TableRowVariantProps
>(({ className, variant, ...props }, ref) => (
    <tr
        ref={ref}
        className={cn(tableRowVariants({ variant, className }))}
        {...props}
    />
))
TableRow.displayName = "TableRow"

export const TableHead = React.forwardRef<
    HTMLTableCellElement,
    React.ThHTMLAttributes<HTMLTableCellElement>
>(({ className, ...props }, ref) => (
    <th
        ref={ref}
        className={cn(tableHeadVariants(), className)}
        {...props}
    />
))
TableHead.displayName = "TableHead"

export const TableCell = React.forwardRef<
    HTMLTableCellElement,
    React.TdHTMLAttributes<HTMLTableCellElement> & TableCellVariantProps
>(({ className, variant, ...props }, ref) => (
    <td
        ref={ref}
        className={cn(tableCellVariants({ variant, className }))}
        {...props}
    />
))
TableCell.displayName = "TableCell"

export const TableCaption = React.forwardRef<
    HTMLTableCaptionElement,
    React.HTMLAttributes<HTMLTableCaptionElement>
>(({ className, ...props }, ref) => (
    <caption
        ref={ref}
        className={cn(tableCaptionVariants(), className)}
        {...props}
    />
))
TableCaption.displayName = "TableCaption"