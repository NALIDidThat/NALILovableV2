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
import AchievementBadge, { Achievement } from '@/components/AchievementBadge';
import AchievementUnlockModal from '@/components/AchievementUnlockModal';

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
  description: string;
  category: string;
  progress: number;
  dueDate: string;
  priority: 'high' | 'medium' | 'low';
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

  // Get user's partnership
  const { data: partnershipData, isLoading: partnershipLoading } = useQuery({
    queryKey: [`/api/partnerships/${userId}`],
    enabled: !!userId
  });

  const goals = (goalsData as Goal[]) || [];

  // Mock streak data - in real app this would come from API
  const streakData = {
    currentStreak: (userData as any)?.currentStreak || 5,
    longestStreak: 14,
    lastCheckIn: '2025-06-21',
    todayComplete: true,
    streakStartDate: '2025-06-17',
    weeklyStreaks: [1, 1, 0, 1, 1, 1, 0]
  };

  // Mock achievement data - in real app this would come from API
  const mockAchievements: Achievement[] = [
    {
      id: '1',
      name: 'First Steps',
      description: 'Complete your first daily activity',
      icon: 'target',
      category: 'milestone',
      rarity: 'common',
      xpReward: 50,
      unlocked: true,
      unlockedAt: '2025-06-20',
      requirements: ['Complete any daily activity']
    },
    {
      id: '2',
      name: 'Streak Starter',
      description: 'Maintain a 3-day activity streak',
      icon: 'flame',
      category: 'streak',
      rarity: 'rare',
      xpReward: 100,
      unlocked: true,
      unlockedAt: '2025-06-21',
      requirements: ['Complete activities for 3 consecutive days']
    },
    {
      id: '3',
      name: 'Weekly Warrior',
      description: 'Complete activities for 7 consecutive days',
      icon: 'crown',
      category: 'streak',
      rarity: 'epic',
      xpReward: 250,
      unlocked: false,
      progress: 5,
      maxProgress: 7,
      requirements: ['Complete activities for 7 consecutive days']
    },
    {
      id: '4',
      name: 'Social Butterfly',
      description: 'Connect with your first accountability partner',
      icon: 'users',
      category: 'social',
      rarity: 'rare',
      xpReward: 150,
      unlocked: false,
      requirements: ['Find and connect with an accountability partner']
    }
  ];

  const recentAchievements = mockAchievements.filter(a => a.unlocked).slice(0, 3);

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

  const handleStreakUpdate = (newStreak: number) => {
    // In real app, this would update the streak via API
    console.log('Streak updated:', newStreak);
  };

  const handleGoalClick = (goalId: number) => {
    triggerHapticFeedback('light');
    setLocation(`/task-details/${goalId}`);
  };

  const handlePartnerClick = () => {
    triggerHapticFeedback('light');
    setLocation('/partner-profile');
  };

  const handleInvitePartner = () => {
    triggerHapticFeedback('light');
    setLocation('/invite-partner');
  };

  const handleSearchFocus = () => {
    triggerHapticFeedback('light');
    setLocation('/explore');
  };

  if (userLoading) {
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
        className="bg-white px-6 pt-12 pb-6"
      >
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center space-x-3">
            <Avatar className="h-12 w-12">
              <AvatarImage src={userAvatar} alt={displayName} />
              <AvatarFallback className="bg-nali-primary/10 text-nali-primary font-semibold">
                {displayName.charAt(0)}
              </AvatarFallback>
            </Avatar>
            <div>
              <p className="text-sm text-gray-600">{greeting}</p>
              <h1 className="text-lg font-bold text-gray-900">{displayName}</h1>
            </div>
          </div>
          <div className="w-10 h-10 bg-nali-primary/10 rounded-full flex items-center justify-center">
            <div className="w-6 h-6 border-2 border-nali-primary border-t-transparent rounded-full animate-spin"></div>
          </div>
        </div>

        {/* Main Question */}
        <h2 className="text-2xl font-bold text-gray-900 mb-6">What do you want to do?</h2>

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
      <div className="px-6 space-y-6">
        {/* Active Goals Section */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2, duration: 0.5 }}
        >
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-semibold text-gray-900">Active Goals</h3>
            <Button variant="ghost" size="sm" onClick={() => setLocation('/milestones')}>
              View All
            </Button>
          </div>

          {goals.length > 0 ? (
            <Card className="text-white rounded-2xl border-0 shadow-lg" style={{ background: '#f20789' }}>
              <CardContent className="p-6">
                <div className="flex items-start justify-between mb-4">
                  <div className="flex items-center space-x-3">
                    <Avatar className="h-12 w-12 border-2 border-white/20">
                      <AvatarFallback className="bg-white/20 text-white">
                        <Target size={20} />
                      </AvatarFallback>
                    </Avatar>
                    <div>
                      <h4 className="font-semibold">{goals[0]?.title || 'Learning Goals'}</h4>
                      <p className="text-white/80 text-sm">{goals[0]?.category || 'Personal Development'}</p>
                    </div>
                  </div>
                  <button className="w-10 h-10 bg-white/20 rounded-full flex items-center justify-center">
                    <Calendar className="text-white" size={20} />
                  </button>
                </div>

                <div className="grid grid-cols-2 gap-4 mb-4">
                  <div className="flex items-center space-x-2">
                    <Calendar className="text-white/80" size={16} />
                    <div>
                      <p className="text-xs text-white/80">Due Date</p>
                      <p className="font-medium">{goals[0]?.dueDate || 'This Week'}</p>
                    </div>
                  </div>
                  <div className="flex items-center space-x-2">
                    <Clock className="text-white/80" size={16} />
                    <div>
                      <p className="text-xs text-white/80">Progress</p>
                      <p className="font-medium">{goals[0]?.progress || 75}% Complete</p>
                    </div>
                  </div>
                </div>

                <div className="flex space-x-3">
                  <Button 
                    className="inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-md text-sm font-medium ring-offset-background transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:size-4 [&_svg]:shrink-0 hover:bg-primary/90 h-10 px-4 py-2 from-pink-500 to-purple-500 hover:from-pink-600 hover:to-purple-600 border-0 bg-[#ffffff] text-[#000000]"
                    onClick={() => handleGoalClick(goals[0]?.id || 1)}
                  >
                    Update Progress
                  </Button>
                  <Button 
                    variant="ghost" 
                    className="text-white hover:bg-white/10"
                    onClick={() => setLocation(`/task-details/${goals[0]?.id || 1}`)}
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
                  onClick={() => setLocation('/activity-assignment')}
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

        {/* Recent Achievements Section */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.5, duration: 0.5 }}
        >
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-semibold text-gray-900">Recent Achievements</h3>
            <Button variant="ghost" size="sm" onClick={() => setLocation('/achievements')}>
              View All
            </Button>
          </div>

          {recentAchievements.length > 0 ? (
            <div className="grid grid-cols-3 gap-3">
              {recentAchievements.map((achievement) => (
                <AchievementBadge
                  key={achievement.id}
                  achievement={achievement}
                  size="medium"
                  onClick={() => handleAchievementClick(achievement)}
                />
              ))}
            </div>
          ) : (
            <Card className="border-2 border-dashed border-gray-300">
              <CardContent className="p-6 text-center">
                <Award className="mx-auto mb-4 text-gray-400" size={48} />
                <h4 className="font-semibold text-gray-900 mb-2">No Achievements Yet</h4>
                <p className="text-gray-600 text-sm mb-4">Complete activities to unlock your first achievement</p>
                <Button 
                  onClick={() => setLocation('/activity-assignment')}
                  className="bg-nali-primary hover:bg-nali-primary/90"
                >
                  Start Activities
                </Button>
              </CardContent>
            </Card>
          )}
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
          ) : partnershipData ? (
            <Card className="rounded-2xl border-0 shadow-lg" style={{ background: '#f20789' }}>
              <CardContent className="p-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-3">
                    <Avatar className="h-12 w-12">
                      <AvatarImage src={(partnershipData as any)?.partner?.profileImageUrl} />
                      <AvatarFallback className="bg-white/20 text-white">
                        {(partnershipData as any)?.partner?.fullName?.charAt(0) || 
                         (partnershipData as any)?.partner?.username?.charAt(0) || 'P'}
                      </AvatarFallback>
                    </Avatar>
                    <div>
                      <h4 className="font-semibold text-white">
                        {(partnershipData as any)?.partner?.fullName || 
                         (partnershipData as any)?.partner?.username || 'Partner'}
                      </h4>
                      <p className="text-sm text-white/80">
                        Connected {new Date((partnershipData as any)?.connectedAt).toLocaleDateString()}
                      </p>
                      <div className="flex items-center space-x-2 mt-1">
                        <span className="text-xs text-white/80">
                          Level {(partnershipData as any)?.partner?.level || 1}
                        </span>
                        <span className="text-xs text-white/80">•</span>
                        <span className="text-xs text-white/80">
                          {(partnershipData as any)?.partner?.naliXP || 0} XP
                        </span>
                      </div>
                    </div>
                  </div>
                  <button 
                    className="w-10 h-10 bg-white/20 rounded-full flex items-center justify-center"
                    onClick={handlePartnerClick}
                  >
                    <Users className="text-white" size={20} />
                  </button>
                </div>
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
              <p className="text-2xl font-bold text-white">{currentUser?.naliXP || 0}</p>
              <p className="text-sm text-white/80">Total XP</p>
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

        {/* Personalized Recommendations Section - Moved to Bottom */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.5, duration: 0.5 }}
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
    </div>
  );
}