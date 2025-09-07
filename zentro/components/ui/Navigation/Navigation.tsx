"use client"

import * as React from "react"
import Link from "next/link"
import * as NavigationMenuPrimitive from "@radix-ui/react-navigation-menu"
import * as Dialog from "@radix-ui/react-dialog"
import {cva} from "class-variance-authority"
import {ChevronDownIcon, Menu, X, Wallet, Copy, Check, Loader2} from "lucide-react"
import {UserButton, useUser} from "@civic/auth-web3/react"
import {userHasWallet} from "@civic/auth-web3"
import {NavigationVariantProps, navigationVariants} from "./Navigation.styles"
import {cn} from "@/lib/common/shared/utils"
import {ThemeToggle} from "@/lib/common/client/components";
import {Logo} from "@/components/ui/Logo";

const navigationMenuTriggerStyle = cva(
    "group inline-flex h-9 w-max items-center justify-center rounded-md bg-background px-4 py-2 text-sm font-medium hover:bg-accent hover:text-accent-foreground focus:bg-accent focus:text-accent-foreground disabled:pointer-events-none disabled:opacity-50 data-[state=open]:hover:bg-accent data-[state=open]:text-accent-foreground data-[state=open]:focus:bg-accent data-[state=open]:bg-accent/50 focus-visible:ring-ring/50 outline-none transition-[color,box-shadow] focus-visible:ring-[3px] focus-visible:outline-1"
)

const truncateAddress = (address: string): string => {
    return `${address.slice(0, 6)}...${address.slice(-4)}`
}

interface WalletDisplayProps {
    address: string
    className?: string
    isLoading?: boolean
    variant?: 'mobile' | 'desktop'
}

const WalletDisplay = ({ address, className, isLoading = false, variant = 'desktop' }: WalletDisplayProps) => {
    const [copied, setCopied] = React.useState(false)
    
    const copyToClipboard = async () => {
        try {
            await navigator.clipboard.writeText(address)
            setCopied(true)
            setTimeout(() => setCopied(false), 2000)
        } catch (err) {
            console.error('Failed to copy address:', err)
        }
    }

    if (isLoading) {
        return (
            <div className={cn(
                "flex items-center gap-2 px-2 py-1 bg-muted/50 rounded-md",
                className
            )}>
                <Wallet className="h-3 w-3 text-muted-foreground" />
                <Loader2 className="h-3 w-3 animate-spin text-muted-foreground" />
                <span className="font-mono text-xs text-muted-foreground">
                    Loading...
                </span>
            </div>
        )
    }

    return (
        <button
            onClick={copyToClipboard}
            className={cn(
                "flex items-center gap-2 px-2 py-1 bg-muted/50 rounded-md hover:bg-muted/70 transition-colors cursor-pointer group",
                variant === 'desktop' && "hover:bg-muted/50 hover:text-muted-foreground",
                className
            )}
            aria-label={`Wallet address: ${address}. Click to copy full address.`}
            title="Click to copy full wallet address"
        >
            <Wallet className="h-3 w-3 text-muted-foreground" />
            <span className="font-mono text-xs text-muted-foreground">
                {truncateAddress(address)}
            </span>
            {copied ? (
                <Check className="h-3 w-3 text-green-500" />
            ) : (
                <Copy className="h-3 w-3 text-muted-foreground opacity-0 group-hover:opacity-100 transition-opacity" />
            )}
        </button>
    )
}

function NavigationMenu({
                            className,
                            children,
                            viewport = true,
                            ...props
                        }: React.ComponentProps<typeof NavigationMenuPrimitive.Root> & {
    viewport?: boolean
}) {
    return (
        <NavigationMenuPrimitive.Root
            data-slot="navigation-menu"
            data-viewport={viewport}
            className={cn(
                "group/navigation-menu relative flex flex-1 items-center justify-between",
                className
            )}
            {...props}
        >
            {children}
            {viewport && <NavigationMenuViewport/>}
        </NavigationMenuPrimitive.Root>
    )
}

