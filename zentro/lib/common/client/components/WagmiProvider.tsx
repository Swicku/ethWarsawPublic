import {WagmiProvider as BaseWagmiProvider} from "wagmi";
import {PropsWithChildren} from "react";
import {createConfig, http} from "wagmi";
import {mainnet, sepolia} from "wagmi/chains";
import {embeddedWallet} from "@civic/auth-web3/wagmi";

const wagmiConfig = createConfig({
    chains: [mainnet, sepolia],
    transports: {
        [mainnet.id]: http(),
        [sepolia.id]: http(),
    },
    connectors: [
        embeddedWallet(),
    ],
});


export const WagmiProvider = ({children}: PropsWithChildren) => {
    return <BaseWagmiProvider config={wagmiConfig}>{children}</BaseWagmiProvider>
}