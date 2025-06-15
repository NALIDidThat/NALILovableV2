import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { Button } from "@/components/ui/button";
import { Sparkles } from "lucide-react";
import { useLocation } from "wouter";
import { triggerHapticFeedback } from "@/lib/telegram";

export default function ChallengeAssignment() {
  const [, setLocation] = useLocation();
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    const interval = setInterval(() => {
      setProgress(prev => {
        if (prev >= 100) {
          clearInterval(interval);
          return 100;
        }
        return prev + 10;
      });
    }, 200);

    return () => clearInterval(interval);
  }, []);

  const handleContinue = () => {
    triggerHapticFeedback('impact');
    setLocation('/accountability-partner');
  };

  return (
    <div className="p-6 min-h-screen flex flex-col items-center justify-center text-center">
      <motion.div
        initial={{ scale: 0 }}
        animate={{ scale: 1 }}
        transition={{ duration: 0.5, type: "spring" }}
        className="w-24 h-24 bg-gradient-to-br from-accent to-secondary rounded-full flex items-center justify-center mb-8 animate-pulse-gentle"
      >
        <Sparkles className="text-white" size={36} />
      </motion.div>
      
      <motion.h2
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2 }}
        className="text-2xl font-bold text-gray-900 mb-4"
      >
        Creating Your Challenge
      </motion.h2>
      
      <motion.p
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.3 }}
        className="text-gray-600 mb-8"
      >
        We're crafting a personalized journey based on your interests and goals...
      </motion.p>
      
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.4 }}
        className="w-full max-w-xs mb-12"
      >
        <div className="h-2 bg-gray-200 rounded-full overflow-hidden">
          <motion.div
            className="h-full bg-gradient-to-r from-primary to-secondary rounded-full"
            initial={{ width: 0 }}
            animate={{ width: `${progress}%` }}
            transition={{ duration: 0.3 }}
          />
        </div>
        <p className="text-sm text-gray-500 mt-2">{progress}% Complete</p>
      </motion.div>
      
      <motion.div
        initial={{ opacity: 0, scale: 0.8 }}
        animate={{ opacity: progress >= 100 ? 1 : 0, scale: progress >= 100 ? 1 : 0.8 }}
        transition={{ duration: 0.3 }}
      >
        <Button 
          onClick={handleContinue}
          className="w-full bg-primary text-white py-4 rounded-2xl font-semibold text-lg transition-all duration-200 hover:bg-primary/90 active:scale-95 h-14"
          disabled={progress < 100}
        >
          Continue to Partner Selection
        </Button>
      </motion.div>
    </div>
  );
}
