import { motion, AnimatePresence } from "framer-motion";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { 
  Trophy, 
  Crown, 
  Star, 
  Zap, 
  Target, 
  Flame,
  Users,
  Calendar,
  BookOpen,
  Award,
  Medal,
  Gem,
  Sparkles,
  Lock,
  CheckCircle
} from "lucide-react";
import { playSound } from "@/lib/sounds";

export interface Achievement {
  id: string;
  name: string;
  description: string;
  icon: string;
  category: 'milestone' | 'streak' | 'social' | 'mastery' | 'special' | 'onboarding';
  rarity: 'common' | 'rare' | 'epic' | 'legendary';
  xpReward: number;
  unlocked: boolean;
  unlockedAt?: string;
  progress?: number;
  maxProgress?: number;
  requirements: string[];
}

interface AchievementBadgeProps {
  achievement: Achievement;
  size?: 'small' | 'medium' | 'large';
  showProgress?: boolean;
  onClick?: () => void;
  isNew?: boolean;
}

const iconMap = {
  trophy: Trophy,
  crown: Crown,
  star: Star,
  zap: Zap,
  target: Target,
  flame: Flame,
  users: Users,
  calendar: Calendar,
  book: BookOpen,
  award: Award,
  medal: Medal,
  gem: Gem,
  sparkles: Sparkles
};

