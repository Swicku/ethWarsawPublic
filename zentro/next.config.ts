import type {NextConfig} from "next";
import {createCivicAuthPlugin} from "@civic/auth-web3/nextjs";

const nextConfig: NextConfig = {
    /* config options here */
};

const withCivicAuth = createCivicAuthPlugin({
    clientId: "be84d765-851f-4c69-9c66-269afd79dbc5"
});

export default withCivicAuth(nextConfig)
