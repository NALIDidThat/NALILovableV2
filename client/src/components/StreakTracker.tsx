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
      <Card className="overflow-hidden relative">
        <div className={`absolute inset-0 bg-gradient-to-r ${getStreakColor(streakData.currentStreak)} opacity-10`}></div>
        <CardContent className="p-6 relative z-10 bg-white">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center space-x-3">
              <motion.div
                animate={{ rotate: streakData.currentStreak > 0 ? [0, 10, -10, 0] : 0 }}
                transition={{ duration: 0.5, repeat: streakData.currentStreak > 0 ? Infinity : 0, repeatDelay: 3 }}
                className={`p-3 rounded-full bg-gradient-to-r ${getStreakColor(streakData.currentStreak)}`}
              >
                <Flame className="w-6 h-6 text-white" />
              </motion.div>
              <div>
                <h3 className="text-lg font-semibold text-gray-900">
                  {getStreakTitle(streakData.currentStreak)}
                </h3>
                <p className="text-sm text-gray-600">Daily Activity Streak</p>
              </div>
            </div>
            
            <div className="text-right">
              <div className="flex items-center space-x-2">
                <span className="text-3xl font-bold text-gray-900">
                  {streakData.currentStreak}
                </span>
                <span className="text-lg">{getStreakEmoji(streakData.currentStreak)}</span>
              </div>
              <p className="text-xs text-gray-500">
                {streakData.currentStreak === 1 ? 'day' : 'days'}
              </p>
            </div>
          </div>

          {/* Streak Status */}
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              {streakData.todayComplete ? (
                <Badge className="bg-green-100 text-green-800 border-green-200">
                  <CheckCircle className="w-3 h-3 mr-1" />
                  Today Complete
                </Badge>
              ) : isAtRisk ? (
                <Badge className="bg-red-100 text-red-800 border-red-200 animate-pulse">
                  <Clock className="w-3 h-3 mr-1" />
                  Streak at Risk
                </Badge>
              ) : (
                <Badge className="bg-blue-100 text-blue-800 border-blue-200">
                  <Target className="w-3 h-3 mr-1" />
                  In Progress
                </Badge>
              )}
              
              <div className="text-sm text-gray-600">
                Best: {streakData.longestStreak} days
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Weekly Progress */}
      <Card>
        <CardContent className="p-4 bg-white">
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center space-x-2">
              <h4 className="font-medium text-gray-900">This Week</h4>
              <div className="flex items-center space-x-1 text-xs text-gray-500">
                <Clock className="w-3 h-3" />
                <span>{currentTime}</span>
                <span className="text-[10px]">
                  ({userTimezone === 'GMT' ? 'GMT' : userTimezone.split('/').pop()})
                </span>
              </div>
            </div>
            <span className="text-sm text-gray-600">
              {streakData.weeklyStreaks?.filter(Boolean).length || 0}/7 days
            </span>
          </div>
          
          <div className="grid grid-cols-7 gap-2">
            {getDaysOfWeek().map((day, index) => (
              <div key={day.name} className="text-center">
                <div className="text-xs text-gray-600 mb-1">{day.name}</div>
                <motion.div
                  className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-medium transition-colors ${
                    day.isComplete 
                      ? 'bg-green-500 text-white' 
                      : day.isToday 
                        ? 'bg-blue-100 text-blue-700 border-2 border-blue-300' 
                        : day.isPast 
                          ? 'bg-gray-200 text-gray-500'
                          : 'bg-gray-100 text-gray-400'
                  }`}
                  whileHover={{ scale: day.isToday ? 1.1 : 1 }}
                >
                  {day.isComplete ? <CheckCircle className="w-4 h-4" /> : day.name.charAt(0)}
                </motion.div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Streak Milestones */}
      <Card>
        <CardContent className="p-4 bg-white">
          <h4 className="font-medium text-gray-900 mb-3">Streak Milestones</h4>
          <div className="space-y-2">
            {[
              { target: 3, label: "3 Day Starter", reward: "50 XP", unlocked: streakData.currentStreak >= 3 },
              { target: 7, label: "Weekly Warrior", reward: "100 XP", unlocked: streakData.currentStreak >= 7 },
              { target: 14, label: "Fortnight Fighter", reward: "250 XP", unlocked: streakData.currentStreak >= 14 },
              { target: 30, label: "Monthly Master", reward: "500 XP", unlocked: streakData.currentStreak >= 30 }
            ].map((milestone) => (
              <div 
                key={milestone.target}
                className={`flex items-center justify-between p-3 rounded-lg transition-colors ${
                  milestone.unlocked 
                    ? 'bg-green-50 border border-green-200' 
                    : 'bg-white border border-gray-200'
                }`}
              >
                <div className="flex items-center space-x-3">
                  <div className={`w-6 h-6 rounded-full flex items-center justify-center ${
                    milestone.unlocked ? 'bg-green-500' : 'bg-gray-300'
                  }`}>
                    {milestone.unlocked ? (
                      <CheckCircle className="w-4 h-4 text-white" />
                    ) : (
                      <span className="text-xs text-white font-bold">{milestone.target}</span>
                    )}
                  </div>
                  <div>
                    <p className={`font-medium ${milestone.unlocked ? 'text-green-800' : 'text-gray-700'}`}>
                      {milestone.label}
                    </p>
                    <p className="text-xs text-gray-600">{milestone.target} days in a row</p>
                  </div>
                </div>
                <Badge className={milestone.unlocked ? 'bg-green-100 text-green-800' : 'bg-gray-100 text-gray-600'}>
                  <Zap className="w-3 h-3 mr-1" />
                  {milestone.reward}
                </Badge>
              </div>
            ))}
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