function NavigationMenuList({
                                className,
                                ...props
                            }: React.ComponentProps<typeof NavigationMenuPrimitive.List>) {
    return (
        <NavigationMenuPrimitive.List
            data-slot="navigation-menu-list"
            className={cn(
                "group flex flex-1 list-none items-center justify-center gap-1",
                className
            )}
            {...props}
        />
    )
}

function NavigationMenuItem({
                                className,
                                ...props
                            }: React.ComponentProps<typeof NavigationMenuPrimitive.Item>) {
    return (
        <NavigationMenuPrimitive.Item
            data-slot="navigation-menu-item"
            className={cn("relative", className)}
            {...props}
        />
    )
}

function NavigationMenuTrigger({
                                   className,
                                   children,
                                   ...props
                               }: React.ComponentProps<typeof NavigationMenuPrimitive.Trigger>) {
    return (
        <NavigationMenuPrimitive.Trigger
            data-slot="navigation-menu-trigger"
            className={cn(navigationMenuTriggerStyle(), "group", className)}
            {...props}
        >
            {children}{" "}
            <ChevronDownIcon
                className="relative top-[1px] ml-1 size-3 transition duration-300 group-data-[state=open]:rotate-180"
                aria-hidden="true"
            />
        </NavigationMenuPrimitive.Trigger>
    )
}

function NavigationMenuContent({
                                   className,
                                   ...props
                               }: React.ComponentProps<typeof NavigationMenuPrimitive.Content>) {
    return (
        <NavigationMenuPrimitive.Content
            data-slot="navigation-menu-content"
            className={cn(
                "data-[motion^=from-]:animate-in data-[motion^=to-]:animate-out data-[motion^=from-]:fade-in data-[motion^=to-]:fade-out data-[motion=from-end]:slide-in-from-right-52 data-[motion=from-start]:slide-in-from-left-52 data-[motion=to-end]:slide-out-to-right-52 data-[motion=to-start]:slide-out-to-left-52 top-0 left-0 w-full p-2 pr-2.5 md:absolute md:w-auto",
                "group-data-[viewport=false]/navigation-menu:bg-popover group-data-[viewport=false]/navigation-menu:text-popover-foreground group-data-[viewport=false]/navigation-menu:data-[state=open]:animate-in group-data-[viewport=false]/navigation-menu:data-[state=closed]:animate-out group-data-[viewport=false]/navigation-menu:data-[state=closed]:zoom-out-95 group-data-[viewport=false]/navigation-menu:data-[state=open]:zoom-in-95 group-data-[viewport=false]/navigation-menu:data-[state=open]:fade-in-0 group-data-[viewport=false]/navigation-menu:data-[state=closed]:fade-out-0 group-data-[viewport=false]/navigation-menu:top-full group-data-[viewport=false]/navigation-menu:mt-1.5 group-data-[viewport=false]/navigation-menu:overflow-hidden group-data-[viewport=false]/navigation-menu:rounded-md group-data-[viewport=false]/navigation-menu:border group-data-[viewport=false]/navigation-menu:shadow group-data-[viewport=false]/navigation-menu:duration-200 **:data-[slot=navigation-menu-link]:focus:ring-0 **:data-[slot=navigation-menu-link]:focus:outline-none",
                className
            )}
            {...props}
        />
    )
}

function NavigationMenuViewport({
                                    className,
                                    ...props
                                }: React.ComponentProps<typeof NavigationMenuPrimitive.Viewport>) {
    return (
        <div
            className={cn(
                "absolute top-full left-1/2 -translate-x-1/2 isolate z-50 flex justify-center"
            )}
        >
            <NavigationMenuPrimitive.Viewport
                data-slot="navigation-menu-viewport"
                className={cn(
                    "origin-top-center bg-popover text-popover-foreground data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=closed]:zoom-out-95 data-[state=open]:zoom-in-90 relative mt-1.5 h-[var(--radix-navigation-menu-viewport-height)] w-full overflow-hidden rounded-md border shadow md:w-[var(--radix-navigation-menu-viewport-width)]",
                    className
                )}
                {...props}
            />
        </div>
    )
}

