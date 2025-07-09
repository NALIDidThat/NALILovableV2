import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { toast } from "@/hooks/use-toast";
import { Zap, Sparkles } from "lucide-react";
import { XP_ACTIONS, calculateXP, canEarnXP } from "@/lib/xpSystem";
import { apiRequest, queryClient } from "@/lib/queryClient";

interface XPEarningButtonProps {
  actionType: string;
  children: React.ReactNode;
  onClick?: () => void;
  className?: string;
  variant?: "default" | "outline" | "ghost";
  size?: "sm" | "md" | "lg";
  showXPPreview?: boolean;
  multipliers?: string[];
  isFirstTime?: boolean;
  disabled?: boolean;
}

export default function XPEarningButton({
  actionType,
  children,
  onClick,
  className = "",
  variant = "default",
  size = "md",
  showXPPreview = true,
  multipliers = [],
  isFirstTime = false,
  disabled = false
}: XPEarningButtonProps) {
  const [isEarning, setIsEarning] = useState(false);
  const [showXPAnimation, setShowXPAnimation] = useState(false);

  const xpAction = XP_ACTIONS[actionType];
  const userId = localStorage.getItem('nali_user_id');
  
  if (!xpAction) {
    // If no XP action defined, render normal button
    return (
      <Button
        onClick={onClick}
        className={className}
        variant={variant}
        size={size}
        disabled={disabled}
      >
        {children}
      </Button>
    );
  }

  const calculatedXP = calculateXP(xpAction.baseXP, multipliers, isFirstTime);

  const handleClick = async () => {
    setIsEarning(true);
    
    try {
      // Execute original onClick if provided
      if (onClick) {
        await onClick();
      }

      // Award XP for the action
      if (userId) {
        await apiRequest('POST', '/api/users/award-xp', {
          body: JSON.stringify({
            userId,
            actionType,
            baseXP: xpAction.baseXP,
            multipliers,
            isFirstTime,
            description: xpAction.description
          })
        });

        // Invalidate user data to refresh XP display
        queryClient.invalidateQueries({ queryKey: [`/api/users/${userId}`] });
        
        // Show XP earning animation
        setShowXPAnimation(true);
        setTimeout(() => setShowXPAnimation(false), 2000);

        // Show success toast
        toast({
          title: "XP Earned!",
          description: `+${calculatedXP} XP for ${xpAction.description}`,
          duration: 3000,
        });
      }
    } catch (error) {
      console.error('Error awarding XP:', error);
    } finally {
      setIsEarning(false);
    }
  };

  return (
    <div className="relative">
      <Button
        onClick={handleClick}
        className={`relative overflow-hidden ${className}`}
        variant={variant}
        size={size}
        disabled={disabled || isEarning}
      >
        <motion.div
          className="flex items-center space-x-2"
          animate={isEarning ? { scale: [1, 1.05, 1] } : {}}
          transition={{ duration: 0.3 }}
        >
          <span>{children}</span>
          {showXPPreview && (
            <Badge className="ml-2 bg-gradient-to-r from-yellow-400 to-orange-500 text-white text-xs">
              <Zap className="w-3 h-3 mr-1" />
              +{calculatedXP}
            </Badge>
          )}
        </motion.div>
        
        {/* Loading overlay */}
        {isEarning && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="absolute inset-0 bg-gradient-to-r from-yellow-400/20 to-orange-500/20 flex items-center justify-center"
          >
            <motion.div
              animate={{ rotate: 360 }}
              transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
            >
              <Sparkles className="w-4 h-4 text-yellow-500" />
            </motion.div>
          </motion.div>
        )}
      </Button>

      {/* XP Animation */}
      <AnimatePresence>
        {showXPAnimation && (
          <motion.div
            initial={{ opacity: 0, y: 0, scale: 0.8 }}
            animate={{ opacity: 1, y: -30, scale: 1 }}
            exit={{ opacity: 0, y: -50, scale: 0.5 }}
            className="absolute -top-8 left-1/2 transform -translate-x-1/2 pointer-events-none z-50"
          >
            <div className="bg-gradient-to-r from-yellow-400 to-orange-500 text-white px-3 py-1 rounded-full text-sm font-bold shadow-lg">
              <Zap className="w-4 h-4 inline mr-1" />
              +{calculatedXP} XP
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

// Hook for tracking XP earning actions
export function useXPTracking() {
  const userId = localStorage.getItem('nali_user_id');

  const awardXP = async (
    actionType: string,
    multipliers: string[] = [],
    isFirstTime: boolean = false
  ) => {
    if (!userId) return;

    const xpAction = XP_ACTIONS[actionType];
    if (!xpAction) return;

    try {
      await apiRequest('POST', '/api/users/award-xp', {
        body: JSON.stringify({
          userId,
          actionType,
          baseXP: xpAction.baseXP,
          multipliers,
          isFirstTime,
          description: xpAction.description
        })
      });

      // Invalidate user data to refresh XP display
      queryClient.invalidateQueries({ queryKey: [`/api/users/${userId}`] });
      
      const calculatedXP = calculateXP(xpAction.baseXP, multipliers, isFirstTime);
      
      // Show success toast
      toast({
        title: "XP Earned!",
        description: `+${calculatedXP} XP for ${xpAction.description}`,
        duration: 3000,
      });

      return calculatedXP;
    } catch (error) {
      console.error('Error awarding XP:', error);
      return 0;
    }
  };

  const trackAction = (actionType: string, multipliers: string[] = []) => {
    // Track action without immediately awarding XP (for analytics)
    if (userId) {
      apiRequest('POST', '/api/users/track-action', {
        body: JSON.stringify({
          userId,
          actionType,
          timestamp: new Date().toISOString()
        })
      }).catch(error => console.error('Error tracking action:', error));
    }
  };

  return { awardXP, trackAction };
}