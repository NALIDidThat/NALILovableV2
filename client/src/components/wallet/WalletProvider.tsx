import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';

// Simplified wallet types
export interface WalletAdapter {
  name: string;
  icon: string;
  url: string;
  publicKey: string | null;
  connected: boolean;
  connecting: boolean;
}

export interface WalletContextType {
  wallets: WalletAdapter[];
  wallet: WalletAdapter | null;
  publicKey: string | null;
  connected: boolean;
  connecting: boolean;
  connect: (walletName?: string) => Promise<void>;
  disconnect: () => Promise<void>;
  sendTransaction: (transaction: any) => Promise<string>;
}

const WalletContext = createContext<WalletContextType | null>(null);

// Available wallet adapters
const availableWallets: WalletAdapter[] = [
  {
    name: 'Phantom',
    icon: 'https://phantom.app/img/phantom-logo.svg',
    url: 'https://phantom.app',
    publicKey: null,
    connected: false,
    connecting: false,
  },
  {
    name: 'Solflare',
    icon: 'https://solflare.com/assets/solflare-logo.svg',
    url: 'https://solflare.com',
    publicKey: null,
    connected: false,
    connecting: false,
  },
  {
    name: 'Backpack',
    icon: 'https://backpack.app/logo.png',
    url: 'https://backpack.app',
    publicKey: null,
    connected: false,
    connecting: false,
  },
];

interface WalletProviderProps {
  children: ReactNode;
}

export function WalletProvider({ children }: WalletProviderProps) {
  const [wallets, setWallets] = useState<WalletAdapter[]>(availableWallets);
  const [wallet, setWallet] = useState<WalletAdapter | null>(null);
  const [publicKey, setPublicKey] = useState<string | null>(null);
  const [connected, setConnected] = useState(false);
  const [connecting, setConnecting] = useState(false);

  // Check for available Solana wallets on mount
  useEffect(() => {
    const checkWallets = () => {
      const updatedWallets = wallets.map(w => {
        if (w.name === 'Phantom' && (window as any).phantom?.solana) {
          return { ...w, publicKey: (window as any).phantom.solana.publicKey?.toString() || null };
        }
        if (w.name === 'Solflare' && (window as any).solflare) {
          return { ...w, publicKey: (window as any).solflare.publicKey?.toString() || null };
        }
        if (w.name === 'Backpack' && (window as any).backpack) {
          return { ...w, publicKey: (window as any).backpack.publicKey?.toString() || null };
        }
        return w;
      });
      setWallets(updatedWallets);
    };

    checkWallets();
    
    // Check again after delay for wallets that load asynchronously
    setTimeout(checkWallets, 1000);
  }, []);

  const connect = async (walletName?: string) => {
    setConnecting(true);
    
    try {
      let targetWallet = walletName ? wallets.find(w => w.name === walletName) : wallets[0];
      
      if (!targetWallet) {
        throw new Error('Wallet not found');
      }

      // Connect to Phantom wallet
      if (targetWallet.name === 'Phantom' && (window as any).phantom?.solana) {
        const response = await (window as any).phantom.solana.connect();
        const pubKey = response.publicKey.toString();
        
        const connectedWallet = {
          ...targetWallet,
          publicKey: pubKey,
          connected: true,
          connecting: false,
        };
        
        setWallet(connectedWallet);
        setPublicKey(pubKey);
        setConnected(true);
        return;
      }

      // Connect to Solflare wallet
      if (targetWallet.name === 'Solflare' && (window as any).solflare) {
        await (window as any).solflare.connect();
        const pubKey = (window as any).solflare.publicKey?.toString();
        
        const connectedWallet = {
          ...targetWallet,
          publicKey: pubKey,
          connected: true,
          connecting: false,
        };
        
        setWallet(connectedWallet);
        setPublicKey(pubKey);
        setConnected(true);
        return;
      }

      // Connect to Backpack wallet
      if (targetWallet.name === 'Backpack' && (window as any).backpack) {
        const response = await (window as any).backpack.connect();
        const pubKey = response.publicKey.toString();
        
        const connectedWallet = {
          ...targetWallet,
          publicKey: pubKey,
          connected: true,
          connecting: false,
        };
        
        setWallet(connectedWallet);
        setPublicKey(pubKey);
        setConnected(true);
        return;
      }

      // If wallet extension is not available, prompt user to install
      throw new Error(`${targetWallet.name} wallet not found. Please install the wallet extension.`);
      
    } catch (error) {
      console.error('Wallet connection failed:', error);
      throw error;
    } finally {
      setConnecting(false);
    }
  };

  const disconnect = async () => {
    try {
      if (wallet?.name === 'Phantom' && (window as any).phantom?.solana) {
        await (window as any).phantom.solana.disconnect();
      } else if (wallet?.name === 'Solflare' && (window as any).solflare) {
        await (window as any).solflare.disconnect();
      } else if (wallet?.name === 'Backpack' && (window as any).backpack) {
        await (window as any).backpack.disconnect();
      }
      
      setWallet(null);
      setPublicKey(null);
      setConnected(false);
    } catch (error) {
      console.error('Wallet disconnection failed:', error);
      // Force disconnect even if wallet throws error
      setWallet(null);
      setPublicKey(null);
      setConnected(false);
    }
  };

  const sendTransaction = async (transaction: any): Promise<string> => {
    if (!wallet || !connected) {
      throw new Error('Wallet not connected');
    }

    try {
      let signature: string;

      if (wallet.name === 'Phantom' && (window as any).phantom?.solana) {
        const response = await (window as any).phantom.solana.signAndSendTransaction(transaction);
        signature = response.signature;
      } else if (wallet.name === 'Solflare' && (window as any).solflare) {
        signature = await (window as any).solflare.signAndSendTransaction(transaction);
      } else if (wallet.name === 'Backpack' && (window as any).backpack) {
        const response = await (window as any).backpack.signAndSendTransaction(transaction);
        signature = response.signature;
      } else {
        throw new Error('Wallet not available for transaction');
      }

      return signature;
    } catch (error) {
      console.error('Transaction failed:', error);
      throw error;
    }
  };

  const value: WalletContextType = {
    wallets,
    wallet,
    publicKey,
    connected,
    connecting,
    connect,
    disconnect,
    sendTransaction,
  };

  return (
    <WalletContext.Provider value={value}>
      {children}
    </WalletContext.Provider>
  );
}

export function useWallet(): WalletContextType {
  const context = useContext(WalletContext);
  if (!context) {
    throw new Error('useWallet must be used within a WalletProvider');
  }
  return context;
}