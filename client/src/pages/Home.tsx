import { motion } from "framer-motion";
import { Button } from "@/components/ui/button";
import { GraduationCap, Target, Users, Trophy } from "lucide-react";
import { useLocation } from "wouter";
import { triggerHapticFeedback } from "@/lib/telegram";
import { useTelegram } from "@/hooks/use-telegram";
import { useEffect, useState } from "react";
import { useMutation, useQuery } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";

export default function Home() {
  const [, setLocation] = useLocation();
  const { webApp, user: telegramUser, isReady } = useTelegram();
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
    <div className="p-6 flex flex-col justify-between min-h-screen" style={{ backgroundColor: '#f20789' }}>
      <div className="flex-1 flex flex-col justify-center items-center text-center">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="bg-white/10 backdrop-blur-lg rounded-3xl p-8 border border-white/20 shadow-2xl"
        >
          <motion.div
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ duration: 0.5, type: "spring", delay: 0.2 }}
            className="w-24 h-24 bg-white/20 backdrop-blur-sm rounded-3xl flex items-center justify-center mb-8 border border-white/30 shadow-lg mx-auto"
          >
            <GraduationCap className="text-white text-4xl drop-shadow-lg" size={40} />
          </motion.div>
          
          <motion.h1
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
            className="text-3xl font-bold text-white mb-4 drop-shadow-lg"
          >
            Welcome to NALI
          </motion.h1>
          
          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4 }}
            className="text-lg text-white/90 mb-8 leading-relaxed drop-shadow-md"
          >
            Transform your learning journey through gamified social impact. Connect, grow, and make a difference in your local community.
          </motion.p>
          
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.5 }}
            className="space-y-4"
          >
            <div className="flex items-center space-x-4">
              <div className="w-10 h-10 bg-white/20 backdrop-blur-sm rounded-full flex items-center justify-center border border-white/30">
                <Target className="text-white" size={20} />
              </div>
              <span className="text-white/90">Set meaningful challenges</span>
            </div>
            <div className="flex items-center space-x-4">
              <div className="w-10 h-10 bg-white/20 backdrop-blur-sm rounded-full flex items-center justify-center border border-white/30">
                <Users className="text-white" size={20} />
              </div>
              <span className="text-white/90">Connect with accountability partners</span>
            </div>
            <div className="flex items-center space-x-4">
              <div className="w-10 h-10 bg-white/20 backdrop-blur-sm rounded-full flex items-center justify-center border border-white/30">
                <Trophy className="text-white" size={20} />
              </div>
              <span className="text-white/90">Earn rewards for community impact</span>
            </div>
          </motion.div>
        </motion.div>
      </div>
      
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.5 }}
      >
        <Button 
          onClick={handleGetStarted}
          className="w-full bg-white text-nali-primary py-4 rounded-2xl font-bold text-lg transition-all duration-200 hover:bg-white/90 active:scale-95 h-14 shadow-lg"
        >
          Get Started
        </Button>
        
        <div className="mt-4 flex justify-center text-sm">
          <button
            onClick={() => setLocation('/demo')}
            className="text-white/70 hover:text-white underline"
          >
            See How It Works
          </button>
        </div>
      </motion.div>
    </div>
  );
}
