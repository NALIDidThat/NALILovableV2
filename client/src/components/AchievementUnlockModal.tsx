import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { 
  Trophy, 
  Crown, 
  Star, 
  Zap, 
  X,
  Sparkles,
  Gem
} from "lucide-react";
import { playSound } from "@/lib/sounds";
import AchievementBadge, { Achievement } from "./AchievementBadge";

interface AchievementUnlockModalProps {
  achievement: Achievement | null;
  isOpen: boolean;
  onClose: () => void;
}

export default function AchievementUnlockModal({ 
  achievement, 
  isOpen, 
  onClose 
}: AchievementUnlockModalProps) {
  const [showContent, setShowContent] = useState(false);

  useEffect(() => {
    if (isOpen && achievement) {
      playSound.achievementUnlock();
      setTimeout(() => setShowContent(true), 500);
    } else {
      setShowContent(false);
    }
  }, [isOpen, achievement]);

  if (!achievement) return null;

  // Unified rarity system from shop
  const rarityConfig = {
    common: { color: 'bg-gray-500', textColor: 'text-gray-600', name: 'Common', icon: Star, glow: 'shadow-gray-200' },
    rare: { color: 'bg-blue-500', textColor: 'text-blue-600', name: 'Rare', icon: Gem, glow: 'shadow-blue-200' },
    epic: { color: 'bg-purple-500', textColor: 'text-purple-600', name: 'Epic', icon: Sparkles, glow: 'shadow-purple-200' },
    legendary: { color: 'bg-orange-500', textColor: 'text-orange-600', name: 'Legendary', icon: Crown, glow: 'shadow-orange-200' }
  };

  const getRarityData = (rarity: string) => {
    const config = rarityConfig[rarity as keyof typeof rarityConfig] || rarityConfig.common;
    switch (rarity) {
      case 'legendary': return {
        bg: 'from-orange-900 via-orange-800 to-yellow-900',
        accent: 'from-orange-400 to-yellow-400',
        text: 'text-orange-100',
        glow: 'shadow-orange-500/50',
        icon: Crown
      };
      case 'epic': return {
        bg: 'from-purple-900 to-indigo-900',
        accent: 'from-purple-400 to-indigo-400',
        text: 'text-purple-100',
        glow: 'shadow-purple-400/40',
        icon: Sparkles
      };
      case 'rare': return {
        bg: 'from-blue-900 to-cyan-900',
        accent: 'from-blue-400 to-cyan-400',
        text: 'text-blue-100',
        glow: 'shadow-blue-400/30',
        icon: Gem
      };
      default: return {
        bg: 'from-gray-900 to-slate-900',
        accent: 'from-gray-400 to-slate-400',
        text: 'text-gray-100',
        glow: 'shadow-gray-400/20',
        icon: Star
      };
    }
  };

  const rarityData = getRarityData(achievement.rarity);
  const RarityIcon = rarityData.icon;

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-50 flex items-center justify-center p-4"
          style={{ backgroundColor: 'rgba(0, 0, 0, 0.8)' }}
        >
          {/* Background Particles */}
          <div className="absolute inset-0 overflow-hidden">
            {[...Array(20)].map((_, i) => (
              <motion.div
                key={i}
                className="absolute w-2 h-2 bg-yellow-400 rounded-full"
                style={{
                  top: `${Math.random() * 100}%`,
                  left: `${Math.random() * 100}%`,
                }}
                animate={{
                  scale: [0, 1, 0],
                  opacity: [0, 1, 0],
                  y: [0, -100],
                }}
                transition={{
                  duration: 3,
                  delay: Math.random() * 2,
                  repeat: Infinity,
                  ease: "easeOut"
                }}
              />
            ))}
          </div>

          {/* Main Modal */}
          <motion.div
            initial={{ scale: 0, rotateY: -180 }}
            animate={{ scale: 1, rotateY: 0 }}
            exit={{ scale: 0, rotateY: 180 }}
            transition={{ 
              type: "spring", 
              stiffness: 200, 
              damping: 20,
              duration: 0.6 
            }}
            className="relative max-w-md w-full"
          >
            <Card className={`
              bg-gradient-to-br ${rarityData.bg} 
              border-2 border-gradient-to-r ${rarityData.accent}
              ${rarityData.glow} shadow-2xl
              overflow-hidden
            `}>
              {/* Close Button */}
              <Button
                variant="ghost"
                size="sm"
                onClick={onClose}
                className="absolute top-4 right-4 z-10 text-white hover:bg-white/20"
              >
                <X className="w-4 h-4" />
              </Button>

              <CardContent className="p-8 text-center">
                {/* Achievement Unlocked Header */}
                <motion.div
                  initial={{ y: -50, opacity: 0 }}
                  animate={showContent ? { y: 0, opacity: 1 } : { y: -50, opacity: 0 }}
                  transition={{ delay: 0.2 }}
                  className="mb-6"
                >
                  <motion.div
                    animate={{ rotate: [0, 10, -10, 0] }}
                    transition={{ duration: 0.6, repeat: 2 }}
                    className="inline-block mb-4"
                  >
                    <Trophy className="w-12 h-12 text-yellow-400" />
                  </motion.div>
                  <h2 className="text-2xl font-bold text-white mb-2">
                    {achievement.unlocked ? "Achievement Unlocked!" : "Achievement Preview"}
                  </h2>
                  <div className="flex items-center justify-center space-x-2">
                    <Badge className={`bg-gradient-to-r ${rarityData.accent} text-white text-sm px-3 py-1 flex items-center space-x-1`}>
                      <RarityIcon className="w-3 h-3" />
                      <span>{achievement.rarity.charAt(0).toUpperCase() + achievement.rarity.slice(1)}</span>
                    </Badge>
                    {/* Exclusivity marker for onboarding achievements */}
                    {achievement.category === 'onboarding' && (
                      <Badge className="bg-gradient-to-r from-orange-500 to-orange-600 text-white text-sm px-3 py-1 flex items-center space-x-1">
                        <Crown className="w-3 h-3" />
                        <span>Exclusive</span>
                      </Badge>
                    )}
                  </div>
                </motion.div>

                {/* Achievement Badge */}
                <motion.div
                  initial={{ scale: 0, rotate: -180 }}
                  animate={showContent ? { scale: 1, rotate: 0 } : { scale: 0, rotate: -180 }}
                  transition={{ delay: 0.4, type: "spring", stiffness: 200 }}
                  className="mb-6 flex justify-center"
                >
                  <AchievementBadge
                    achievement={achievement}
                    size="large"
                    isNew={true}
                  />
                </motion.div>

                {/* Achievement Details */}
                <motion.div
                  initial={{ y: 50, opacity: 0 }}
                  animate={showContent ? { y: 0, opacity: 1 } : { y: 50, opacity: 0 }}
                  transition={{ delay: 0.6 }}
                  className="space-y-4"
                >
                  <div>
                    <h3 className="text-xl font-bold text-white mb-2">
                      {achievement.name}
                    </h3>
                    <p className="text-white/80 text-sm leading-relaxed">
                      {achievement.description}
                    </p>
                  </div>

                  {/* Progress Information for Locked Achievements */}
                  {!achievement.unlocked && achievement.progress !== undefined && achievement.maxProgress && (
                    <div className="bg-white/10 rounded-lg p-4">
                      <h4 className="text-white font-medium mb-3">Progress</h4>
                      <div className="space-y-3">
                        <div className="flex items-center justify-between text-sm">
                          <span className="text-white/80">Current Progress</span>
                          <span className="text-white font-medium">
                            {achievement.progress}/{achievement.maxProgress}
                          </span>
                        </div>
                        <div className="w-full bg-white/20 rounded-full h-2">
                          <motion.div 
                            className="bg-white h-2 rounded-full"
                            initial={{ width: 0 }}
                            animate={{ width: `${(achievement.progress / achievement.maxProgress) * 100}%` }}
                            transition={{ duration: 1.5, ease: "easeOut" }}
                          />
                        </div>
                        <div className="text-xs text-white/70">
                          {achievement.progress >= achievement.maxProgress 
                            ? "Ready to unlock!" 
                            : `${achievement.maxProgress - achievement.progress} more to go`
                          }
                        </div>
                      </div>
                    </div>
                  )}

                  {/* Requirements */}
                  {achievement.requirements.length > 0 && (
                    <div className="bg-white/10 rounded-lg p-4">
                      <h4 className="text-white font-medium mb-2">
                        {achievement.unlocked ? "You completed:" : "How to earn:"}
                      </h4>
                      <ul className="space-y-1">
                        {achievement.requirements.map((req, index) => (
                          <li key={index} className="text-white/80 text-sm flex items-center">
                            <span className="w-1.5 h-1.5 bg-white/60 rounded-full mr-2"></span>
                            {req}
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}

                  {/* XP Reward */}
                  <motion.div
                    initial={{ scale: 0 }}
                    animate={showContent ? { scale: 1 } : { scale: 0 }}
                    transition={{ delay: 0.8, type: "spring" }}
                    className={`bg-gradient-to-r ${rarityData.accent} rounded-lg p-4`}
                  >
                    <div className="flex items-center justify-center space-x-2">
                      <Zap className="w-6 h-6 text-white" />
                      <span className="text-white font-bold text-lg">
                        {achievement.unlocked 
                          ? `+${achievement.xpReward} XP Earned!`
                          : `${achievement.xpReward} XP Reward`
                        }
                      </span>
                    </div>
                    {!achievement.unlocked && (
                      <div className="text-center text-white/70 text-sm mt-2">
                        Complete this achievement to earn XP
                      </div>
                    )}
                  </motion.div>

                  {/* Continue Button */}
                  <motion.div
                    initial={{ y: 20, opacity: 0 }}
                    animate={showContent ? { y: 0, opacity: 1 } : { y: 20, opacity: 0 }}
                    transition={{ delay: 1 }}
                  >
                    <Button
                      onClick={onClose}
                      className="w-full bg-white text-gray-900 hover:bg-white/90 font-semibold py-3"
                    >
                      Continue Journey
                    </Button>
                  </motion.div>
                </motion.div>
              </CardContent>

              {/* Decorative Elements */}
              <div className="absolute top-4 left-4">
                {achievement.rarity === 'legendary' && (
                  <motion.div
                    animate={{ rotate: 360 }}
                    transition={{ duration: 4, repeat: Infinity, ease: "linear" }}
                  >
                    <Crown className="w-6 h-6 text-yellow-400" />
                  </motion.div>
                )}
                {achievement.rarity === 'epic' && (
                  <Gem className="w-6 h-6 text-purple-400" />
                )}
                {achievement.rarity === 'rare' && (
                  <Star className="w-6 h-6 text-blue-400" />
                )}
              </div>

              <div className="absolute bottom-4 right-4">
                <motion.div
                  animate={{ scale: [1, 1.2, 1] }}
                  transition={{ duration: 2, repeat: Infinity }}
                >
                  <Sparkles className="w-6 h-6 text-yellow-400" />
                </motion.div>
              </div>
            </Card>
          </motion.div>

          {/* Fireworks Effect */}
          {showContent && (
            <div className="absolute inset-0 pointer-events-none">
              {[...Array(12)].map((_, i) => (
                <motion.div
                  key={i}
                  className="absolute w-3 h-3 bg-gradient-to-r from-yellow-400 to-orange-500 rounded-full"
                  style={{
                    top: '50%',
                    left: '50%',
                  }}
                  animate={{
                    x: [0, (Math.random() - 0.5) * 400],
                    y: [0, (Math.random() - 0.5) * 400],
                    scale: [1, 0],
                    opacity: [1, 0],
                  }}
                  transition={{
                    duration: 1.5,
                    delay: 0.8 + i * 0.1,
                    ease: "easeOut"
                  }}
                />
              ))}
            </div>
          )}
        </motion.div>
      )}
    </AnimatePresence>
  );
}