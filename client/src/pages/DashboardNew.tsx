import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { useQuery, useMutation } from '@tanstack/react-query';
import { useLocation } from 'wouter';
import { 
  Trophy, 
  Sparkles, 
  Target, 
  Users, 
  TrendingUp,
  Star,
  Clock,
  Award,
  ArrowRight,
  Plus,
  Zap,
  Gift
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { triggerHapticFeedback } from '@/lib/telegram';
import { apiRequest, queryClient } from '@/lib/queryClient';

interface UserData {
  id: string;
  firstName?: string;
  naliXP: number;
  currentStreak: number;
  hasCompletedOnboarding: boolean;
  primaryGoals?: string[];
  motivationStyle?: string;
  level: number;
}

interface UserProgress {
  currentXP: number;
  weeklyXP: number;
  streak: number;
  level: number;
  nextLevelXP: number;
}

interface Achievement {
  id: number;
  title: string;
  description: string;
  xpReward: number;
  icon: string;
  category: string;
}

interface UserAchievement {
  id: number;
  achievement: Achievement;
  dateEarned: string;
  claimed: boolean;
}

export default function DashboardNew() {
  const [, setLocation] = useLocation();
  const [showWelcome, setShowWelcome] = useState(false);

  // Fetch user data
  const { data: userData, isLoading: userLoading } = useQuery<UserData>({
    queryKey: ['/api/auth/me'],
    queryFn: () => fetch('/api/auth/me').then(res => res.json()).then(data => data.user),
  });

  // Fetch user progress
  const { data: progressData } = useQuery<UserProgress>({
    queryKey: ['/api/user/progress'],
    enabled: !!userData?.id,
  });

  // Fetch user achievements
  const { data: achievements } = useQuery<UserAchievement[]>({
    queryKey: ['/api/users', userData?.id, 'achievements'],
    enabled: !!userData?.id,
  });

  // Claim achievement mutation
  const claimMutation = useMutation({
    mutationFn: async (achievementId: number) => {
      const response = await apiRequest('POST', `/api/achievements/${achievementId}/claim`);
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/users', userData?.id, 'achievements'] });
      queryClient.invalidateQueries({ queryKey: ['/api/user/progress'] });
      triggerHapticFeedback('selection');
    },
  });

  // Check if user just completed onboarding
  useEffect(() => {
    if (userData?.hasCompletedOnboarding) {
      const hasSeenWelcome = localStorage.getItem('nali_seen_dashboard_welcome');
      if (!hasSeenWelcome) {
        setShowWelcome(true);
        localStorage.setItem('nali_seen_dashboard_welcome', 'true');
      }
    }
  }, [userData]);

  const handleClaimAchievement = (achievementId: number) => {
    triggerHapticFeedback('light');
    claimMutation.mutate(achievementId);
  };

  const unclaimedAchievements = achievements?.filter(a => !a.claimed) || [];
  const currentLevel = progressData?.level || userData?.level || 1;
  const currentXP = progressData?.currentXP || userData?.naliXP || 0;
  const nextLevelXP = progressData?.nextLevelXP || 100;
  const progressPercentage = (currentXP / nextLevelXP) * 100;

  if (userLoading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-nali-primary mx-auto mb-4"></div>
          <p className="text-gray-600">Loading your dashboard...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 pb-20">
      {/* Welcome Banner for New Users */}
      {showWelcome && (
        <motion.div
          initial={{ opacity: 0, y: -50 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-gradient-to-r from-nali-primary to-nali-secondary text-white p-6 m-4 rounded-xl shadow-lg"
        >
          <div className="flex items-start justify-between">
            <div className="flex-1">
              <div className="flex items-center mb-2">
                <Sparkles className="mr-2" size={24} />
                <h2 className="text-xl font-bold">Welcome to NALI!</h2>
              </div>
              <p className="text-white/90 mb-4">
                Your personalized journey starts here. You've earned your first achievement!
              </p>
              {unclaimedAchievements.length > 0 && (
                <Button 
                  variant="secondary" 
                  size="sm"
                  onClick={() => setLocation('/achievements')}
                  className="bg-white text-nali-primary hover:bg-white/90"
                >
                  <Gift className="mr-2" size={16} />
                  Claim +{unclaimedAchievements[0]?.achievement?.xpReward || 50} XP
                </Button>
              )}
            </div>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setShowWelcome(false)}
              className="text-white hover:bg-white/10 p-1"
            >
              ×
            </Button>
          </div>
        </motion.div>
      )}

      <div className="p-6 space-y-6">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center"
        >
          <h1 className="text-2xl font-bold text-gray-900 mb-2">
            Welcome back{userData?.firstName ? `, ${userData.firstName}` : ''}!
          </h1>
          <p className="text-gray-600">Ready to make progress on your goals?</p>
        </motion.div>

        {/* XP and Level Progress */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
        >
          <Card className="bg-gradient-to-r from-blue-50 to-purple-50 border-blue-200">
            <CardContent className="p-6">
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center">
                  <div className="w-12 h-12 bg-nali-primary/10 rounded-full flex items-center justify-center mr-4">
                    <Trophy className="text-nali-primary" size={24} />
                  </div>
                  <div>
                    <h3 className="text-lg font-semibold text-gray-900">Level {currentLevel}</h3>
                    <p className="text-sm text-gray-600">{currentXP} / {nextLevelXP} XP</p>
                  </div>
                </div>
                <div className="text-right">
                  <Badge className="bg-nali-primary text-white">
                    {currentXP} XP
                  </Badge>
                </div>
              </div>
              <Progress value={progressPercentage} className="h-3" />
              <p className="text-xs text-gray-500 mt-2">
                {nextLevelXP - currentXP} XP to next level
              </p>
            </CardContent>
          </Card>
        </motion.div>

        {/* Quick Actions */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
        >
          <h2 className="text-lg font-semibold text-gray-900 mb-4">Quick Actions</h2>
          <div className="grid grid-cols-2 gap-4">
            <Card 
              className="cursor-pointer hover:shadow-md transition-shadow"
              onClick={() => {
                triggerHapticFeedback('light');
                setLocation('/activity-selection');
              }}
            >
              <CardContent className="p-4 text-center">
                <Target className="mx-auto mb-2 text-nali-primary" size={32} />
                <h3 className="font-medium text-gray-900">Start Activity</h3>
                <p className="text-xs text-gray-600">Begin your journey</p>
              </CardContent>
            </Card>

            <Card 
              className="cursor-pointer hover:shadow-md transition-shadow"
              onClick={() => {
                triggerHapticFeedback('light');
                setLocation('/milestones');
              }}
            >
              <CardContent className="p-4 text-center">
                <TrendingUp className="mx-auto mb-2 text-green-600" size={32} />
                <h3 className="font-medium text-gray-900">Track Progress</h3>
                <p className="text-xs text-gray-600">View milestones</p>
              </CardContent>
            </Card>

            <Card 
              className="cursor-pointer hover:shadow-md transition-shadow"
              onClick={() => {
                triggerHapticFeedback('light');
                setLocation('/invite-partner');
              }}
            >
              <CardContent className="p-4 text-center">
                <Users className="mx-auto mb-2 text-nali-secondary" size={32} />
                <h3 className="font-medium text-gray-900">Find Partner</h3>
                <p className="text-xs text-gray-600">Get accountability</p>
              </CardContent>
            </Card>

            <Card 
              className="cursor-pointer hover:shadow-md transition-shadow"
              onClick={() => {
                triggerHapticFeedback('light');
                setLocation('/achievements');
              }}
            >
              <CardContent className="p-4 text-center">
                <Star className="mx-auto mb-2 text-yellow-600" size={32} />
                <h3 className="font-medium text-gray-900">Achievements</h3>
                <p className="text-xs text-gray-600">View rewards</p>
              </CardContent>
            </Card>
          </div>
        </motion.div>

        {/* Achievements Section */}
        {unclaimedAchievements.length > 0 && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
          >
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-semibold text-gray-900">New Achievements</h2>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setLocation('/achievements')}
                className="text-nali-primary"
              >
                View All
                <ArrowRight className="ml-1" size={16} />
              </Button>
            </div>
            <div className="space-y-3">
              {unclaimedAchievements.slice(0, 2).map((userAchievement) => (
                <Card key={userAchievement.id} className="border-l-4 border-l-nali-tertiary">
                  <CardContent className="p-4">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center">
                        <div className="w-10 h-10 bg-nali-tertiary/10 rounded-full flex items-center justify-center mr-3">
                          <Award className="text-nali-tertiary" size={20} />
                        </div>
                        <div>
                          <h3 className="font-medium text-gray-900">
                            {userAchievement.achievement.title}
                          </h3>
                          <p className="text-sm text-gray-600">
                            {userAchievement.achievement.description}
                          </p>
                        </div>
                      </div>
                      <Button
                        size="sm"
                        onClick={() => handleClaimAchievement(userAchievement.id)}
                        disabled={claimMutation.isPending}
                        className="bg-nali-tertiary hover:bg-nali-tertiary/90"
                      >
                        <Zap className="mr-1" size={14} />
                        +{userAchievement.achievement.xpReward}
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </motion.div>
        )}

        {/* Goal Areas */}
        {userData?.primaryGoals && userData.primaryGoals.length > 0 && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4 }}
          >
            <h2 className="text-lg font-semibold text-gray-900 mb-4">Your Focus Areas</h2>
            <div className="grid grid-cols-1 gap-3">
              {userData.primaryGoals.slice(0, 3).map((goal, index) => (
                <Card key={goal} className="hover:shadow-md transition-shadow cursor-pointer">
                  <CardContent className="p-4">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center">
                        <div className="w-8 h-8 bg-nali-primary/10 rounded-full flex items-center justify-center mr-3">
                          <Target className="text-nali-primary" size={16} />
                        </div>
                        <span className="font-medium text-gray-900 capitalize">
                          {goal.replace(/([A-Z])/g, ' $1').trim()}
                        </span>
                      </div>
                      <Button variant="ghost" size="sm">
                        <ArrowRight className="text-gray-400" size={16} />
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </motion.div>
        )}

        {/* Stats Overview */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.5 }}
        >
          <h2 className="text-lg font-semibold text-gray-900 mb-4">Your Progress</h2>
          <div className="grid grid-cols-3 gap-4">
            <Card>
              <CardContent className="p-4 text-center">
                <TrendingUp className="mx-auto mb-2 text-nali-primary" size={24} />
                <p className="text-lg font-bold text-gray-900">{progressData?.weeklyXP || 0}</p>
                <p className="text-xs text-gray-600">Weekly XP</p>
              </CardContent>
            </Card>
            
            <Card>
              <CardContent className="p-4 text-center">
                <Star className="mx-auto mb-2 text-nali-secondary" size={24} />
                <p className="text-lg font-bold text-gray-900">{progressData?.streak || 0}</p>
                <p className="text-xs text-gray-600">Day Streak</p>
              </CardContent>
            </Card>
            
            <Card>
              <CardContent className="p-4 text-center">
                <Trophy className="mx-auto mb-2 text-nali-tertiary" size={24} />
                <p className="text-lg font-bold text-gray-900">{achievements?.length || 0}</p>
                <p className="text-xs text-gray-600">Achievements</p>
              </CardContent>
            </Card>
          </div>
        </motion.div>

        {/* Getting Started Tips for New Users */}
        {userData?.hasCompletedOnboarding && (!userData.primaryGoals || userData.primaryGoals.length === 0) && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.6 }}
          >
            <Card className="bg-gradient-to-r from-yellow-50 to-orange-50 border-yellow-200">
              <CardContent className="p-6">
                <div className="flex items-start">
                  <div className="w-10 h-10 bg-yellow-100 rounded-full flex items-center justify-center mr-4 flex-shrink-0">
                    <Sparkles className="text-yellow-600" size={20} />
                  </div>
                  <div>
                    <h3 className="font-semibold text-gray-900 mb-2">Ready to get started?</h3>
                    <p className="text-sm text-gray-600 mb-4">
                      Complete your profile and start your first activity to begin earning XP and achievements.
                    </p>
                    <Button 
                      size="sm" 
                      onClick={() => setLocation('/activity-selection')}
                      className="bg-yellow-500 hover:bg-yellow-600 text-white"
                    >
                      Start Your First Activity
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          </motion.div>
        )}
      </div>
    </div>
  );
}