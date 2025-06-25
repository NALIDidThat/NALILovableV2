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
  category: 'milestone' | 'streak' | 'social' | 'mastery' | 'special';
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
  
  const getRarityColors = (rarity: string) => {
    switch (rarity) {
      case 'legendary': return {
        bg: 'from-purple-500 via-pink-500 to-yellow-500',
        border: 'border-purple-400',
        glow: 'shadow-purple-500/50',
        text: 'text-purple-100'
      };
      case 'epic': return {
        bg: 'from-purple-600 to-blue-600',
        border: 'border-purple-400',
        glow: 'shadow-purple-400/40',
        text: 'text-purple-100'
      };
      case 'rare': return {
        bg: 'from-blue-500 to-cyan-500',
        border: 'border-blue-400',
        glow: 'shadow-blue-400/30',
        text: 'text-blue-100'
      };
      default: return {
        bg: 'from-green-500 to-emerald-500',
        border: 'border-green-400',
        glow: 'shadow-green-400/20',
        text: 'text-green-100'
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
        relative h-full transition-all duration-300 
        ${achievement.unlocked 
          ? `bg-gradient-to-br ${colors.bg} ${colors.border} border-2 ${colors.glow} shadow-lg` 
          : 'bg-gray-100 border-gray-300 border-2'
        }
        ${achievement.unlocked ? 'hover:shadow-xl' : ''}
      `}>
        <CardContent className="p-3 flex flex-col items-center justify-center h-full text-center">
          {/* Achievement Icon */}
          <div className={`
            relative mb-2 p-2 rounded-full
            ${achievement.unlocked 
              ? 'bg-white/20 backdrop-blur-sm' 
              : 'bg-gray-200'
            }
          `}>
            {achievement.unlocked ? (
              <IconComponent className={`${sizeClasses.icon} ${colors.text}`} />
            ) : (
              <Lock className={`${sizeClasses.icon} text-gray-500`} />
            )}
            
            {/* Rarity Indicator */}
            {achievement.unlocked && achievement.rarity !== 'common' && (
              <div className="absolute -top-1 -right-1">
                {achievement.rarity === 'legendary' && (
                  <motion.div
                    animate={{ rotate: 360 }}
                    transition={{ duration: 3, repeat: Infinity, ease: "linear" }}
                  >
                    <Crown className="w-4 h-4 text-yellow-300" />
                  </motion.div>
                )}
                {achievement.rarity === 'epic' && (
                  <Gem className="w-4 h-4 text-purple-300" />
                )}
                {achievement.rarity === 'rare' && (
                  <Star className="w-4 h-4 text-blue-300" />
                )}
              </div>
            )}
          </div>

          {/* Achievement Name */}
          <h4 className={`
            ${sizeClasses.title} font-semibold leading-tight mb-1
            ${achievement.unlocked ? colors.text : 'text-gray-600'}
          `}>
            {achievement.name}
          </h4>

          {/* Progress Bar for Unlocked Achievements */}
          {showProgress && achievement.progress !== undefined && achievement.maxProgress && (
            <div className="w-full mb-2">
              <div className="w-full bg-white/30 rounded-full h-1.5">
                <motion.div 
                  className="bg-white h-1.5 rounded-full"
                  initial={{ width: 0 }}
                  animate={{ width: `${progressPercentage}%` }}
                  transition={{ duration: 1, ease: "easeOut" }}
                />
              </div>
              <span className={`text-xs ${colors.text} mt-1`}>
                {achievement.progress}/{achievement.maxProgress}
              </span>
            </div>
          )}

          {/* XP Reward */}
          {achievement.unlocked && (
            <Badge className="bg-white/20 text-white text-xs">
              <Zap className="w-3 h-3 mr-1" />
              {achievement.xpReward} XP
            </Badge>
          )}

          {/* Progress Bar for Locked Achievements */}
          {!achievement.unlocked && showProgress && achievement.progress !== undefined && achievement.maxProgress && (
            <div className="w-full mb-2">
              <div className="w-full bg-gray-300 rounded-full h-1.5">
                <motion.div 
                  className="bg-gray-600 h-1.5 rounded-full"
                  initial={{ width: 0 }}
                  animate={{ width: `${progressPercentage}%` }}
                  transition={{ duration: 1, ease: "easeOut" }}
                />
              </div>
              <span className="text-xs text-gray-600 mt-1">
                {achievement.progress}/{achievement.maxProgress}
              </span>
            </div>
          )}

          {/* XP Preview for Locked Achievements */}
          {!achievement.unlocked && (
            <div className="flex flex-col items-center space-y-1">
              <Badge variant="outline" className="text-xs border-gray-300 text-gray-600">
                <Zap className="w-3 h-3 mr-1" />
                {achievement.xpReward} XP
              </Badge>
              <div className="text-xs text-gray-500">
                {progressPercentage >= 100 ? "Ready to unlock!" : "In progress"}
              </div>
            </div>
          )}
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
    milestone: achievements.filter(a => a.category === 'milestone'),
    streak: achievements.filter(a => a.category === 'streak'),
    social: achievements.filter(a => a.category === 'social'),
    mastery: achievements.filter(a => a.category === 'mastery'),
    special: achievements.filter(a => a.category === 'special')
  };

  const getCategoryIcon = (category: string) => {
    switch (category) {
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