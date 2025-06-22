import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { useWallet } from './WalletProvider';
import { Wallet, Copy, ExternalLink, AlertCircle } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';

interface WalletButtonProps {
  variant?: 'default' | 'outline' | 'ghost';
  size?: 'sm' | 'default' | 'lg';
  className?: string;
}

export function WalletButton({ variant = 'default', size = 'default', className = '' }: WalletButtonProps) {
  const { wallet, connected, connecting, connect, disconnect, wallets } = useWallet();
  const [isModalOpen, setIsModalOpen] = useState(false);
  const { toast } = useToast();

  const copyToClipboard = async (text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      toast({
        title: "Copied!",
        description: "Wallet address copied to clipboard",
      });
    } catch (error) {
      console.error('Failed to copy:', error);
    }
  };

  const truncateAddress = (address: string) => {
    return `${address.slice(0, 4)}...${address.slice(-4)}`;
  };

  const handleWalletSelect = async (walletName: string) => {
    try {
      await connect(walletName);
      setIsModalOpen(false);
      toast({
        title: "Wallet Connected",
        description: `Successfully connected to ${walletName}`,
      });
    } catch (error) {
      console.error('Connection failed:', error);
      toast({
        title: "Connection Failed",
        description: error instanceof Error ? error.message : "Failed to connect wallet",
        variant: "destructive",
      });
    }
  };

  const handleDisconnect = async () => {
    try {
      await disconnect();
      toast({
        title: "Wallet Disconnected",
        description: "Your wallet has been disconnected",
      });
    } catch (error) {
      console.error('Disconnect failed:', error);
    }
  };

  if (connected && wallet) {
    return (
      <Dialog>
        <DialogTrigger asChild>
          <Button variant={variant} size={size} className={className}>
            <Wallet className="w-4 h-4 mr-2" />
            {wallet.publicKey ? truncateAddress(wallet.publicKey) : 'Connected'}
          </Button>
        </DialogTrigger>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <img src={wallet.icon} alt={wallet.name} className="w-6 h-6" />
              {wallet.name} Wallet
            </DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <div className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
              <div>
                <p className="text-sm font-medium text-gray-900">Wallet Address</p>
                <p className="text-xs text-gray-600">{wallet.publicKey}</p>
              </div>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => wallet.publicKey && copyToClipboard(wallet.publicKey)}
              >
                <Copy className="w-4 h-4" />
              </Button>
            </div>
            
            <div className="flex gap-2">
              <Button
                variant="outline"
                size="sm"
                className="flex-1"
                onClick={() => window.open(wallet.url, '_blank')}
              >
                <ExternalLink className="w-4 h-4 mr-2" />
                View Wallet
              </Button>
              <Button
                variant="destructive"
                size="sm"
                className="flex-1"
                onClick={handleDisconnect}
              >
                Disconnect
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    );
  }

  return (
    <Dialog open={isModalOpen} onOpenChange={setIsModalOpen}>
      <DialogTrigger asChild>
        <Button 
          variant={variant} 
          size={size} 
          className={className}
          disabled={connecting}
        >
          <Wallet className="w-4 h-4 mr-2" />
          {connecting ? 'Connecting...' : 'Connect Wallet'}
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Connect a Wallet</DialogTitle>
        </DialogHeader>
        <div className="space-y-3">
          {wallets.map((walletAdapter) => (
            <Card
              key={walletAdapter.name}
              className="cursor-pointer hover:shadow-md transition-shadow"
              onClick={() => handleWalletSelect(walletAdapter.name)}
            >
              <CardContent className="flex items-center justify-between p-4">
                <div className="flex items-center gap-3">
                  <img
                    src={walletAdapter.icon}
                    alt={walletAdapter.name}
                    className="w-8 h-8"
                    onError={(e) => {
                      (e.target as HTMLImageElement).src = 'data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMzIiIGhlaWdodD0iMzIiIHZpZXdCb3g9IjAgMCAzMiAzMiIgZmlsbD0ibm9uZSIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj4KPHJlY3Qgd2lkdGg9IjMyIiBoZWlnaHQ9IjMyIiByeD0iOCIgZmlsbD0iIzlDQTNBRiIvPgo8cGF0aCBkPSJNMTYgMjJDMTkuMzEzNyAyMiAyMiAxOS4zMTM3IDIyIDE2QzIyIDEyLjY4NjMgMTkuMzEzNyAxMCAxNiAxMEMxMi42ODYzIDEwIDEwIDEyLjY4NjMgMTAgMTZDMTAgMTkuMzEzNyAxMi42ODYzIDIyIDE2IDIyWiIgZmlsbD0id2hpdGUiLz4KPC9zdmc+';
                    }}
                  />
                  <div>
                    <p className="font-medium text-gray-900">{walletAdapter.name}</p>
                    <p className="text-sm text-gray-500">Connect using {walletAdapter.name}</p>
                  </div>
                </div>
                <ExternalLink className="w-4 h-4 text-gray-400" />
              </CardContent>
            </Card>
          ))}
          
          <div className="flex items-start gap-2 p-3 bg-blue-50 rounded-lg">
            <AlertCircle className="w-5 h-5 text-blue-600 mt-0.5" />
            <div className="text-sm">
              <p className="font-medium text-blue-900">New to Solana wallets?</p>
              <p className="text-blue-700">Choose a wallet above to get started. We recommend Phantom for beginners.</p>
            </div>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}