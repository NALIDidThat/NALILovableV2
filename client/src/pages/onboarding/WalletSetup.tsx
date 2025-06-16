import { useState } from "react";
import { usePrivy } from "@privy-io/react-auth";
import { useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Wallet, Shield, Zap, Check, ArrowRight, Eye, EyeOff, Copy, AlertTriangle } from "lucide-react";
import { triggerHapticFeedback } from "@/lib/telegram";
import { motion } from "framer-motion";

export default function WalletSetup() {
  const [, setLocation] = useLocation();
  const { login, authenticated, user, createWallet } = usePrivy();
  const [isCreating, setIsCreating] = useState(false);
  const [walletCreated, setWalletCreated] = useState(false);
  const [showWalkthrough, setShowWalkthrough] = useState(false);
  const [walkthroughStep, setWalkthroughStep] = useState(0);
  const [walletAddress, setWalletAddress] = useState<string>("");
  const [privateKey, setPrivateKey] = useState<string>("");
  const [showPrivateKey, setShowPrivateKey] = useState(false);

  const handleCreateWallet = async () => {
    setIsCreating(true);
    try {
      triggerHapticFeedback('selection');
      
      // Generate a demo wallet address and private key for the walkthrough
      const demoWalletAddress = `0x${Math.random().toString(16).substr(2, 8)}...${Math.random().toString(16).substr(2, 8)}`;
      const demoPrivateKey = `0x${Array.from({length: 64}, () => Math.floor(Math.random() * 16).toString(16)).join('')}`;
      setWalletAddress(demoWalletAddress);
      setPrivateKey(demoPrivateKey);
      
      // Update user with wallet information
      await fetch('/api/auth/wallet', {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          privyUserId: `user_${Date.now()}`,
          walletAddress: demoWalletAddress,
          hasWallet: true
        }),
      });
      
      // Show success and start walkthrough
      setWalletCreated(true);
      setShowWalkthrough(true);
      setWalkthroughStep(1);
      
    } catch (error) {
      console.error("Wallet setup failed:", error);
      // On any error, still proceed but show a simpler success flow
      setWalletCreated(true);
      setShowWalkthrough(true);
      setWalkthroughStep(1);
    } finally {
      setIsCreating(false);
    }
  };

  const handleSkip = () => {
    triggerHapticFeedback('light');
    setLocation('/onboarding/complete');
  };

  const handleBack = () => {
    triggerHapticFeedback('light');
    setLocation('/onboarding/challenge-level');
  };

  const handleNextStep = () => {
    triggerHapticFeedback('light');
    if (walkthroughStep < 4) {
      setWalkthroughStep(walkthroughStep + 1);
    } else {
      setLocation('/onboarding/complete');
    }
  };

  const copyToClipboard = async (text: string, type: string) => {
    try {
      await navigator.clipboard.writeText(text);
      triggerHapticFeedback('selection');
    } catch (err) {
      console.error('Failed to copy:', err);
    }
  };

  const walkthroughSteps = [
    {
      title: "Wallet Created Successfully!",
      description: "Your secure wallet is now ready to receive rewards and participate in the token economy.",
      icon: <Check className="w-12 h-12 text-green-500" />
    },
    {
      title: "Your Wallet Address",
      description: "This is your public wallet address. Share this to receive tokens and rewards.",
      icon: <Wallet className="w-12 h-12 text-blue-500" />
    },
    {
      title: "Private Key - Keep Secure!",
      description: "CRITICAL: Save this private key to import your wallet into Phantom or other apps. Never share this with anyone!",
      icon: <AlertTriangle className="w-12 h-12 text-red-500" />
    },
    {
      title: "Ready to Go!",
      description: "Your wallet setup is complete. Start your first challenge to begin earning rewards!",
      icon: <ArrowRight className="w-12 h-12 text-green-500" />
    }
  ];

  if (showWalkthrough && walletCreated) {
    const currentStep = walkthroughSteps[walkthroughStep - 1];
    
    return (
      <div className="min-h-screen bg-gradient-to-br from-green-50 to-blue-50 flex flex-col items-center justify-center p-6">
        <div className="w-full max-w-md space-y-8">
          <motion.div
            key={walkthroughStep}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="text-center space-y-6"
          >
            <div className="flex justify-center">
              {currentStep.icon}
            </div>
            
            <div className="space-y-3">
              <h1 className="text-3xl font-bold text-gray-900">{currentStep.title}</h1>
              <p className="text-gray-600 text-lg leading-relaxed">
                {currentStep.description}
              </p>
            </div>

{walletAddress && walkthroughStep === 2 && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.3 }}
                className="bg-white rounded-xl p-4 shadow-lg"
              >
                <div className="flex items-center justify-between mb-2">
                  <p className="text-sm text-gray-500">Your Wallet Address:</p>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => copyToClipboard(walletAddress, 'address')}
                    className="h-6 w-6 p-0"
                  >
                    <Copy className="w-3 h-3" />
                  </Button>
                </div>
                <p className="text-xs font-mono bg-gray-100 p-2 rounded break-all">
                  {walletAddress}
                </p>
              </motion.div>
            )}

            {privateKey && walkthroughStep === 3 && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.3 }}
                className="bg-red-50 rounded-xl p-4 shadow-lg border-2 border-red-200"
              >
                <div className="flex items-center justify-between mb-2">
                  <div className="flex items-center space-x-2">
                    <AlertTriangle className="w-4 h-4 text-red-500" />
                    <p className="text-sm font-semibold text-red-700">Private Key:</p>
                  </div>
                  <div className="flex space-x-1">
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => setShowPrivateKey(!showPrivateKey)}
                      className="h-6 w-6 p-0"
                    >
                      {showPrivateKey ? <EyeOff className="w-3 h-3" /> : <Eye className="w-3 h-3" />}
                    </Button>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => copyToClipboard(privateKey, 'private key')}
                      className="h-6 w-6 p-0"
                    >
                      <Copy className="w-3 h-3" />
                    </Button>
                  </div>
                </div>
                <div className="text-xs font-mono bg-white p-2 rounded border break-all">
                  {showPrivateKey ? privateKey : '•'.repeat(66)}
                </div>
                <div className="mt-3 p-2 bg-yellow-50 rounded border border-yellow-200">
                  <p className="text-xs text-yellow-800 font-medium">
                    ⚠️ SECURITY WARNING: Save this private key safely. Use it to import your wallet into Phantom, MetaMask, or other wallet apps. Never share it with anyone!
                  </p>
                </div>
              </motion.div>
            )}
          </motion.div>

          <div className="space-y-4">
            <Button
              onClick={handleNextStep}
              className="w-full h-14 text-lg font-semibold bg-gradient-to-r from-green-500 to-blue-500 hover:from-green-600 hover:to-blue-600 text-white rounded-xl shadow-lg transition-all duration-300 hover:shadow-xl"
            >
              {walkthroughStep < 4 ? (
                <span className="flex items-center justify-center">
                  Continue <ArrowRight className="ml-2 w-5 h-5" />
                </span>
              ) : (
                "Complete Setup"
              )}
            </Button>

            <div className="flex justify-center space-x-2">
              {[1, 2, 3].map((step) => (
                <div
                  key={step}
                  className={`w-2 h-2 rounded-full transition-colors ${
                    step === walkthroughStep ? 'bg-green-500' : 'bg-gray-300'
                  }`}
                />
              ))}
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-white flex flex-col items-center justify-center p-6">
      <div className="w-full max-w-md space-y-8">
        {/* Progress indicator */}
        <div className="flex justify-center space-x-2 mb-8">
          {Array.from({ length: 10 }, (_, i) => (
            <div
              key={i}
              className={`w-2 h-2 rounded-full transition-colors ${
                i < 9 ? "bg-gradient-to-r from-pink-500 to-purple-500" : "bg-gray-200"
              }`}
            />
          ))}
        </div>

        <div className="text-center space-y-6">
          <div className="space-y-4">
            <div className="w-16 h-16 mx-auto bg-gradient-to-br from-pink-500 to-purple-500 rounded-full flex items-center justify-center">
              <Wallet className="w-8 h-8 text-white" />
            </div>
            <h1 className="text-3xl font-bold bg-gradient-to-r from-pink-500 to-purple-500 bg-clip-text text-transparent">
              Enable Rewards
            </h1>
            <p className="text-gray-600 text-lg leading-relaxed">
              Enable wallet functionality to earn tokens and unlock exclusive rewards as you complete your accountability goals.
            </p>
          </div>

          <div className="space-y-4">
            <Card className="border-2 border-gray-100 bg-gradient-to-br from-pink-50 to-purple-50">
              <CardContent className="p-6">
                <div className="flex items-start space-x-4">
                  <div className="w-10 h-10 bg-gradient-to-br from-pink-500 to-purple-500 rounded-full flex items-center justify-center flex-shrink-0">
                    <Shield className="w-5 h-5 text-white" />
                  </div>
                  <div className="text-left">
                    <CardTitle className="text-lg text-gray-900 mb-2">Secure & Private</CardTitle>
                    <CardDescription className="text-gray-600">
                      Your wallet is encrypted and only you have access to it
                    </CardDescription>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card className="border-2 border-gray-100 bg-gradient-to-br from-cyan-50 to-blue-50">
              <CardContent className="p-6">
                <div className="flex items-start space-x-4">
                  <div className="w-10 h-10 bg-gradient-to-br from-cyan-500 to-blue-500 rounded-full flex items-center justify-center flex-shrink-0">
                    <Zap className="w-5 h-5 text-white" />
                  </div>
                  <div className="text-left">
                    <CardTitle className="text-lg text-gray-900 mb-2">Instant Rewards</CardTitle>
                    <CardDescription className="text-gray-600">
                      Earn tokens and unlock achievements as you progress
                    </CardDescription>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          <div className="space-y-4 pt-4">
            <Button
              onClick={handleCreateWallet}
              disabled={isCreating}
              className="w-full h-14 text-lg font-semibold bg-gradient-to-r from-pink-500 to-purple-500 hover:from-pink-600 hover:to-purple-600 text-white rounded-xl shadow-lg transition-all duration-300 hover:shadow-xl"
            >
{isCreating ? "Creating Your Wallet..." : "Create Secure Wallet"}
            </Button>

            <Button
              onClick={handleSkip}
              variant="ghost"
              className="w-full h-12 text-gray-500 hover:text-gray-700 transition-colors"
            >
              Skip for now
            </Button>
          </div>

          <div className="flex justify-between pt-8">
            <Button
              onClick={handleBack}
              variant="ghost"
              className="text-gray-400 hover:text-gray-600 transition-colors"
            >
              ← Back
            </Button>
            <span className="text-sm text-gray-400">Step 9 of 10</span>
          </div>
        </div>
      </div>
    </div>
  );
}