'use client';

import {useUser} from "@civic/auth-web3/react";
import {PropsWithChildren} from "react";

export default function PortfolioLayout({children}: PropsWithChildren) {
    const userContext = useUser();

    if (!userContext.isAuthenticated) {
        return <div>You are not authenticated</div>
    }

    return <div className="container mx-auto p-4">{children}</div>;
}