export default function AchievementBadge({ 
  achievement, 
  size = 'medium', 
  showProgress = false, 
  onClick,
  isNew = false 
}: AchievementBadgeProps) {
  
  const IconComponent = iconMap[achievement.icon as keyof typeof iconMap] || Trophy;
  
  // Unified rarity system from shop
  const rarityConfig = {
    common: { color: 'bg-gray-500', textColor: 'text-gray-600', name: 'Common', icon: Star, glow: 'shadow-gray-200' },
    rare: { color: 'bg-blue-500', textColor: 'text-blue-600', name: 'Rare', icon: Gem, glow: 'shadow-blue-200' },
    epic: { color: 'bg-purple-500', textColor: 'text-purple-600', name: 'Epic', icon: Sparkles, glow: 'shadow-purple-200' },
    legendary: { color: 'bg-orange-500', textColor: 'text-orange-600', name: 'Legendary', icon: Crown, glow: 'shadow-orange-200' }
  };

  const getRarityColors = (rarity: string) => {
    const config = rarityConfig[rarity as keyof typeof rarityConfig] || rarityConfig.common;
    switch (rarity) {
      case 'legendary': return {
        bg: 'from-orange-500 via-orange-600 to-orange-700',
        border: 'border-orange-400',
        glow: 'shadow-orange-500/50',
        text: 'text-orange-100'
      };
      case 'epic': return {
        bg: 'from-purple-500 to-purple-600',
        border: 'border-purple-400',
        glow: 'shadow-purple-400/40',
        text: 'text-purple-100'
      };
      case 'rare': return {
        bg: 'from-blue-500 to-blue-600',
        border: 'border-blue-400',
        glow: 'shadow-blue-400/30',
        text: 'text-blue-100'
      };
      default: return {
        bg: 'from-gray-500 to-gray-600',
        border: 'border-gray-400',
        glow: 'shadow-gray-400/20',
        text: 'text-gray-100'
      };
    }
  };

  const getSizeClasses = (size: string) => {
    switch (size) {
      case 'large': return {
        container: 'w-32 h-40',
        icon: 'w-12 h-12',
        title: 'text-sm',
        description: 'text-xs'
      };
      case 'small': return {
        container: 'w-16 h-20',
        icon: 'w-6 h-6',
        title: 'text-xs',
        description: 'text-xs'
      };
      default: return {
        container: 'w-24 h-28',
        icon: 'w-8 h-8',
        title: 'text-xs',
        description: 'text-xs'
      };
    }
  };

  const colors = getRarityColors(achievement.rarity);
  const sizeClasses = getSizeClasses(size);

  const handleClick = () => {
    if (achievement.unlocked) {
      playSound.click();
    }
    onClick?.();
  };

  const progressPercentage = achievement.progress && achievement.maxProgress 
    ? (achievement.progress / achievement.maxProgress) * 100 
    : 0;

  return (
    <motion.div
      className={`relative ${sizeClasses.container} cursor-pointer`}
      whileHover={{ scale: achievement.unlocked ? 1.05 : 1.02 }}
      whileTap={{ scale: 0.95 }}
      onClick={handleClick}
      initial={isNew ? { scale: 0, rotate: -180 } : { scale: 1 }}
      animate={isNew ? { scale: 1, rotate: 0 } : { scale: 1 }}
      transition={{ 
        type: "spring", 
        stiffness: 260, 
        damping: 20,
        duration: isNew ? 0.6 : 0.2 
      }}
    >
      {/* New Achievement Glow */}
      {isNew && (
        <motion.div
          className="absolute inset-0 rounded-xl bg-gradient-to-r from-yellow-400 to-orange-500 opacity-30 blur-md"
          animate={{ opacity: [0.3, 0.6, 0.3] }}
          transition={{ duration: 1.5, repeat: Infinity }}
        />
      )}
      <Card className={`
        relative transition-all duration-300 
        ${achievement.unlocked 
          ? `bg-gradient-to-br ${colors.bg} ${colors.border} border-2 ${colors.glow} shadow-lg` 
          : 'bg-gray-100 border-gray-300 border-2'
        }
        ${achievement.unlocked ? 'hover:shadow-xl' : ''}
        ${size === 'small' ? 'achievement-card' : size === 'medium' ? 'achievement-card-medium' : 'achievement-card-large'}
      `}>
        <CardContent className="p-3 sm:p-4 flex flex-col items-center justify-between text-center h-full relative">
          {/* Rarity Badge */}
          {achievement.unlocked && (
            <div className="absolute top-2 left-2 z-10">
              <span className={`text-xs px-2 py-1 rounded-full ${rarityConfig[achievement.rarity as keyof typeof rarityConfig]?.color || rarityConfig.common.color} text-white capitalize`}>
                {achievement.rarity}
              </span>
            </div>
          )}
          
          {/* Achievement Icon */}
          <div className={`
            relative mb-3 p-3 sm:p-4 rounded-full flex-shrink-0 transition-all duration-300
            ${achievement.unlocked 
              ? 'bg-gradient-to-br from-white/30 to-white/10 backdrop-blur-sm shadow-lg border border-white/20' 
              : 'bg-gradient-to-br from-gray-100 to-gray-200 border border-gray-300'
            }
          `}>
            {achievement.unlocked ? (
              <IconComponent className={`${sizeClasses.icon} ${colors.text}`} />
            ) : (
              <Lock className={`${sizeClasses.icon} text-gray-500`} />
            )}
            
            {/* Rarity Indicator */}
            {achievement.unlocked && achievement.rarity !== 'common' && (
              <div className="absolute -top-0.5 -right-0.5 flex items-center space-x-1">
                {achievement.rarity === 'legendary' && (
                  <motion.div
                    animate={{ rotate: 360 }}
                    transition={{ duration: 3, repeat: Infinity, ease: "linear" }}
                  >
                    <Crown className="w-3 h-3 sm:w-4 sm:h-4 text-orange-300" />
                  </motion.div>
                )}
                {achievement.rarity === 'epic' && (
                  <Sparkles className="w-3 h-3 sm:w-4 sm:h-4 text-purple-300" />
                )}
                {achievement.rarity === 'rare' && (
                  <Gem className="w-3 h-3 sm:w-4 sm:h-4 text-blue-300" />
                )}
                {/* Exclusivity marker for onboarding achievements */}
                {achievement.category === 'onboarding' && (
                  <Crown className="w-2 h-2 sm:w-3 sm:h-3 text-orange-500" />
                )}
              </div>
            )}
          </div>

          {/* Achievement Name */}
          <h4 className={`
            ${sizeClasses.title} font-semibold leading-tight mb-1.5 flex-grow flex items-center justify-center min-h-0
            ${achievement.unlocked ? colors.text : 'text-gray-600'}
          `}>
            <span className="line-clamp-2">{achievement.name}</span>
          </h4>

          {/* Progress Section - Bottom Area */}
          <div className="w-full space-y-1.5 mt-auto">
            {/* Progress Bar for Both Locked and Unlocked */}
            {showProgress && achievement.progress !== undefined && achievement.maxProgress && (
              <div className="w-full bg-gray-50 rounded-lg p-2">
                <div className={`w-full rounded-full h-2 ${achievement.unlocked ? 'bg-white/40' : 'bg-gray-200'} shadow-inner`}>
                  <motion.div 
                    className={`h-2 rounded-full ${achievement.unlocked ? 'bg-gradient-to-r from-white to-white/80 shadow-sm' : 'bg-gradient-to-r from-[#f20789] to-pink-600'}`}
                    initial={{ width: 0 }}
                    animate={{ width: `${progressPercentage}%` }}
                    transition={{ duration: 1, ease: "easeOut" }}
                  />
                </div>
                <div className="text-xs mt-1.5 flex justify-between items-center">
                  <span className={`font-medium ${achievement.unlocked ? colors.text : 'text-gray-700'}`}>
                    {achievement.progress}/{achievement.maxProgress}
                  </span>
                  {!achievement.unlocked && (
                    <span className="text-xs text-[#f20789] font-semibold">
                      {progressPercentage >= 100 ? "Ready!" : `${Math.round(progressPercentage)}%`}
                    </span>
                  )}
                </div>
              </div>
            )}

            {/* XP Badge */}
            <div className="flex justify-center">
              {achievement.unlocked ? (
                <Badge className="bg-gradient-to-r from-white/30 to-white/20 text-white text-xs px-3 py-1 shadow-lg border border-white/20">
                  <Zap className="w-3 h-3 mr-1.5" />
                  {achievement.xpReward} XP
                </Badge>
              ) : (
                <Badge variant="outline" className="text-xs border-[#f20789] text-[#f20789] bg-white px-3 py-1 font-semibold shadow-sm hover:bg-pink-50 transition-colors">
                  <Zap className="w-3 h-3 mr-1.5" />
                  {achievement.xpReward} XP
                </Badge>
              )}
            </div>
          </div>
        </CardContent>
      </Card>
      {/* New Achievement Sparkles */}
      {isNew && (
        <>
          {[...Array(8)].map((_, i) => (
            <motion.div
              key={i}
              className="absolute w-1 h-1 bg-yellow-400 rounded-full"
              style={{
                top: `${20 + Math.random() * 60}%`,
                left: `${20 + Math.random() * 60}%`,
              }}
              animate={{
                scale: [0, 1, 0],
                opacity: [0, 1, 0],
                y: [0, -20, -40],
              }}
              transition={{
                duration: 2,
                delay: i * 0.2,
                ease: "easeOut"
              }}
            />
          ))}
        </>
      )}
    </motion.div>
  );
}

