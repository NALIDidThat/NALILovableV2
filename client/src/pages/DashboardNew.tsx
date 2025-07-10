import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { useQuery, useMutation } from '@tanstack/react-query';
import { useLocation } from 'wouter';
import { 
  Target, 
  Users, 
  TrendingUp,
  Clock,
  Award,
  ArrowRight,
  Plus,
  Zap,
  Calendar,
  CheckCircle,
  Search,
  Mic
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { Input } from '@/components/ui/input';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { triggerHapticFeedback } from '@/lib/telegram';
import { apiRequest, queryClient } from '@/lib/queryClient';
import { useTelegram } from '@/hooks/use-telegram';
import ChallengeRecommendations from '@/components/ChallengeRecommendations';
import DailyCheckIn from '@/components/DailyCheckIn';
import StreakTracker from '@/components/StreakTracker';
import XPOpportunities from '@/components/XPOpportunities';
import SocialFeed from '@/components/SocialFeed';

import AchievementBadge, { Achievement } from '@/components/AchievementBadge';
import AchievementUnlockModal from '@/components/AchievementUnlockModal';
import Leaderboard from '@/components/Leaderboard';

interface UserData {
  id: string;
  firstName?: string;
  lastName?: string;
  fullName?: string;
  nickname?: string;
  naliXP: number;
  currentStreak: number;
  hasCompletedOnboarding: boolean;
  level: number;
  profileImageUrl?: string;
  telegramUsername?: string;
}

interface Goal {
  id: number;
  title: string;
  description?: string;
  category?: string;
  focusArea?: string;
  progress: number;
  dueDate?: string;
  status?: string;
  startDate?: string;
  createdAt?: string;
  priority?: 'high' | 'medium' | 'low';
}

interface Partner {
  id: number;
  name: string;
  avatar: string;
  speciality: string;
  rating: number;
  reviews: number;
}

export default function DashboardNew() {
  const [, setLocation] = useLocation();
  const { user: telegramUser } = useTelegram();
  const [greeting, setGreeting] = useState('');
  const [newAchievement, setNewAchievement] = useState<Achievement | null>(null);
  const [showAchievementModal, setShowAchievementModal] = useState(false);
  const [showCelebration, setShowCelebration] = useState(false);
  const [celebrationEmojis, setCelebrationEmojis] = useState<Array<{id: number, x: number, y: number, emoji: string}>>([]);
  const [autoLoadingNext, setAutoLoadingNext] = useState(false);

  const userId = localStorage.getItem('nali_user_id');

  // Get current user data
  const { data: userData, isLoading: userLoading } = useQuery({
    queryKey: [`/api/users/${userId}`],
    enabled: !!userId,
    retry: false
  });

  // Get user's active goals
  const { data: goalsData, isLoading: goalsLoading } = useQuery({
    queryKey: [`/api/goals/${userId}`],
    enabled: !!userId
  });

  // Get user's partnerships with enhanced synchronization
  const { data: partnershipData, isLoading: partnershipLoading } = useQuery({
    queryKey: [`/api/partnerships/all/${userId}`],
    enabled: !!userId,
    refetchInterval: 10000, // Refresh every 10 seconds for partnership sync
    refetchIntervalInBackground: true,
    refetchOnWindowFocus: true
  });

  // Get user's activity details with real streak data
  const { data: userActivityData, isLoading: userActivityLoading } = useQuery({
    queryKey: [`/api/user-activities/user/${userId}`],
    enabled: !!userId
  });

  // Journey completion mutation
  const completeJourneyMutation = useMutation({
    mutationFn: async (activityId: number) => {
      const response = await fetch(`/api/user-activities/${activityId}/complete`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'user-id': userId || ''
        }
      });
      if (!response.ok) throw new Error('Failed to complete journey');
      return response.json();
    },
    onSuccess: (data) => {
      // Invalidate relevant queries
      queryClient.invalidateQueries({ queryKey: [`/api/user-activities/user/${userId}`] });
      queryClient.invalidateQueries({ queryKey: [`/api/goals/${userId}`] });
      queryClient.invalidateQueries({ queryKey: [`/api/users/${userId}`] });
      queryClient.invalidateQueries({ queryKey: [`/api/activity-history`] });
      
      // Show enhanced celebration
      triggerEnhancedCelebration(data);
      
      // Auto-load next journey after celebration
      setTimeout(() => {
        autoLoadNextJourney(data.completedActivity);
      }, 4000);
    }
  });

  // Auto-load next journey mutation
  const autoLoadNextMutation = useMutation({
    mutationFn: async (completedActivity: any) => {
      const response = await fetch('/api/activities/recommend-next', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'user-id': userId || ''
        },
        body: JSON.stringify({ 
          completedActivityId: completedActivity.id,
          focusArea: completedActivity.focusArea,
          userLevel: currentLevel
        })
      });
      if (!response.ok) throw new Error('Failed to get next journey');
      return response.json();
    },
    onSuccess: (data) => {
      setAutoLoadingNext(false);
      if (data.nextActivity) {
        // Start the recommended next journey
        startJourneyMutation.mutate(data.nextActivity.id);
      } else {
        // Navigate to explore page to choose next journey
        setTimeout(() => setLocation('/explore?tab=browse'), 1000);
      }
    },
    onError: () => {
      setAutoLoadingNext(false);
      // Fallback to explore page
      setTimeout(() => setLocation('/explore?tab=browse'), 1000);
    }
  });

  // Start journey mutation
  const startJourneyMutation = useMutation({
    mutationFn: async (activityId: number) => {
      const response = await fetch(`/api/activities/${activityId}/start`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'user-id': userId || ''
        }
      });
      if (!response.ok) throw new Error('Failed to start journey');
      return response.json();
    },
    onSuccess: () => {
      // Refresh dashboard data
      queryClient.invalidateQueries({ queryKey: [`/api/user-activities/user/${userId}`] });
      queryClient.invalidateQueries({ queryKey: [`/api/goals/${userId}`] });
      
      // Show success message
      triggerHapticFeedback('success');
    }
  });

  // Get user's weekly progress for streak calculation
  const { data: weeklyProgressData, isLoading: weeklyProgressLoading } = useQuery({
    queryKey: [`/api/users/${userId}/weekly-progress`],
    enabled: !!userId
  });

  // Get user's achievements
  const { data: achievementsData, isLoading: achievementsLoading } = useQuery({
    queryKey: [`/api/achievements/user/${userId}`],
    enabled: !!userId
  });

  // Get real-time XP data
  const { data: xpData, isLoading: xpLoading } = useQuery({
    queryKey: [`/api/users/${userId}/xp`],
    enabled: !!userId,
    refetchInterval: 5000, // Refresh every 5 seconds for real-time updates
    refetchIntervalInBackground: true
  });

  const goals = (goalsData as Goal[]) || [];
  const userDataForXP = (userData as any) || null;
  
  // Get active user activities (challenges, tasks, journeys) - Enhanced logic
  const userActivity = (userActivityData as any) || null;

  // Real achievement data from API
  const userAchievements = (achievementsData as Achievement[]) || [];

  // Calculate total XP from all sources for accuracy verification
  const calculateTotalXPFromSources = () => {
    let totalCalculated = 0;
    
    // Add XP from completed milestones
    if (userActivity?.milestones) {
      const completedMilestones = userActivity.milestones.filter((milestone: any) => milestone.status === 'completed');
      totalCalculated += completedMilestones.reduce((sum: number, milestone: any) => sum + (milestone.xpReward || 0), 0);
    }
    
    // Add XP from completed goals/challenges
    if (goals && Array.isArray(goals)) {
      const completedGoals = goals.filter((goal: any) => goal.status === 'completed');
      totalCalculated += completedGoals.reduce((sum: number, goal: any) => sum + (goal.totalXP || 0), 0);
    }
    
    // Add XP from achievements
    if (userAchievements && userAchievements.length > 0) {
      const unlockedAchievements = userAchievements.filter((achievement: any) => achievement.unlocked);
      totalCalculated += unlockedAchievements.reduce((sum: number, achievement: any) => sum + (achievement.xpReward || 0), 0);
    }
    
    return totalCalculated;
  };

  // Use real-time XP data from dedicated endpoint (most accurate)
  const realtimeXP = (xpData as any)?.totalXP || 0;
  const storedXP = userDataForXP?.naliXP || 0;
  const calculatedXP = calculateTotalXPFromSources();
  
  // Use real-time XP if available, otherwise use highest calculated value
  const totalUserXP = realtimeXP || Math.max(storedXP, calculatedXP);
  const currentLevel = (xpData as any)?.level || userDataForXP?.level || 1;
  
  // Check for active activities from multiple sources
  const activeGoal = goals.find(goal => goal.status === 'active' || goal.status === 'in_progress');
  const hasActiveActivity = userActivity && (userActivity.status === 'active' || userActivity.status === 'in_progress');
  const hasActiveGoal = activeGoal !== undefined;
  
  // Determine which active content to display (prioritize user activity over goals)
  const currentActiveContent = hasActiveActivity ? {
    type: 'activity',
    title: userActivity?.activity?.title || userActivity?.title || 'Active Journey',
    focusArea: userActivity?.activity?.focusArea || 'Personal Development',
    startedAt: userActivity?.startDate || userActivity?.startedAt || userActivity?.createdAt,
    progressPercentage: userActivity?.progressPercentage || 0,
    id: userActivity?.id,
    totalMilestones: userActivity?.activity?.totalMilestones || userActivity?.milestones?.length || 0,
    completedMilestones: userActivity?.milestones?.filter((m: any) => m.status === 'completed')?.length || 0,
    duration: userActivity?.activity?.estimatedDuration || null
  } : hasActiveGoal ? {
    type: 'goal',
    title: activeGoal.title,
    focusArea: activeGoal.category || activeGoal.focusArea || 'Personal Development', 
    startedAt: activeGoal.startDate || activeGoal.createdAt,
    progressPercentage: activeGoal.progress || 0,
    id: activeGoal.id,
    dueDate: activeGoal.dueDate,
    status: activeGoal.status
  } : null;

  // Real streak data from API
  const streakData = {
    currentStreak: (weeklyProgressData as any)?.progress?.currentStreak || (userData as any)?.currentStreak || 0,
    longestStreak: (userData as any)?.longestStreak || 0,
    lastCheckIn: (weeklyProgressData as any)?.lastActive || (userData as any)?.lastCheckIn || null,
    todayComplete: (weeklyProgressData as any)?.progress?.weeklyCompletedCount > 0,
    streakStartDate: (userData as any)?.streakStartDate || null,
    weeklyStreaks: (weeklyProgressData as any)?.progress?.weeklyMilestones?.map((m: any) => 1) || [0, 0, 0, 0, 0, 0, 0]
  };

  const recentAchievements = userAchievements.filter(a => a.unlocked).slice(0, 3);

  useEffect(() => {
    const hour = new Date().getHours();
    if (hour < 12) setGreeting('Good morning!');
    else if (hour < 18) setGreeting('Good afternoon!');
    else setGreeting('Good evening!');
  }, []);

  const handleAchievementClick = (achievement: Achievement) => {
    if (achievement.unlocked) {
      setNewAchievement(achievement);
      setShowAchievementModal(true);
    }
  };

  const triggerCelebration = () => {
    setShowCelebration(true);
    
    // Generate random celebration emojis
    const emojis = ['🎉', '🎊', '🎉', '🎊', '🎉', '🎊', '🎉', '🎊', '🎉', '🎊'];
    const newEmojis = Array.from({ length: 20 }, (_, i) => ({
      id: i,
      x: Math.random() * window.innerWidth,
      y: Math.random() * window.innerHeight,
      emoji: emojis[Math.floor(Math.random() * emojis.length)]
    }));
    
    setCelebrationEmojis(newEmojis);
    
    // Auto-hide celebration after 3 seconds and rotate to next activity
    setTimeout(() => {
      setShowCelebration(false);
      setCelebrationEmojis([]);
      
      // Auto-rotate to activity assignment page to start a new journey
      setTimeout(() => {
        setLocation('/activity-assignment');
      }, 500);
    }, 3000);
  };

  const triggerEnhancedCelebration = (completionData: any) => {
    triggerHapticFeedback('success');
    setShowCelebration(true);
    
    // Create more dynamic celebration emojis
    const celebrationTypes = ['🎉', '🎊', '✨', '🌟', '🎈', '🏆', '⭐', '💫', '🎯', '🚀'];
    setCelebrationEmojis(
      Array.from({ length: 30 }, (_, i) => ({
        id: i,
        x: Math.random() * window.innerWidth,
        y: Math.random() * window.innerHeight,
        emoji: celebrationTypes[Math.floor(Math.random() * celebrationTypes.length)]
      }))
    );
    
    // Play completion sound if available
    try {
      const audio = new Audio('/success-sound.mp3');
      audio.volume = 0.3;
      audio.play().catch(() => {}); // Ignore if audio fails
    } catch (e) {
      // Ignore audio errors
    }
    
    // Clear celebration after 4 seconds
    setTimeout(() => {
      setShowCelebration(false);
      setCelebrationEmojis([]);
    }, 4000);
  };

  const autoLoadNextJourney = (completedActivity: any) => {
    if (!completedActivity) return;
    
    setAutoLoadingNext(true);
    autoLoadNextMutation.mutate(completedActivity);
  };

  const handleStreakUpdate = async (newStreak: number) => {
    if (!userId) return;
    
    try {
      await apiRequest('PATCH', `/api/users/${userId}`, { currentStreak: newStreak });
      // Invalidate queries to refresh data
      queryClient.invalidateQueries({ queryKey: [`/api/users/${userId}`] });
      queryClient.invalidateQueries({ queryKey: [`/api/users/${userId}/weekly-progress`] });
    } catch (error) {
      console.error('Failed to update streak:', error);
    }
  };

  const handleGoalClick = (goalId: number) => {
    triggerHapticFeedback('light');
    setLocation(`/task-details/${goalId}`);
  };

  const handlePartnerClick = () => {
    triggerHapticFeedback('light');
    setLocation('/partnership');
  };

  const handleInvitePartner = () => {
    triggerHapticFeedback('light');
    setLocation('/invite-partner');
  };

  const handleSearchFocus = () => {
    triggerHapticFeedback('light');
    setLocation('/explore');
  };

  if (userLoading || userActivityLoading || weeklyProgressLoading || achievementsLoading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="w-8 h-8 border-4 border-gray-300 border-t-[#f20789] rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-gray-600">Loading your dashboard...</p>
        </div>
      </div>
    );
  }

  const currentUser = (userData as any)?.user || (userData as UserData) || {};
  // Prioritize nickname if set, then Telegram name, then stored name
  const displayName = currentUser?.nickname || 
                     (telegramUser?.first_name ? `${telegramUser.first_name} ${telegramUser.last_name || ''}`.trim() : '') ||
                     currentUser?.fullName || 
                     currentUser?.firstName || 
                     'User';
  // Always use Telegram avatar if available, fallback to stored avatar
  const userAvatar = telegramUser?.photo_url || currentUser?.profileImageUrl;

  return (
    <div className="min-h-screen bg-gray-50 pb-20">
      {/* Header Section */}
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="bg-white mobile-padding pt-8 sm:pt-12 pb-4 sm:pb-6"
      >
        <div className="flex items-center justify-between mb-4 sm:mb-6">
          <div className="flex items-center space-x-3">
            <Avatar className="h-10 w-10 sm:h-12 sm:w-12">
              <AvatarImage src={userAvatar} alt={displayName} />
              <AvatarFallback className="bg-nali-primary/10 text-nali-primary font-semibold">
                {displayName.charAt(0)}
              </AvatarFallback>
            </Avatar>
            <div>
              <p className="text-sm text-gray-600">{greeting}</p>
              <h1 className="text-base sm:text-lg font-bold text-gray-900">{displayName}</h1>
            </div>
          </div>
          <div className="w-8 h-8 sm:w-10 sm:h-10 bg-nali-primary/10 rounded-full flex items-center justify-center">
            <div className="w-4 h-4 sm:w-6 sm:h-6 border-2 border-nali-primary border-t-transparent rounded-full animate-spin"></div>
          </div>
        </div>

        {/* Main Question */}
        <h2 className="text-xl sm:text-2xl font-bold text-gray-900 mb-4 sm:mb-6">What do you want to do?</h2>

        {/* Search Bar */}
        <div className="relative">
          <Search className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-400" size={20} />
          <Input
            placeholder="Search goals, partners, etc..."
            className="pl-12 pr-12 py-4 rounded-2xl border-gray-200 bg-gray-50"
            onFocus={handleSearchFocus}
          />
          <button className="absolute right-4 top-1/2 transform -translate-y-1/2">
            <Mic className="text-gray-400" size={20} />
          </button>
        </div>
      </motion.div>
      <div className="mobile-padding space-y-4 sm:space-y-6">
        {/* Active Goals Section */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2, duration: 0.5 }}
        >
          <div className="flex items-center justify-between mb-3 sm:mb-4">
            <h3 className="text-base sm:text-lg font-semibold text-gray-900">Active Goals</h3>
            <Button variant="ghost" size="sm" onClick={() => setLocation('/milestones')}>
              View All
            </Button>
          </div>

          {currentActiveContent ? (
            <Card className="text-white rounded-2xl border-0 shadow-lg" style={{ background: '#f20789' }}>
              <CardContent className="p-4 sm:p-6">
                <div className="flex items-start justify-between mb-3 sm:mb-4">
                  <div className="flex items-center space-x-2 sm:space-x-3">
                    <Avatar className="h-10 w-10 sm:h-12 sm:w-12 border-2 border-white/20">
                      <AvatarFallback className="bg-white/20 text-white">
                        <Target size={20} />
                      </AvatarFallback>
                    </Avatar>
                    <div>
                      <h4 className="font-semibold text-sm sm:text-base">
                        {currentActiveContent.title}
                      </h4>
                      <p className="text-white/80 text-xs sm:text-sm">
                        {currentActiveContent.focusArea}
                      </p>
                      {currentActiveContent.type === 'activity' && currentActiveContent.totalMilestones > 0 && (
                        <p className="text-white/60 text-xs mt-1">
                          {currentActiveContent.completedMilestones} of {currentActiveContent.totalMilestones} milestones completed
                          {currentActiveContent.completedMilestones === currentActiveContent.totalMilestones && (
                            <span className="ml-2 text-green-300">✓ Complete</span>
                          )}
                        </p>
                      )}
                    </div>
                  </div>
                  <button className="w-10 h-10 bg-white/20 rounded-full flex items-center justify-center">
                    <Calendar className="text-white" size={20} />
                  </button>
                </div>

                <div className="grid grid-cols-2 gap-3 sm:gap-4 mb-3 sm:mb-4">
                  <div className="flex items-center space-x-2">
                    <Calendar className="text-white/80" size={16} />
                    <div>
                      <p className="text-xs text-white/80">
                        {currentActiveContent.type === 'activity' ? 'Started' : 'Due Date'}
                      </p>
                      <p className="font-medium">
                        {currentActiveContent.type === 'activity' 
                          ? (currentActiveContent.startedAt ? new Date(currentActiveContent.startedAt).toLocaleDateString() : 'Recently')
                          : (currentActiveContent.dueDate || 'This Week')
                        }
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center space-x-2">
                    <Clock className="text-white/80" size={16} />
                    <div>
                      <p className="text-xs text-white/80">Progress</p>
                      <p className="font-medium">
                        {currentActiveContent.type === 'activity' && currentActiveContent.totalMilestones > 0
                          ? `${Math.round((currentActiveContent.completedMilestones / currentActiveContent.totalMilestones) * 100)}%`
                          : currentActiveContent.progressPercentage > 0 
                            ? `${currentActiveContent.progressPercentage}%`
                            : 'In Progress'
                        }
                      </p>
                    </div>
                  </div>
                </div>

                <div className="flex space-x-3">
                  <Button 
                    className="inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-md text-sm font-medium ring-offset-background transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:size-4 [&_svg]:shrink-0 hover:bg-primary/90 h-10 px-4 py-2 from-pink-500 to-purple-500 hover:from-pink-600 hover:to-purple-600 border-0 bg-[#ffffff] text-[#000000]"
                    disabled={completeJourneyMutation.isPending || autoLoadingNext}
                    onClick={() => {
                      if (currentActiveContent.type === 'activity') {
                        // Check if journey is complete
                        if (currentActiveContent.completedMilestones === currentActiveContent.totalMilestones) {
                          // Use enhanced completion system
                          completeJourneyMutation.mutate(currentActiveContent.id);
                        } else {
                          setLocation('/milestone-tracker');
                        }
                      } else {
                        handleGoalClick(currentActiveContent.id);
                      }
                    }}
                  >
                    {completeJourneyMutation.isPending ? (
                      <div className="flex items-center">
                        <div className="w-4 h-4 border-2 border-gray-400 border-t-transparent rounded-full animate-spin mr-2" />
                        Completing...
                      </div>
                    ) : autoLoadingNext ? (
                      <div className="flex items-center">
                        <div className="w-4 h-4 border-2 border-gray-400 border-t-transparent rounded-full animate-spin mr-2" />
                        Loading Next...
                      </div>
                    ) : (
                      currentActiveContent.type === 'activity' 
                        ? (currentActiveContent.completedMilestones === currentActiveContent.totalMilestones 
                            ? 'Complete Journey' 
                            : 'Continue Journey')
                        : 'Update Progress'
                    )}
                  </Button>
                  <Button 
                    variant="ghost" 
                    className="text-white hover:bg-white/10"
                    onClick={() => {
                      if (currentActiveContent.type === 'activity') {
                        setLocation('/milestone-tracker');
                      } else {
                        setLocation(`/task-details/${currentActiveContent.id}`);
                      }
                    }}
                  >
                    View Details
                  </Button>
                </div>
              </CardContent>
            </Card>
          ) : (
            <Card className="text-white rounded-2xl border-0 shadow-lg" style={{ background: '#f20789' }}>
              <CardContent className="p-6 text-center">
                <Target className="mx-auto mb-4 text-white/80" size={48} />
                <h4 className="font-semibold mb-2">Start Your Journey</h4>
                <p className="text-white/80 mb-4">Set your first goal and begin tracking your progress</p>
                <Button 
                  className="inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-md text-sm font-medium ring-offset-background transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:size-4 [&_svg]:shrink-0 hover:bg-primary/90 h-10 px-4 py-2 from-pink-500 to-purple-500 hover:from-pink-600 hover:to-purple-600 border-0 bg-[#ffffff] text-[#000000]"
                  onClick={() => setLocation('/explore?tab=all')}
                >
                  <Plus size={16} className="mr-2" />
                  Create Goal
                </Button>
              </CardContent>
            </Card>
          )}
        </motion.div>

        {/* Daily Check-In Section */}
        <DailyCheckIn 
          user={currentUser} 
          onCheckInSuccess={(data) => {
            // Refresh user data after successful check-in
            queryClient.invalidateQueries({ queryKey: [`/api/users/${userId}`] });
          }} 
        />

        {/* Streak Tracking Section */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4, duration: 0.5 }}
        >
          <StreakTracker
            userId={userId || ''}
            streakData={streakData}
            onStreakUpdate={handleStreakUpdate}
          />
        </motion.div>





        {/* Accountability Partners Section */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3, duration: 0.5 }}
        >
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-semibold text-gray-900">Accountability Partner</h3>
            {partnershipData && (
              <Button variant="ghost" size="sm" onClick={handlePartnerClick}>
                View Profile
              </Button>
            )}
          </div>

          {partnershipLoading ? (
            <Card className="rounded-2xl border-0 shadow-lg">
              <CardContent className="p-4 text-center">
                <div className="w-8 h-8 border-4 border-gray-300 border-t-[#f20789] rounded-full animate-spin mx-auto mb-2"></div>
                <p className="text-gray-600">Loading partner...</p>
              </CardContent>
            </Card>
          ) : (Array.isArray(partnershipData) && partnershipData.length > 0) ? (
            <Card className="rounded-2xl border-0 shadow-lg bg-white">
              <CardContent className="p-4 bg-white">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-sm font-medium text-gray-900">Accountability Partners</h3>
                  <Badge className="bg-[#f20789] text-white text-xs">
                    {partnershipData.length}/3 Active
                  </Badge>
                </div>
                
                {/* Horizontally Scrollable Partners Container */}
                <div className="flex space-x-3 overflow-x-auto scrollbar-hide pb-2">
                  {/* Render All Active Partners */}
                  {(partnershipData as any[]).map((partnership: any, index: number) => (
                    <div 
                      key={partnership.id || index}
                      className="flex-shrink-0 w-72 rounded-xl p-3 transition-all duration-200 hover:scale-105"
                      style={{ background: '#f20789' }}
                    >
                      <div className="flex items-center justify-between">
                        <div className="flex items-center space-x-3">
                          <Avatar className="h-12 w-12">
                            <AvatarImage src={partnership?.partner?.profileImageUrl} />
                            <AvatarFallback className="bg-white/20 text-white">
                              {partnership?.partner?.firstName?.charAt(0) || 
                               partnership?.partner?.nickname?.charAt(0) ||
                               partnership?.partner?.fullName?.charAt(0) || 
                               partnership?.partner?.username?.charAt(0) || 'P'}
                            </AvatarFallback>
                          </Avatar>
                          <div className="flex-1 min-w-0">
                            <h4 className="font-semibold text-white text-sm truncate">
                              {partnership?.partner?.firstName || 
                               partnership?.partner?.nickname ||
                               partnership?.partner?.fullName || 
                               partnership?.partner?.username || 'Partner'}
                            </h4>
                            <div className="flex items-center space-x-1 mt-1">
                              <span className="text-xs text-white/80">
                                L{partnership?.partner?.level || 1}
                              </span>
                              <span className="text-xs text-white/80">•</span>
                              <span className="text-xs text-white/80">
                                {partnership?.partner?.naliXP || 0} XP
                              </span>
                            </div>
                          </div>
                        </div>
                        <div className="flex space-x-1">
                          <button 
                            className="w-8 h-8 bg-white/20 rounded-full flex items-center justify-center hover:bg-white/30 transition-colors"
                            onClick={() => setLocation('/partnership-chat')}
                            title="Chat with partner"
                          >
                            <Users className="text-white" size={14} />
                          </button>
                          <button 
                            className="w-8 h-8 bg-white/20 rounded-full flex items-center justify-center hover:bg-white/30 transition-colors"
                            onClick={() => setLocation('/partnership-activity')}
                            title="View activity"
                          >
                            <TrendingUp className="text-white" size={14} />
                          </button>
                        </div>
                      </div>
                    </div>
                  ))}
                  
                  {/* Add Partner Card - Show if less than 3 partners */}
                  {partnershipData.length < 3 && (
                    <div className="flex-shrink-0 w-72">
                      <button
                        onClick={handleInvitePartner}
                        className="w-full h-full rounded-xl border-2 border-dashed border-gray-300 p-3 flex flex-col items-center justify-center hover:border-[#f20789] hover:bg-[#f20789]/5 transition-all duration-200 min-h-[80px]"
                      >
                        <div className="w-10 h-10 bg-[#f20789]/10 rounded-full flex items-center justify-center mb-2">
                          <Plus className="text-[#f20789]" size={20} />
                        </div>
                        <span className="text-sm font-medium text-gray-700">Add Partner</span>
                        <span className="text-xs text-gray-500 mt-1">
                          {3 - partnershipData.length} {3 - partnershipData.length === 1 ? 'slot' : 'slots'} available
                        </span>
                      </button>
                    </div>
                  )}
                </div>
                
                {/* Quick Actions Row */}
                {partnershipData.length > 0 && (
                  <div className="flex items-center justify-between mt-4 pt-3 border-t border-gray-100">
                    <div className="flex space-x-2">
                      <button 
                        className="px-3 py-1.5 bg-[#f20789] text-white rounded-lg text-xs font-medium hover:bg-[#d1056f] transition-colors"
                        onClick={() => setLocation('/partnership-chat')}
                      >
                        Send Message
                      </button>
                      <button 
                        className="px-3 py-1.5 bg-gray-100 text-gray-700 rounded-lg text-xs font-medium hover:bg-gray-200 transition-colors"
                        onClick={() => setLocation('/partnership-activity')}
                      >
                        View Progress
                      </button>
                    </div>
                    <span className="text-xs text-gray-500">
                      {partnershipData.length} active partnership{partnershipData.length !== 1 ? 's' : ''}
                    </span>
                  </div>
                )}
              </CardContent>
            </Card>
          ) : (
            <Card className="rounded-2xl border-0 shadow-lg bg-gradient-to-r from-gray-50 to-gray-100">
              <CardContent className="p-6 text-center">
                <div className="mb-4">
                  <div className="w-16 h-16 bg-gray-200 rounded-full flex items-center justify-center mx-auto mb-3">
                    <Users className="text-gray-400" size={24} />
                  </div>
                  <h4 className="font-semibold text-gray-900 mb-2">No Partner Yet</h4>
                  <p className="text-sm text-gray-600 mb-4">
                    Connect with someone to stay accountable and achieve your goals together
                  </p>
                </div>
                <Button 
                  onClick={handleInvitePartner}
                  className="w-full bg-[#f20789] hover:bg-[#d1056f] text-white"
                >
                  <Plus className="mr-2" size={16} />
                  Invite Partner
                </Button>
              </CardContent>
            </Card>
          )}
        </motion.div>

        {/* Quick Stats */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4, duration: 0.5 }}
          className="grid grid-cols-2 gap-4"
        >
          <Card 
            className="rounded-2xl border-0 shadow-lg cursor-pointer hover:scale-105 transition-transform duration-200" 
            style={{ background: '#f20789' }}
            onClick={() => setLocation('/profile?tab=claimed')}
          >
            <CardContent className="p-4 text-center">
              <div className="w-12 h-12 bg-white/20 rounded-full flex items-center justify-center mx-auto mb-2">
                <TrendingUp className="text-white" size={24} />
              </div>
              <p className="text-2xl font-bold text-white">{totalUserXP}</p>
              <p className="text-sm text-white/80">Total XP • L{currentLevel}</p>
            </CardContent>
          </Card>

          <Card className="rounded-2xl border-0 shadow-lg" style={{ background: '#f20789' }}>
            <CardContent className="p-4 text-center">
              <div className="w-12 h-12 bg-white/20 rounded-full flex items-center justify-center mx-auto mb-2">
                <Zap className="text-white" size={24} />
              </div>
              <p className="text-2xl font-bold text-white">{currentUser?.currentStreak || 0}</p>
              <p className="text-sm text-white/80">Day Streak</p>
            </CardContent>
          </Card>
        </motion.div>

        {/* Top Performers Section */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.5, duration: 0.5 }}
          className="mb-6"
        >
          <Leaderboard 
            variant="compact" 
            showTabs={false} 
            defaultType="overall" 
            maxItems={5}
            title="Top Performers"
          />
        </motion.div>

        {/* Social Feed - Show when user has accountability partners */}
        {partnershipData && Array.isArray(partnershipData) && partnershipData.length > 0 && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.6, duration: 0.5 }}
            className="mb-6"
          >
            <SocialFeed />
          </motion.div>
        )}

        {/* XP Opportunities Section */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.7, duration: 0.5 }}
          className="mb-6"
        >
          <XPOpportunities 
            userXP={totalUserXP}
            dailyXPEarned={0}
            userStreak={currentUser?.currentStreak || 0}
            hasPartner={!!partnershipData?.partnership}
          />
        </motion.div>

        {/* Personalized Recommendations Section - Moved to Bottom */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.7, duration: 0.5 }}
          className="mb-6"
        >
          <ChallengeRecommendations />
        </motion.div>
      </div>

      {/* Achievement Unlock Modal */}
      <AchievementUnlockModal
        achievement={newAchievement}
        isOpen={showAchievementModal}
        onClose={() => {
          setShowAchievementModal(false);
          setNewAchievement(null);
        }}
      />

      {/* Celebration Overlay */}
      {showCelebration && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-50 pointer-events-none"
          style={{ background: 'rgba(242, 7, 137, 0.1)' }}
        >
          {/* Celebration Text */}
          <div className="absolute inset-0 flex items-center justify-center">
            <motion.div
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              transition={{ type: "spring", stiffness: 260, damping: 20 }}
              className="text-6xl font-bold text-center px-4"
              style={{ color: '#f20789' }}
            >
              🎉 Journey Complete! 🎉
              <motion.div
                initial={{ y: 20, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                transition={{ delay: 0.5 }}
                className="text-3xl mt-4 text-gray-800"
              >
                {currentActiveContent?.title}
              </motion.div>
              <motion.div
                initial={{ y: 20, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                transition={{ delay: 1.0 }}
                className="text-xl mt-4 text-gray-700"
              >
                +{currentActiveContent?.totalMilestones * 50 || 150} XP Earned!
              </motion.div>
              <motion.div
                initial={{ y: 20, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                transition={{ delay: 1.5 }}
                className="text-lg mt-6 text-gray-600 flex items-center justify-center"
              >
                {autoLoadingNext ? (
                  <>
                    <div className="w-6 h-6 border-2 border-gray-600 border-t-transparent rounded-full animate-spin mr-3" />
                    Finding your next perfect journey...
                  </>
                ) : (
                  "🚀 Get ready for your next adventure!"
                )}
              </motion.div>
            </motion.div>
          </div>
          
          {/* Floating Emojis */}
          {celebrationEmojis.map((emoji) => (
            <motion.div
              key={emoji.id}
              initial={{ 
                x: emoji.x, 
                y: emoji.y,
                scale: 0,
                rotate: 0
              }}
              animate={{ 
                x: emoji.x + (Math.random() - 0.5) * 200,
                y: emoji.y - 100,
                scale: [0, 1.5, 1],
                rotate: 360
              }}
              transition={{ 
                duration: 3,
                ease: "easeOut",
                scale: { duration: 0.5 }
              }}
              className="absolute text-4xl pointer-events-none"
            >
              {emoji.emoji}
            </motion.div>
          ))}
        </motion.div>
      )}
    </div>
  );
}