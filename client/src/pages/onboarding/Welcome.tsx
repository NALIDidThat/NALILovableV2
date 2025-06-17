import { motion } from "framer-motion";
import { Button } from "@/components/ui/button";
import { MessageCircle, Sparkles } from "lucide-react";
import { useLocation } from "wouter";
import { triggerHapticFeedback } from "@/lib/telegram";
import { usePrivy } from "@privy-io/react-auth";
import { useEffect } from "react";
import { useTelegram } from "@/hooks/use-telegram";

export default function Welcome() {
  const [, setLocation] = useLocation();
  const { login, authenticated, user, logout } = usePrivy();
  const { user: telegramUser, isReady } = useTelegram();

  // Redirect to profile when user signs in via any method
  useEffect(() => {
    if (authenticated || (isReady && telegramUser)) {
      triggerHapticFeedback('light');
      setLocation('/profile');
    }
  }, [authenticated, telegramUser, isReady, setLocation]);

  const handleTelegramLogin = () => {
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
        {/* Progress indicator */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ 
            delay: 0.05, 
            duration: 0.4, 
            ease: "easeOut"
          }}
          className="flex justify-center mb-8 mt-8"
        >
          <div className="flex space-x-2">
            {[0, 1, 2, 3, 4].map((index) => (
              <motion.div
                key={index}
                initial={{ scaleX: 0 }}
                animate={{ scaleX: 1 }}
                transition={{ 
                  delay: 0.1 + index * 0.05, 
                  duration: 0.3,
                  ease: "easeOut"
                }}
                className={`w-8 h-2 rounded-full shadow-lg ${
                  index === 0 ? 'bg-nali-primary' : 'bg-gray-200'
                }`}
              />
            ))}
          </div>
        </motion.div>

        {/* Welcome content */}
        <motion.div
          initial={{ opacity: 0, y: 20, scale: 0.98 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={{ 
            delay: 0.15, 
            duration: 0.4, 
            ease: "easeOut"
          }}
          className="text-center mb-8"
        >
          <motion.div 
            className="mb-6"
            initial={{ scale: 0, rotate: -90 }}
            animate={{ scale: 1, rotate: 0 }}
            transition={{ 
              delay: 0.2, 
              duration: 0.5,
              ease: "easeOut"
            }}
          >
            <Target className="text-nali-primary mx-auto mb-4" size={60} />
          </motion.div>
          <motion.h1 
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.25, duration: 0.3, ease: "easeOut" }}
            className="text-3xl font-bold text-gray-900 mb-4"
          >
            Welcome to NALI
          </motion.h1>
          <motion.p 
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3, duration: 0.3, ease: "easeOut" }}
            className="text-gray-600 text-lg leading-relaxed"
          >
            Your personal accountability platform that helps you achieve goals through community support and meaningful connections.
          </motion.p>
        </motion.div>

        {/* Features preview */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.35, duration: 0.3 }}
          className="space-y-4 mb-8"
        >
          {[
            { icon: Target, title: "Personalized Goals", desc: "Set and track meaningful objectives tailored to you", color: "text-nali-tertiary" },
            { icon: Users, title: "Accountability Partners", desc: "Connect with like-minded people for mutual support", color: "text-nali-secondary" },
            { icon: MessageCircle, title: "Real-time Updates", desc: "Stay motivated with progress notifications", color: "text-nali-primary" }
          ].map((feature, index) => (
            <motion.div
              key={index}
              initial={{ opacity: 0, x: -20, scale: 0.98 }}
              animate={{ opacity: 1, x: 0, scale: 1 }}
              transition={{ 
                delay: 0.4 + index * 0.08, 
                duration: 0.3,
                ease: "easeOut"
              }}
              whileHover={{ 
                scale: 1.02, 
                y: -2,
                transition: { duration: 0.15 }
              }}
              className="flex items-center space-x-4 bg-white/70 backdrop-blur-sm rounded-xl p-4 border border-white/40 shadow-sm cursor-pointer"
            >
              <motion.div
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                transition={{ 
                  delay: 0.42 + index * 0.08, 
                  duration: 0.25,
                  ease: "easeOut"
                }}
              >
                <feature.icon className={`${feature.color} flex-shrink-0`} size={24} />
              </motion.div>
              <div>
                <h3 className="font-semibold text-gray-900">{feature.title}</h3>
                <p className="text-sm text-gray-600">{feature.desc}</p>
              </div>
            </motion.div>
          ))}
        </motion.div>

        {/* CTA Options */}
        <motion.div
          initial={{ opacity: 0, y: 20, scale: 0.98 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={{ 
            delay: 0.65, 
            duration: 0.3,
            ease: "easeOut"
          }}
          className="space-y-3"
        >
          {/* Quick Start Option */}
          <motion.div
            whileHover={{ 
              scale: 1.01,
              transition: { duration: 0.1 }
            }}
            whileTap={{ 
              scale: 0.99,
              transition: { duration: 0.05 }
            }}
          >
            <Button 
              onClick={() => {
                triggerHapticFeedback('light');
                setLocation('/onboarding/quick-start');
              }}
              className="w-full h-12 text-lg bg-nali-primary text-white hover:bg-nali-primary/90 font-bold shadow-lg transition-all duration-200"
            >
              Quick Start (30 seconds)
            </Button>
          </motion.div>

          {/* Detailed Setup Option */}
          <motion.div
            whileHover={{ 
              scale: 1.01,
              transition: { duration: 0.1 }
            }}
            whileTap={{ 
              scale: 0.99,
              transition: { duration: 0.05 }
            }}
          >
            <Button 
              onClick={handleStart}
              variant="outline"
              className="w-full h-12 text-lg border-2 border-nali-primary text-nali-primary hover:bg-nali-primary hover:text-white font-bold transition-all duration-200"
            >
              Detailed Setup (3 minutes)
            </Button>
          </motion.div>

          <motion.p 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.7, duration: 0.25 }}
            className="text-xs text-gray-500 text-center"
          >
            Both options can be customized later in your profile
          </motion.p>
        </motion.div>
      </div>
    </div>
  );
}