import { motion } from "framer-motion";
import { useState } from "react";
import { usePrivy } from "@privy-io/react-auth";
import { useLocation } from "wouter";
import { 
  ArrowLeft, 
  Wallet as WalletIcon, 
  Copy, 
  Eye, 
  EyeOff, 
  Send, 
  Download, 
  QrCode, 
  Shield, 
  Zap, 
  TrendingUp,
  ExternalLink,
  Plus,
  Minus
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";
import { triggerHapticFeedback } from "@/lib/telegram";

export default function Wallet() {
  const [, setLocation] = useLocation();
  const { user, authenticated, createWallet, exportWallet } = usePrivy();
  const { toast } = useToast();
  const [showPrivateKey, setShowPrivateKey] = useState(false);
  const [isCreatingWallet, setIsCreatingWallet] = useState(false);
  const [activeTab, setActiveTab] = useState<'overview' | 'transactions' | 'rewards'>('overview');

  // Get wallet address from user object
  const walletAddress = user?.wallet?.address;

  const copyToClipboard = async (text: string, type: 'address' | 'key') => {
    try {
      await navigator.clipboard.writeText(text);
      triggerHapticFeedback('light');
      toast({
        title: "Copied to clipboard",
        description: `Wallet ${type} copied successfully`,
      });
    } catch (err) {
      toast({
        title: "Copy failed",
        description: "Unable to copy to clipboard",
        variant: "destructive",
      });
    }
  };

  const handleCreateWallet = async () => {
    try {
      setIsCreatingWallet(true);
      triggerHapticFeedback('medium');
      await createWallet();
      toast({
        title: "Wallet created successfully",
        description: "Your secure wallet is now ready to use",
      });
    } catch (error) {
      toast({
        title: "Wallet creation failed",
        description: "Please try again or contact support",
        variant: "destructive",
      });
    } finally {
      setIsCreatingWallet(false);
    }
  };

  const handleExportWallet = async () => {
    try {
      triggerHapticFeedback('light');
      if (walletAddress) {
        const exported = await exportWallet({ address: walletAddress });
        setShowPrivateKey(true);
      }
    } catch (error) {
      toast({
        title: "Export failed",
        description: "Unable to export wallet details",
        variant: "destructive",
      });
    }
  };

  // Mock data for demonstration - in production, this would come from your backend
  const walletBalance = "0.00";
  const rewardTokens = "125";
  const transactions = [
    {
      id: 1,
      type: 'reward',
      amount: '+25 NALI',
      description: 'Milestone completion reward',
      date: '2 hours ago',
      status: 'completed'
    },
    {
      id: 2,
      type: 'reward',
      amount: '+50 NALI',
      description: 'Weekly streak bonus',
      date: '1 day ago',
      status: 'completed'
    },
    {
      id: 3,
      type: 'reward',
      amount: '+15 NALI',
      description: 'Daily check-in reward',
      date: '3 days ago',
      status: 'completed'
    }
  ];

  if (!authenticated) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-purple-50 to-blue-50 flex items-center justify-center p-6">
        <div className="w-full max-w-md text-center">
          <div className="w-20 h-20 mx-auto mb-6 bg-gradient-to-br from-purple-500 to-blue-500 rounded-full flex items-center justify-center">
            <WalletIcon className="w-10 h-10 text-white" />
          </div>
          <h1 className="text-2xl font-bold text-gray-900 mb-4">Sign In Required</h1>
          <p className="text-gray-600 mb-6">Please sign in to access your wallet and manage your rewards.</p>
          <Button
            onClick={() => setLocation('/auth')}
            className="w-full bg-gradient-to-r from-purple-500 to-blue-500 hover:from-purple-600 hover:to-blue-600"
          >
            Sign In to Continue
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-50 to-blue-50">
      {/* Header */}
      <div className="bg-gradient-to-r from-purple-600 to-blue-600 text-white p-6">
        <div className="max-w-md mx-auto">
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            className="flex items-center mb-6"
          >
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setLocation('/dashboard')}
              className="mr-4 p-2 text-white hover:bg-white/20"
            >
              <ArrowLeft size={20} />
            </Button>
            <div className="text-center flex-1">
              <h1 className="text-2xl font-bold">Wallet</h1>
              <p className="text-white/80">Manage your rewards and tokens</p>
            </div>
          </motion.div>

          {/* Wallet Overview */}
          {walletAddress ? (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 }}
              className="bg-white/20 backdrop-blur-sm rounded-xl p-6"
            >
              <div className="text-center mb-4">
                <div className="text-3xl font-bold mb-2">{rewardTokens} NALI</div>
                <div className="text-white/80">≈ ${(parseFloat(rewardTokens) * 0.1).toFixed(2)} USD</div>
              </div>
              
              <div className="flex items-center justify-between mb-4">
                <span className="text-sm text-white/80">Wallet Address:</span>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => copyToClipboard(walletAddress, 'address')}
                  className="h-6 w-6 p-0 text-white hover:bg-white/20"
                >
                  <Copy className="w-3 h-3" />
                </Button>
              </div>
              
              <div className="bg-white/20 rounded-lg p-3 mb-4">
                <p className="text-xs font-mono text-white/90 break-all">
                  {walletAddress}
                </p>
              </div>

              <div className="grid grid-cols-3 gap-3">
                <Button
                  variant="ghost"
                  size="sm"
                  className="text-white border-white/30 hover:bg-white/20"
                  onClick={() => toast({ title: "Coming Soon", description: "Send feature will be available soon" })}
                >
                  <Send className="w-4 h-4 mr-2" />
                  Send
                </Button>
                <Button
                  variant="ghost"
                  size="sm"
                  className="text-white border-white/30 hover:bg-white/20"
                  onClick={() => toast({ title: "Coming Soon", description: "Receive feature will be available soon" })}
                >
                  <Download className="w-4 h-4 mr-2" />
                  Receive
                </Button>
                <Button
                  variant="ghost"
                  size="sm"
                  className="text-white border-white/30 hover:bg-white/20"
                  onClick={handleExportWallet}
                >
                  <Eye className="w-4 h-4 mr-2" />
                  Export
                </Button>
              </div>
            </motion.div>
          ) : (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 }}
              className="bg-white/20 backdrop-blur-sm rounded-xl p-6 text-center"
            >
              <WalletIcon className="w-16 h-16 mx-auto mb-4 text-white/80" />
              <h3 className="text-xl font-semibold mb-2">No Wallet Found</h3>
              <p className="text-white/80 mb-4">Create a secure wallet to start earning and managing your NALI tokens.</p>
              <Button
                onClick={handleCreateWallet}
                disabled={isCreatingWallet}
                className="bg-white text-purple-600 hover:bg-white/90"
              >
                {isCreatingWallet ? "Creating Wallet..." : "Create Wallet"}
              </Button>
            </motion.div>
          )}
        </div>
      </div>

      {/* Tabs */}
      {walletAddress && (
        <div className="p-6">
          <div className="max-w-md mx-auto">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 }}
              className="flex bg-white rounded-xl p-1 mb-6 shadow-sm"
            >
              {(['overview', 'transactions', 'rewards'] as const).map((tab) => (
                <button
                  key={tab}
                  onClick={() => setActiveTab(tab)}
                  className={`flex-1 py-3 px-4 rounded-lg text-sm font-medium transition-all ${
                    activeTab === tab
                      ? 'bg-gradient-to-r from-purple-500 to-blue-500 text-white shadow-md'
                      : 'text-gray-600 hover:text-gray-900'
                  }`}
                >
                  {tab.charAt(0).toUpperCase() + tab.slice(1)}
                </button>
              ))}
            </motion.div>

            {/* Tab Content */}
            <motion.div
              key={activeTab}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.3 }}
            >
              {activeTab === 'overview' && (
                <div className="space-y-6">
                  {/* Security Features */}
                  <Card>
                    <CardHeader>
                      <CardTitle className="flex items-center">
                        <Shield className="w-5 h-5 mr-2 text-green-600" />
                        Security Features
                      </CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-4">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center space-x-3">
                          <div className="w-8 h-8 rounded-full bg-green-100 flex items-center justify-center">
                            <Shield className="w-4 h-4 text-green-600" />
                          </div>
                          <div>
                            <p className="font-medium text-gray-900">Encrypted Wallet</p>
                            <p className="text-sm text-gray-600">Your keys are securely encrypted</p>
                          </div>
                        </div>
                        <Badge variant="secondary" className="bg-green-100 text-green-700">Active</Badge>
                      </div>
                      
                      <div className="flex items-center justify-between">
                        <div className="flex items-center space-x-3">
                          <div className="w-8 h-8 rounded-full bg-blue-100 flex items-center justify-center">
                            <Zap className="w-4 h-4 text-blue-600" />
                          </div>
                          <div>
                            <p className="font-medium text-gray-900">Backup Enabled</p>
                            <p className="text-sm text-gray-600">Wallet can be recovered</p>
                          </div>
                        </div>
                        <Badge variant="secondary" className="bg-blue-100 text-blue-700">Enabled</Badge>
                      </div>
                    </CardContent>
                  </Card>

                  {/* Quick Actions */}
                  <Card>
                    <CardHeader>
                      <CardTitle>Quick Actions</CardTitle>
                    </CardHeader>
                    <CardContent>
                      <div className="grid grid-cols-2 gap-3">
                        <Button
                          variant="outline"
                          className="h-16 flex-col space-y-2"
                          onClick={() => toast({ title: "Coming Soon", description: "Token swap feature will be available soon" })}
                        >
                          <TrendingUp className="w-5 h-5" />
                          <span className="text-xs">Swap Tokens</span>
                        </Button>
                        <Button
                          variant="outline"
                          className="h-16 flex-col space-y-2"
                          onClick={() => toast({ title: "Coming Soon", description: "Stake feature will be available soon" })}
                        >
                          <Plus className="w-5 h-5" />
                          <span className="text-xs">Stake NALI</span>
                        </Button>
                      </div>
                    </CardContent>
                  </Card>
                </div>
              )}

              {activeTab === 'transactions' && (
                <div className="space-y-4">
                  <Card>
                    <CardHeader>
                      <CardTitle>Recent Transactions</CardTitle>
                    </CardHeader>
                    <CardContent>
                      {transactions.length > 0 ? (
                        <div className="space-y-4">
                          {transactions.map((tx) => (
                            <div key={tx.id} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                              <div className="flex items-center space-x-3">
                                <div className={`w-8 h-8 rounded-full flex items-center justify-center ${
                                  tx.type === 'reward' ? 'bg-green-100' : 'bg-blue-100'
                                }`}>
                                  {tx.type === 'reward' ? (
                                    <Plus className="w-4 h-4 text-green-600" />
                                  ) : (
                                    <Minus className="w-4 h-4 text-blue-600" />
                                  )}
                                </div>
                                <div>
                                  <p className="font-medium text-gray-900">{tx.description}</p>
                                  <p className="text-sm text-gray-600">{tx.date}</p>
                                </div>
                              </div>
                              <div className="text-right">
                                <p className={`font-semibold ${
                                  tx.type === 'reward' ? 'text-green-600' : 'text-red-600'
                                }`}>
                                  {tx.amount}
                                </p>
                                <Badge variant="secondary" className="text-xs">
                                  {tx.status}
                                </Badge>
                              </div>
                            </div>
                          ))}
                        </div>
                      ) : (
                        <div className="text-center py-8">
                          <TrendingUp className="w-12 h-12 text-gray-400 mx-auto mb-3" />
                          <p className="text-gray-600">No transactions yet</p>
                        </div>
                      )}
                    </CardContent>
                  </Card>
                </div>
              )}

              {activeTab === 'rewards' && (
                <div className="space-y-6">
                  {/* Earning Opportunities */}
                  <Card>
                    <CardHeader>
                      <CardTitle className="flex items-center">
                        <Zap className="w-5 h-5 mr-2 text-yellow-600" />
                        Earn More NALI
                      </CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-4">
                      <div className="p-4 bg-gradient-to-r from-yellow-50 to-orange-50 rounded-lg border border-yellow-200">
                        <div className="flex items-center justify-between mb-2">
                          <h4 className="font-semibold text-gray-900">Daily Check-in</h4>
                          <Badge className="bg-yellow-100 text-yellow-700">+15 NALI</Badge>
                        </div>
                        <p className="text-sm text-gray-600 mb-3">Complete your daily activity check-in</p>
                        <Button size="sm" className="w-full">
                          Check In Today
                        </Button>
                      </div>

                      <div className="p-4 bg-gradient-to-r from-green-50 to-emerald-50 rounded-lg border border-green-200">
                        <div className="flex items-center justify-between mb-2">
                          <h4 className="font-semibold text-gray-900">Complete Milestone</h4>
                          <Badge className="bg-green-100 text-green-700">+25 NALI</Badge>
                        </div>
                        <p className="text-sm text-gray-600 mb-3">Finish your next activity milestone</p>
                        <Button size="sm" className="w-full" variant="outline">
                          View Progress
                        </Button>
                      </div>

                      <div className="p-4 bg-gradient-to-r from-purple-50 to-pink-50 rounded-lg border border-purple-200">
                        <div className="flex items-center justify-between mb-2">
                          <h4 className="font-semibold text-gray-900">Weekly Streak</h4>
                          <Badge className="bg-purple-100 text-purple-700">+50 NALI</Badge>
                        </div>
                        <p className="text-sm text-gray-600 mb-3">Maintain a 7-day activity streak</p>
                        <Button size="sm" className="w-full" variant="outline">
                          View Streak
                        </Button>
                      </div>
                    </CardContent>
                  </Card>

                  {/* Token Information */}
                  <Card>
                    <CardHeader>
                      <CardTitle>About NALI Tokens</CardTitle>
                    </CardHeader>
                    <CardContent>
                      <div className="space-y-3 text-sm text-gray-600">
                        <p>NALI tokens are earned by completing activities and maintaining accountability streaks.</p>
                        <p>Use your tokens to unlock premium features, exclusive content, and special rewards.</p>
                        <Button
                          variant="outline"
                          size="sm"
                          className="w-full mt-4"
                          onClick={() => toast({ title: "Coming Soon", description: "Token marketplace will be available soon" })}
                        >
                          <ExternalLink className="w-4 h-4 mr-2" />
                          Learn More
                        </Button>
                      </div>
                    </CardContent>
                  </Card>
                </div>
              )}
            </motion.div>
          </div>
        </div>
      )}
    </div>
  );
}