// Achievement Gallery Component
interface AchievementGalleryProps {
  achievements: Achievement[];
  onAchievementClick?: (achievement: Achievement) => void;
}

export function AchievementGallery({ achievements, onAchievementClick }: AchievementGalleryProps) {
  const categories = {
    onboarding: achievements.filter(a => a.category === 'onboarding'),
    milestone: achievements.filter(a => a.category === 'milestone'),
    streak: achievements.filter(a => a.category === 'streak'),
    social: achievements.filter(a => a.category === 'social'),
    mastery: achievements.filter(a => a.category === 'mastery'),
    special: achievements.filter(a => a.category === 'special')
  };

  const getCategoryIcon = (category: string) => {
    switch (category) {
      case 'onboarding': return Crown;
      case 'milestone': return Target;
      case 'streak': return Flame;
      case 'social': return Users;
      case 'mastery': return BookOpen;
      case 'special': return Sparkles;
      default: return Trophy;
    }
  };

  const getCategoryTitle = (category: string) => {
    switch (category) {
      case 'onboarding': return 'Onboarding Achievements';
      case 'milestone': return 'Milestone Achievements';
      case 'streak': return 'Streak Achievements';
      case 'social': return 'Social Achievements';
      case 'mastery': return 'Mastery Achievements';
      case 'special': return 'Special Achievements';
      default: return 'Achievements';
    }
  };

  return (
    <div className="space-y-6">
      {Object.entries(categories).map(([category, categoryAchievements]) => {
        if (categoryAchievements.length === 0) return null;
        
        const CategoryIcon = getCategoryIcon(category);
        const unlockedCount = categoryAchievements.filter(a => a.unlocked).length;
        
        return (
          <div key={category} className="space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-2">
                <CategoryIcon className="w-5 h-5 text-gray-600" />
                <h3 className="text-lg font-semibold text-gray-900">
                  {getCategoryTitle(category)}
                </h3>
              </div>
              <Badge variant="outline" className="text-sm">
                {unlockedCount}/{categoryAchievements.length}
              </Badge>
            </div>
            
            <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-6 gap-3">
              {categoryAchievements.map((achievement) => (
                <AchievementBadge
                  key={achievement.id}
                  achievement={achievement}
                  size="medium"
                  onClick={() => onAchievementClick?.(achievement)}
                />
              ))}
            </div>
          </div>
        );
      })}
    </div>
  );
}