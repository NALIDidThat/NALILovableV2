import { motion } from "framer-motion";
import { useQuery } from "@tanstack/react-query";
import { Home, TrendingUp, Users, User, Target, Calendar, Bell, Settings } from "lucide-react";
import MilestoneTimeline from "@/components/MilestoneTimeline";
import ProgressCard from "@/components/ProgressCard";
import PageHeader from "@/components/PageHeader";
import { useLocation } from "wouter";
import { useEffect } from "react";

export default function Dashboard() {
  const [, setLocation] = useLocation();

  const userId = localStorage.getItem('nali_user_id');

  useEffect(() => {
    if (!userId) {
      setLocation('/');
    }
  }, [userId, setLocation]);

  const { data: userActivity, isLoading } = useQuery({
    queryKey: [`/api/user-activity/user/${userId}`],
    enabled: !!userId,
    queryFn: async () => {
      const res = await fetch(`/api/user-activity/user/${userId}`, {
        credentials: 'include'
      });
      if (!res.ok) {
        if (res.status === 404) {
          return null;
        }
        throw new Error('Failed to fetch user activity');
      }
      return res.json();
    },
  });

  const { data: userData } = useQuery({
    queryKey: [`/api/users/${userId}`],
    enabled: !!userId,
  });

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-nali-primary"></div>
      </div>
    );
  }

  if (!userActivity) {
    return (
      <div className="min-h-screen flex items-center justify-center p-6">
        <div className="text-center">
          <h2 className="text-xl font-semibold text-gray-900 mb-2">No Active Activity</h2>
          <p className="text-gray-600 mb-4">Choose your first activity to get started.</p>
          <button
            onClick={() => setLocation('/activity-selection')}
            className="bg-nali-primary text-white px-6 py-3 rounded-xl font-semibold hover:bg-nali-primary/90 transition-colors"
          >
            Choose Activity
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-white">
      {/* Activity Overview Header */}
      <div className="bg-gradient-to-r from-nali-primary to-nali-secondary text-white p-6">
        <div className="max-w-md mx-auto">
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-center mb-6"
          >
            <h1 className="text-2xl font-bold mb-2">{userActivity?.activity?.title}</h1>
            <p className="text-white/90 text-sm">{userActivity?.activity?.description}</p>
          </motion.div>

          {/* Progress Overview */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="bg-white/20 backdrop-blur-sm rounded-xl p-4 mb-4"
          >
            <div className="flex items-center justify-between mb-3">
              <span className="text-sm font-medium">Progress</span>
              <span className="text-sm">{userActivity?.progress?.completedMilestones} / {userActivity?.progress?.totalMilestones}</span>
            </div>
            <div className="w-full bg-white/20 rounded-full h-2 mb-3">
              <div 
                className="bg-white rounded-full h-2 transition-all duration-500"
                style={{ width: `${userActivity?.progress?.completionPercentage || 0}%` }}
              ></div>
            </div>
            <div className="flex justify-between text-xs text-white/80">
              <span>Started {new Date(userActivity?.startDate).toLocaleDateString()}</span>
              <span>{userActivity?.progress?.completionPercentage || 0}% Complete</span>
            </div>
          </motion.div>

          {/* Quick Stats */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
            className="grid grid-cols-2 gap-3"
          >
            <div className="bg-white/20 backdrop-blur-sm rounded-lg p-3 text-center">
              <div className="text-lg font-bold">{userActivity?.progress?.currentStreak || 0}</div>
              <div className="text-xs text-white/80">Day Streak</div>
            </div>
            <div className="bg-white/20 backdrop-blur-sm rounded-lg p-3 text-center">
              <div className="text-lg font-bold">{userActivity?.progress?.weeklyCompletedCount || 0}</div>
              <div className="text-xs text-white/80">This Week</div>
            </div>
          </motion.div>
        </div>
      </div>

      {/* Main Dashboard Content */}
      <div className="p-6">
        <div className="max-w-md mx-auto">
          {/* Progress Cards */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4 }}
            className="grid grid-cols-2 gap-4 mb-6"
          >
            <ProgressCard 
              value={userActivity?.progress?.completionPercentage?.toString() + '%' || '0%'}
              label="Completed"
              color="blue"
            />
            <ProgressCard 
              value={userActivity?.progress?.currentStreak?.toString() || '0'}
              label="Streak"
              color="green"
            />
          </motion.div>

          {/* Current Activity Status */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.5 }}
            className="bg-gray-50 rounded-xl p-4 mb-6"
          >
            <div className="flex items-center space-x-3 mb-3">
              <Target className="text-nali-primary" size={24} />
              <div>
                <h3 className="font-semibold text-gray-900">Today's Focus</h3>
                <p className="text-sm text-gray-600">Keep building your momentum</p>
              </div>
            </div>
            
            <div className="flex justify-between items-center">
              <span className="text-sm text-gray-600">Next milestone</span>
              <span className="text-sm font-medium text-nali-primary">
                Day {(userActivity?.progress?.completedMilestones || 0) + 1}
              </span>
            </div>
          </motion.div>

          {/* Action Buttons */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.6 }}
            className="space-y-3"
          >
            <button
              onClick={() => setLocation('/activity-assignment')}
              className="w-full bg-nali-primary text-white p-4 rounded-xl font-semibold hover:bg-nali-primary/90 transition-colors flex items-center justify-center space-x-2"
            >
              <Calendar size={20} />
              <span>View Activity Details</span>
            </button>
            
            <button
              onClick={() => setLocation('/profile')}
              className="w-full border border-gray-200 text-gray-700 p-4 rounded-xl font-semibold hover:bg-gray-50 transition-colors flex items-center justify-center space-x-2"
            >
              <User size={20} />
              <span>View Profile</span>
            </button>
          </motion.div>
        </div>
      </div>
      
      {/* Bottom Navigation */}
      <BottomNavigation />
    </div>
  );
}