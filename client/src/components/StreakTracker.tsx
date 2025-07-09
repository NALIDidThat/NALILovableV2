import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { 
  Flame, 
  Calendar, 
  Zap, 
  Trophy,
  Target,
  TrendingUp,
  CheckCircle,
  Clock
} from "lucide-react";
import { playSound } from "@/lib/sounds";

interface StreakData {
  currentStreak: number;
  longestStreak: number;
  lastCheckIn: string | null;
  todayComplete: boolean;
  streakStartDate: string | null;
  weeklyStreaks: number[];
}

interface StreakTrackerProps {
  userId: string;
  streakData: StreakData;
  onStreakUpdate?: (newStreak: number) => void;
}

// Timezone utilities
const getUserTimezone = (): string => {
  try {
    return Intl.DateTimeFormat().resolvedOptions().timeZone;
  } catch (error) {
    return 'GMT';
  }
};

const getCurrentTimeInTimezone = (timezone: string = 'GMT'): Date => {
  try {
    return new Date(new Date().toLocaleString('en-US', { timeZone: timezone }));
  } catch (error) {
    return new Date(); // Fallback to system time
  }
};

const formatTimeForUser = (timezone: string = 'GMT'): string => {
  try {
    const now = new Date();
    return now.toLocaleTimeString('en-US', { 
      timeZone: timezone,
      hour12: false,
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit'
    });
  } catch (error) {
    // Fallback to GMT
    return new Date().toLocaleTimeString('en-US', { 
      timeZone: 'GMT',
      hour12: false,
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit'
    });
  }
};

