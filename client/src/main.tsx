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
        createOnLogin: "users-without-wallets"
      },
      loginMethods: ["telegram"],
      supportedChains: [
        {
          id: 1,
          name: "Ethereum",
          network: "homestead",
          nativeCurrency: { name: "Ether", symbol: "ETH", decimals: 18 },
          rpcUrls: {
            default: { http: ["https://eth.llamarpc.com"] },
            public: { http: ["https://eth.llamarpc.com"] }
          }
        }
      ]
    }}
  >
    <App />
  </PrivyProvider>
);
