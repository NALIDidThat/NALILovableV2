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

  // Auto-register Telegram user mutation
  const registerTelegramUser = useMutation({
    mutationFn: async () => {
      if (!telegramUser) throw new Error('No Telegram user data');
      
      const response = await fetch('/api/auth/telegram-register', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          telegramId: telegramUser.id.toString(),
          firstName: telegramUser.first_name,
          lastName: telegramUser.last_name,
          username: telegramUser.username,
          photoUrl: telegramUser.photo_url,
          languageCode: telegramUser.language_code
        })
      });
      
      if (!response.ok) {
        throw new Error('Registration failed');
      }
      
      return response.json();
    },
    onSuccess: () => {
      // Refetch user data after successful registration
      queryClient.invalidateQueries({ queryKey: ['/api/auth/me'] });
    }
  });

  // Get current user data
  const { data: userData, isLoading: userLoading, error: userError } = useQuery({
    queryKey: ['/api/auth/me'],
    enabled: true,
    retry: false
  });

  // Auto-register if user doesn't exist but we have Telegram data
  useEffect(() => {
    if (userError && telegramUser && !registerTelegramUser.isPending) {
      registerTelegramUser.mutate();
    }
  }, [userError, telegramUser, registerTelegramUser]);

  // Get user's active goals
  const { data: goalsData, isLoading: goalsLoading } = useQuery({
    queryKey: ['/api/goals'],
    enabled: true
  });

  // Get accountability partners
  const { data: partnersData, isLoading: partnersLoading } = useQuery({
    queryKey: ['/api/partners'],
    enabled: true
  });

  const goals = (goalsData as Goal[]) || [];
  const partners = (partnersData as Partner[]) || [];

  useEffect(() => {
    const hour = new Date().getHours();
    if (hour < 12) setGreeting('Good morning!');
    else if (hour < 18) setGreeting('Good afternoon!');
    else setGreeting('Good evening!');
  }, []);

  const handleGoalClick = (goalId: number) => {
    triggerHapticFeedback('light');
    setLocation(`/goals/${goalId}`);
  };

  const handlePartnerClick = (partnerId: number) => {
    triggerHapticFeedback('light');
    setLocation(`/partners/${partnerId}`);
  };

  const handleSearchFocus = () => {
    triggerHapticFeedback('light');
    setLocation('/search');
  };

  if (userLoading || registerTelegramUser.isPending) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="w-8 h-8 border-4 border-nali-primary border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-gray-600">
            {registerTelegramUser.isPending ? 'Setting up your account...' : 'Loading your dashboard...'}
          </p>
        </div>
      </div>
    );
  }

  const user = (userData as any)?.user || (userData as UserData) || {};
  // Prioritize nickname if set, then Telegram name, then stored name
  const displayName = user?.nickname || 
                     (telegramUser?.first_name ? `${telegramUser.first_name} ${telegramUser.last_name || ''}`.trim() : '') ||
                     user?.fullName || 
                     user?.firstName || 
                     'User';
  // Always use Telegram avatar if available, fallback to stored avatar
  const userAvatar = telegramUser?.photo_url || user?.profileImageUrl;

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
        <h2 className="text-2xl font-bold text-gray-900 mb-6">
          How are your goals today?
        </h2>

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
            <Button variant="ghost" size="sm" onClick={() => setLocation('/goals')}>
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
                    className="bg-white/20 hover:bg-white/30 text-white border-white/20"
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
                  className="bg-white/20 hover:bg-white/30 text-white border-white/20"
                  onClick={() => setLocation('/goals/new')}
                >
                  <Plus size={16} className="mr-2" />
                  Create Goal
                </Button>
              </CardContent>
            </Card>
          )}
        </motion.div>

        {/* Personalized Recommendations Section */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.25, duration: 0.5 }}
          className="mb-6"
        >
          <ChallengeRecommendations />
        </motion.div>

        {/* Accountability Partners Section */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3, duration: 0.5 }}
        >
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-semibold text-gray-900">Accountability Partners</h3>
            <Button variant="ghost" size="sm" onClick={() => setLocation('/partners')}>
              View All
            </Button>
          </div>

          {/* Category Tabs */}
          <div className="flex space-x-2 mb-4">
            <Badge className="bg-nali-primary text-white px-4 py-2 rounded-full">All</Badge>
            <Badge variant="secondary" className="px-4 py-2 rounded-full">Fitness</Badge>
            <Badge variant="secondary" className="px-4 py-2 rounded-full">Learning</Badge>
            <Badge variant="secondary" className="px-4 py-2 rounded-full">Career</Badge>
          </div>

          {/* Partner Card */}
          <Card className="rounded-2xl border-0 shadow-lg" style={{ background: '#f20789' }}>
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-3">
                  <Avatar className="h-12 w-12">
                    <AvatarFallback className="bg-white/20 text-white">
                      AP
                    </AvatarFallback>
                  </Avatar>
                  <div>
                    <h4 className="font-semibold text-white">Alex Partner</h4>
                    <p className="text-sm text-white/80">Fitness Coach</p>
                    <div className="flex items-center space-x-1 mt-1">
                      <div className="flex">
                        {[1, 2, 3, 4, 5].map((star) => (
                          <Award key={star} size={12} className="text-yellow-400 fill-current" />
                        ))}
                      </div>
                      <span className="text-xs text-white/80">4.9</span>
                      <span className="text-xs text-white/80">150 Reviews</span>
                    </div>
                  </div>
                </div>
                <button className="w-10 h-10 bg-white/20 rounded-full flex items-center justify-center">
                  <Users className="text-white" size={20} />
                </button>
              </div>
            </CardContent>
          </Card>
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
              <p className="text-2xl font-bold text-white">{user?.naliXP || 0}</p>
              <p className="text-sm text-white/80">Total XP</p>
            </CardContent>
          </Card>

          <Card className="rounded-2xl border-0 shadow-lg" style={{ background: '#f20789' }}>
            <CardContent className="p-4 text-center">
              <div className="w-12 h-12 bg-white/20 rounded-full flex items-center justify-center mx-auto mb-2">
                <Zap className="text-white" size={24} />
              </div>
              <p className="text-2xl font-bold text-white">{user?.currentStreak || 0}</p>
              <p className="text-sm text-white/80">Day Streak</p>
            </CardContent>
          </Card>
        </motion.div>
      </div>
    </div>
  );
}