function NavigationMenuLink({
                                className,
                                ...props
                            }: React.ComponentProps<typeof NavigationMenuPrimitive.Link>) {
    return (
        <NavigationMenuPrimitive.Link
            data-slot="navigation-menu-link"
            className={cn(
                "data-[active=true]:focus:bg-accent data-[active=true]:hover:bg-accent data-[active=true]:bg-accent/50 data-[active=true]:text-accent-foreground hover:bg-accent hover:text-accent-foreground focus:bg-accent focus:text-accent-foreground focus-visible:ring-ring/50 [&_svg:not([class*='text-'])]:text-muted-foreground flex flex-col gap-1 rounded-sm p-2 text-sm transition-all outline-none focus-visible:ring-[3px] focus-visible:outline-1 [&_svg:not([class*='size-'])]:size-4",
                className
            )}
            {...props}
        />
    )
}

export interface NavigationItem {
    title: string
    href?: string
    items?: NavigationItem[]
    description?: string
}

export interface NavigationProps extends NavigationVariantProps {
    items: NavigationItem[]
    className?: string
    viewport?: boolean
}

function MobileNavigation({items}: { items: NavigationItem[] }) {
    const [open, setOpen] = React.useState(false);
    const userContext = useUser()
    const walletAddress = userHasWallet(userContext) ? userContext.ethereum.address : null
    const isUserLoading = !userContext || userContext.isLoading

    return (
        <div className="md:hidden">
            <Dialog.Root open={open} onOpenChange={setOpen}>
                <Dialog.Trigger asChild>
                    <button
                        className={cn(
                            navigationMenuTriggerStyle(),
                            "h-12 w-12 px-0 mr-4 mt-2"
                        )}
                        aria-label="Toggle navigation menu"
                    >
                        <Menu className="h-6 w-6"/>
                    </button>
                </Dialog.Trigger>

                <Dialog.Portal>
                    <Dialog.Overlay className="fixed inset-0 z-50 bg-background/80 backdrop-blur-sm"/>
                    <Dialog.Content
                        className="fixed left-0 top-0 z-50 h-full w-4/5 max-w-sm border-r bg-background p-6 shadow-lg duration-200 ease-in-out data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=closed]:slide-out-to-left data-[state=open]:slide-in-from-left">
                        <div className="flex items-center justify-between mb-6">
                            <h2 className="text-lg font-semibold">Navigation</h2>
                            <Dialog.Close asChild>
                                <button
                                    className={cn(
                                        navigationMenuTriggerStyle(),
                                        "h-9 w-9 px-0"
                                    )}
                                    aria-label="Close navigation menu"
                                >
                                    <X className="h-4 w-4"/>
                                </button>
                            </Dialog.Close>
                        </div>

                        <div className="flex flex-col space-y-4">
                            <nav className="flex flex-col space-y-2">
                                {items.map((item, index) => (
                                    <div key={index} className="space-y-2">
                                        {item.items && item.items.length > 0 ? (
                                            <>
                                                <div className="font-medium text-sm text-foreground px-2 py-1">
                                                    {item.title}
                                                </div>
                                                <div className="pl-4 space-y-1">
                                                    {item.items.map((subItem, subIndex) => (
                                                        <Link
                                                            key={subIndex}
                                                            href={subItem.href || "#"}
                                                            onClick={() => setOpen(false)}
                                                            className="block px-2 py-2 text-sm rounded-md hover:bg-accent hover:text-accent-foreground transition-colors"
                                                        >
                                                            <div className="font-medium">{subItem.title}</div>
                                                            {subItem.description && (
                                                                <div className="text-xs text-muted-foreground mt-1">
                                                                    {subItem.description}
                                                                </div>
                                                            )}
                                                        </Link>
                                                    ))}
                                                </div>
                                            </>
                                        ) : (
                                            <Link
                                                href={item.href || "#"}
                                                onClick={() => setOpen(false)}
                                                className="block px-2 py-2 text-sm font-medium rounded-md hover:bg-accent hover:text-accent-foreground transition-colors"
                                            >
                                                {item.title}
                                            </Link>
                                        )}
                                    </div>
                                ))}
                            </nav>

                            <div className="flex items-center gap-4 pt-4 border-t">
                                {(isUserLoading || walletAddress) && (
                                    <WalletDisplay 
                                        address={walletAddress || ''}
                                        isLoading={isUserLoading && !walletAddress}
                                        variant="mobile"
                                    />
                                )}
                                <div className="flex items-center gap-2">
                                    <UserButton className="!p-1 !h-8 !w-8"/>
                                </div>
                                <div className="flex items-center gap-2">
                                    <ThemeToggle/>
                                </div>
                            </div>
                        </div>
                    </Dialog.Content>
                </Dialog.Portal>
            </Dialog.Root>
        </div>
    );
}

