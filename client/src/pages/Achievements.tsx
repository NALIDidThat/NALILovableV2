import { useState } from 'react';
import { motion } from 'framer-motion';
import { useLocation } from 'wouter';
import { useQuery } from '@tanstack/react-query';
import { 
  ArrowLeft, 
  Trophy, 
  Crown, 
  Star, 
  Zap,
  Filter,
  Search,
  TrendingUp,
  Target
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import AchievementBadge, { Achievement, AchievementGallery } from '@/components/AchievementBadge';
import AchievementUnlockModal from '@/components/AchievementUnlockModal';
import { calculateTotalXP, getLevel, getLevelProgress } from '@/lib/xpCalculator';

export default function Achievements() {
  const [, setLocation] = useLocation();
  const [selectedAchievement, setSelectedAchievement] = useState<Achievement | null>(null);
  const [showModal, setShowModal] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('all');

  const userId = localStorage.getItem('nali_user_id');

  // Get real achievement data from API
  const { data: allAchievements, isLoading } = useQuery({
    queryKey: [`/api/achievements/user/${userId}`],
    enabled: !!userId,
    staleTime: 30000, // Cache for 30 seconds
  });

  // Get user's total XP and related data
  const { data: userData } = useQuery({
    queryKey: [`/api/users/${userId}`],
    enabled: !!userId,
    staleTime: 30000,
  });

  // Get user activities for milestone XP calculation
  const { data: userActivityData } = useQuery({
    queryKey: [`/api/user-activities/user/${userId}`],
    enabled: !!userId,
    staleTime: 30000,
  });

  // Get user goals for goal XP calculation
  const { data: goalsData } = useQuery({
    queryKey: [`/api/goals/${userId}`],
    enabled: !!userId,
    staleTime: 30000,
  });

  // Get user check-ins for check-in XP calculation
  const { data: checkinsData } = useQuery({
    queryKey: [`/api/users/checkins/${userId}`],
    enabled: !!userId,
    staleTime: 30000,
  });

  // Fallback achievement data if API is unavailable
  const fallbackAchievements: Achievement[] = [
    // Onboarding Achievements (Legendary)
    {
      id: '1',
      name: 'Welcome to NALI',
      description: 'Complete your first onboarding step',
      icon: 'crown',
      category: 'onboarding',
      rarity: 'legendary',
      xpReward: 100,
      unlocked: true,
      unlockedAt: '2025-06-20',
      requirements: ['Complete onboarding welcome step']
    },
    {
      id: '2',
      name: 'Profile Pioneer',
      description: 'Complete your profile setup',
      icon: 'crown',
      category: 'onboarding',
      rarity: 'legendary',
      xpReward: 150,
      unlocked: true,
      unlockedAt: '2025-06-19',
      requirements: ['Complete full profile setup']
    },
    {
      id: '3',
      name: 'Journey Beginner',
      description: 'Start your first personal growth journey',
      icon: 'crown',
      category: 'onboarding',
      rarity: 'legendary',
      xpReward: 200,
      unlocked: true,
      unlockedAt: '2025-06-18',
      requirements: ['Complete onboarding flow and start first activity']
    },
    
    // Milestone Achievements
    {
      id: '4',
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
      id: '5',
      name: 'Goal Setter',
      description: 'Create your first personal goal',
      icon: 'target',
      category: 'milestone',
      rarity: 'common',
      xpReward: 75,
      unlocked: true,
      unlockedAt: '2025-06-19',
      requirements: ['Create a personal development goal']
    },
    {
      id: '6',
      name: 'Milestone Master',
      description: 'Complete 10 milestones across all goals',
      icon: 'trophy',
      category: 'milestone',
      rarity: 'rare',
      xpReward: 200,
      unlocked: false,
      progress: 6,
      maxProgress: 10,
      requirements: ['Complete 10 milestones in total']
    },
    {
      id: '4',
      name: 'Goal Crusher',
      description: 'Complete 5 different goals',
      icon: 'crown',
      category: 'milestone',
      rarity: 'epic',
      xpReward: 500,
      unlocked: false,
      progress: 1,
      maxProgress: 5,
      requirements: ['Complete 5 different personal goals']
    },
    
    // Streak Achievements
    {
      id: '5',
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
      id: '6',
      name: 'Weekly Warrior',
      description: 'Complete activities for 7 consecutive days',
      icon: 'flame',
      category: 'streak',
      rarity: 'epic',
      xpReward: 250,
      unlocked: false,
      progress: 5,
      maxProgress: 7,
      requirements: ['Complete activities for 7 consecutive days']
    },
    {
      id: '7',
      name: 'Monthly Master',
      description: 'Maintain a 30-day streak',
      icon: 'crown',
      category: 'streak',
      rarity: 'legendary',
      xpReward: 1000,
      unlocked: false,
      progress: 5,
      maxProgress: 30,
      requirements: ['Complete activities for 30 consecutive days']
    },
    
    // Social Achievements
    {
      id: '8',
      name: 'Social Butterfly',
      description: 'Connect with your first accountability partner',
      icon: 'users',
      category: 'social',
      rarity: 'rare',
      xpReward: 150,
      unlocked: false,
      requirements: ['Find and connect with an accountability partner']
    },
    {
      id: '9',
      name: 'Team Player',
      description: 'Complete 5 shared goals with partners',
      icon: 'users',
      category: 'social',
      rarity: 'epic',
      xpReward: 300,
      unlocked: false,
      progress: 0,
      maxProgress: 5,
      requirements: ['Complete 5 goals together with accountability partners']
    },
    
    // Mastery Achievements
    {
      id: '10',
      name: 'Knowledge Seeker',
      description: 'Complete 25 learning activities',
      icon: 'book',
      category: 'mastery',
      rarity: 'rare',
      xpReward: 200,
      unlocked: false,
      progress: 12,
      maxProgress: 25,
      requirements: ['Complete 25 learning-focused activities']
    },
    {
      id: '11',
      name: 'Skill Master',
      description: 'Master 3 different skill categories',
      icon: 'star',
      category: 'mastery',
      rarity: 'epic',
      xpReward: 400,
      unlocked: false,
      progress: 1,
      maxProgress: 3,
      requirements: ['Achieve mastery level in 3 skill categories']
    },
    
    // Special Achievements
    {
      id: '12',
      name: 'Early Adopter',
      description: 'Join NALI during beta launch',
      icon: 'sparkles',
      category: 'special',
      rarity: 'legendary',
      xpReward: 500,
      unlocked: true,
      unlockedAt: '2025-06-15',
      requirements: ['Register during NALI beta period']
    },
    {
      id: '13',
      name: 'Perfect Week',
      description: 'Complete all daily activities for a full week',
      icon: 'gem',
      category: 'special',
      rarity: 'epic',
      xpReward: 350,
      unlocked: false,
      progress: 5,
      maxProgress: 7,
      requirements: ['Complete 100% of activities for 7 consecutive days']
    }
  ];

  // Use real data if available, otherwise fallback
  const achievementsData = (allAchievements as Achievement[]) || fallbackAchievements;

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Loading achievements...</p>
        </div>
      </div>
    );
  }

  const filteredAchievements = achievementsData.filter((achievement: any) => {
    const matchesSearch = achievement.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         achievement.description.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesCategory = selectedCategory === 'all' || achievement.category === selectedCategory;
    return matchesSearch && matchesCategory;
  });

  const unlockedCount = achievementsData.filter((a: any) => a.unlocked).length;
  
  // Calculate total XP using unified calculator for accuracy
  const xpBreakdown = calculateTotalXP({
    milestones: undefined,
    goals: goalsData as any[],
    checkins: checkinsData as any[],
    achievements: achievementsData,
    userActivity: userActivityData,
    userData: userData
  });
  
  const totalXP = xpBreakdown.total;
  const currentLevel = getLevel(totalXP);
  const levelProgress = getLevelProgress(totalXP);

  const handleAchievementClick = (achievement: Achievement) => {
    if (achievement.unlocked) {
      setSelectedAchievement(achievement);
      setShowModal(true);
    }
  };

  const getCategoryIcon = (category: string) => {
    switch (category) {
      case 'milestone': return Trophy;
      case 'streak': return Zap;
      case 'social': return Star;
      case 'mastery': return Crown;
      case 'special': return Star;
      default: return Trophy;
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 pb-20">
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="bg-white px-6 pt-12 pb-6"
      >
        <div className="flex items-center mb-6">
          <Button 
            variant="ghost" 
            size="sm" 
            onClick={() => setLocation('/dashboard')}
            className="mr-3 p-2"
          >
            <ArrowLeft size={20} />
          </Button>
          <h1 className="text-2xl font-bold text-gray-900">Achievements</h1>
        </div>

        {/* Enhanced Stats Overview */}
        <div className="space-y-4 mb-6">
          {/* Level Progress */}
          <Card className="bg-gradient-to-r from-pink-600 to-rose-500 text-white shadow-lg">
            <CardContent className="bg-white p-4">
              <div className="flex items-center justify-between mb-3">
                <div className="flex items-center space-x-3">
                  <div className="bg-gradient-to-r from-pink-600 to-rose-500 p-2 rounded-full shadow-md">
                    <Crown className="w-6 h-6 text-white" />
                  </div>
                  <div>
                    <p className="text-xl font-bold text-gray-900">Level {currentLevel}</p>
                    <p className="text-sm text-gray-600">{totalXP} XP Total</p>
                  </div>
                </div>
                <div className="text-right">
                  <p className="text-lg font-semibold text-gray-900">{levelProgress}%</p>
                  <p className="text-xs text-gray-500">Progress</p>
                </div>
              </div>
              <div className="w-full bg-gray-200 rounded-full h-3">
                <motion.div 
                  className="bg-gradient-to-r from-pink-600 to-rose-500 h-3 rounded-full shadow-sm"
                  initial={{ width: 0 }}
                  animate={{ width: `${levelProgress}%` }}
                  transition={{ duration: 1.5, ease: "easeOut" }}
                />
              </div>
            </CardContent>
          </Card>

          {/* Achievement Stats Grid */}
          <div className="grid grid-cols-3 gap-3">
            <Card className="text-center border-pink-200 shadow-md hover:shadow-lg transition-shadow">
              <CardContent className="bg-white p-3">
                <div className="bg-gradient-to-br from-pink-100 to-rose-100 p-2 rounded-full w-10 h-10 mx-auto mb-2 flex items-center justify-center">
                  <Trophy className="w-5 h-5 text-pink-600" />
                </div>
                <p className="text-xl font-bold text-gray-900">{unlockedCount}</p>
                <p className="text-xs text-gray-600">Unlocked</p>
              </CardContent>
            </Card>
            
            <Card className="text-center border-pink-200 shadow-md hover:shadow-lg transition-shadow">
              <CardContent className="bg-white p-3">
                <div className="bg-gradient-to-br from-pink-100 to-rose-100 p-2 rounded-full w-10 h-10 mx-auto mb-2 flex items-center justify-center">
                  <TrendingUp className="w-5 h-5 text-pink-600" />
                </div>
                <p className="text-xl font-bold text-gray-900">{xpBreakdown.achievements}</p>
                <p className="text-xs text-gray-600">Achievement XP</p>
              </CardContent>
            </Card>
            
            <Card className="text-center border-pink-200 shadow-md hover:shadow-lg transition-shadow">
              <CardContent className="bg-white p-3">
                <div className="bg-gradient-to-br from-pink-100 to-rose-100 p-2 rounded-full w-10 h-10 mx-auto mb-2 flex items-center justify-center">
                  <Target className="w-5 h-5 text-pink-600" />
                </div>
                <p className="text-xl font-bold text-gray-900">
                  {Math.round((unlockedCount / achievementsData.length) * 100)}%
                </p>
                <p className="text-xs text-gray-600">Complete</p>
              </CardContent>
            </Card>
          </div>

          {/* XP Breakdown */}
          <Card className="border-pink-200 shadow-md">
            <CardContent className="bg-white p-4">
              <div className="flex items-center mb-3">
                <div className="bg-gradient-to-br from-pink-100 to-rose-100 p-1.5 rounded-full mr-2">
                  <Zap className="w-4 h-4 text-pink-600" />
                </div>
                <p className="text-sm font-semibold text-gray-800">XP Sources</p>
              </div>
              <div className="grid grid-cols-2 gap-3 text-sm">
                <div className="flex justify-between items-center bg-pink-50 rounded-lg p-2">
                  <span className="text-gray-700">Milestones:</span>
                  <span className="font-semibold text-pink-600">{xpBreakdown.milestones} XP</span>
                </div>
                <div className="flex justify-between items-center bg-pink-50 rounded-lg p-2">
                  <span className="text-gray-700">Goals:</span>
                  <span className="font-semibold text-pink-600">{xpBreakdown.goals} XP</span>
                </div>
                <div className="flex justify-between items-center bg-pink-50 rounded-lg p-2">
                  <span className="text-gray-700">Check-ins:</span>
                  <span className="font-semibold text-pink-600">{xpBreakdown.checkins} XP</span>
                </div>
                <div className="flex justify-between items-center bg-pink-50 rounded-lg p-2">
                  <span className="text-gray-700">Achievements:</span>
                  <span className="font-semibold text-pink-600">{xpBreakdown.achievements} XP</span>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Search and Filter */}
        <div className="space-y-3">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-pink-400" size={20} />
            <Input
              placeholder="Search achievements..."
              className="pl-10 border-pink-200 focus:border-pink-400 focus:ring-pink-400"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>
        </div>
      </motion.div>

      {/* Content */}
      <div className="px-6">
        <Tabs value={selectedCategory} onValueChange={setSelectedCategory} className="w-full">
          <TabsList className="grid w-full grid-cols-3 mb-6 bg-pink-50 border border-pink-200">
            <TabsTrigger 
              value="all" 
              className="data-[state=active]:bg-pink-500 data-[state=active]:text-white text-pink-600"
            >
              All
            </TabsTrigger>
            <TabsTrigger 
              value="milestone" 
              className="data-[state=active]:bg-pink-500 data-[state=active]:text-white text-pink-600"
            >
              Milestones
            </TabsTrigger>
            <TabsTrigger 
              value="streak" 
              className="data-[state=active]:bg-pink-500 data-[state=active]:text-white text-pink-600"
            >
              Streaks
            </TabsTrigger>
          </TabsList>
          
          <TabsList className="grid w-full grid-cols-3 mb-6 bg-pink-50 border border-pink-200">
            <TabsTrigger 
              value="social" 
              className="data-[state=active]:bg-pink-500 data-[state=active]:text-white text-pink-600"
            >
              Social
            </TabsTrigger>
            <TabsTrigger 
              value="mastery" 
              className="data-[state=active]:bg-pink-500 data-[state=active]:text-white text-pink-600"
            >
              Mastery
            </TabsTrigger>
            <TabsTrigger 
              value="special" 
              className="data-[state=active]:bg-pink-500 data-[state=active]:text-white text-pink-600"
            >
              Special
            </TabsTrigger>
          </TabsList>

          <TabsContent value={selectedCategory} className="mt-6">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="space-y-6"
            >
              {filteredAchievements.length > 0 ? (
                <AchievementGallery
                  achievements={filteredAchievements}
                  onAchievementClick={handleAchievementClick}
                />
              ) : (
                <Card>
                  <CardContent className="p-12 text-center">
                    <Trophy className="w-16 h-16 text-gray-400 mx-auto mb-4" />
                    <h3 className="text-lg font-semibold text-gray-900 mb-2">
                      No achievements found
                    </h3>
                    <p className="text-gray-600 mb-4">
                      Try adjusting your search or filter criteria
                    </p>
                    <Button onClick={() => {
                      setSearchQuery('');
                      setSelectedCategory('all');
                    }}>
                      Clear Filters
                    </Button>
                  </CardContent>
                </Card>
              )}
            </motion.div>
          </TabsContent>
        </Tabs>
        
        {/* Quick Navigation */}
        <Card className="mt-8">
          <CardHeader>
            <CardTitle className="text-lg text-gray-900">Continue Your Journey</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-2 gap-3">
              <Button
                variant="outline"
                onClick={() => setLocation('/activity-assignment')}
                className="bg-white border-blue-200 hover:bg-blue-50"
              >
                Start New Challenge
              </Button>
              <Button
                variant="outline"
                onClick={() => setLocation('/milestone-tracker')}
                className="bg-white border-green-200 hover:bg-green-50"
              >
                Track Progress
              </Button>
              <Button
                variant="outline"
                onClick={() => setLocation('/partnership-chat')}
                className="bg-white border-purple-200 hover:bg-purple-50"
              >
                Partner Support
              </Button>
              <Button
                variant="outline"
                onClick={() => setLocation('/dashboard')}
                className="bg-white border-pink-200 hover:bg-pink-50"
              >
                Dashboard
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Achievement Detail Modal */}
      <AchievementUnlockModal
        achievement={selectedAchievement}
        isOpen={showModal}
        onClose={() => {
          setShowModal(false);
          setSelectedAchievement(null);
        }}
      />
    </div>
  );
}