export default function StreakTracker({ userId, streakData, onStreakUpdate }: StreakTrackerProps) {
  const [showStreakAnimation, setShowStreakAnimation] = useState(false);
  const [isAtRisk, setIsAtRisk] = useState(false);
  const [userTimezone, setUserTimezone] = useState<string>('GMT');
  const [currentTime, setCurrentTime] = useState<string>('');

  useEffect(() => {
    // Initialize user timezone on component mount
    const storedTimezone = localStorage.getItem('user_timezone');
    const detectedTimezone = storedTimezone || getUserTimezone();
    setUserTimezone(detectedTimezone);
    
    // Store timezone preference in localStorage
    localStorage.setItem('user_timezone', detectedTimezone);
    
    // Send timezone to server for persistence
    const updateTimezone = async () => {
      try {
        await fetch('/api/users/timezone', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'user-id': userId || '',
          },
          body: JSON.stringify({ timezone: detectedTimezone }),
        });
      } catch (error) {
        console.log('Failed to update timezone on server:', error);
      }
    };
    
    updateTimezone();
    
    // Update current time immediately
    setCurrentTime(formatTimeForUser(detectedTimezone));
  }, [userId]);

  useEffect(() => {
    // Update time every second
    const interval = setInterval(() => {
      setCurrentTime(formatTimeForUser(userTimezone));
    }, 1000);

    return () => clearInterval(interval);
  }, [userTimezone]);

  useEffect(() => {
    // Check if streak is at risk (last check-in was yesterday) using user's timezone
    if (streakData.lastCheckIn) {
      const lastCheckIn = new Date(streakData.lastCheckIn);
      const now = getCurrentTimeInTimezone(userTimezone);
      const daysDiff = Math.floor((now.getTime() - lastCheckIn.getTime()) / (1000 * 60 * 60 * 24));
      setIsAtRisk(daysDiff >= 1 && !streakData.todayComplete);
    }
  }, [streakData.lastCheckIn, streakData.todayComplete, userTimezone]);

  // Handle streak achievements and record tracking
  useEffect(() => {
    // Celebrate milestone achievements
    if (streakData.currentStreak > 0 && streakData.currentStreak % 7 === 0) {
      handleStreakCelebration();
    }
    
    // Update personal best if current streak exceeds it
    if (streakData.currentStreak > (streakData.longestStreak || 0) && onStreakUpdate) {
      onStreakUpdate(streakData.currentStreak);
    }
  }, [streakData.currentStreak, streakData.longestStreak, onStreakUpdate]);

  const getStreakColor = (streak: number) => {
    if (streak >= 30) return "from-purple-500 to-pink-500";
    if (streak >= 14) return "from-blue-500 to-purple-500";
    if (streak >= 7) return "from-green-500 to-blue-500";
    if (streak >= 3) return "from-yellow-500 to-orange-500";
    return "from-gray-400 to-gray-500";
  };

  const getStreakTitle = (streak: number) => {
    if (streak >= 30) return "Legendary Streak";
    if (streak >= 14) return "Champion Streak";
    if (streak >= 7) return "Weekly Warrior";
    if (streak >= 3) return "Growing Strong";
    return "Getting Started";
  };

  const getStreakEmoji = (streak: number) => {
    if (streak >= 30) return "🏆";
    if (streak >= 14) return "💎";
    if (streak >= 7) return "🔥";
    if (streak >= 3) return "⚡";
    return "🌱";
  };

  const getNextMilestone = (streak: number): number => {
    const milestones = [3, 7, 14, 21, 30, 50, 75, 100];
    return milestones.find(m => m > streak) || streak + 30;
  };

  const getMilestoneProgress = (streak: number): number => {
    const nextMilestone = getNextMilestone(streak);
    const prevMilestone = [0, 3, 7, 14, 21, 30, 50, 75].find(m => m <= streak) || 0;
    const range = nextMilestone - prevMilestone;
    const progress = streak - prevMilestone;
    return Math.min(100, (progress / range) * 100);
  };

  const handleStreakCelebration = () => {
    setShowStreakAnimation(true);
    playSound.streakBonus();
    setTimeout(() => setShowStreakAnimation(false), 3000);
  };

  const getDaysOfWeek = () => {
    const days = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
    const today = getCurrentTimeInTimezone(userTimezone).getDay();
    const mondayIndex = today === 0 ? 6 : today - 1; // Convert Sunday=0 to Monday=0 system
    
    return days.map((day, index) => ({
      name: day,
      isToday: index === mondayIndex,
      isComplete: streakData.weeklyStreaks?.[index] || false,
      isPast: index < mondayIndex,
      isFuture: index > mondayIndex
    }));
  };

  return (
    <div className="space-y-4">
      {/* Main Streak Display */}
      <Card className="overflow-hidden relative border-0 shadow-lg">
        <div className={`absolute inset-0 bg-gradient-to-r ${getStreakColor(streakData.currentStreak)} opacity-15`}></div>
        <CardContent className="p-6 relative z-10 bg-white">
          {/* Current Streak Display */}
          <div className="flex items-center justify-between mb-6">
            <div className="flex items-center space-x-4">
              <motion.div
                animate={{ 
                  rotate: streakData.currentStreak > 0 ? [0, 5, -5, 0] : 0,
                  scale: streakData.currentStreak > 0 ? [1, 1.05, 1] : 1
                }}
                transition={{ 
                  duration: 0.8, 
                  repeat: streakData.currentStreak > 0 ? Infinity : 0, 
                  repeatDelay: 3,
                  ease: "easeInOut"
                }}
                className={`p-3 rounded-xl bg-gradient-to-r ${getStreakColor(streakData.currentStreak)} shadow-lg`}
              >
                <Flame className="w-6 h-6 text-white" />
              </motion.div>
              <div>
                <h3 className="text-lg font-bold text-gray-900">
                  Current Streak
                </h3>
                <p className="text-sm text-gray-600 flex items-center space-x-1">
                  <Target className="w-3 h-3" />
                  <span>{getStreakTitle(streakData.currentStreak)}</span>
                </p>
              </div>
            </div>
            
            <div className="text-right">
              <div className="flex items-baseline space-x-2">
                <span className="text-3xl font-black bg-gradient-to-r from-gray-800 to-gray-600 bg-clip-text text-transparent">
                  {streakData.currentStreak}
                </span>
                <span className="text-lg">{getStreakEmoji(streakData.currentStreak)}</span>
              </div>
              <p className="text-sm text-gray-500 font-medium">
                {streakData.currentStreak === 1 ? 'day' : 'days'}
              </p>
            </div>
          </div>

          {/* Streak Statistics Row */}
          <div className="grid grid-cols-2 gap-4 mb-6">
            {/* Current Status */}
            <div className="flex items-center space-x-3">
              {streakData.todayComplete ? (
                <Badge className="bg-green-100 text-green-800 border-green-200 px-3 py-1">
                  <CheckCircle className="w-4 h-4 mr-2" />
                  Complete
                </Badge>
              ) : isAtRisk ? (
                <motion.div
                  animate={{ scale: [1, 1.05, 1] }}
                  transition={{ duration: 1, repeat: Infinity }}
                >
                  <Badge className="bg-red-100 text-red-800 border-red-200 px-3 py-1">
                    <Clock className="w-4 h-4 mr-2" />
                    At Risk
                  </Badge>
                </motion.div>
              ) : (
                <Badge className="bg-[#f20789]/10 text-[#f20789] border-[#f20789]/20 px-3 py-1">
                  <Target className="w-4 h-4 mr-2" />
                  Active
                </Badge>
              )}
            </div>

            {/* Personal Record */}
            <div className="flex items-center justify-end space-x-2">
              <Trophy className="w-4 h-4 text-yellow-500" />
              <div className="text-right">
                <div className="text-sm font-bold text-gray-900">
                  {Math.max(streakData.longestStreak || 0, streakData.currentStreak || 0)} days
                </div>
                <div className="text-xs text-gray-500">
                  {streakData.currentStreak >= (streakData.longestStreak || 0) ? 'New Record!' : 'Personal Best'}
                </div>
              </div>
            </div>
          </div>

          {/* Milestone Progress */}
          {streakData.currentStreak > 0 && (
            <div className="space-y-2">
              <div className="flex items-center justify-between text-xs text-gray-500">
                <span>Next milestone: {getNextMilestone(streakData.currentStreak)} days</span>
                <span>{getNextMilestone(streakData.currentStreak) - streakData.currentStreak} to go</span>
              </div>
              <div className="w-full bg-gray-200 rounded-full h-2">
                <motion.div
                  initial={{ width: 0 }}
                  animate={{ width: `${getMilestoneProgress(streakData.currentStreak)}%` }}
                  transition={{ duration: 1, ease: "easeOut" }}
                  className={`h-2 rounded-full bg-gradient-to-r ${getStreakColor(streakData.currentStreak)}`}
                />
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Weekly Activity Tracker */}
      <Card className="border-0 shadow-md">
        <CardContent className="p-5 bg-white">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center space-x-3">
              <Calendar className="w-5 h-5 text-[#f20789]" />
              <h4 className="font-semibold text-gray-900">This Week</h4>
              <div className="flex items-center space-x-1 text-xs text-gray-500 bg-gray-50 px-2 py-1 rounded-full">
                <Clock className="w-3 h-3" />
                <span>{currentTime}</span>
                <span className="text-[10px] opacity-75">
                  ({userTimezone === 'GMT' ? 'GMT' : userTimezone.split('/').pop()})
                </span>
              </div>
            </div>
            <div className="text-right">
              <span className="text-lg font-bold text-gray-900">
                {streakData.weeklyStreaks?.filter(Boolean).length || 0}/7
              </span>
              <p className="text-xs text-gray-500">completed</p>
            </div>
          </div>
          
          {/* Simplified Day Grid */}
          <div className="grid grid-cols-7 gap-2 mb-4">
            {getDaysOfWeek().map((day, index) => (
              <div key={day.name} className="text-center">
                <div className="text-xs font-medium text-gray-600 mb-1">{day.name}</div>
                <div
                  className={`w-8 h-8 rounded-lg flex items-center justify-center text-xs font-semibold ${
                    day.isComplete 
                      ? 'bg-green-500 text-white' 
                      : day.isToday 
                        ? 'bg-[#f20789] text-white' 
                        : day.isPast 
                          ? 'bg-gray-200 text-gray-500'
                          : 'bg-gray-100 text-gray-400'
                  }`}
                >
                  {day.isComplete ? '✓' : day.isToday ? '●' : day.name.charAt(0)}
                </div>
              </div>
            ))}
          </div>

          {/* Weekly Progress Bar */}
          <div className="space-y-2">
            <div className="w-full bg-gray-200 rounded-full h-2">
              <motion.div
                initial={{ width: 0 }}
                animate={{ 
                  width: `${((streakData.weeklyStreaks?.filter(Boolean).length || 0) / 7) * 100}%` 
                }}
                transition={{ duration: 1, ease: "easeOut" }}
                className="h-2 rounded-full bg-gradient-to-r from-[#f20789] to-pink-500"
              />
            </div>
            <div className="flex justify-between text-xs text-gray-500">
              <span>Weekly completion</span>
              <span>{Math.round(((streakData.weeklyStreaks?.filter(Boolean).length || 0) / 7) * 100)}%</span>
            </div>
          </div>

          {/* Motivational Message */}
          <div className="mt-4 p-3 bg-gradient-to-r from-[#f20789]/5 to-pink-50 rounded-lg">
            <div className="flex items-center space-x-2">
              <Zap className="w-4 h-4 text-[#f20789]" />
              <span className="text-sm font-medium text-gray-700">
                {streakData.weeklyStreaks?.filter(Boolean).length === 7 
                  ? "Perfect week! You're on fire!" 
                  : streakData.weeklyStreaks?.filter(Boolean).length >= 5
                  ? "Excellent progress this week!"
                  : streakData.weeklyStreaks?.filter(Boolean).length >= 3
                  ? "Building great momentum!"
                  : "Every step counts - keep going!"}
              </span>
            </div>
          </div>
        </CardContent>
      </Card>



      {/* Streak Animation */}
      <AnimatePresence>
        {showStreakAnimation && (
          <motion.div
            initial={{ scale: 0, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0, opacity: 0 }}
            className="fixed inset-0 flex items-center justify-center z-50 pointer-events-none"
          >
            <div className="bg-white text-gray-900 px-8 py-4 rounded-full shadow-lg border-2 border-orange-200">
              <div className="flex items-center space-x-2">
                <Flame className="w-6 h-6" />
                <span className="font-bold text-lg">Streak Bonus!</span>
                <Trophy className="w-6 h-6" />
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}