import { Connection, PublicKey, clusterApiUrl } from '@solana/web3.js';

export interface SolanaWallet {
  publicKey: PublicKey | null;
  connected: boolean;
  connecting: boolean;
  connect: () => Promise<void>;
  disconnect: () => Promise<void>;
  signTransaction?: (transaction: any) => Promise<any>;
  signAllTransactions?: (transactions: any[]) => Promise<any[]>;
}

export interface PhantomProvider {
  isPhantom?: boolean;
  publicKey?: PublicKey;
  isConnected?: boolean;
  connect: () => Promise<{ publicKey: PublicKey }>;
  disconnect: () => Promise<void>;
  signTransaction: (transaction: any) => Promise<any>;
  signAllTransactions: (transactions: any[]) => Promise<any[]>;
  on: (event: string, callback: Function) => void;
  off: (event: string, callback: Function) => void;
}

export interface BackpackProvider {
  isBackpack?: boolean;
  publicKey?: PublicKey;
  isConnected?: boolean;
  connect: () => Promise<{ publicKey: PublicKey }>;
  disconnect: () => Promise<void>;
  signTransaction: (transaction: any) => Promise<any>;
  signAllTransactions: (transactions: any[]) => Promise<any[]>;
  on: (event: string, callback: Function) => void;
}

declare global {
  interface Window {
    phantom?: {
      solana?: PhantomProvider;
    };
    backpack?: BackpackProvider;
    solflare?: any;
  }
}

export class SolanaWalletManager {
  private connection: Connection;
  private wallet: SolanaWallet | null = null;
  private provider: PhantomProvider | BackpackProvider | null = null;

  constructor() {
    this.connection = new Connection(clusterApiUrl('mainnet-beta'), 'confirmed');
  }

  async connectPhantom(): Promise<SolanaWallet> {
    if (!window.phantom?.solana) {
      throw new Error('Phantom wallet not found. Please install Phantom.');
    }

    const provider = window.phantom.solana;
    
    try {
      const response = await provider.connect();
      
      this.provider = provider;
      this.wallet = {
        publicKey: response.publicKey,
        connected: true,
        connecting: false,
        connect: async () => { await this.connectPhantom(); },
        disconnect: () => this.disconnect(),
        signTransaction: provider.signTransaction?.bind(provider),
        signAllTransactions: provider.signAllTransactions?.bind(provider)
      };

      return this.wallet;
    } catch (error) {
      throw new Error(`Failed to connect to Phantom: ${error}`);
    }
  }

  async connectBackpack(): Promise<SolanaWallet> {
    if (!window.backpack) {
      throw new Error('Backpack wallet not found. Please install Backpack.');
    }

    const provider = window.backpack;
    
    try {
      const response = await provider.connect();
      
      this.provider = provider;
      this.wallet = {
        publicKey: response.publicKey,
        connected: true,
        connecting: false,
        connect: () => this.connectBackpack(),
        disconnect: () => this.disconnect(),
        signTransaction: provider.signTransaction?.bind(provider),
        signAllTransactions: provider.signAllTransactions?.bind(provider)
      };

      return this.wallet;
    } catch (error) {
      throw new Error(`Failed to connect to Backpack: ${error}`);
    }
  }

  async disconnect(): Promise<void> {
    if (this.provider && 'disconnect' in this.provider) {
      await this.provider.disconnect();
    }
    
    this.wallet = null;
    this.provider = null;
  }

  getWallet(): SolanaWallet | null {
    return this.wallet;
  }

  getConnection(): Connection {
    return this.connection;
  }

  isWalletInstalled(walletName: 'phantom' | 'backpack'): boolean {
    switch (walletName) {
      case 'phantom':
        return !!window.phantom?.solana;
      case 'backpack':
        return !!window.backpack;
      default:
        return false;
    }
  }
}

export const solanaWalletManager = new SolanaWalletManager();