import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { useQuery } from '@tanstack/react-query';
import { useLocation } from 'wouter';
import { 
  Zap, 
  Target, 
  Clock, 
  Users, 
  Star, 
  Trophy, 
  CheckCircle, 
  ArrowRight,
  Filter,
  Calendar,
  BookOpen,
  Briefcase,
  GraduationCap,
  Heart,
  Plus
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import BottomNavigation from '@/components/BottomNavigation';
import { apiRequest } from '@/lib/queryClient';

interface UserActivity {
  id: number;
  title: string;
  description: string;
  focusArea: string;
  totalMilestones: number;
  estimatedDuration: number;
  isActive: boolean;
  startedAt: string;
  completedAt?: string;
  progress: number;
  xpEarned: number;
}

export default function XPChallenges() {
  const [, setLocation] = useLocation();
  const [selectedCategory, setSelectedCategory] = useState<string>('all');

  // Fetch user data
  const { data: user } = useQuery({
    queryKey: ['/api/auth/me'],
    queryFn: async () => {
      const response = await fetch('/api/auth/me');
      if (!response.ok) throw new Error('Failed to fetch user');
      return response.json();
    }
  });

  // Fetch user's current activity
  const { data: userActivity, isLoading } = useQuery({
    queryKey: ['/api/user-activity'],
    queryFn: async () => {
      const response = await fetch('/api/user-activity');
      if (!response.ok) throw new Error('Failed to fetch user activity');
      return response.json();
    },
    enabled: !!user
  });

  // Fetch available activities for recommendations
  const { data: availableActivities } = useQuery({
    queryKey: ['/api/activities'],
    queryFn: async () => {
      const response = await fetch('/api/activities');
      if (!response.ok) throw new Error('Failed to fetch activities');
      return response.json();
    }
  });

  const handleStartActivity = async (activityId: number) => {
    try {
      await apiRequest('/api/user-activity', {
        method: 'POST',
        body: { activityId }
      });
      setLocation('/dashboard');
    } catch (error) {
      console.error('Failed to start activity:', error);
    }
  };

  const getFilteredActivities = () => {
    return [
      {
        id: '1',
        title: 'Daily Learning Sprint',
        description: 'Complete a 25-minute focused learning session with accountability partner',
        xpReward: 30,
        difficulty: 'easy',
        category: 'learning',
        estimatedTime: '25 min',
        participants: 12,
        isActive: true,
        roleSpecific: ['student', 'professional']
      },
      {
        id: '2',
        title: 'Mentor a Peer',
        description: 'Share knowledge with someone in your local community node',
        xpReward: 50,
        difficulty: 'medium',
        category: 'social',
        estimatedTime: '45 min',
        participants: 8,
        roleSpecific: ['teacher', 'professional']
      },
      {
        id: '3',
        title: 'Family Goal Setting',
        description: 'Plan and set 3 achievable goals with your family this week',
        xpReward: 40,
        difficulty: 'easy',
        category: 'wellness',
        estimatedTime: '30 min',
        participants: 15,
        deadline: '3 days',
        roleSpecific: ['parent']
      },
      {
        id: '4',
        title: 'Student Engagement Boost',
        description: 'Create an interactive challenge for your students to earn collective XP',
        xpReward: 60,
        difficulty: 'medium',
        category: 'career',
        estimatedTime: '1 hour',
        participants: 6,
        roleSpecific: ['teacher']
      },
      {
        id: '5',
        title: 'Weekly Reflection',
        description: 'Document your learning progress and insights from this week',
        xpReward: 25,
        difficulty: 'easy',
        category: 'wellness',
        estimatedTime: '15 min',
        participants: 23,
        isCompleted: true
      },
      {
        id: '6',
        title: 'Network Locally',
        description: 'Connect with 2 professionals in your area through community events',
        xpReward: 45,
        difficulty: 'medium',
        category: 'career',
        estimatedTime: '2 hours',
        participants: 9,
        deadline: '1 week',
        roleSpecific: ['professional']
      }
    ];
  };

  const challenges = getChallenges().filter(challenge => {
    if (selectedCategory !== 'all' && challenge.category !== selectedCategory) return false;
    if (challenge.roleSpecific && !challenge.roleSpecific.includes(userType)) return false;
    return true;
  });

  const categories = [
    { id: 'all', name: 'All', icon: Target },
    { id: 'learning', name: 'Learning', icon: BookOpen },
    { id: 'social', name: 'Social', icon: Users },
    { id: 'wellness', name: 'Wellness', icon: Heart },
    { id: 'career', name: 'Career', icon: Briefcase }
  ];

  const getDifficultyColor = (difficulty: string) => {
    switch (difficulty) {
      case 'easy': return 'bg-green-100 text-green-700 border-green-200';
      case 'medium': return 'bg-yellow-100 text-yellow-700 border-yellow-200';
      case 'hard': return 'bg-red-100 text-red-700 border-red-200';
      default: return 'bg-gray-100 text-gray-700 border-gray-200';
    }
  };

  const getCategoryIcon = (category: string) => {
    switch (category) {
      case 'learning': return <BookOpen size={16} className="text-blue-600" />;
      case 'social': return <Users size={16} className="text-purple-600" />;
      case 'wellness': return <Heart size={16} className="text-pink-600" />;
      case 'career': return <Briefcase size={16} className="text-green-600" />;
      default: return <Target size={16} className="text-gray-600" />;
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-100 via-blue-50 to-indigo-100">
      <div className="px-6 pt-8 pb-20 bg-[#f7f7f7]">
        {/* Header Section */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3 }}
          className="mb-8"
        >
          <div className="flex items-center justify-between mb-4">
            <div>
              <p className="text-gray-500 text-sm">
                {new Date().toLocaleDateString('en-US', { weekday: 'short', day: 'numeric', month: 'short' })}
              </p>
              <h1 className="text-2xl font-bold text-gray-900 mt-1">
                Hi {user?.user?.telegramUsername || user?.user?.firstName || user?.user?.username || 'there'}
              </h1>
              <p className="text-gray-600 text-sm mt-1">Here is a list of challenges you need to check...</p>
            </div>
            <div className="w-12 h-12 bg-gradient-to-br from-yellow-400 to-orange-500 rounded-full flex items-center justify-center">
              <span className="text-lg">😎</span>
            </div>
          </div>
        </motion.div>

        {/* Today's Active Challenges */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1, duration: 0.3 }}
          className="bg-white rounded-2xl p-6 mb-6 shadow-sm border border-gray-100"
        >
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-bold text-gray-900">TODAY CHALLENGES (3)</h2>
            <button className="text-purple-600 text-sm font-medium">See all</button>
          </div>

          <div className="space-y-4">
            {challenges.filter(c => c.isActive).slice(0, 2).map((challenge, index) => (
              <div key={challenge.id} className="flex items-start space-x-4">
                <div className="text-center min-w-[60px]">
                  <div className="text-lg font-bold text-gray-900">
                    {String(8 + index).padStart(2, '0')}:00
                  </div>
                  <div className="text-xs text-gray-500">
                    {index === 0 ? 'AM' : 'AM'}
                  </div>
                </div>
                
                <div className="flex-1 bg-gray-50 rounded-xl p-4">
                  <h3 className="font-semibold text-gray-900 mb-1">{challenge.title}</h3>
                  <div className="flex items-center space-x-1 text-gray-500 text-sm mb-2">
                    <span>📍</span>
                    <span>Personal Development Zone</span>
                  </div>
                  <div className="flex items-center space-x-1 text-gray-500 text-sm">
                    <span>👤</span>
                    <span>Self-paced Challenge</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </motion.div>

        {/* Your Tasks */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2, duration: 0.3 }}
          className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100"
        >
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-bold text-gray-900">YOUR TASKS (4)</h2>
            <button className="text-purple-600 text-sm font-medium">See all</button>
          </div>

          <div className="grid grid-cols-2 gap-4">
            {challenges.slice(0, 4).map((challenge, index) => {
              const daysLeft = [3, 10, 5, 7][index];
              const isUrgent = daysLeft <= 3;
              
              return (
                <motion.div
                  key={challenge.id}
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ delay: 0.3 + index * 0.1, duration: 0.3 }}
                  className="bg-gray-50 rounded-xl p-4 border border-gray-100"
                >
                  <div className="mb-3">
                    <div className={`w-2 h-2 rounded-full mb-2 ${
                      isUrgent ? 'bg-red-500' : 'bg-green-500'
                    }`}></div>
                    <p className={`text-xs font-medium ${
                      isUrgent ? 'text-red-600' : 'text-green-600'
                    }`}>
                      {daysLeft} days left
                    </p>
                  </div>
                  
                  <h3 className="font-semibold text-gray-900 text-sm leading-tight mb-2">
                    {challenge.title}
                  </h3>
                  
                  <div className="flex items-center space-x-2 text-xs text-gray-500">
                    <Star size={12} className="text-yellow-500" />
                    <span>{challenge.xpReward} XP</span>
                  </div>
                </motion.div>
              );
            })}
          </div>
        </motion.div>

        {/* Categories Filter */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4, duration: 0.3 }}
          className="mt-6 mb-6"
        >
          <div className="flex space-x-2 overflow-x-auto pb-2">
            {categories.map((category) => {
              const Icon = category.icon;
              const isSelected = selectedCategory === category.id;
              
              return (
                <motion.button
                  key={category.id}
                  onClick={() => setSelectedCategory(category.id)}
                  whileTap={{ scale: 0.95 }}
                  className={`flex items-center space-x-2 px-4 py-2 rounded-full whitespace-nowrap transition-all duration-200 ${
                    isSelected 
                      ? 'bg-purple-600 text-white shadow-lg' 
                      : 'bg-white text-gray-600 border border-gray-200 hover:bg-gray-50'
                  }`}
                >
                  <Icon size={16} />
                  <span className="text-sm font-medium">{category.name}</span>
                </motion.button>
              );
            })}
          </div>
        </motion.div>

        {/* Quick Action */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.5, duration: 0.3 }}
          className="mt-8"
        >
          <Button className="w-full h-12 bg-gradient-to-r from-purple-600 to-blue-600 text-white hover:from-purple-700 hover:to-blue-700 rounded-xl shadow-lg">
            <Trophy size={20} className="mr-2" />
            Create Custom Challenge
          </Button>
        </motion.div>

        {/* Suggested Experiences */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.6, duration: 0.3 }}
          className="mt-8"
        >
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-bold text-gray-900">Suggested Experiences</h2>
            <button className="text-purple-600 text-sm font-medium">Explore all</button>
          </div>

          <div className="space-y-4">
            {/* Experience Card 1 */}
            <motion.div
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.7, duration: 0.3 }}
              className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100"
            >
              <div className="flex items-start space-x-4">
                <div className="w-16 h-16 bg-gradient-to-br from-blue-500 to-purple-600 rounded-xl flex items-center justify-center">
                  <span className="text-2xl">🎯</span>
                </div>
                <div className="flex-1">
                  <h3 className="font-bold text-gray-900 mb-1">30-Day Productivity Master</h3>
                  <p className="text-gray-600 text-sm mb-3">Transform your daily habits with proven productivity techniques and time management strategies.</p>
                  <div className="flex items-center space-x-4 text-sm">
                    <span className="flex items-center space-x-1 text-purple-600">
                      <Star size={14} />
                      <span>500 XP</span>
                    </span>
                    <span className="flex items-center space-x-1 text-gray-500">
                      <Clock size={14} />
                      <span>30 days</span>
                    </span>
                    <span className="flex items-center space-x-1 text-gray-500">
                      <Users size={14} />
                      <span>2.1k joined</span>
                    </span>
                  </div>
                </div>
                <Button size="sm" variant="outline" className="border-[#f20789] text-[#f20789] hover:bg-[#f20789] hover:text-white">
                  Join
                </Button>
              </div>
            </motion.div>

            {/* Experience Card 2 */}
            <motion.div
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.8, duration: 0.3 }}
              className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100"
            >
              <div className="flex items-start space-x-4">
                <div className="w-16 h-16 bg-gradient-to-br from-green-500 to-teal-600 rounded-xl flex items-center justify-center">
                  <span className="text-2xl">🧠</span>
                </div>
                <div className="flex-1">
                  <h3 className="font-bold text-gray-900 mb-1">Mindfulness Journey</h3>
                  <p className="text-gray-600 text-sm mb-3">Develop mental clarity and emotional balance through guided meditation and mindfulness practices.</p>
                  <div className="flex items-center space-x-4 text-sm">
                    <span className="flex items-center space-x-1 text-purple-600">
                      <Star size={14} />
                      <span>350 XP</span>
                    </span>
                    <span className="flex items-center space-x-1 text-gray-500">
                      <Clock size={14} />
                      <span>21 days</span>
                    </span>
                    <span className="flex items-center space-x-1 text-gray-500">
                      <Users size={14} />
                      <span>1.8k joined</span>
                    </span>
                  </div>
                </div>
                <Button size="sm" variant="outline" className="border-[#f20789] text-[#f20789] hover:bg-[#f20789] hover:text-white">
                  Join
                </Button>
              </div>
            </motion.div>

            {/* Experience Card 3 */}
            <motion.div
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.9, duration: 0.3 }}
              className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100"
            >
              <div className="flex items-start space-x-4">
                <div className="w-16 h-16 bg-gradient-to-br from-orange-500 to-red-600 rounded-xl flex items-center justify-center">
                  <span className="text-2xl">💪</span>
                </div>
                <div className="flex-1">
                  <h3 className="font-bold text-gray-900 mb-1">Fitness Foundation</h3>
                  <p className="text-gray-600 text-sm mb-3">Build sustainable exercise habits with beginner-friendly workouts and nutrition guidance.</p>
                  <div className="flex items-center space-x-4 text-sm">
                    <span className="flex items-center space-x-1 text-purple-600">
                      <Star size={14} />
                      <span>400 XP</span>
                    </span>
                    <span className="flex items-center space-x-1 text-gray-500">
                      <Clock size={14} />
                      <span>28 days</span>
                    </span>
                    <span className="flex items-center space-x-1 text-gray-500">
                      <Users size={14} />
                      <span>3.2k joined</span>
                    </span>
                  </div>
                </div>
                <Button size="sm" variant="outline" className="border-[#f20789] text-[#f20789] hover:bg-[#f20789] hover:text-white">
                  Join
                </Button>
              </div>
            </motion.div>
          </div>
        </motion.div>
      </div>
      <BottomNavigation />
    </div>
  );
}