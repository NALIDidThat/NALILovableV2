import { motion } from "framer-motion";
import { Button } from "@/components/ui/button";
import { MessageCircle, Sparkles } from "lucide-react";
import { useLocation } from "wouter";
import { triggerHapticFeedback } from "@/lib/telegram";
import { usePrivy } from "@privy-io/react-auth";
import { useEffect } from "react";
import { useTelegram } from "@/hooks/use-telegram";
import { playSound } from "@/lib/sounds";

export default function Welcome() {
  const [, setLocation] = useLocation();
  const { login, authenticated, user, logout } = usePrivy();
  const { user: telegramUser, isReady } = useTelegram();

  // Handle authentication redirect based on stored user data
  useEffect(() => {
    // Check if user is already authenticated via localStorage
    const storedUserId = localStorage.getItem('nali_user_id');
    
    if (storedUserId) {
      // User is already authenticated, go to dashboard
      triggerHapticFeedback('light');
      setLocation('/dashboard');
      return;
    }
    
    // Handle Privy authentication for new users
    if (authenticated && user) {
      triggerHapticFeedback('light');
      setLocation('/dashboard');
    }
  }, [authenticated, user, setLocation]);

  const handleTelegramLogin = () => {
    triggerHapticFeedback('selection');
    playSound.onboardingProgress();
    if (authenticated) {
      logout();
    } else {
      login();
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-nali-primary/5 via-purple-50/20 to-blue-50/30 flex items-center justify-center p-6">
      <div className="max-w-md mx-auto">
        {/* Logo and Header */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, ease: "easeOut" }}
          className="text-center mb-12"
        >
          <div className="w-20 h-20 bg-nali-primary/10 rounded-full flex items-center justify-center mx-auto mb-6">
            <Sparkles className="text-nali-primary" size={32} />
          </div>
          <h1 className="text-4xl font-bold text-gray-900 mb-4">
            Welcome to <span className="text-nali-primary"> NALI</span>
          </h1>
          <p className="text-gray-600 text-lg leading-relaxed">your AI-powered accountability partner for personal growth - with frens!</p>
        </motion.div>

        {/* Features */}
        <motion.div
          initial={{ opacity: 0, y: 40 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2, duration: 0.6, ease: "easeOut" }}
          className="space-y-4 mb-8"
        >
          <div className="flex items-center space-x-3 p-4 bg-white/70 backdrop-blur-sm rounded-xl border border-gray-200/50">
            <div className="w-8 h-8 bg-nali-primary/10 rounded-full flex items-center justify-center">
              <Sparkles className="text-nali-primary" size={16} />
            </div>
            <span className="text-gray-700 font-medium">AI-powered goal tracking</span>
          </div>
          
          <div className="flex items-center space-x-3 p-4 bg-white/70 backdrop-blur-sm rounded-xl border border-gray-200/50">
            <div className="w-8 h-8 bg-nali-primary/10 rounded-full flex items-center justify-center">
              <MessageCircle className="text-nali-primary" size={16} />
            </div>
            <span className="text-gray-700 font-medium">Personalized coaching</span>
          </div>
        </motion.div>

        {/* Login Button */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4, duration: 0.6, ease: "easeOut" }}
          className="space-y-4"
        >
          <Button
            onClick={handleTelegramLogin}
            className="w-full bg-nali-primary hover:bg-nali-primary/90 text-white py-4 rounded-2xl font-semibold text-lg transition-all duration-300 hover:shadow-lg active:scale-[0.98] h-14"
          >
            {authenticated ? 'Continue to Profile' : 'Login with Telegram'}
          </Button>
          
          <p className="text-center text-xs text-gray-500">
            Secure authentication powered by Telegram
          </p>
        </motion.div>
      </div>
    </div>
  );
}