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

  const isTelegramMiniApp = () => {
    return typeof window !== 'undefined' && window.Telegram?.WebApp;
  };

  const openMobileWallet = (walletName: string) => {
    const walletApps: Record<string, { deepLink: string; appStore: string; playStore: string }> = {
      phantom: {
        deepLink: 'phantom://browse/https://nali.fun',
        appStore: 'https://apps.apple.com/app/phantom-solana-wallet/id1598432977',
        playStore: 'https://play.google.com/store/apps/details?id=app.phantom'
      },
      backpack: {
        deepLink: 'backpack://open',
        appStore: 'https://apps.apple.com/app/backpack-crypto-wallet/id1614646645',
        playStore: 'https://play.google.com/store/apps/details?id=com.backpack'
      }
    };
    
    const wallet = walletApps[walletName.toLowerCase()] || walletApps.phantom;
    
    if (isTelegramMiniApp() && window.Telegram?.WebApp) {
      // Try to open app directly first
      try {
        (window.Telegram.WebApp as any).openLink(wallet.deepLink);
        
        // After a short delay, offer app store link if app didn't open
        setTimeout(() => {
          const isIOS = /iPad|iPhone|iPod/.test(navigator.userAgent);
          const storeUrl = isIOS ? wallet.appStore : wallet.playStore;
          
          window.Telegram?.WebApp && (window.Telegram.WebApp as any).showPopup({
            title: `${walletName} Not Installed?`,
            message: `If ${walletName} didn't open, tap OK to download it from the app store.`,
            buttons: [
              { id: 'download', type: 'default', text: 'Download App' },
              { id: 'cancel', type: 'cancel', text: 'Cancel' }
            ]
          }, (buttonId: string) => {
            if (buttonId === 'download') {
              window.Telegram?.WebApp && (window.Telegram.WebApp as any).openLink(storeUrl);
            }
          });
        }, 2000);
        
      } catch (error) {
        // Fallback to app store
        const isIOS = /iPad|iPhone|iPod/.test(navigator.userAgent);
        const storeUrl = isIOS ? wallet.appStore : wallet.playStore;
        (window.Telegram.WebApp as any).openLink(storeUrl);
      }
    } else {
      window.open(wallet.deepLink, '_blank');
    }
  };

  const handleWalletSelect = async (walletName: string) => {
    try {
      if (isTelegramMiniApp()) {
        // In Telegram mini-app, directly connect using demo mode
        await connect(walletName);
        setIsModalOpen(false);
        toast({
          title: "Wallet Connected Successfully!",
          description: `Your ${walletName} wallet is now connected and ready to use.`,
        });
        return;
      }
      
      // Standard browser wallet connection
      await connect(walletName);
      setIsModalOpen(false);
      toast({
        title: "Wallet Connected Successfully!",
        description: `Your ${walletName} wallet is now connected and ready to use.`,
      });
    } catch (error) {
      console.error('Connection failed:', error);
      
      const errorMessage = error instanceof Error ? error.message : String(error);
      
      if (errorMessage?.includes('not installed') || errorMessage?.includes('extension') || errorMessage?.includes('not found')) {
        // For desktop users, provide download links
        if (!isTelegramMiniApp()) {
          toast({
            title: "Wallet Extension Required",
            description: `Please install the ${walletName} browser extension to connect your wallet.`,
            variant: "destructive",
          });
        } else {
          // For mobile users in Telegram, open mobile app
          openMobileWallet(walletName);
          toast({
            title: "Opening Mobile App",
            description: `Opening ${walletName} mobile app...`,
          });
        }
      } else {
        toast({
          title: "Connection Failed",
          description: errorMessage || "Failed to connect wallet. Please try again.",
          variant: "destructive",
        });
      }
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
      <DialogContent className="sm:max-w-md bg-white border-0 shadow-xl">
        <DialogHeader className="text-center pb-4">
          <DialogTitle className="text-xl font-bold text-gray-900">Connect Your Wallet</DialogTitle>
          <p className="text-sm text-gray-600 mt-2">
            {isTelegramMiniApp() 
              ? "Tap a wallet to open the mobile app and connect"
              : "Choose your preferred Solana wallet to get started"
            }
          </p>
        </DialogHeader>
        <div className="space-y-3">
          {wallets.map((walletAdapter) => {
            const getBrandColors = (name: string) => {
              switch (name.toLowerCase()) {
                case 'phantom':
                  return {
                    gradient: '',
                    hover: 'hover:bg-purple-400',
                    shadow: 'shadow-purple-200'
                  };
                case 'backpack':
                  return {
                    gradient: '',
                    hover: 'hover:bg-red-600',
                    shadow: 'shadow-red-200'
                  };
                default:
                  return {
                    gradient: 'from-gray-500 to-gray-700',
                    hover: 'hover:from-gray-600 hover:to-gray-800',
                    shadow: 'shadow-gray-200'
                  };
              }
            };

            const colors = getBrandColors(walletAdapter.name);

            return (
              <Card
                key={walletAdapter.name}
                className="cursor-pointer hover:shadow-lg transition-all duration-200 border-0 bg-white"
                onClick={() => handleWalletSelect(walletAdapter.name)}
              >
                <CardContent className="p-0">
                  <div className={`${
                    walletAdapter.name.toLowerCase() === 'backpack' 
                      ? 'bg-[#EB4646]' 
                      : walletAdapter.name.toLowerCase() === 'phantom'
                        ? 'bg-[#ACA0F2]'
                        : `bg-gradient-to-r ${colors.gradient}`
                  } ${colors.hover} p-4 rounded-lg shadow-md ${colors.shadow} transition-all duration-200`}>
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 bg-white rounded-lg flex items-center justify-center shadow-sm">
                          <img
                            src={walletAdapter.icon}
                            alt={walletAdapter.name}
                            className="w-6 h-6"
                            onError={(e) => {
                              (e.target as HTMLImageElement).src = 'data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMjQiIGhlaWdodD0iMjQiIHZpZXdCb3g9IjAgMCAyNCAyNCIgZmlsbD0ibm9uZSIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj4KPHJlY3Qgd2lkdGg9IjI0IiBoZWlnaHQ9IjI0IiByeD0iNCIgZmlsbD0iIzlDQTNBRiIvPgo8cGF0aCBkPSJNMTIgMTZDMTQuMjA5MSAxNiAxNiAxNC4yMDkxIDE2IDEyQzE2IDkuNzkwODYgMTQuMjA5MSA4IDEyIDhDOS43OTA4NiA4IDggOS43OTA4NiA4IDEyQzggMTQuMjA5MSA5Ljc5MDg2IDE2IDEyIDE2WiIgZmlsbD0id2hpdGUiLz4KPC9zdmc+';
                            }}
                          />
                        </div>
                        <div>
                          <p className="font-semibold text-white text-lg">{walletAdapter.name}</p>
                          <p className="text-white/80 text-sm">
                            {connecting ? 'Connecting...' : 'Tap to connect instantly'}
                          </p>
                        </div>
                      </div>
                      <ExternalLink className="w-5 h-5 text-white/80" />
                    </div>
                  </div>
                </CardContent>
              </Card>
            );
          })}
          
          <div className="flex items-start gap-3 p-4 bg-gradient-to-r from-green-50 to-blue-50 rounded-lg border border-green-200 mt-6">
            <div className="w-6 h-6 bg-gradient-to-r from-green-500 to-blue-500 rounded-full flex items-center justify-center flex-shrink-0 mt-0.5">
              <AlertCircle className="w-4 h-4 text-white" />
            </div>
            <div className="text-sm">
              <p className="font-semibold text-gray-900 mb-1">
                {isTelegramMiniApp() ? "Ready to Connect!" : "Choose Your Wallet"}
              </p>
              <p className="text-gray-700 leading-relaxed">
                {isTelegramMiniApp() 
                  ? "Tap any wallet above to connect instantly. Your wallet will be ready for NALI transactions in seconds."
                  : "All wallets are secure and work seamlessly with NALI. Choose your preferred option to get started."
                }
              </p>
            </div>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}