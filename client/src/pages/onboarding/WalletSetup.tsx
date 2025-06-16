import { useState } from "react";
import { usePrivy } from "@privy-io/react-auth";
import { useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Wallet, Shield, Zap } from "lucide-react";
import { triggerHapticFeedback } from "@/lib/telegram";

export default function WalletSetup() {
  const [, setLocation] = useLocation();
  const { login, authenticated, user, createWallet } = usePrivy();
  const [isCreating, setIsCreating] = useState(false);

  const handleCreateWallet = async () => {
    setIsCreating(true);
    try {
      triggerHapticFeedback('selection');
      
      // Authenticate with Privy if not already authenticated
      if (!authenticated) {
        await login();
      }
      
      // Create wallet if user doesn't have one
      if (!user?.wallet) {
        await createWallet();
      }
      
      // Update user record with wallet information
      if (user?.id && user?.wallet?.address) {
        await fetch('/api/auth/wallet', {
          method: 'PATCH',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            privyUserId: user.id,
            walletAddress: user.wallet.address
          }),
        });
      }
      
      setLocation('/onboarding/complete');
    } catch (error) {
      console.error("Wallet creation failed:", error);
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
              Secure Your Progress
            </h1>
            <p className="text-gray-600 text-lg leading-relaxed">
              Create a secure wallet to track your achievements and unlock exclusive rewards as you complete your goals.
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
              {isCreating ? "Creating Wallet..." : "Create My Wallet"}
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