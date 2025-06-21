import { motion, AnimatePresence } from 'framer-motion';
import { Zap, Trophy } from 'lucide-react';
import { useEffect, useState } from 'react';

interface XPEarnedAnimationProps {
  xpAmount: number;
  isVisible: boolean;
  onAnimationComplete?: () => void;
}

export default function XPEarnedAnimation({ 
  xpAmount, 
  isVisible, 
  onAnimationComplete 
}: XPEarnedAnimationProps) {
  const [showAnimation, setShowAnimation] = useState(false);

  useEffect(() => {
    if (isVisible) {
      setShowAnimation(true);
      const timer = setTimeout(() => {
        setShowAnimation(false);
        onAnimationComplete?.();
      }, 3000);
      return () => clearTimeout(timer);
    }
  }, [isVisible, onAnimationComplete]);

  return (
    <AnimatePresence>
      {showAnimation && (
        <motion.div
          initial={{ scale: 0, opacity: 0, y: 20 }}
          animate={{ 
            scale: [0, 1.2, 1], 
            opacity: [0, 1, 1, 0], 
            y: [20, -10, -20, -40] 
          }}
          exit={{ scale: 0, opacity: 0 }}
          transition={{ 
            duration: 2.5, 
            times: [0, 0.3, 0.7, 1],
            ease: "easeOut" 
          }}
          className="fixed top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 z-50"
        >
          <div className="bg-gradient-to-r from-pink-500 to-purple-500 text-white px-6 py-3 rounded-full shadow-lg flex items-center gap-2">
            <motion.div
              animate={{ rotate: [0, 360] }}
              transition={{ duration: 0.5, delay: 0.2 }}
            >
              <Zap size={20} className="text-yellow-300" />
            </motion.div>
            <span className="font-bold text-lg">+{xpAmount} XP</span>
            <motion.div
              animate={{ scale: [1, 1.3, 1] }}
              transition={{ duration: 0.8, delay: 0.5 }}
            >
              <Trophy size={20} className="text-yellow-300" />
            </motion.div>
          </div>
          
          {/* Sparkle effects */}
          {[...Array(6)].map((_, i) => (
            <motion.div
              key={i}
              initial={{ scale: 0, opacity: 0 }}
              animate={{ 
                scale: [0, 1, 0], 
                opacity: [0, 1, 0],
                x: [0, Math.cos(i * 60 * Math.PI / 180) * 40],
                y: [0, Math.sin(i * 60 * Math.PI / 180) * 40]
              }}
              transition={{ 
                duration: 1.5, 
                delay: 0.3 + i * 0.1,
                ease: "easeOut" 
              }}
              className="absolute top-1/2 left-1/2 w-2 h-2 bg-yellow-300 rounded-full transform -translate-x-1/2 -translate-y-1/2"
            />
          ))}
        </motion.div>
      )}
    </AnimatePresence>
  );
}