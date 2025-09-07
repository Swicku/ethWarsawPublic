import {authMiddleware} from "@civic/auth-web3/nextjs/middleware"

export default authMiddleware();

export const config = {
    matcher: [
        '/((?!_next|favicon.ico|sitemap.xml|robots.txt|.*\\.jpg|.*\\.png|.*\\.svg|.*\\.gif).*)',
    ],
}

// Force middleware to run on Node.js runtime instead of Edge Runtime
export const runtime = 'nodejs';