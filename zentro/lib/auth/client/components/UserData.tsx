'use client'

import {useUser, useWallet} from "@civic/auth-web3/react";

export const UserData = () => {
    const {user} = useUser();
    const {wallet, address} = useWallet({type: 'ethereum'})

    if (!user) return <div>User not logged in</div>

    console.log(wallet);

    return (
        <>
            <p>Wallet: {address}</p>
        </>
    )
}