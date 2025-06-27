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
    <div 
      className="min-h-screen transition-colors duration-300"
      style={{ backgroundColor: currentTheme.backgroundColor }}
    >
      {/* Header */}
      <div 
        className="border-b sticky top-0 z-10 transition-all duration-300"
        style={{ 
          backgroundColor: currentTheme.cardColor,
          borderColor: `${currentTheme.accentColor}20`
        }}
      >
        <div className="flex items-center justify-between p-4">
          <Button
            variant="ghost"
            size="sm"
            onClick={() => setLocation('/dashboard')}
            className="flex items-center gap-2"
            style={{ color: currentTheme.textColor }}
          >
            <ArrowLeft size={20} />
            Back
          </Button>
          <h1 
            className="text-lg font-semibold"
            style={{ color: currentTheme.textColor }}
          >
            Wallet
          </h1>
          <Button
            variant="ghost"
            size="sm"
            onClick={() => setShowThemeSelector(!showThemeSelector)}
            className="flex items-center gap-1"
            style={{ color: currentTheme.accentColor }}
          >
            <Palette size={16} />
          </Button>
        </div>
      </div>

      <div className="p-6 max-w-2xl mx-auto space-y-6">
        {/* Theme Selector */}
        {showThemeSelector && (
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
          >
            <WalletThemeSelector compact />
          </motion.div>
        )}

        {!connected ? (
          /* Connect Wallet Section */
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-center py-12"
          >
            <div 
              className="w-24 h-24 rounded-full flex items-center justify-center mx-auto mb-6"
              style={{ background: currentTheme.primaryGradient }}
            >
              <WalletIcon className="w-12 h-12 text-white" />
            </div>
            <h2 
              className="text-2xl font-bold mb-2"
              style={{ color: currentTheme.textColor }}
            >
              Connect Your Wallet
            </h2>
            <p 
              className="mb-8 max-w-md mx-auto opacity-70"
              style={{ color: currentTheme.textColor }}
            >
              Connect your Solana wallet to start earning, managing, and spending your NALI tokens.
            </p>
            <WalletButton 
              size="lg" 
              className="text-white"
            />
          </motion.div>
        ) : (
          <>
            {/* Wallet Balance Card */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
            >
              <Card 
                className="shadow-sm transition-all duration-300 border"
                style={{ 
                  backgroundColor: currentTheme.cardColor,
                  borderColor: `${currentTheme.accentColor}20`
                }}
              >
                <CardContent className="p-6">
                  <div className="flex items-center justify-between mb-4">
                    <div className="flex items-center gap-3">
                      <div 
                        className="w-10 h-10 rounded-full flex items-center justify-center"
                        style={{ background: currentTheme.primaryGradient }}
                      >
                        <WalletIcon className="w-5 h-5 text-white" />
                      </div>
                      <div>
                        <p 
                          className="text-sm opacity-70"
                          style={{ color: currentTheme.textColor }}
                        >
                          Total Balance
                        </p>
                        <p 
                          className="text-xs opacity-50"
                          style={{ color: currentTheme.textColor }}
                        >
                          {publicKey && `${publicKey.slice(0, 4)}...${publicKey.slice(-4)}`}
                        </p>
                      </div>
                    </div>
                    <div 
                      className="px-3 py-1 rounded-full text-xs font-medium"
                      style={{ 
                        backgroundColor: `${currentTheme.accentColor}20`,
                        color: currentTheme.accentColor 
                      }}
                    >
                      {currentTheme.name}
                    </div>
                  </div>
                  
                  <div className="space-y-2">
                    <div 
                      className="text-3xl font-bold"
                      style={{ color: currentTheme.textColor }}
                    >
                      {connected ? `${balanceData.balance.toFixed(4)} SOL` : '-- SOL'}
                    </div>
                    <div 
                      className="text-sm opacity-70"
                      style={{ color: currentTheme.textColor }}
                    >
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
                <Card 
                  className="shadow-sm hover:shadow-md transition-all duration-300 cursor-pointer border"
                  style={{ 
                    backgroundColor: currentTheme.cardColor,
                    borderColor: `${currentTheme.accentColor}20`
                  }}
                  onClick={() => setSendModalOpen(true)}
                >
                  <CardContent className="p-4 text-center">
                    <div 
                      className="w-12 h-12 rounded-full flex items-center justify-center mx-auto mb-2"
                      style={{ backgroundColor: `${currentTheme.accentColor}20` }}
                    >
                      <Send className="w-6 h-6" style={{ color: currentTheme.accentColor }} />
                    </div>
                    <p 
                      className="text-sm font-medium"
                      style={{ color: currentTheme.textColor }}
                    >
                      Send
                    </p>
                  </CardContent>
                </Card>
                
                <Card 
                  className="shadow-sm hover:shadow-md transition-all duration-300 cursor-pointer border"
                  style={{ 
                    backgroundColor: currentTheme.cardColor,
                    borderColor: `${currentTheme.accentColor}20`
                  }}
                  onClick={() => setReceiveModalOpen(true)}
                >
                  <CardContent className="p-4 text-center">
                    <div 
                      className="w-12 h-12 rounded-full flex items-center justify-center mx-auto mb-2"
                      style={{ backgroundColor: `${currentTheme.accentColor}20` }}
                    >
                      <QrCode className="w-6 h-6" style={{ color: currentTheme.accentColor }} />
                    </div>
                    <p 
                      className="text-sm font-medium"
                      style={{ color: currentTheme.textColor }}
                    >
                      Receive
                    </p>
                  </CardContent>
                </Card>
                
                <Card 
                  className="shadow-sm hover:shadow-md transition-all duration-300 cursor-pointer border"
                  style={{ 
                    backgroundColor: currentTheme.cardColor,
                    borderColor: `${currentTheme.accentColor}20`
                  }}
                  onClick={() => setSwapModalOpen(true)}
                >
                  <CardContent className="p-4 text-center">
                    <div 
                      className="w-12 h-12 rounded-full flex items-center justify-center mx-auto mb-2"
                      style={{ backgroundColor: `${currentTheme.accentColor}20` }}
                    >
                      <TrendingUp className="w-6 h-6" style={{ color: currentTheme.accentColor }} />
                    </div>
                    <p 
                      className="text-sm font-medium"
                      style={{ color: currentTheme.textColor }}
                    >
                      Swap
                    </p>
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