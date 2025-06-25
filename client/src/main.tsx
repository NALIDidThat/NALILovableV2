import { createRoot } from "react-dom/client";
import { PrivyProvider } from "@privy-io/react-auth";
import App from "./App";
import "./index.css";

createRoot(document.getElementById("root")!).render(
  <PrivyProvider
    appId="cmbyef1yr005vjw0meknx81yg"
    config={{
      appearance: {
        theme: "light",
        accentColor: "#F20789"
      },
      embeddedWallets: {
        createOnLogin: "users-without-wallets",
        requireUserPasswordOnCreate: false
      },
      defaultChain: {
        id: 101,
        name: "Solana",
        network: "mainnet-beta",
        nativeCurrency: { name: "Solana", symbol: "SOL", decimals: 9 },
        rpcUrls: {
          default: { http: ["https://api.mainnet-beta.solana.com"] },
          public: { http: ["https://api.mainnet-beta.solana.com"] }
        }
      },
      loginMethods: ["telegram", "wallet"],
      supportedChains: [
        {
          id: 101,
          name: "Solana",
          network: "mainnet-beta",
          nativeCurrency: { name: "Solana", symbol: "SOL", decimals: 9 },
          rpcUrls: {
            default: { http: ["https://api.mainnet-beta.solana.com"] },
            public: { http: ["https://api.mainnet-beta.solana.com"] }
          }
        }
      ]
    }}
  >
    <App />
  </PrivyProvider>
);
