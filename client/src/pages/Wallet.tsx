import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { ArrowLeft, Send, QrCode, History, TrendingUp, Wallet as WalletIcon, Settings, Palette } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { useWallet } from '@/components/wallet/WalletProvider';
import { useWalletTheme } from '@/components/wallet/WalletThemeProvider';
import { WalletThemeSelector } from '@/components/wallet/WalletThemeSelector';
import { WalletButton } from '@/components/wallet/WalletButton';
import { SendTransaction } from '@/components/wallet/SendTransaction';
import { ReceiveTransaction } from '@/components/wallet/ReceiveTransaction';
import { SwapTransaction } from '@/components/wallet/SwapTransaction';
import { transactionService } from '@/components/wallet/TransactionService';
import { useLocation } from 'wouter';

export default function Wallet() {
  const [, setLocation] = useLocation();
  const { wallet, connected, publicKey } = useWallet();
  const { currentTheme } = useWalletTheme();
  const [sendModalOpen, setSendModalOpen] = useState(false);
  const [receiveModalOpen, setReceiveModalOpen] = useState(false);
  const [swapModalOpen, setSwapModalOpen] = useState(false);
  const [showThemeSelector, setShowThemeSelector] = useState(false);
  const [balanceData, setBalanceData] = useState({
    balance: 0,
    usdValue: 0,
    naliBalance: 0
  });
  const [transactions, setTransactions] = useState<any[]>([]);

  // Load real wallet data when connected
  useEffect(() => {
    const loadWalletData = async () => {
      if (connected && publicKey) {
        try {
          const [balance, naliBalance, recentTxs] = await Promise.all([
            transactionService.getBalance(publicKey),
            transactionService.getTokenBalance(publicKey, 'NALI'),
            transactionService.getRecentTransactions(publicKey)
          ]);

          setBalanceData({
            balance,
            usdValue: balance * 122, // Mock SOL price
            naliBalance
          });
          setTransactions(recentTxs);
        } catch (error) {
          console.error('Failed to load wallet data:', error);
        }
      }
    };

    loadWalletData();
  }, [connected, publicKey]);

  return (
    <div className="min-h-screen bg-white">
      {/* Header */}
      <div className="bg-white border-b border-gray-200 sticky top-0 z-10">
        <div className="flex items-center justify-between p-4">
          <Button
            variant="ghost"
            size="sm"
            onClick={() => setLocation('/dashboard')}
            className="flex items-center gap-2"
          >
            <ArrowLeft size={20} />
            Back
          </Button>
          <h1 className="text-lg font-semibold">Wallet</h1>
          <div className="w-16" /> {/* Spacer for centering */}
        </div>
      </div>

      <div className="p-6 max-w-2xl mx-auto space-y-6">
        {!connected ? (
          /* Connect Wallet Section */
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-center py-12"
          >
            <div className="w-24 h-24 bg-gradient-to-br from-purple-500 to-pink-500 rounded-full flex items-center justify-center mx-auto mb-6">
              <WalletIcon className="w-12 h-12 text-white" />
            </div>
            <h2 className="text-2xl font-bold text-gray-900 mb-2">Connect Your Wallet</h2>
            <p className="text-gray-600 mb-8 max-w-md mx-auto">
              Connect your Solana wallet to start earning, managing, and spending your NALI tokens.
            </p>
            <WalletButton size="lg" className="bg-gradient-to-r from-purple-500 to-pink-500 hover:from-purple-600 hover:to-pink-600" />
          </motion.div>
        ) : (
          <>
            {/* Wallet Balance Card */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
            >
              <Card className="bg-white border border-gray-200 shadow-sm">
                <CardContent className="p-6">
                  <div className="flex items-center justify-between mb-4">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 bg-gradient-to-br from-purple-500 to-pink-500 rounded-full flex items-center justify-center">
                        <WalletIcon className="w-5 h-5 text-white" />
                      </div>
                      <div>
                        <p className="text-gray-600 text-sm">Total Balance</p>
                        <p className="text-xs text-gray-400">{publicKey && `${publicKey.slice(0, 4)}...${publicKey.slice(-4)}`}</p>
                      </div>
                    </div>
                    <WalletButton variant="ghost" className="text-gray-700 border-gray-300 hover:bg-gray-50" />
                  </div>
                  
                  <div className="space-y-2">
                    <div className="text-3xl font-bold text-gray-900">
                      {connected ? `${balanceData.balance.toFixed(4)} SOL` : '-- SOL'}
                    </div>
                    <div className="text-gray-600 text-sm">
                      {connected 
                        ? `$${balanceData.usdValue.toFixed(2)} USD` 
                        : 'Connect wallet to view balance'
                      }
                    </div>
                  </div>
                </CardContent>
              </Card>
            </motion.div>

            {/* Quick Actions */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 }}
            >
              <div className="grid grid-cols-3 gap-4">
                <Card className="bg-white border border-gray-200 shadow-sm hover:shadow-md transition-shadow cursor-pointer" onClick={() => setSendModalOpen(true)}>
                  <CardContent className="p-4 text-center">
                    <div className="w-12 h-12 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-2">
                      <Send className="w-6 h-6 text-green-600" />
                    </div>
                    <p className="text-sm font-medium text-gray-900">Send</p>
                  </CardContent>
                </Card>
                
                <Card className="bg-white border border-gray-200 shadow-sm hover:shadow-md transition-shadow cursor-pointer" onClick={() => setReceiveModalOpen(true)}>
                  <CardContent className="p-4 text-center">
                    <div className="w-12 h-12 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-2">
                      <QrCode className="w-6 h-6 text-blue-600" />
                    </div>
                    <p className="text-sm font-medium text-gray-900">Receive</p>
                  </CardContent>
                </Card>
                
                <Card className="bg-white border border-gray-200 shadow-sm hover:shadow-md transition-shadow cursor-pointer" onClick={() => setSwapModalOpen(true)}>
                  <CardContent className="p-4 text-center">
                    <div className="w-12 h-12 bg-purple-100 rounded-full flex items-center justify-center mx-auto mb-2">
                      <TrendingUp className="w-6 h-6 text-purple-600" />
                    </div>
                    <p className="text-sm font-medium text-gray-900">Swap</p>
                  </CardContent>
                </Card>
              </div>
            </motion.div>

            {/* NALI Token Section */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 }}
            >
              <Card className="bg-white border border-gray-200 shadow-sm">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <div className="w-8 h-8 bg-gradient-to-br from-pink-500 to-purple-500 rounded-full flex items-center justify-center">
                      <span className="text-white text-xs font-bold">N</span>
                    </div>
                    NALI Token
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="flex items-center justify-between mb-4">
                    <div>
                      <p className="text-2xl font-bold text-gray-900">{balanceData.naliBalance.toFixed(0)} NALI</p>
                      <p className="text-sm text-gray-600">≈ ${(balanceData.naliBalance * 0.1).toFixed(2)} USD</p>
                    </div>
                    <div className="text-right">
                      <p className="text-sm text-green-600 font-medium">+5.2%</p>
                      <p className="text-xs text-gray-500">24h change</p>
                    </div>
                  </div>
                  <Button className="w-full bg-gradient-to-r from-pink-500 to-purple-500 hover:from-pink-600 hover:to-purple-600">
                    Earn More NALI
                  </Button>
                </CardContent>
              </Card>
            </motion.div>

            {/* Recent Transactions */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3 }}
            >
              <Card className="bg-white border border-gray-200 shadow-sm">
                <CardHeader>
                  <div className="flex items-center justify-between">
                    <CardTitle className="flex items-center gap-2">
                      <History className="w-5 h-5" />
                      Recent Activity
                    </CardTitle>
                    <Button variant="ghost" size="sm">View All</Button>
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    {transactions.map((tx: any) => (
                      <div key={tx.signature} className="flex items-center justify-between p-3 rounded-lg border bg-white">
                        <div className="flex items-center gap-3">
                          <div className={`w-10 h-10 rounded-full flex items-center justify-center ${
                            tx.type === 'received' ? 'bg-green-100' : 'bg-red-100'
                          }`}>
                            <Send className={`w-5 h-5 ${
                              tx.type === 'received' ? 'text-green-600 rotate-180' : 'text-red-600'
                            }`} />
                          </div>
                          <div>
                            <p className="font-medium text-gray-900">
                              {tx.type === 'received' ? 'Received from' : 'Sent to'} {tx.from || tx.to}
                            </p>
                            <p className="text-sm text-gray-600">{new Date(tx.timestamp).toLocaleDateString()}</p>
                          </div>
                        </div>
                        <div className="text-right">
                          <p className={`font-medium ${
                            tx.type === 'received' ? 'text-green-600' : 'text-red-600'
                          }`}>
                            {tx.type === 'received' ? '+' : '-'}{tx.amount} SOL
                          </p>
                          <p className="text-xs text-gray-500 capitalize">{tx.status}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          </>
        )}
      </div>

      {/* Transaction Modals */}
      <SendTransaction 
        isOpen={sendModalOpen} 
        onClose={() => setSendModalOpen(false)}
        onSuccess={(signature) => {
          console.log('Transaction successful:', signature);
          // Refresh wallet data after successful transaction
          if (connected && publicKey) {
            transactionService.getBalance(publicKey).then(balance => {
              setBalanceData(prev => ({ ...prev, balance, usdValue: balance * 122 }));
            });
          }
        }}
      />
      
      <ReceiveTransaction 
        isOpen={receiveModalOpen} 
        onClose={() => setReceiveModalOpen(false)}
      />
      
      <SwapTransaction 
        isOpen={swapModalOpen} 
        onClose={() => setSwapModalOpen(false)}
        onSuccess={(signature) => {
          console.log('Swap successful:', signature);
          // Refresh wallet data after successful swap
          if (connected && publicKey) {
            transactionService.getBalance(publicKey).then(balance => {
              setBalanceData(prev => ({ ...prev, balance, usdValue: balance * 122 }));
            });
          }
        }}
      />
    </div>
  );
}