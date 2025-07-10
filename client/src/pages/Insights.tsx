import { motion } from "framer-motion";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { 
  User, Target, Clock, MapPin, Brain, Trophy, 
  TrendingUp, Lightbulb, CheckCircle, ArrowRight,
  Users, Calendar, Star, Settings
} from "lucide-react";
import { useQuery } from "@tanstack/react-query";
import { useLocation } from "wouter";
import XPRankingSystem from '@/components/XPRankingSystem';

import { triggerHapticFeedback } from "@/lib/telegram";

export default function Insights() {
  const [, setLocation] = useLocation();
  const userId = localStorage.getItem('nali_user_id');

  // Get user insights data
  const { data: insights, isLoading } = useQuery({
    queryKey: [`/api/users/${userId}/insights`],
    enabled: !!userId
  });

  // Get current user data
  const { data: userData } = useQuery({
    queryKey: [`/api/users/${userId}`],
    enabled: !!userId
  });

  // Get user's current activity and progress
  const { data: userActivity } = useQuery({
    queryKey: [`/api/user-activities/user/${userId}`],
    enabled: !!userId
  });

  // Get user's achievements
  const { data: userAchievements } = useQuery({
    queryKey: [`/api/users/${userId}/achievements`],
    enabled: !!userId
  });

  // Get user's weekly progress
  const { data: weeklyProgress } = useQuery({
    queryKey: [`/api/user/weekly-progress`],
    enabled: !!userId
  });

  const user = userData;
  
  if (isLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-50 to-blue-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Generating your personalized insights...</p>
        </div>
      </div>
    );
  }

  const handleActionClick = (actionType: string) => {
    triggerHapticFeedback('light');
    
    switch (actionType) {
      case 'partnership':
        setLocation('/accountability-partner');
        break;
      case 'productivity':
        setLocation('/activity-selection');
        break;
      case 'time-management':
        setLocation('/activity-selection');
        break;
      default:
        setLocation('/activity-selection');
    }
  };

  // Calculate comprehensive metrics with unified XP calculation
  const calculateTotalXPFromSources = () => {
    let totalCalculated = 0;
    
    // Add XP from completed milestones
    if (userActivity?.milestones) {
      const completedMilestones = userActivity.milestones.filter((milestone: any) => milestone.status === 'completed');
      totalCalculated += completedMilestones.reduce((sum: number, milestone: any) => sum + (milestone.xpReward || 0), 0);
    }
    
    // Add XP from achievements
    if (userAchievements && (userAchievements as any)?.userAchievements) {
      const unlockedAchievements = (userAchievements as any).userAchievements.filter((achievement: any) => achievement.claimed);
      totalCalculated += unlockedAchievements.reduce((sum: number, achievement: any) => sum + (achievement.xpReward || 0), 0);
    }
    
    return totalCalculated;
  };

  const storedXP = (user as any)?.naliXP || 0;
  const calculatedXP = calculateTotalXPFromSources();
  const totalXP = Math.max(storedXP, calculatedXP);
  const currentLevel = (user as any)?.level || 1;
  const currentStreak = (user as any)?.currentStreak || 0;
  const completedMilestones = (userActivity as any)?.milestones?.filter((m: any) => m.status === 'completed').length || 0;
  const totalMilestones = (userActivity as any)?.milestones?.length || 0;
  const completionRate = totalMilestones > 0 ? Math.round((completedMilestones / totalMilestones) * 100) : 0;
  const userAchievementsArray = (userAchievements as any)?.userAchievements || [];
  const earnedAchievements = Array.isArray(userAchievementsArray) ? userAchievementsArray.filter((a: any) => a.claimed).length : 0;
  const totalAchievements = Array.isArray(userAchievementsArray) ? userAchievementsArray.length : 0;
  const activityProgress = (userActivity as any)?.progress || 0;
  const weeklyXP = (weeklyProgress as any)?.totalXP || 0;
  const weeklyMilestones = (weeklyProgress as any)?.completedMilestones || 0;

  if (isLoading) {
    return (
      <div className="min-h-screen bg-white">
        <div className="p-6 flex justify-center items-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-500"></div>
        </div>
      </div>
    );
  }

  if (!userId) {
    return (
      <div className="min-h-screen bg-white flex flex-col items-center justify-center p-6">
        <div className="text-center max-w-md mx-auto">
          <Brain className="w-16 h-16 text-gray-400 mx-auto mb-6" />
          <h2 className="text-2xl font-bold text-gray-900 mb-4">Sign in to view insights</h2>
          <p className="text-gray-600 mb-8">Your personalized metrics and progress insights are waiting for you.</p>
          <Button 
            onClick={() => setLocation('/auth')}
            className="bg-gradient-to-r from-blue-500 to-purple-500 hover:from-blue-600 hover:to-purple-600 text-white border-0 w-full"
          >
            Sign In
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-blue-50">
      <div className="p-4 space-y-6 max-w-6xl mx-auto">
        {/* Header Section */}
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">Personal Insights</h1>
          <p className="text-gray-600">Track your progress and discover personalized growth recommendations</p>
        </div>

        {/* Comprehensive Metrics Dashboard */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
        >
          <Card className="bg-white shadow-lg border-0 overflow-hidden mb-6">
            <div className="bg-gradient-to-r from-purple-500 to-pink-500 p-6 text-white">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-white/20 rounded-lg">
                  <Trophy size={24} />
                </div>
                <div>
                  <h2 className="text-xl font-semibold">Your Progress Metrics</h2>
                  <p className="text-purple-100">Complete overview of your achievements and growth</p>
                </div>
              </div>
            </div>
            <CardContent className="p-6">
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
                {/* Total XP */}
                <div className="text-center p-4 bg-gradient-to-br from-yellow-50 to-orange-50 rounded-lg border border-yellow-100">
                  <div className="flex items-center justify-center mb-2">
                    <Trophy className="w-8 h-8 text-yellow-600" />
                  </div>
                  <p className="text-2xl font-bold text-yellow-700">{totalXP}</p>
                  <p className="text-sm text-gray-600">Total XP</p>
                </div>

                {/* Current Level */}
                <div className="text-center p-4 bg-gradient-to-br from-blue-50 to-indigo-50 rounded-lg border border-blue-100">
                  <div className="flex items-center justify-center mb-2">
                    <Star className="w-8 h-8 text-blue-600" />
                  </div>
                  <p className="text-2xl font-bold text-blue-700">{currentLevel}</p>
                  <p className="text-sm text-gray-600">Current Level</p>
                </div>

                {/* Current Streak */}
                <div className="text-center p-4 bg-gradient-to-br from-green-50 to-emerald-50 rounded-lg border border-green-100">
                  <div className="flex items-center justify-center mb-2">
                    <Calendar className="w-8 h-8 text-green-600" />
                  </div>
                  <p className="text-2xl font-bold text-green-700">{currentStreak}</p>
                  <p className="text-sm text-gray-600">Day Streak</p>
                </div>

                {/* Achievements */}
                <div className="text-center p-4 bg-gradient-to-br from-purple-50 to-pink-50 rounded-lg border border-purple-100">
                  <div className="flex items-center justify-center mb-2">
                    <CheckCircle className="w-8 h-8 text-purple-600" />
                  </div>
                  <p className="text-2xl font-bold text-purple-700">{earnedAchievements}</p>
                  <p className="text-sm text-gray-600">Achievements</p>
                </div>
              </div>

              {/* Activity Progress Section */}
              {userActivity && (
                <div className="mb-6">
                  <h3 className="text-lg font-semibold text-gray-900 mb-4">Current Activity Progress</h3>
                  <div className="bg-gray-50 rounded-lg p-4">
                    <div className="flex items-center justify-between mb-2">
                      <span className="font-medium text-gray-900">{(userActivity as any)?.activity?.title || 'Current Activity'}</span>
                      <span className="text-sm font-medium text-gray-600">{activityProgress}%</span>
                    </div>
                    <Progress value={activityProgress} className="mb-3" />
                    <div className="grid grid-cols-2 gap-4 text-sm">
                      <div className="flex items-center gap-2">
                        <CheckCircle className="w-4 h-4 text-green-500" />
                        <span className="text-gray-600">{completedMilestones} of {totalMilestones} milestones</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <Target className="w-4 h-4 text-blue-500" />
                        <span className="text-gray-600">{completionRate}% completion rate</span>
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* Weekly Progress Section */}
              <div className="mb-6">
                <h3 className="text-lg font-semibold text-gray-900 mb-4">This Week's Performance</h3>
                <div className="grid grid-cols-2 gap-4">
                  <div className="bg-gradient-to-r from-blue-50 to-indigo-50 rounded-lg p-4 border border-blue-100">
                    <div className="flex items-center gap-3">
                      <div className="p-2 bg-blue-100 rounded-lg">
                        <TrendingUp className="w-5 h-5 text-blue-600" />
                      </div>
                      <div>
                        <p className="text-xl font-bold text-blue-700">{weeklyXP}</p>
                        <p className="text-sm text-gray-600">XP This Week</p>
                      </div>
                    </div>
                  </div>
                  <div className="bg-gradient-to-r from-green-50 to-emerald-50 rounded-lg p-4 border border-green-100">
                    <div className="flex items-center gap-3">
                      <div className="p-2 bg-green-100 rounded-lg">
                        <Target className="w-5 h-5 text-green-600" />
                      </div>
                      <div>
                        <p className="text-xl font-bold text-green-700">{weeklyMilestones}</p>
                        <p className="text-sm text-gray-600">Milestones Completed</p>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Engagement Metrics */}
              <div>
                <h3 className="text-lg font-semibold text-gray-900 mb-4">Engagement Metrics</h3>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div className="bg-gray-50 rounded-lg p-4">
                    <div className="flex items-center gap-3 mb-2">
                      <Users className="w-5 h-5 text-gray-600" />
                      <span className="font-medium text-gray-900">Partnership</span>
                    </div>
                    <p className="text-lg font-bold text-gray-700">
                      {(user as any)?.accountabilityPartnerId ? 'Active' : 'None'}
                    </p>
                    <p className="text-sm text-gray-500">Accountability partner status</p>
                  </div>
                  <div className="bg-gray-50 rounded-lg p-4">
                    <div className="flex items-center gap-3 mb-2">
                      <Clock className="w-5 h-5 text-gray-600" />
                      <span className="font-medium text-gray-900">Activity</span>
                    </div>
                    <p className="text-lg font-bold text-gray-700">
                      {userActivity ? 'In Progress' : 'None'}
                    </p>
                    <p className="text-sm text-gray-500">Current activity status</p>
                  </div>
                  <div className="bg-gray-50 rounded-lg p-4">
                    <div className="flex items-center gap-3 mb-2">
                      <Brain className="w-5 h-5 text-gray-600" />
                      <span className="font-medium text-gray-900">Profile</span>
                    </div>
                    <p className="text-lg font-bold text-gray-700">
                      {(user as any)?.hasCompletedOnboarding ? 'Complete' : 'Incomplete'}
                    </p>
                    <p className="text-sm text-gray-500">Profile completion status</p>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </motion.div>

        {/* Personal Profile Summary */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
        >
          <Card className="bg-white shadow-lg border-0 overflow-hidden">
            <div className="bg-gradient-to-r from-blue-500 to-purple-500 p-6 text-white">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-white/20 rounded-lg">
                  <User size={24} />
                </div>
                <div>
                  <h2 className="text-xl font-semibold">Your Profile Overview</h2>
                  <p className="text-blue-100">Personal development insights tailored for you</p>
                </div>
              </div>
            </div>
            <CardContent className="p-4 sm:p-6">
              {user ? (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6">
                  <motion.div 
                    className="space-y-3 sm:space-y-4"
                    whileHover={{ scale: 1.02 }}
                    transition={{ type: "spring", stiffness: 300, damping: 20 }}
                  >
                    <div className="flex items-center gap-2 mb-3 sm:mb-4">
                      <div className="p-1.5 sm:p-2 bg-blue-50 rounded-lg">
                        <User size={16} className="text-blue-600" />
                      </div>
                      <h3 className="font-semibold text-gray-900 text-sm sm:text-base">Basic Info</h3>
                    </div>
                    <div className="space-y-2.5 sm:space-y-3">
                      <div className="flex items-center gap-2.5 sm:gap-3 p-2.5 sm:p-3 bg-gray-50/50 rounded-xl hover:bg-gray-50 transition-colors">
                        <div className="p-1.5 sm:p-2 bg-blue-100 rounded-lg flex-shrink-0">
                          <Badge variant="outline" className="bg-blue-100 text-blue-700 border-blue-200 text-xs sm:text-sm px-2 py-0.5">
                            {(user as any)?.userType || 'Professional'}
                          </Badge>
                        </div>
                        <div className="min-w-0 flex-1">
                          <span className="text-xs text-gray-500 block">Role</span>
                          <span className="text-sm sm:text-base text-gray-800 font-medium">Professional</span>
                        </div>
                      </div>
                      
                      <div className="flex items-center gap-2.5 sm:gap-3 p-2.5 sm:p-3 bg-gray-50/50 rounded-xl hover:bg-gray-50 transition-colors">
                        <div className="p-1.5 sm:p-2 bg-gray-100 rounded-lg flex-shrink-0">
                          <MapPin size={14} className="text-gray-600" />
                        </div>
                        <div className="min-w-0 flex-1">
                          <span className="text-xs text-gray-500 block">Location</span>
                          <span className="text-sm sm:text-base text-gray-800 font-medium truncate">{(user as any)?.location || 'Location not set'}</span>
                        </div>
                      </div>
                    </div>
                  </motion.div>
                  
                  <motion.div 
                    className="space-y-3 sm:space-y-4"
                    whileHover={{ scale: 1.02 }}
                    transition={{ type: "spring", stiffness: 300, damping: 20 }}
                  >
                    <div className="flex items-center gap-2 mb-3 sm:mb-4">
                      <div className="p-1.5 sm:p-2 bg-purple-50 rounded-lg">
                        <Settings size={16} className="text-purple-600" />
                      </div>
                      <h3 className="font-semibold text-gray-900 text-sm sm:text-base">Preferences</h3>
                    </div>
                    <div className="space-y-2.5 sm:space-y-3">
                      <div className="flex items-center gap-2.5 sm:gap-3 p-2.5 sm:p-3 bg-purple-50/50 rounded-xl hover:bg-purple-50 transition-colors">
                        <div className="p-1.5 sm:p-2 bg-purple-100 rounded-lg flex-shrink-0">
                          <Clock size={14} className="text-purple-600" />
                        </div>
                        <div className="min-w-0 flex-1">
                          <span className="text-xs text-gray-500 block">Schedule</span>
                          <span className="text-sm sm:text-base text-gray-800 font-medium capitalize">{(user as any)?.preferredTime || 'flexible'} person</span>
                        </div>
                      </div>
                      
                      <div className="flex items-center gap-2.5 sm:gap-3 p-2.5 sm:p-3 bg-purple-50/50 rounded-xl hover:bg-purple-50 transition-colors">
                        <div className="p-1.5 sm:p-2 bg-green-100 rounded-lg flex-shrink-0">
                          <Brain size={14} className="text-green-600" />
                        </div>
                        <div className="min-w-0 flex-1">
                          <span className="text-xs text-gray-500 block">Style</span>
                          <span className="text-sm sm:text-base text-gray-800 font-medium capitalize">{(user as any)?.motivationStyle?.replace('-', ' ') || 'self-driven'}</span>
                        </div>
                      </div>
                    </div>
                  </motion.div>
                  
                  <motion.div 
                    className="space-y-3 sm:space-y-4 sm:col-span-2 lg:col-span-1"
                    whileHover={{ scale: 1.02 }}
                    transition={{ type: "spring", stiffness: 300, damping: 20 }}
                  >
                    <div className="flex items-center gap-2 mb-3 sm:mb-4">
                      <div className="p-1.5 sm:p-2 bg-orange-50 rounded-lg">
                        <Target size={16} className="text-orange-600" />
                      </div>
                      <h3 className="font-semibold text-gray-900 text-sm sm:text-base">Goals</h3>
                    </div>
                    <div className="space-y-2.5 sm:space-y-3">
                      <div className="flex items-center gap-2.5 sm:gap-3 p-2.5 sm:p-3 bg-orange-50/50 rounded-xl hover:bg-orange-50 transition-colors">
                        <div className="p-1.5 sm:p-2 bg-orange-100 rounded-lg flex-shrink-0">
                          <TrendingUp size={14} className="text-orange-600" />
                        </div>
                        <div className="min-w-0 flex-1">
                          <span className="text-xs text-gray-500 block">Challenge</span>
                          <span className="text-sm sm:text-base text-gray-800 font-medium capitalize">{(user as any)?.challengeLevel || 'intermediate'} level</span>
                        </div>
                      </div>
                      
                      <div className="flex items-center gap-2.5 sm:gap-3 p-2.5 sm:p-3 bg-orange-50/50 rounded-xl hover:bg-orange-50 transition-colors">
                        <div className="p-1.5 sm:p-2 bg-indigo-100 rounded-lg flex-shrink-0">
                          <Calendar size={14} className="text-indigo-600" />
                        </div>
                        <div className="min-w-0 flex-1">
                          <span className="text-xs text-gray-500 block">Time</span>
                          <span className="text-sm sm:text-base text-gray-800 font-medium">{(user as any)?.availableTimePerDay || 30} min/day</span>
                        </div>
                      </div>
                    </div>
                  </motion.div>
                </div>
              ) : (
                <motion.div 
                  className="text-center py-6 sm:py-8"
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.2 }}
                >
                  <motion.div 
                    className="p-3 sm:p-4 bg-gradient-to-br from-blue-50 to-purple-50 rounded-full w-16 h-16 sm:w-20 sm:h-20 mx-auto mb-3 sm:mb-4 flex items-center justify-center"
                    whileHover={{ scale: 1.1, rotate: 5 }}
                    transition={{ type: "spring", stiffness: 300 }}
                  >
                    <User className="text-blue-500" size={24} />
                  </motion.div>
                  <h3 className="text-lg sm:text-xl font-semibold text-gray-900 mb-2">Complete Your Profile</h3>
                  <p className="text-gray-600 mb-4 sm:mb-6 text-sm sm:text-base max-w-sm mx-auto leading-relaxed">Get personalized insights and recommendations by completing your profile setup</p>
                  <motion.div
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                  >
                    <Button 
                      onClick={() => setLocation('/onboarding/welcome')}
                      className="bg-gradient-to-r from-blue-500 to-purple-500 hover:from-blue-600 hover:to-purple-600 shadow-lg hover:shadow-xl transition-all duration-200 px-6 py-2.5 text-sm sm:text-base"
                    >
                      <User size={16} className="mr-2" />
                      Complete Profile
                    </Button>
                  </motion.div>
                </motion.div>
              )}
            </CardContent>
          </Card>
        </motion.div>

        {/* Recommended Actions */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
        >
          <Card className="bg-white shadow-lg border-0 overflow-hidden">
            <div className="bg-gradient-to-r from-[#f20789] to-[#e91e63] p-6 text-white">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-white/20 rounded-lg">
                  <TrendingUp size={24} />
                </div>
                <div>
                  <h2 className="text-xl font-semibold">Recommended Actions</h2>
                  <p className="text-pink-100">Quick wins to enhance your profile and experience</p>
                </div>
              </div>
            </div>
            <CardContent className="p-4 sm:p-6">
              <div className="space-y-4 sm:space-y-6">
                {/* Profile Building Actions */}
                <div className="relative group">
                  <div className="absolute inset-0 bg-gradient-to-r from-[#f20789]/5 to-[#e91e63]/5 rounded-xl"></div>
                  <div className="relative p-4 sm:p-6 border border-pink-100 rounded-xl hover:shadow-md transition-all duration-200">
                    <div className="flex flex-col lg:flex-row lg:items-start lg:justify-between gap-4">
                      <div className="flex-1 min-w-0">
                        <div className="flex items-start gap-3 mb-4">
                          <div className="p-2.5 bg-[#f20789]/10 rounded-xl flex-shrink-0">
                            <User className="text-[#f20789]" size={22} />
                          </div>
                          <div className="flex-1 min-w-0">
                            <h3 className="text-lg sm:text-xl font-semibold text-gray-900 mb-2">Complete Your Profile</h3>
                            <Badge className="bg-[#f20789]/10 text-[#f20789] border-[#f20789]/20 hover:bg-[#f20789]/20 text-xs sm:text-sm">
                              High Impact
                            </Badge>
                          </div>
                        </div>
                        <p className="text-gray-600 leading-relaxed mb-4 text-sm sm:text-base">
                          Add your goals, preferences, and availability to unlock personalized recommendations and better partnership matching.
                        </p>
                        <div className="flex flex-wrap gap-2">
                          <span className="px-3 py-1.5 bg-gray-100 text-gray-700 rounded-full text-xs sm:text-sm font-medium">Goals</span>
                          <span className="px-3 py-1.5 bg-gray-100 text-gray-700 rounded-full text-xs sm:text-sm font-medium">Availability</span>
                          <span className="px-3 py-1.5 bg-gray-100 text-gray-700 rounded-full text-xs sm:text-sm font-medium">Preferences</span>
                        </div>
                      </div>
                      <Button 
                        onClick={() => setLocation('/profile')}
                        className="w-full lg:w-auto lg:min-w-[140px] bg-[#f20789] hover:bg-[#e91e63] text-white font-medium py-2.5 px-4 rounded-lg transition-colors duration-200"
                        size="default"
                      >
                        Update Profile
                        <ArrowRight size={16} className="ml-2 flex-shrink-0" />
                      </Button>
                    </div>
                  </div>
                </div>

                <div className="relative group">
                  <div className="absolute inset-0 bg-gradient-to-r from-blue-500/5 to-purple-500/5 rounded-xl"></div>
                  <div className="relative p-4 sm:p-6 border border-blue-100 rounded-xl hover:shadow-md transition-all duration-200">
                    <div className="flex flex-col lg:flex-row lg:items-start lg:justify-between gap-4">
                      <div className="flex-1 min-w-0">
                        <div className="flex items-start gap-3 mb-4">
                          <div className="p-2.5 bg-blue-500/10 rounded-xl flex-shrink-0">
                            <Target className="text-blue-600" size={22} />
                          </div>
                          <div className="flex-1 min-w-0">
                            <h3 className="text-lg sm:text-xl font-semibold text-gray-900 mb-2">Start Your First Journey</h3>
                            <Badge className="bg-blue-100 text-blue-700 border-blue-200 text-xs sm:text-sm">
                              Recommended
                            </Badge>
                          </div>
                        </div>
                        <p className="text-gray-600 leading-relaxed mb-4 text-sm sm:text-base">
                          Choose from personalized activities designed for your goals and experience level to begin building momentum.
                        </p>
                        <div className="flex flex-wrap gap-2">
                          <span className="px-3 py-1.5 bg-blue-50 text-blue-700 rounded-full text-xs sm:text-sm font-medium">Beginner Friendly</span>
                          <span className="px-3 py-1.5 bg-blue-50 text-blue-700 rounded-full text-xs sm:text-sm font-medium">5-15 min/day</span>
                        </div>
                      </div>
                      <Button 
                        onClick={() => setLocation('/explore')}
                        className="w-full lg:w-auto lg:min-w-[160px] bg-blue-600 hover:bg-blue-700 text-white font-medium py-2.5 px-4 rounded-lg transition-colors duration-200"
                        size="default"
                      >
                        Explore Activities
                        <ArrowRight size={16} className="ml-2 flex-shrink-0" />
                      </Button>
                    </div>
                  </div>
                </div>

                <div className="relative group">
                  <div className="absolute inset-0 bg-gradient-to-r from-emerald-500/5 to-teal-500/5 rounded-xl"></div>
                  <div className="relative p-4 sm:p-6 border border-emerald-100 rounded-xl hover:shadow-md transition-all duration-200">
                    <div className="flex flex-col lg:flex-row lg:items-start lg:justify-between gap-4">
                      <div className="flex-1 min-w-0">
                        <div className="flex items-start gap-3 mb-4">
                          <div className="p-2.5 bg-emerald-500/10 rounded-xl flex-shrink-0">
                            <Users className="text-emerald-600" size={22} />
                          </div>
                          <div className="flex-1 min-w-0">
                            <h3 className="text-lg sm:text-xl font-semibold text-gray-900 mb-2">Find an Accountability Partner</h3>
                            <Badge className="bg-emerald-100 text-emerald-700 border-emerald-200 text-xs sm:text-sm">
                              Social Support
                            </Badge>
                          </div>
                        </div>
                        <p className="text-gray-600 leading-relaxed mb-4 text-sm sm:text-base">
                          Connect with someone who shares similar goals to stay motivated and accountable on your journey together.
                        </p>
                        <div className="flex flex-wrap gap-2">
                          <span className="px-3 py-1.5 bg-emerald-50 text-emerald-700 rounded-full text-xs sm:text-sm font-medium">Peer Support</span>
                          <span className="px-3 py-1.5 bg-emerald-50 text-emerald-700 rounded-full text-xs sm:text-sm font-medium">Motivation</span>
                        </div>
                      </div>
                      <Button 
                        onClick={() => setLocation('/invite-partner')}
                        className="w-full lg:w-auto lg:min-w-[140px] bg-emerald-600 hover:bg-emerald-700 text-white font-medium py-2.5 px-4 rounded-lg transition-colors duration-200"
                        size="default"
                      >
                        Find Partner
                        <ArrowRight size={16} className="ml-2 flex-shrink-0" />
                      </Button>
                    </div>
                  </div>
                </div>

                {/* API-based recommendations if available */}
                {(insights as any)?.recommendedActions && (insights as any).recommendedActions.map((action: any, index: number) => (
                  <div 
                    key={`api-${index}`}
                    className="relative group"
                  >
                    <div className="absolute inset-0 bg-gradient-to-r from-orange-500/5 to-red-500/5 rounded-xl"></div>
                    <div className="relative p-4 sm:p-6 border border-orange-100 rounded-xl hover:shadow-md transition-all duration-200">
                      <div className="flex flex-col lg:flex-row lg:items-start lg:justify-between gap-4">
                        <div className="flex-1 min-w-0">
                          <div className="flex items-start gap-3 mb-4">
                            <div className="p-2.5 bg-orange-500/10 rounded-xl flex-shrink-0">
                              <Lightbulb className="text-orange-600" size={22} />
                            </div>
                            <div className="flex-1 min-w-0">
                              <h3 className="text-lg sm:text-xl font-semibold text-gray-900 mb-2">{action.title}</h3>
                              <Badge 
                                className={`text-xs sm:text-sm ${action.priority === 'high' 
                                  ? 'bg-red-100 text-red-700 border-red-200' 
                                  : 'bg-orange-100 text-orange-700 border-orange-200'
                                }`}
                              >
                                {action.priority} priority
                              </Badge>
                            </div>
                          </div>
                          <p className="text-gray-600 leading-relaxed text-sm sm:text-base">{action.description}</p>
                        </div>
                        <Button 
                          onClick={() => handleActionClick(action.type)}
                          className="w-full lg:w-auto lg:min-w-[120px] bg-orange-600 hover:bg-orange-700 text-white font-medium py-2.5 px-4 rounded-lg transition-colors duration-200"
                          size="default"
                        >
                          Take Action
                          <ArrowRight size={16} className="ml-2 flex-shrink-0" />
                        </Button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </motion.div>

        {/* Optimization Tips */}
        {(insights as any)?.optimizationTips && (insights as any).optimizationTips.length > 0 && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
          >
            <Card className="bg-white shadow-lg border-0 overflow-hidden">
              <div className="bg-gradient-to-r from-purple-500 to-pink-500 p-6 text-white">
                <div className="flex items-center gap-3">
                  <div className="p-2 bg-white/20 rounded-lg">
                    <Star size={24} />
                  </div>
                  <div>
                    <h2 className="text-xl font-semibold">Optimization Tips</h2>
                    <p className="text-purple-100">Level up your performance</p>
                  </div>
                </div>
              </div>
              <CardContent className="p-6">
                <div className="space-y-4">
                  {(insights as any).optimizationTips.map((tip: string, index: number) => (
                    <div key={index} className="flex items-start gap-3 p-3 bg-purple-50 rounded-lg">
                      <div className="p-1 bg-purple-200 rounded-full">
                        <Trophy className="text-purple-600" size={16} />
                      </div>
                      <p className="text-gray-700 leading-relaxed">{tip}</p>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </motion.div>
        )}

        {/* XP Ranking System */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3, duration: 0.5 }}
        >
          <XPRankingSystem
            userXP={user?.naliXP || 0}
            onRankUp={(newRank) => {
              triggerHapticFeedback('impact');
              console.log(`User ranked up to: ${newRank}`);
            }}
          />
        </motion.div>

      </div>
    </div>
  );
}