'use client';

import {Geist, Geist_Mono} from "next/font/google";
import "./globals.css";
import {QueryClientProvider, ThemeProvider, WagmiProvider} from "@/lib/common/client/components";
import {Navigation, NavigationItem} from "@/components/ui/Navigation";
import {CivicAuthProvider} from "@civic/auth-web3/nextjs";
import {sepolia} from "wagmi/chains";
import {routes} from "@/routes";

const geistSans = Geist({
    variable: "--font-geist-sans",
    subsets: ["latin"],
});

const geistMono = Geist_Mono({
    variable: "--font-geist-mono",
    subsets: ["latin"],
});

const navigationItems: NavigationItem[] = [
    {
        title: "Portfolio",
        href: routes.portfolio,
    },
    {
        title: 'Analytics'
    },
    {
        title: "Earn",
        items: [
            {
                title: "Web Development",
                href: "/products/web",
                description: "Build modern web applications",
            },
            {
                title: "Mobile Apps",
                href: "/products/mobile",
                description: "Create native mobile experiences",
            },
            {
                title: "Design Services",
                href: "/products/design",
                description: "Professional UI/UX design",
            },
        ],
    },
    {
        title: "Docs",
        href: "/about",
    },

];

export default function RootLayout({
                                       children,
                                   }: Readonly<{
    children: React.ReactNode;
}>) {
    return (
        <html lang="en" suppressHydrationWarning>
        <body
            className={`${geistSans.variable} ${geistMono.variable} antialiased`}
        >
        <ThemeProvider
            attribute="class"
            defaultTheme="system"
            enableSystem
            disableTransitionOnChange
        >
            <QueryClientProvider>
                <WagmiProvider>
                    <CivicAuthProvider initialChain={sepolia}>
                        <div className="min-h-screen">
                            <div
                                className="sticky items-baseline top-0 z-50 w-full bg-transparent md:bg-background border-b border-border/40 pb-2">
                                <Navigation items={navigationItems} className="container mx-auto p-4"/>
                            </div>
                            <main className="container mx-auto p-4">
                                {children}
                            </main>
                        </div>
                    </CivicAuthProvider>
                </WagmiProvider>
            </QueryClientProvider>
        </ThemeProvider>
        </body>
        </html>
    );
}
