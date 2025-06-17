import { motion } from "framer-motion";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { ArrowLeft, Wallet, Zap } from "lucide-react";
import { useLocation } from "wouter";
import { triggerHapticFeedback } from "@/lib/telegram";
import { useState, useEffect } from "react";
import { useMutation, useQuery } from "@tanstack/react-query";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";

declare global {
  interface Window {
    solana?: any;
    backpack?: any;
  }
}

interface WalletAdapter {
  publicKey: { toString(): string } | null;
  connected: boolean;
  connect(): Promise<void>;
  disconnect(): Promise<void>;
}

export default function Auth() {
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const [isConnecting, setIsConnecting] = useState(false);
  const [connectedWallet, setConnectedWallet] = useState<string | null>(null);

  // Check for existing user profile after wallet connection
  const { data: existingUser, refetch: checkUser } = useQuery({
    queryKey: ['/api/user/profile'],
    enabled: false,
  });

  const walletAuthMutation = useMutation({
    mutationFn: async (walletData: { walletAddress: string; walletType: string }) => {
      const res = await apiRequest('POST', '/api/auth/wallet', walletData);
      return res.json();
    },
    onSuccess: (data) => {
      localStorage.setItem('nali_user_id', data.user.id);
      localStorage.setItem('nali_wallet_address', data.user.walletAddress);
      queryClient.invalidateQueries({ queryKey: ['/api/users'] });
      
      if (data.isNewUser || !data.user.onboardingCompleted) {
        toast({
          title: "Welcome to NALI!",
          description: "Let's set up your profile.",
        });
        setLocation('/onboarding/welcome');
      } else {
        toast({
          title: "Welcome back!",
          description: "Redirecting to your dashboard.",
        });
        setLocation('/dashboard');
      }
    },
    onError: (error: any) => {
      toast({
        title: "Connection failed",
        description: error.message || "Failed to connect wallet. Please try again.",
        variant: "destructive",
      });
      setIsConnecting(false);
      setConnectedWallet(null);
    },
  });

  const connectWallet = async (walletType: 'phantom' | 'backpack') => {
    triggerHapticFeedback('impact', 'medium');
    setIsConnecting(true);
    
    try {
      let wallet: WalletAdapter;
      
      if (walletType === 'phantom') {
        if (!window.solana?.isPhantom) {
          toast({
            title: "Phantom not found",
            description: "Please install Phantom wallet to continue.",
            variant: "destructive",
          });
          setIsConnecting(false);
          return;
        }
        wallet = window.solana;
      } else {
        if (!window.backpack) {
          toast({
            title: "Backpack not found", 
            description: "Please install Backpack wallet to continue.",
            variant: "destructive",
          });
          setIsConnecting(false);
          return;
        }
        wallet = window.backpack;
      }

      await wallet.connect();
      
      if (wallet.publicKey) {
        const walletAddress = wallet.publicKey.toString();
        setConnectedWallet(walletAddress);
        
        walletAuthMutation.mutate({
          walletAddress,
          walletType
        });
      }
    } catch (error: any) {
      toast({
        title: "Connection failed",
        description: error.message || "Failed to connect wallet.",
        variant: "destructive",
      });
      setIsConnecting(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="space-y-6"
        >
          {/* Header */}
          <div className="flex items-center space-x-4">
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setLocation('/')}
              className="text-gray-600 hover:text-gray-900"
            >
              <ArrowLeft className="w-5 h-5" />
            </Button>
            <div>
              <h1 className="text-2xl font-bold text-gray-900">Connect Wallet</h1>
              <p className="text-gray-600">Secure login with your crypto wallet</p>
            </div>
          </div>

          <Card className="bg-white border border-gray-200">
            <CardContent className="p-6 space-y-6">
              {connectedWallet ? (
                <motion.div
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  className="text-center space-y-4"
                >
                  <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto">
                    <Zap className="w-8 h-8 text-green-600" />
                  </div>
                  <div>
                    <h3 className="font-semibold text-gray-900">Wallet Connected</h3>
                    <p className="text-sm text-gray-600 mt-1">
                      {connectedWallet.slice(0, 6)}...{connectedWallet.slice(-4)}
                    </p>
                  </div>
                  {walletAuthMutation.isPending && (
                    <div className="flex items-center justify-center space-x-2 text-blue-600">
                      <div className="w-4 h-4 border-2 border-blue-600 border-t-transparent rounded-full animate-spin"></div>
                      <span className="text-sm">Setting up your account...</span>
                    </div>
                  )}
                </motion.div>
              ) : (
                <div className="space-y-4">
                  <div className="text-center mb-6">
                    <Wallet className="w-12 h-12 text-gray-400 mx-auto mb-3" />
                    <h3 className="font-semibold text-gray-900 mb-2">Choose Your Wallet</h3>
                    <p className="text-sm text-gray-600">
                      Connect your wallet to access your personalized NALI experience
                    </p>
                  </div>

                  {/* Phantom Wallet Button */}
                  <Button
                    onClick={() => connectWallet('phantom')}
                    disabled={isConnecting}
                    className="w-full h-14 bg-gradient-to-r from-purple-600 to-purple-700 hover:from-purple-700 hover:to-purple-800 text-white rounded-xl flex items-center justify-center space-x-3"
                  >
                    <img 
                      src="data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMzIiIGhlaWdodD0iMzIiIHZpZXdCb3g9IjAgMCAzMiAzMiIgZmlsbD0ibm9uZSIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj4KPHBhdGggZD0iTTI1LjYgMTZDMjUuNiAxOS40IDI0LjMgMjIuNiAyMS45IDI0LjlDMTkuNiAyNy4zIDE2LjQgMjguNSAxMyAyOC41QzkuNiAyOC41IDYuNCAyNy4yIDQuMSAyNC45QzEuNyAyMi42IDAuNSAxOS40IDAuNSAxNkMwLjUgMTIuNiAxLjcgOS40IDQuMSA3LjFDNi40IDQuNyA5LjYgMy41IDEzIDMuNUMxNi40IDMuNSAxOS42IDQuOCAyMS45IDcuMUMyNC4zIDkuNCAyNS42IDEyLjYgMjUuNiAxNloiIGZpbGw9InVybCgjcGFpbnQwX2xpbmVhclwpIi8+CjxkZWZzPgo8bGluZWFyR3JhZGllbnQgaWQ9InBhaW50MF9saW5lYXIiIHgxPSIxMyIgeTE9IjMuNSIgeDI9IjEzIiB5Mj0iMjguNSIgZ3JhZGllbnRVbml0cz0idXNlclNwYWNlT25Vc2UiPgo8c3RvcCBzdG9wLWNvbG9yPSIjOUE0M0ZGIi8+CjxzdG9wIG9mZnNldD0iMSIgc3RvcC1jb2xvcj0iIzVBMzJBNiIvPgo8L2xpbmVhckdyYWRpZW50Pgo8L2RlZnM+Cjwvc3ZnPgo="
                      alt="Phantom"
                      className="w-6 h-6"
                    />
                    <span className="font-medium">
                      {isConnecting ? 'Connecting...' : 'Connect with Phantom'}
                    </span>
                  </Button>

                  {/* Backpack Wallet Button */}
                  <Button
                    onClick={() => connectWallet('backpack')}
                    disabled={isConnecting}
                    className="w-full h-14 bg-gradient-to-r from-orange-500 to-red-600 hover:from-orange-600 hover:to-red-700 text-white rounded-xl flex items-center justify-center space-x-3"
                  >
                    <img 
                      src="data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMzIiIGhlaWdodD0iMzIiIHZpZXdCb3g9IjAgMCAzMiAzMiIgZmlsbD0ibm9uZSIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj4KPHBhdGggZD0iTTI1LjYgMTZDMjUuNiAxOS40IDI0LjMgMjIuNiAyMS45IDI0LjlDMTkuNiAyNy4zIDE2LjQgMjguNSAxMyAyOC41QzkuNiAyOC41IDYuNCAyNy4yIDQuMSAyNC45QzEuNyAyMi42IDAuNSAxOS40IDAuNSAxNkMwLjUgMTIuNiAxLjcgOS40IDQuMSA3LjFDNi40IDQuNyA5LjYgMy41IDEzIDMuNUMxNi40IDMuNSAxOS42IDQuOCAyMS45IDcuMUMyNC4zIDkuNCAyNS42IDEyLjYgMjUuNiAxNloiIGZpbGw9InVybCgjcGFpbnQwX2xpbmVhclwpIi8+CjxkZWZzPgo8bGluZWFyR3JhZGllbnQgaWQ9InBhaW50MF9saW5lYXIiIHgxPSIxMyIgeTE9IjMuNSIgeDI9IjEzIiB5Mj0iMjguNSIgZ3JhZGllbnRVbml0cz0idXNlclNwYWNlT25Vc2UiPgo8c3RvcCBzdG9wLWNvbG9yPSIjRkY4QTAwIi8+CjxzdG9wIG9mZnNldD0iMSIgc3RvcC1jb2xvcj0iI0VGNEExMCIvPgo8L2xpbmVhckdyYWRpZW50Pgo8L2RlZnM+Cjwvc3ZnPgo="
                      alt="Backpack"
                      className="w-6 h-6"
                    />
                    <span className="font-medium">
                      {isConnecting ? 'Connecting...' : 'Connect with Backpack'}
                    </span>
                  </Button>

                  <div className="text-center">
                    <p className="text-xs text-gray-500">
                      New to crypto wallets? <a href="#" className="text-blue-600 hover:underline">Learn more</a>
                    </p>
                  </div>
                </div>
              )}
            </CardContent>
          </Card>
        </motion.div>
      </div>
    </div>
  );
}