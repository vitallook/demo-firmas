import { type Chain, createClient, fallback, http } from "viem";
import { hoodi, mainnet } from "viem/chains";
import { createConfig, webSocket } from "wagmi";
import { wagmiConnectors } from "@/web3/connectors";

const infuraApiKey = process.env.NEXT_PUBLIC_INFURA_API_KEY;

if (!infuraApiKey) {
  throw new Error("`NEXT_PUBLIC_INFURA_API_KEY` no está definido");
}

const chains = [mainnet, hoodi] as [Chain, ...Chain[]];

export const config = createConfig({
  chains,
  connectors: wagmiConnectors(),
  ssr: true,
  client({ chain }) {
    return createClient({
      chain,
      transport: fallback([
        chain.id === mainnet.id
          ? webSocket(`wss://mainnet.infura.io/ws/v3/${infuraApiKey}`)
          : chain.id === hoodi.id
            ? webSocket(`wss://hoodi.infura.io/ws/v3/${infuraApiKey}`)
            : http(),
        http(),
      ]),
    });
  },
});
