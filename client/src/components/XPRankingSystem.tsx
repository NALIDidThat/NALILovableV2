import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { 
  Rocket, 
  Stars, 
  Globe, 
  Zap, 
  Crown, 
  Trophy,
  Target,
  ArrowUp,
  Sparkles
} from "lucide-react";

interface RankData {
  currentXP: number;
  currentRank: string;
  currentLevel: number;
  nextRank: string;
  nextLevel: number;
  xpToNextRank: number;
  totalXPForNextRank: number;
  rankIcon: string;
  rankColor: string;
  prestigeLevel?: number;
}

interface XPRankingSystemProps {
  userXP: number;
  onRankUp?: (newRank: string) => void;
}

// Space-themed ranking system with 15 cosmic progression ranks
const RANK_THRESHOLDS = [
  { level: 1, rank: "Recruit", xp: 0, icon: "🚀", color: "from-gray-500 to-gray-600" },
  { level: 2, rank: "Cadet", xp: 50, icon: "🌟", color: "from-blue-400 to-blue-500" },
  { level: 3, rank: "Explorer", xp: 120, icon: "🌌", color: "from-blue-500 to-blue-600" },
  { level: 4, rank: "Navigator", xp: 220, icon: "🧭", color: "from-cyan-500 to-cyan-600" },
  { level: 5, rank: "Scout", xp: 350, icon: "🔭", color: "from-teal-500 to-teal-600" },
  { level: 6, rank: "Pilot", xp: 520, icon: "🛸", color: "from-green-500 to-green-600" },
  { level: 7, rank: "Captain", xp: 750, icon: "⭐", color: "from-yellow-500 to-yellow-600" },
  { level: 8, rank: "Major", xp: 1050, icon: "🎖️", color: "from-amber-500 to-amber-600" },
  { level: 9, rank: "Commander", xp: 1420, icon: "🏅", color: "from-orange-500 to-orange-600" },
  { level: 10, rank: "Colonel", xp: 1880, icon: "⚡", color: "from-red-500 to-red-600" },
  { level: 11, rank: "Admiral", xp: 2450, icon: "👑", color: "from-purple-500 to-purple-600" },
  { level: 12, rank: "Marshal", xp: 3150, icon: "💎", color: "from-indigo-500 to-indigo-600" },
  { level: 13, rank: "Guardian", xp: 4000, icon: "🛡️", color: "from-violet-500 to-violet-600" },
  { level: 14, rank: "Legend", xp: 5000, icon: "🌠", color: "from-pink-500 to-pink-600" },
  { level: 15, rank: "Starwalker", xp: 6500, icon: "✨", color: "from-rose-500 to-rose-600" }
];

