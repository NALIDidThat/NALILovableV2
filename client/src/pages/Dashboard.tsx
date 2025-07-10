import { useState } from 'react';
import { motion } from 'framer-motion';
import { useQuery } from '@tanstack/react-query';
import { useLocation } from 'wouter';
import { 
  Target, 
  Zap, 
  Users, 
  BookOpen, 
  TrendingUp,
  Trophy,
  Clock,
  ArrowRight
} from 'lucide-react';
import { Button } from '@/components/ui/button';

export default function Dashboard() {
  const [, setLocation] = useLocation();

  // Fetch user data
  const { data: user } = useQuery({
    queryKey: ['/api/auth/me'],
    queryFn: async () => {
      const response = await fetch('/api/auth/me');
      if (!response.ok) throw new Error('Failed to fetch user');
      return response.json();
    }
  });

  // Fetch user's current activities
  const { data: userActivities, isLoading } = useQuery({
    queryKey: ['/api/user-activities/user'],
    queryFn: async () => {
      const userId = localStorage.getItem('nali_user_id') || localStorage.getItem('currentUserId');
      if (!userId) return [];
      
      const response = await fetch(`/api/user-activities/all/${userId}`);
      if (!response.ok) throw new Error('Failed to fetch user activities');
      return response.json();
    },
    enabled: !!user
  });

  // Get the most recent active activity
  const currentActivity = userActivities?.find((activity: any) => 
    activity.status === 'active' || activity.status === 'in-progress'
  ) || userActivities?.[0];

  // Fetch user progress
  const { data: userProgress } = useQuery({
    queryKey: ['/api/user/weekly-progress'],
    queryFn: async () => {
      const response = await fetch('/api/user/weekly-progress');
      if (!response.ok) throw new Error('Failed to fetch progress');
      return response.json();
    },
    enabled: !!user
  });

  const getGreeting = () => {
    const hour = new Date().getHours();
    if (hour < 12) return 'Good morning';
    if (hour < 17) return 'Good afternoon';
    return 'Good evening';
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-white">
        <div className="px-6 pt-8 pb-20">
          <div className="animate-pulse space-y-6">
            <div className="h-8 bg-gray-200 rounded w-3/4"></div>
            <div className="h-4 bg-gray-200 rounded w-1/2"></div>
            <div className="bg-gray-100 rounded-2xl p-6 h-32"></div>
            <div className="bg-gray-100 rounded-2xl p-6 h-48"></div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-white">
      <div className="px-6 pt-8 pb-20">
        {/* Greeting & Current Activity */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3 }}
          className="mb-8"
        >
          <div className="flex items-center justify-between mb-4">
            <div>
              <h1 className="text-2xl font-bold text-gray-900">
                {getGreeting()}, {user?.user?.telegramUsername || user?.user?.firstName || user?.user?.username || 'there'}!
              </h1>
              <p className="text-gray-600 text-sm mt-1">
                {currentActivity ? 'Continue your growth journey' : 'Ready to start your growth journey?'}
              </p>
            </div>
            <div className="w-12 h-12 bg-gradient-to-br from-purple-500 to-blue-500 rounded-2xl flex items-center justify-center">
              <Target size={20} className="text-white" />
            </div>
          </div>
        </motion.div>

        {/* Current Activity */}
        {currentActivity ? (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1, duration: 0.3 }}
            className="bg-[#f20789] rounded-2xl p-6 mb-6 text-white cursor-pointer hover:bg-[#d1066f] transition-colors"
            onClick={() => {
              // Navigate to the appropriate detail page based on activity type
              const activityType = currentActivity.activity?.type || 'activity';
              if (activityType === 'journey') {
                setLocation(`/journey/${currentActivity.activityId}`);
              } else if (activityType === 'challenge') {
                setLocation(`/challenge/${currentActivity.activityId}`);
              } else {
                setLocation('/milestone-tracker');
              }
            }}
          >
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-bold">Active Journey</h2>
              <div className="flex items-center gap-2">
                <span className="text-xs bg-white/20 px-2 py-1 rounded-full">
                  {currentActivity.status === 'active' ? 'In Progress' : 'Started'}
                </span>
                <ArrowRight size={16} />
              </div>
            </div>
            
            <div className="mb-4">
              <h3 className="font-semibold text-lg mb-2">{currentActivity.activity?.title}</h3>
              <p className="text-white/90 text-sm line-clamp-2">{currentActivity.activity?.description}</p>
            </div>
            
            <div className="flex items-center justify-between">
              <div className="text-sm">
                <span className="text-white/80">Progress: </span>
                <span className="font-semibold">{currentActivity.progressPercentage || 0}%</span>
              </div>
              <div className="text-sm">
                <span className="text-white/80">Milestones: </span>
                <span className="font-semibold">
                  {currentActivity.completedMilestones || 0}/{currentActivity.totalMilestones || 0}
                </span>
              </div>
            </div>
            
            {/* Progress Bar */}
            <div className="mt-4">
              <div className="w-full bg-white/20 rounded-full h-2">
                <div 
                  className="bg-white h-2 rounded-full transition-all duration-300"
                  style={{ width: `${currentActivity.progressPercentage || 0}%` }}
                />
              </div>
            </div>
          </motion.div>
        ) : (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1, duration: 0.3 }}
            className="bg-gray-50 rounded-2xl p-6 mb-6 text-center"
          >
            <div className="w-16 h-16 bg-gray-200 rounded-2xl flex items-center justify-center mx-auto mb-4">
              <Zap size={24} className="text-gray-400" />
            </div>
            <h3 className="text-lg font-semibold text-gray-900 mb-2">No Active Activity</h3>
            <p className="text-gray-600 text-sm mb-4">
              Start your personal development journey by selecting an activity
            </p>
            <Button 
              className="bg-[#f20789] hover:bg-[#d1066f] text-white"
              onClick={() => setLocation('/xp-challenges')}
            >
              Browse Activities
            </Button>
          </motion.div>
        )}

        {/* Weekly Progress */}
        {userProgress && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2, duration: 0.3 }}
            className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100 mb-6"
          >
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-bold text-gray-900">Weekly Progress</h3>
              <Button 
                variant="ghost" 
                size="sm" 
                className="text-[#f20789]"
                onClick={() => setLocation('/insights')}
              >
                View Details
              </Button>
            </div>

            <div className="grid grid-cols-2 gap-6">
              <div>
                <div className="flex items-center space-x-2 mb-2">
                  <div className="w-3 h-3 bg-[#f20789] rounded-full"></div>
                  <span className="text-sm font-medium text-gray-700">Total XP</span>
                </div>
                <p className="text-2xl font-bold text-gray-900">{userProgress.totalXP || 0}</p>
                <p className="text-xs text-gray-500">XP earned this week</p>
              </div>
              
              <div>
                <div className="flex items-center space-x-2 mb-2">
                  <div className="w-3 h-3 bg-blue-500 rounded-full"></div>
                  <span className="text-sm font-medium text-gray-700">Milestones</span>
                </div>
                <p className="text-2xl font-bold text-gray-900">{userProgress.completedMilestones || 0}</p>
                <p className="text-xs text-gray-500">completed this week</p>
              </div>
            </div>
          </motion.div>
        )}

        {/* Quick Actions */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3, duration: 0.3 }}
          className="mb-6"
        >
          <h3 className="text-lg font-bold text-gray-900 mb-4">Quick Actions</h3>

          <div className="grid grid-cols-2 gap-4">
            <Button 
              variant="outline" 
              className="h-20 flex flex-col items-center justify-center space-y-2 hover:border-[#f20789]"
              onClick={() => setLocation('/achievements')}
            >
              <Trophy size={24} className="text-[#f20789]" />
              <span className="text-sm font-medium">View Achievements</span>
            </Button>
            
            <Button 
              variant="outline" 
              className="h-20 flex flex-col items-center justify-center space-y-2 hover:border-[#f20789]"
              onClick={() => setLocation('/accountability-partner')}
            >
              <Users size={24} className="text-[#f20789]" />
              <span className="text-sm font-medium">Find Partner</span>
            </Button>
            
            <Button 
              variant="outline" 
              className="h-20 flex flex-col items-center justify-center space-y-2 hover:border-[#f20789]"
              onClick={() => setLocation('/xp-challenges')}
            >
              <BookOpen size={24} className="text-[#f20789]" />
              <span className="text-sm font-medium">Browse Activities</span>
            </Button>
            
            <Button 
              variant="outline" 
              className="h-20 flex flex-col items-center justify-center space-y-2 hover:border-[#f20789]"
              onClick={() => setLocation('/insights')}
            >
              <TrendingUp size={24} className="text-[#f20789]" />
              <span className="text-sm font-medium">Progress Insights</span>
            </Button>
          </div>
        </motion.div>

        {/* Next Steps */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4, duration: 0.3 }}
          className="bg-gradient-to-r from-blue-50 to-purple-50 rounded-2xl p-6"
        >
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-lg font-bold text-gray-900 mb-2">Ready for the next step?</h3>
              <p className="text-gray-600 text-sm">
                {userActivity 
                  ? 'Continue with your current activity or explore new challenges'
                  : 'Start your journey with a personalized activity tailored to your goals'
                }
              </p>
            </div>
            <Button 
              className="bg-[#f20789] hover:bg-[#d1066f] text-white"
              onClick={() => setLocation(userActivity ? '/milestones' : '/activity-selection')}
            >
              <span className="mr-2">{userActivity ? 'Continue' : 'Get Started'}</span>
              <ArrowRight size={16} />
            </Button>
          </div>
        </motion.div>
      </div>
    </div>
  );
}