import { motion } from "framer-motion";
import { Button } from "@/components/ui/button";
import { GraduationCap, Target, Users, Trophy } from "lucide-react";
import { useLocation } from "wouter";
import { triggerHapticFeedback } from "@/lib/telegram";

export default function Home() {
  const [, setLocation] = useLocation();

  const handleGetStarted = () => {
    triggerHapticFeedback('light');
    setLocation('/onboarding/welcome');
  };

  return (
    <div className="p-6 flex flex-col justify-between min-h-screen bg-nali-aurora-animated">
      <div className="flex-1 flex flex-col justify-center items-center text-center">
        <motion.div
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          transition={{ duration: 0.5, type: "spring" }}
          className="w-24 h-24 bg-white/20 backdrop-blur-sm rounded-3xl flex items-center justify-center mb-8 border border-white/30 shadow-lg"
        >
          <GraduationCap className="text-white text-4xl drop-shadow-lg" size={40} />
        </motion.div>
        
        <motion.h1
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="text-3xl font-bold text-white mb-4 drop-shadow-lg"
        >
          Welcome to NALI
        </motion.h1>
        
        <motion.p
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          className="text-lg text-white/90 mb-8 leading-relaxed drop-shadow-md"
        >
          Transform your learning journey through gamified social impact. Connect, grow, and make a difference in your local community.
        </motion.p>
        
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
          className="space-y-4 mb-12"
        >
          <div className="flex items-center space-x-4">
            <div className="w-10 h-10 bg-white/20 backdrop-blur-sm rounded-full flex items-center justify-center border border-white/30">
              <Target className="text-nali-tertiary-light" size={20} />
            </div>
            <span className="text-white/90">Set meaningful challenges</span>
          </div>
          <div className="flex items-center space-x-4">
            <div className="w-10 h-10 bg-white/20 backdrop-blur-sm rounded-full flex items-center justify-center border border-white/30">
              <Users className="text-nali-secondary-light" size={20} />
            </div>
            <span className="text-white/90">Connect with accountability partners</span>
          </div>
          <div className="flex items-center space-x-4">
            <div className="w-10 h-10 bg-white/20 backdrop-blur-sm rounded-full flex items-center justify-center border border-white/30">
              <Trophy className="text-nali-primary-light" size={20} />
            </div>
            <span className="text-white/90">Earn rewards for community impact</span>
          </div>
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
        
        <div className="mt-4 flex justify-center space-x-6 text-sm">
          <button
            onClick={() => setLocation('/demo')}
            className="text-white/70 hover:text-white underline"
          >
            See How It Works
          </button>
          <button
            onClick={() => setLocation('/test-invitation')}
            className="text-white/70 hover:text-white underline"
          >
            Test Invitations
          </button>
        </div>
      </motion.div>
    </div>
  );
}