export const Navigation = ({
                               items,
                               className,
                               variant,
                               size,
                               viewport = true,
                               ...props
                           }: NavigationProps) => {
    const userContext = useUser()
    const walletAddress = userHasWallet(userContext) ? userContext.ethereum.address : null
    const isUserLoading = !userContext || userContext.isLoading
    
    return (
        <div className="w-full">
            <NavigationMenu
                viewport={viewport}
                className={cn(navigationVariants({variant, size, className}), 'hidden md:flex')}
                {...props}
            >
                <div className="flex items-center mr-6">
                    <Logo width={120} height={36} />
                </div>
                <NavigationMenuList>
                    {items.map((item, index) => (
                        <NavigationMenuItem key={index}>
                            {item.items && item.items.length > 0 ? (
                                <>
                                    <NavigationMenuTrigger>{item.title}</NavigationMenuTrigger>
                                    <NavigationMenuContent>
                                        <ul className="grid gap-2 p-4 md:w-[400px] lg:w-[500px] lg:grid-cols-2">
                                            {item.items.map((subItem, subIndex) => (
                                                <li key={subIndex}>
                                                    <NavigationMenuLink asChild>
                                                        <Link
                                                            href={subItem.href || "#"}
                                                            className="block select-none space-y-1 rounded-md p-3 leading-none no-underline outline-none transition-colors hover:bg-accent hover:text-accent-foreground focus:bg-accent focus:text-accent-foreground"
                                                        >
                                                            <div className="text-sm font-medium leading-none">
                                                                {subItem.title}
                                                            </div>
                                                            {subItem.description && (
                                                                <p className="line-clamp-2 text-sm leading-snug text-muted-foreground">
                                                                    {subItem.description}
                                                                </p>
                                                            )}
                                                        </Link>
                                                    </NavigationMenuLink>
                                                </li>
                                            ))}
                                        </ul>
                                    </NavigationMenuContent>
                                </>
                            ) : (
                                <NavigationMenuLink asChild>
                                    <Link href={item.href || "#"} className="block">
                                        {item.title}
                                    </Link>
                                </NavigationMenuLink>
                            )}
                        </NavigationMenuItem>
                    ))}
                </NavigationMenuList>

                <NavigationMenuList>
                    {(isUserLoading || walletAddress) && (
                        <NavigationMenuItem>
                            <WalletDisplay 
                                address={walletAddress || ''}
                                isLoading={isUserLoading && !walletAddress}
                                variant="desktop"
                                className={cn(navigationMenuTriggerStyle(), "!cursor-pointer !hover:bg-muted/70")}
                            />
                        </NavigationMenuItem>
                    )}
                    
                    <NavigationMenuItem>
                        <div className={cn(navigationMenuTriggerStyle())}>
                            <UserButton className="!p-1 !h-8 !w-8"/>
                        </div>
                    </NavigationMenuItem>

                    <NavigationMenuItem>
                        <div className={cn(navigationMenuTriggerStyle())}>
                            <ThemeToggle/>
                        </div>
                    </NavigationMenuItem>
                </NavigationMenuList>
            </NavigationMenu>

            <div className="flex md:hidden items-center justify-between">
                <div className="flex items-center ml-4 mt-2 md:ml-0 md:mt-0">
                    <Logo width={100} height={30} />
                </div>
                <div className="flex items-center">
                    <MobileNavigation items={items}/>
                </div>
            </div>
        </div>
    )
}