import {cva, type VariantProps} from 'class-variance-authority';

export const dropdownMenuContentVariants = cva(
    "bg-popover text-popover-foreground data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0 data-[state=closed]:zoom-out-95 data-[state=open]:zoom-in-95 data-[side=bottom]:slide-in-from-top-2 data-[side=left]:slide-in-from-right-2 data-[side=right]:slide-in-from-left-2 data-[side=top]:slide-in-from-bottom-2 z-50 max-h-(--radix-dropdown-menu-content-available-height) min-w-[8rem] origin-(--radix-dropdown-menu-content-transform-origin) overflow-x-hidden overflow-y-auto rounded-md border p-1 shadow-md",
    {
        variants: {},
        defaultVariants: {},
    }
)

export const dropdownMenuItemVariants = cva(
    "focus:bg-accent focus:text-accent-foreground relative flex cursor-default items-center gap-2 rounded-sm px-2 py-1.5 text-sm outline-hidden select-none data-[disabled]:pointer-events-none data-[disabled]:opacity-50 [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4",
    {
        variants: {
            variant: {
                default: "",
                destructive: "data-[variant=destructive]:text-destructive data-[variant=destructive]:focus:bg-destructive/10 dark:data-[variant=destructive]:focus:bg-destructive/20 data-[variant=destructive]:focus:text-destructive data-[variant=destructive]:*:[svg]:!text-destructive",
            },
            inset: {
                true: "data-[inset]:pl-8",
                false: "",
            },
        },
        defaultVariants: {
            variant: "default",
            inset: false,
        },
    }
)

export const dropdownMenuCheckboxItemVariants = cva(
    "focus:bg-accent focus:text-accent-foreground relative flex cursor-default items-center gap-2 rounded-sm py-1.5 pr-2 pl-8 text-sm outline-hidden select-none data-[disabled]:pointer-events-none data-[disabled]:opacity-50 [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4",
    {
        variants: {},
        defaultVariants: {},
    }
)

export const dropdownMenuRadioItemVariants = cva(
    "focus:bg-accent focus:text-accent-foreground relative flex cursor-default items-center gap-2 rounded-sm py-1.5 pr-2 pl-8 text-sm outline-hidden select-none data-[disabled]:pointer-events-none data-[disabled]:opacity-50 [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4",
    {
        variants: {},
        defaultVariants: {},
    }
)

export const dropdownMenuLabelVariants = cva(
    "px-2 py-1.5 text-sm font-medium",
    {
        variants: {
            inset: {
                true: "data-[inset]:pl-8",
                false: "",
            },
        },
        defaultVariants: {
            inset: false,
        },
    }
)

export const dropdownMenuSeparatorVariants = cva(
    "bg-border -mx-1 my-1 h-px",
    {
        variants: {},
        defaultVariants: {},
    }
)

export const dropdownMenuShortcutVariants = cva(
    "text-muted-foreground ml-auto text-xs tracking-widest",
    {
        variants: {},
        defaultVariants: {},
    }
)

export const dropdownMenuSubTriggerVariants = cva(
    "focus:bg-accent focus:text-accent-foreground data-[state=open]:bg-accent data-[state=open]:text-accent-foreground flex cursor-default items-center rounded-sm px-2 py-1.5 text-sm outline-hidden select-none",
    {
        variants: {
            inset: {
                true: "data-[inset]:pl-8",
                false: "",
            },
        },
        defaultVariants: {
            inset: false,
        },
    }
)

export const dropdownMenuSubContentVariants = cva(
    "bg-popover text-popover-foreground data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0 data-[state=closed]:zoom-out-95 data-[state=open]:zoom-in-95 data-[side=bottom]:slide-in-from-top-2 data-[side=left]:slide-in-from-right-2 data-[side=right]:slide-in-from-left-2 data-[side=top]:slide-in-from-bottom-2 z-50 min-w-[8rem] origin-(--radix-dropdown-menu-content-transform-origin) overflow-hidden rounded-md border p-1 shadow-lg",
    {
        variants: {},
        defaultVariants: {},
    }
)

export type DropdownMenuContentVariantProps = VariantProps<typeof dropdownMenuContentVariants>
export type DropdownMenuItemVariantProps = VariantProps<typeof dropdownMenuItemVariants>
export type DropdownMenuCheckboxItemVariantProps = VariantProps<typeof dropdownMenuCheckboxItemVariants>
export type DropdownMenuRadioItemVariantProps = VariantProps<typeof dropdownMenuRadioItemVariants>
export type DropdownMenuLabelVariantProps = VariantProps<typeof dropdownMenuLabelVariants>
export type DropdownMenuSeparatorVariantProps = VariantProps<typeof dropdownMenuSeparatorVariants>
export type DropdownMenuShortcutVariantProps = VariantProps<typeof dropdownMenuShortcutVariants>
export type DropdownMenuSubTriggerVariantProps = VariantProps<typeof dropdownMenuSubTriggerVariants>
export type DropdownMenuSubContentVariantProps = VariantProps<typeof dropdownMenuSubContentVariants>