export default function XPRankingSystem({ userXP, onRankUp }: XPRankingSystemProps) {
  const [showRankUpAnimation, setShowRankUpAnimation] = useState(false);
  const [currentRankData, setCurrentRankData] = useState<RankData | null>(null);

  const calculateRankData = (xp: number): RankData => {
    // Find current rank
    let currentRankInfo = RANK_THRESHOLDS[0];
    for (let i = RANK_THRESHOLDS.length - 1; i >= 0; i--) {
      if (xp >= RANK_THRESHOLDS[i].xp) {
        currentRankInfo = RANK_THRESHOLDS[i];
        break;
      }
    }

    // Find next rank
    const nextRankIndex = currentRankInfo.level;
    const nextRankInfo = nextRankIndex < RANK_THRESHOLDS.length 
      ? RANK_THRESHOLDS[nextRankIndex] 
      : null;

    // Calculate prestige if max level
    const prestigeLevel = nextRankInfo ? 0 : Math.floor((xp - 6500) / 3000) + 1;

    return {
      currentXP: xp,
      currentRank: currentRankInfo.rank,
      currentLevel: currentRankInfo.level,
      nextRank: nextRankInfo?.rank || "Prestige " + (prestigeLevel + 1),
      nextLevel: nextRankInfo?.level || currentRankInfo.level + 1,
      xpToNextRank: nextRankInfo ? nextRankInfo.xp - xp : 3000 - ((xp - 6500) % 3000),
      totalXPForNextRank: nextRankInfo?.xp || (6500 + (prestigeLevel * 3000)),
      rankIcon: currentRankInfo.icon,
      rankColor: currentRankInfo.color,
      prestigeLevel: prestigeLevel > 0 ? prestigeLevel : undefined
    };
  };

  useEffect(() => {
    const newRankData = calculateRankData(userXP);
    const previousRank = currentRankData?.currentRank;
    
    setCurrentRankData(newRankData);

    // Check for rank up
    if (previousRank && previousRank !== newRankData.currentRank) {
      setShowRankUpAnimation(true);
      onRankUp?.(newRankData.currentRank);
      setTimeout(() => setShowRankUpAnimation(false), 4000);
    }
  }, [userXP]);

  if (!currentRankData) return null;

  const progressPercentage = Math.min(100, 
    ((currentRankData.currentXP - (currentRankData.totalXPForNextRank - currentRankData.xpToNextRank)) / 
    currentRankData.xpToNextRank) * 100
  );

  return (
    <div className="space-y-4">
      {/* Main Rank Display */}
      <Card className="overflow-hidden relative border-0 shadow-lg">
        <div className={`absolute inset-0 bg-gradient-to-r ${currentRankData.rankColor} opacity-10`}></div>
        <CardContent className="p-6 relative z-10 bg-white">
          <div className="flex items-center justify-between mb-6">
            <div className="flex items-center space-x-4">
              <motion.div
                animate={{ 
                  rotate: [0, 5, -5, 0],
                  scale: [1, 1.1, 1]
                }}
                transition={{ 
                  duration: 3, 
                  repeat: Infinity,
                  ease: "easeInOut"
                }}
                className={`p-4 rounded-xl bg-gradient-to-r ${currentRankData.rankColor} shadow-lg relative`}
              >
                <span className="text-2xl">{currentRankData.rankIcon}</span>
                {currentRankData.prestigeLevel && (
                  <div className="absolute -top-2 -right-2 bg-yellow-400 rounded-full w-6 h-6 flex items-center justify-center">
                    <span className="text-xs font-bold text-yellow-900">P{currentRankData.prestigeLevel}</span>
                  </div>
                )}
              </motion.div>
              <div>
                <h3 className="text-xl font-bold text-gray-900 flex items-center space-x-2">
                  <span>{currentRankData.currentRank}</span>
                  {currentRankData.prestigeLevel && (
                    <Badge className="bg-yellow-100 text-yellow-800 border-yellow-200">
                      <Crown className="w-3 h-3 mr-1" />
                      Prestige {currentRankData.prestigeLevel}
                    </Badge>
                  )}
                </h3>
                <p className="text-sm text-gray-600 flex items-center space-x-1">
                  <Rocket className="w-3 h-3" />
                  <span>Space Explorer Level {currentRankData.currentLevel}</span>
                </p>
              </div>
            </div>
            
            <div className="text-right">
              <motion.div 
                className="flex items-center space-x-2"
                animate={{ 
                  scale: currentRankData.currentXP > 1000 ? [1, 1.05, 1] : 1 
                }}
                transition={{ duration: 2, repeat: Infinity }}
              >
                <span className="text-3xl font-black bg-gradient-to-r from-gray-800 to-gray-600 bg-clip-text text-transparent">
                  {currentRankData.currentXP.toLocaleString()}
                </span>
                <Zap className="w-6 h-6 text-[#f20789]" />
              </motion.div>
              <p className="text-sm text-gray-500 font-medium">Total XP</p>
            </div>
          </div>

          {/* Progress to Next Rank */}
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-2">
                <Target className="w-4 h-4 text-[#f20789]" />
                <span className="text-sm font-medium text-gray-700">
                  Next: {currentRankData.nextRank}
                </span>
              </div>
              <span className="text-sm text-gray-600">
                {currentRankData.xpToNextRank.toLocaleString()} XP needed
              </span>
            </div>
            
            <div className="space-y-2">
              <Progress 
                value={progressPercentage} 
                className="h-3 bg-gray-200"
              />
              <div className="flex justify-between text-xs text-gray-500">
                <span>{currentRankData.currentXP.toLocaleString()} XP</span>
                <span>{Math.round(progressPercentage)}% Complete</span>
                <span>{currentRankData.totalXPForNextRank.toLocaleString()} XP</span>
              </div>
            </div>
          </div>

          {/* Quick Stats */}
          <div className="mt-4 grid grid-cols-3 gap-4">
            <div className="text-center p-3 bg-gradient-to-r from-blue-50 to-blue-100 rounded-lg">
              <Stars className="w-5 h-5 text-blue-500 mx-auto mb-1" />
              <div className="text-sm font-semibold text-blue-700">{currentRankData.currentLevel}</div>
              <div className="text-xs text-blue-600">Rank Level</div>
            </div>
            <div className="text-center p-3 bg-gradient-to-r from-green-50 to-green-100 rounded-lg">
              <ArrowUp className="w-5 h-5 text-green-500 mx-auto mb-1" />
              <div className="text-sm font-semibold text-green-700">{RANK_THRESHOLDS.length - currentRankData.currentLevel + 1}</div>
              <div className="text-xs text-green-600">Ranks Left</div>
            </div>
            <div className="text-center p-3 bg-gradient-to-r from-purple-50 to-purple-100 rounded-lg">
              <Globe className="w-5 h-5 text-purple-500 mx-auto mb-1" />
              <div className="text-sm font-semibold text-purple-700">
                {currentRankData.prestigeLevel || 0}
              </div>
              <div className="text-xs text-purple-600">Prestige</div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Rank Ladder Preview */}
      <Card className="border-0 shadow-md">
        <CardContent className="p-5 bg-white">
          <div className="flex items-center justify-between mb-4">
            <h4 className="font-semibold text-gray-900 flex items-center space-x-2">
              <Trophy className="w-5 h-5 text-[#f20789]" />
              <span>Space Ranks</span>
            </h4>
            <Badge className="bg-[#f20789]/10 text-[#f20789]">
              {currentRankData.currentLevel}/{RANK_THRESHOLDS.length}
            </Badge>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-5 gap-3">
            {RANK_THRESHOLDS.slice(Math.max(0, currentRankData.currentLevel - 3), currentRankData.currentLevel + 2).map((rank, index) => (
              <motion.div
                key={rank.level}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.1 }}
                className={`text-center p-3 rounded-lg transition-all duration-300 ${
                  rank.level === currentRankData.currentLevel
                    ? `bg-gradient-to-r ${rank.color} text-white shadow-lg scale-105`
                    : rank.level < currentRankData.currentLevel
                    ? 'bg-green-50 text-green-700 border border-green-200'
                    : 'bg-gray-50 text-gray-500 border border-gray-200'
                }`}
              >
                <div className="text-lg mb-1">{rank.icon}</div>
                <div className="text-xs font-medium">{rank.rank}</div>
                <div className="text-xs opacity-75">{rank.xp.toLocaleString()} XP</div>
                {rank.level === currentRankData.currentLevel && (
                  <motion.div
                    animate={{ scale: [1, 1.2, 1] }}
                    transition={{ duration: 2, repeat: Infinity }}
                    className="absolute -inset-1 rounded-lg bg-white opacity-30 pointer-events-none"
                  />
                )}
              </motion.div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Rank Up Animation */}
      <AnimatePresence>
        {showRankUpAnimation && (
          <motion.div
            initial={{ scale: 0, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0, opacity: 0 }}
            className="fixed inset-0 flex items-center justify-center z-50 pointer-events-none"
          >
            <div className="bg-white rounded-2xl p-8 shadow-2xl border-4 border-yellow-400 relative overflow-hidden">
              <motion.div
                animate={{ rotate: 360 }}
                transition={{ duration: 3, repeat: Infinity, ease: "linear" }}
                className="absolute -top-4 -right-4 text-4xl"
              >
                🌟
              </motion.div>
              <motion.div
                animate={{ y: [-5, 5, -5] }}
                transition={{ duration: 2, repeat: Infinity }}
                className="text-center"
              >
                <div className="text-4xl mb-4">{currentRankData.rankIcon}</div>
                <h3 className="text-2xl font-bold text-gray-900 mb-2">RANK UP!</h3>
                <p className="text-lg text-[#f20789] font-semibold">
                  {currentRankData.currentRank}
                </p>
                <div className="flex items-center justify-center space-x-2 mt-4">
                  <Sparkles className="w-5 h-5 text-yellow-500" />
                  <span className="text-sm text-gray-600">Space mission achieved!</span>
                  <Sparkles className="w-5 h-5 text-yellow-500" />
                </div>
              </motion.div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}