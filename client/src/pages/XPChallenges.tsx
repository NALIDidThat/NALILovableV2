import { useState } from 'react';
import { motion } from 'framer-motion';
import { useQuery } from '@tanstack/react-query';
import { useLocation } from 'wouter';
import { 
  Zap, 
  Target, 
  Clock, 
  Trophy, 
  Plus,
  BookOpen,
  Calendar,
  GraduationCap,
  Heart
} from 'lucide-react';
import { Button } from '@/components/ui/button';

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
      const response = await fetch('/api/user-activity', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ activityId })
      });
      if (!response.ok) throw new Error('Failed to start activity');
      setLocation('/dashboard');
    } catch (error) {
      console.error('Failed to start activity:', error);
    }
  };

  const getFilteredActivities = () => {
    if (!availableActivities) return [];
    return availableActivities.filter((activity: any) => {
      if (selectedCategory !== 'all' && activity.focusArea !== selectedCategory) return false;
      return true;
    });
  };

  const filteredActivities = getFilteredActivities();

  const categories = [
    { id: 'all', name: 'All', icon: Target },
    { id: 'Goal Achievement', name: 'Goals', icon: Target },
    { id: 'Skill Development', name: 'Skills', icon: BookOpen },
    { id: 'Habit Formation', name: 'Habits', icon: Calendar },
    { id: 'Learning', name: 'Learning', icon: GraduationCap },
    { id: 'Wellness', name: 'Wellness', icon: Heart }
  ];

  const getFocusAreaColor = (focusArea: string) => {
    switch (focusArea) {
      case 'Goal Achievement': return 'bg-blue-100 text-blue-700 border-blue-200';
      case 'Skill Development': return 'bg-green-100 text-green-700 border-green-200';
      case 'Habit Formation': return 'bg-purple-100 text-purple-700 border-purple-200';
      case 'Learning': return 'bg-orange-100 text-orange-700 border-orange-200';
      case 'Wellness': return 'bg-pink-100 text-pink-700 border-pink-200';
      default: return 'bg-gray-100 text-gray-700 border-gray-200';
    }
  };

  const getFocusAreaIcon = (focusArea: string) => {
    switch (focusArea) {
      case 'Goal Achievement': return <Target size={16} className="text-blue-600" />;
      case 'Skill Development': return <BookOpen size={16} className="text-green-600" />;
      case 'Habit Formation': return <Calendar size={16} className="text-purple-600" />;
      case 'Learning': return <GraduationCap size={16} className="text-orange-600" />;
      case 'Wellness': return <Heart size={16} className="text-pink-600" />;
      default: return <Target size={16} className="text-gray-600" />;
    }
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
              <p className="text-gray-600 text-sm mt-1">Explore activities to start your growth journey</p>
            </div>
            <div className="w-12 h-12 bg-gradient-to-br from-yellow-400 to-orange-500 rounded-2xl flex items-center justify-center">
              <Zap size={20} className="text-white" />
            </div>
          </div>
        </motion.div>

        {/* Current Activity Section */}
        {userActivity && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1, duration: 0.3 }}
            className="bg-white rounded-2xl p-6 mb-6 shadow-sm border border-gray-100"
          >
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-bold text-gray-900">Current Activity</h2>
              <Button 
                variant="ghost" 
                size="sm"
                onClick={() => setLocation('/dashboard')}
              >
                View Details
              </Button>
            </div>

            <div className="bg-[#f20789] rounded-2xl p-4 text-white">
              <div className="flex items-start justify-between mb-3">
                <div className="flex-1">
                  <h3 className="font-semibold text-lg mb-1">{userActivity.activity?.title}</h3>
                  <p className="text-white/90 text-sm">{userActivity.activity?.description}</p>
                </div>
                <div className="flex items-center space-x-1 bg-white/20 rounded-full px-2 py-1">
                  {getFocusAreaIcon(userActivity.activity?.focusArea)}
                  <span className="text-xs font-medium ml-1">{userActivity.activity?.focusArea}</span>
                </div>
              </div>
              
              <div className="flex items-center justify-between">
                <div className="text-sm">
                  <span className="text-white/80">Progress: </span>
                  <span className="font-semibold">{userActivity.progress || 0}%</span>
                </div>
                <div className="text-sm">
                  <span className="text-white/80">XP Earned: </span>
                  <span className="font-semibold">{userActivity.xpEarned || 0}</span>
                </div>
              </div>
            </div>
          </motion.div>
        )}

        {/* Category Filter */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2, duration: 0.3 }}
          className="mb-6"
        >
          <div className="flex items-center space-x-2 overflow-x-auto pb-2">
            {categories.map((category) => {
              const Icon = category.icon;
              const isActive = selectedCategory === category.id;
              
              return (
                <button
                  key={category.id}
                  onClick={() => setSelectedCategory(category.id)}
                  className={`flex items-center space-x-2 px-4 py-2 rounded-2xl transition-all whitespace-nowrap ${
                    isActive 
                      ? 'bg-[#f20789] text-white' 
                      : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                  }`}
                >
                  <Icon size={16} />
                  <span className="text-sm font-medium">{category.name}</span>
                </button>
              );
            })}
          </div>
        </motion.div>

        {/* Available Activities */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3, duration: 0.3 }}
          className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100"
        >
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-bold text-gray-900">
              {!userActivity ? 'Start Your Journey' : 'Available Activities'} 
              ({filteredActivities.length})
            </h2>
            {!userActivity && (
              <Button 
                variant="ghost" 
                size="sm"
                onClick={() => setLocation('/activity-selection')}
              >
                Browse All
              </Button>
            )}
          </div>

          {filteredActivities.length === 0 ? (
            <div className="text-center py-8">
              <div className="w-16 h-16 bg-gray-100 rounded-2xl flex items-center justify-center mx-auto mb-4">
                <Plus size={24} className="text-gray-400" />
              </div>
              <h3 className="text-lg font-semibold text-gray-900 mb-2">No Activities Available</h3>
              <p className="text-gray-600 text-sm mb-4">
                {!userActivity 
                  ? 'Get started by creating your first personalized activity'
                  : 'Complete your current activity to unlock more challenges'
                }
              </p>
              <Button 
                onClick={() => setLocation('/activity-selection')}
                className="bg-[#f20789] hover:bg-[#d1066f] text-white"
              >
                Create Activity
              </Button>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-4">
              {filteredActivities.slice(0, 6).map((activity: any) => (
                <motion.div
                  key={activity.id}
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ duration: 0.3 }}
                  className="bg-gray-50 rounded-2xl p-4 border border-gray-100 hover:border-[#f20789] transition-all cursor-pointer"
                  onClick={() => !userActivity && handleStartActivity(activity.id)}
                >
                  <div className="flex items-start justify-between mb-3">
                    <div className="flex-1">
                      <h3 className="font-semibold text-gray-900 mb-1">{activity.title}</h3>
                      <p className="text-gray-600 text-sm line-clamp-2">{activity.description}</p>
                    </div>
                    <div className={`px-2 py-1 rounded-full text-xs font-medium border ${getFocusAreaColor(activity.focusArea)}`}>
                      {activity.focusArea}
                    </div>
                  </div>
                  
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-4 text-xs text-gray-500">
                      <div className="flex items-center space-x-1">
                        <Trophy size={12} />
                        <span>{activity.totalMilestones} milestones</span>
                      </div>
                      <div className="flex items-center space-x-1">
                        <Clock size={12} />
                        <span>{activity.estimatedDuration} days</span>
                      </div>
                    </div>
                    
                    {!userActivity && (
                      <Button
                        size="sm"
                        className="bg-[#f20789] hover:bg-[#d1066f] text-white h-8 px-3 text-xs"
                        onClick={(e) => {
                          e.stopPropagation();
                          handleStartActivity(activity.id);
                        }}
                      >
                        Start
                      </Button>
                    )}
                  </div>
                </motion.div>
              ))}
            </div>
          )}
        </motion.div>
      </div>
    </div>
  );
}