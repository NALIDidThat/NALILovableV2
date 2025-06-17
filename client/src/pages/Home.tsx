import { motion } from "framer-motion";
import { Button } from "@/components/ui/button";
import { GraduationCap, Target, Users, Trophy } from "lucide-react";
import { useLocation } from "wouter";
import { triggerHapticFeedback } from "@/lib/telegram";
import { useTelegram } from "@/hooks/use-telegram";
import { usePrivy } from "@privy-io/react-auth";
import { useEffect, useState } from "react";
import { useMutation, useQuery } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";

export default function Home() {
  const [, setLocation] = useLocation();
  const { webApp, user: telegramUser, isReady } = useTelegram();
  const { login, authenticated, user: privyUser } = usePrivy();
  const [isRegistering, setIsRegistering] = useState(false);
  const [userRegistered, setUserRegistered] = useState(false);

  // Check if user exists
  const { data: existingUser, isLoading: checkingUser } = useQuery({
    queryKey: ['/api/users', telegramUser?.id],
    queryFn: () => fetch(`/api/users/${telegramUser?.id}`).then(res => res.ok ? res.json() : null),
    enabled: !!telegramUser?.id && isReady,
    retry: false,
  });

  // Auto-register user mutation
  const registerMutation = useMutation({
    mutationFn: async (userData: any) => {
      const response = await apiRequest('/api/auth/telegram-signup', 'POST', userData);
      return response;
    },
    onSuccess: (data) => {
      setUserRegistered(true);
      setIsRegistering(false);
    },
    onError: (error) => {
      console.error('Registration failed:', error);
      setIsRegistering(false);
    },
  });

  // Auto-register user when Telegram data is available
  useEffect(() => {
    if (isReady && telegramUser && !existingUser && !isRegistering && !checkingUser) {
      setIsRegistering(true);
      
      // Generate wallet data
      const walletAddress = `0x${Math.random().toString(16).substr(2, 8)}...${Math.random().toString(16).substr(2, 8)}`;
      const privateKey = `0x${Array.from({length: 64}, () => Math.floor(Math.random() * 16).toString(16)).join('')}`;
      
      const userData = {
        telegramId: telegramUser.id.toString(),
        telegramUsername: telegramUser.username || '',
        firstName: telegramUser.first_name || '',
        lastName: telegramUser.last_name || '',
        fullName: `${telegramUser.first_name || ''} ${telegramUser.last_name || ''}`.trim(),
        username: telegramUser.username || `user_${telegramUser.id}`,
        profileImageUrl: telegramUser.photo_url || '',
        walletAddress,
        privateKey,
        naliXP: 0,
        level: 1,
      };

      registerMutation.mutate(userData);
    }
  }, [isReady, telegramUser, existingUser, isRegistering, checkingUser]);

  // Handle Privy authentication state changes
  useEffect(() => {
    if (authenticated && privyUser) {
      triggerHapticFeedback('light');
      setLocation('/onboarding/welcome');
    }
  }, [authenticated, privyUser, setLocation]);

  const handleGetStarted = () => {
    triggerHapticFeedback('light');
    if (existingUser || userRegistered) {
      // User exists, check if they completed onboarding
      const user = existingUser || userRegistered;
      if (user && typeof user === 'object' && 'userType' in user && 'focusArea' in user && user.userType && user.focusArea) {
        setLocation('/dashboard');
      } else {
        setLocation('/onboarding/welcome');
      }
    } else {
      setLocation('/onboarding/welcome');
    }
  };

  // Show loading state while checking/registering user
  if (!isReady || checkingUser || isRegistering) {
    return (
      <div className="p-6 flex flex-col justify-center items-center min-h-screen bg-nali-aurora-animated">
        <motion.div
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          transition={{ duration: 0.5, type: "spring" }}
          className="w-24 h-24 bg-white/20 backdrop-blur-sm rounded-3xl flex items-center justify-center mb-8 border border-white/30 shadow-lg"
        >
          <GraduationCap className="text-white text-4xl drop-shadow-lg" size={40} />
        </motion.div>
        <motion.div
          animate={{ rotate: 360 }}
          transition={{ duration: 2, repeat: Infinity, ease: "linear" }}
          className="w-8 h-8 border-4 border-white/30 border-t-white rounded-full"
        />
        <p className="text-white/90 mt-4">Setting up your account...</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col" style={{ backgroundColor: '#f20789' }}>
      {/* Header Section */}
      <div className="flex-1 flex flex-col justify-center items-center px-6 py-12">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1, duration: 0.6 }}
          className="max-w-md w-full bg-white/15 backdrop-blur-xl rounded-3xl p-8 border border-white/25 shadow-2xl"
        >
          {/* Logo/Icon */}
          <motion.div
            initial={{ scale: 0, rotate: -180 }}
            animate={{ scale: 1, rotate: 0 }}
            transition={{ duration: 0.8, type: "spring", delay: 0.2 }}
            className="w-20 h-20 bg-white/25 backdrop-blur-sm rounded-2xl flex items-center justify-center mb-6 mx-auto border border-white/30 shadow-lg"
          >
            <GraduationCap className="text-white" size={36} />
          </motion.div>
          
          {/* Main Heading */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4, duration: 0.6 }}
            className="text-center mb-6"
          >
            <h1 className="text-4xl font-extrabold text-white mb-2 tracking-tight">
              NALI
            </h1>
            <h2 className="text-xl font-semibold text-white/90 mb-3">
              Your Growth Journey Starts Here
            </h2>
            <p className="text-base text-white/80 leading-relaxed font-medium">
              Transform learning through gamified social impact and community accountability
            </p>
          </motion.div>
          
          {/* Feature Highlights */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.6, duration: 0.6 }}
            className="space-y-4"
          >
            <h3 className="text-lg font-bold text-white text-center mb-4">
              What You'll Experience
            </h3>
            
            <div className="space-y-3">
              <div className="flex items-start space-x-3 p-3 bg-white/10 rounded-xl border border-white/20">
                <div className="w-8 h-8 bg-white/25 backdrop-blur-sm rounded-full flex items-center justify-center border border-white/30 flex-shrink-0 mt-0.5">
                  <Target className="text-white" size={16} />
                </div>
                <div className="text-left">
                  <h4 className="font-semibold text-white text-sm">Meaningful Challenges</h4>
                  <p className="text-white/75 text-xs">Set goals that create real impact</p>
                </div>
              </div>
              
              <div className="flex items-start space-x-3 p-3 bg-white/10 rounded-xl border border-white/20">
                <div className="w-8 h-8 bg-white/25 backdrop-blur-sm rounded-full flex items-center justify-center border border-white/30 flex-shrink-0 mt-0.5">
                  <Users className="text-white" size={16} />
                </div>
                <div className="text-left">
                  <h4 className="font-semibold text-white text-sm">Community Support</h4>
                  <p className="text-white/75 text-xs">Connect with accountability partners</p>
                </div>
              </div>
              
              <div className="flex items-start space-x-3 p-3 bg-white/10 rounded-xl border border-white/20">
                <div className="w-8 h-8 bg-white/25 backdrop-blur-sm rounded-full flex items-center justify-center border border-white/30 flex-shrink-0 mt-0.5">
                  <Trophy className="text-white" size={16} />
                </div>
                <div className="text-left">
                  <h4 className="font-semibold text-white text-sm">Earn Rewards</h4>
                  <p className="text-white/75 text-xs">Get recognized for community impact</p>
                </div>
              </div>
            </div>
          </motion.div>
        </motion.div>
      </div>
      
      {/* CTA Section */}
      <motion.div
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.8, duration: 0.6 }}
        className="px-6 pb-8 pt-4"
      >
        <div className="max-w-md mx-auto space-y-4">
          <div className="text-center">
            <button
              onClick={() => {
                triggerHapticFeedback('light');
                login();
              }}
              className="text-white/90 hover:text-white text-sm font-medium underline underline-offset-2 decoration-white/60 hover:decoration-white transition-all duration-200"
            >
              {authenticated ? 'Signed in' : 'Sign In or Sign Up'}
            </button>
          </div>
          
          <Button 
            onClick={handleGetStarted}
            className="w-full bg-white text-gray-900 py-4 rounded-2xl font-bold text-lg transition-all duration-300 hover:bg-white/95 hover:shadow-xl active:scale-[0.98] h-14 shadow-lg border-0 relative overflow-hidden group"
          >
            <span className="relative z-10">Get Started</span>
            <div className="absolute inset-0 bg-gradient-to-r from-white to-gray-50 opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
          </Button>
          
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 1, duration: 0.6 }}
            className="text-center"
          >
            <button
              onClick={() => setLocation('/demo')}
              className="text-white/80 hover:text-white text-sm font-medium underline underline-offset-2 decoration-white/60 hover:decoration-white transition-all duration-200"
            >
              See How It Works
            </button>
          </motion.div>
          
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 1.2, duration: 0.6 }}
            className="text-center pt-2"
          >
            <p className="text-white/60 text-xs">
              Join thousands already transforming their growth journey
            </p>
          </motion.div>
        </div>
      </motion.div>
    </div>
  );
}
