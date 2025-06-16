import { motion } from "framer-motion";
import { Button } from "@/components/ui/button";
import { Target, Users, MessageCircle } from "lucide-react";
import { useLocation } from "wouter";
import { triggerHapticFeedback } from "@/lib/telegram";
import { usePrivy } from "@privy-io/react-auth";
import { useEffect } from "react";

export default function Welcome() {
  const [, setLocation] = useLocation();
  const { login, authenticated, user, logout } = usePrivy();

  const handleStart = () => {
    triggerHapticFeedback('light');
    setLocation('/onboarding/user-type');
  };

  // Redirect to onboarding when user signs in
  useEffect(() => {
    if (authenticated) {
      triggerHapticFeedback('light');
      setLocation('/onboarding/user-type');
    }
  }, [authenticated, setLocation]);

  const handlePrivyAuth = () => {
    triggerHapticFeedback('selection');
    if (authenticated) {
      logout();
    } else {
      login();
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-pink-50/30 via-purple-50/20 to-blue-50/30 p-6">
      <div className="max-w-md mx-auto">
        {/* Top navigation with Privy button */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex justify-end mb-4 mt-4"
        >
          <Button
            onClick={handlePrivyAuth}
            variant="outline"
            size="sm"
            className="bg-white/80 backdrop-blur-sm border-white/40 hover:bg-white/90 text-sm font-medium text-[#f20789]"
          >
            {authenticated ? `Sign Out (${user?.email?.address || 'User'})` : 'Sign In Dude'}
          </Button>
        </motion.div>

        {/* Progress indicator */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="flex justify-center mb-8 mt-4"
        >
          <div className="flex space-x-2">
            <div className="w-8 h-2 bg-nali-primary rounded-full shadow-lg"></div>
            <div className="w-8 h-2 bg-gray-200 rounded-full"></div>
            <div className="w-8 h-2 bg-gray-200 rounded-full"></div>
            <div className="w-8 h-2 bg-gray-200 rounded-full"></div>
            <div className="w-8 h-2 bg-gray-200 rounded-full"></div>
          </div>
        </motion.div>

        {/* Welcome content */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="text-center mb-8"
        >
          <div className="mb-6">
            <Target className="text-nali-primary mx-auto mb-4" size={60} />
          </div>
          <h1 className="text-3xl font-bold text-gray-900 mb-4">Welcome to NALI</h1>
          <p className="text-gray-600 text-lg leading-relaxed">
            Your personal accountability platform that helps you achieve goals through community support and meaningful connections.
          </p>
        </motion.div>

        {/* Features preview */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
          className="space-y-4 mb-8"
        >
          <div className="flex items-center space-x-4 bg-white/70 backdrop-blur-sm rounded-xl p-4 border border-white/40 shadow-sm">
            <Target className="text-nali-tertiary flex-shrink-0" size={24} />
            <div>
              <h3 className="font-semibold text-gray-900">Personalized Goals</h3>
              <p className="text-sm text-gray-600">Set and track meaningful objectives tailored to you</p>
            </div>
          </div>
          
          <div className="flex items-center space-x-4 bg-white/70 backdrop-blur-sm rounded-xl p-4 border border-white/40 shadow-sm">
            <Users className="text-nali-secondary flex-shrink-0" size={24} />
            <div>
              <h3 className="font-semibold text-gray-900">Accountability Partners</h3>
              <p className="text-sm text-gray-600">Connect with like-minded people for mutual support</p>
            </div>
          </div>
          
          <div className="flex items-center space-x-4 bg-white/70 backdrop-blur-sm rounded-xl p-4 border border-white/40 shadow-sm">
            <MessageCircle className="text-nali-primary flex-shrink-0" size={24} />
            <div>
              <h3 className="font-semibold text-gray-900">Real-time Updates</h3>
              <p className="text-sm text-gray-600">Stay motivated with progress notifications</p>
            </div>
          </div>
        </motion.div>

        {/* CTA */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.6 }}
        >
          <Button 
            onClick={handleStart}
            className="w-full h-12 text-lg bg-nali-primary text-white hover:bg-nali-primary/90 font-bold shadow-lg"
          >
            Let's Get Started
          </Button>
          <p className="text-xs text-gray-500 text-center mt-3">
            Takes 2-3 minutes to personalize your experience
          </p>
        </motion.div>
      </div>
    </div>
  );
}