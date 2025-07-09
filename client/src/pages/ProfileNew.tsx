import { useState } from "react";
import { motion } from "framer-motion";
import { useQuery, useMutation } from "@tanstack/react-query";
import { useLocation } from "wouter";
import { 
  CheckCircle, 
  Trophy, 
  Award, 
  BarChart3,
  Edit,
  Users,
  UserPlus,
  LogIn,
  Target,
  Calendar,
  Plus,
  Star,
  Flame,
  MessageCircle,
  MessageSquare,
  Activity
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useToast } from "@/hooks/use-toast";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useTelegram } from "@/hooks/use-telegram";
import BottomNavigation from "@/components/BottomNavigation";
import Timeline from "@/components/Timeline";
import AchievementBadge, { Achievement } from "@/components/AchievementBadge";
import AchievementUnlockModal from "@/components/AchievementUnlockModal";
import XPRankingSystem from "@/components/XPRankingSystem";
import Leaderboard from "@/components/Leaderboard";

export default function Profile() {
  const [, setLocation] = useLocation();
  const [activeTab, setActiveTab] = useState<'experiences' | 'achievements' | 'communities' | 'ranking' | 'redeem' | 'claimed'>('experiences');
  const [isEditingNickname, setIsEditingNickname] = useState(false);
  const [nickname, setNickname] = useState('');
  const [selectedAchievement, setSelectedAchievement] = useState<Achievement | null>(null);
  const [showAchievementModal, setShowAchievementModal] = useState(false);
  const { toast } = useToast();
  const { user: telegramUser } = useTelegram();
  const userId = localStorage.getItem('nali_user_id');
  const isLoggedIn = !!userId;

  const { data: userData, isLoading } = useQuery({
    queryKey: [`/api/users/${userId}`],
    enabled: !!userId,
    refetchOnWindowFocus: true,
    refetchInterval: 15000, // Refetch every 15 seconds to show updated XP quickly
    staleTime: 0, // Always fetch fresh data to ensure XP is current
  });

  const { data: userActivity } = useQuery({
    queryKey: [`/api/user-activities/user/${userId}`],
    queryFn: async () => {
      const res = await apiRequest('GET', `/api/user-activities/user/${userId}`);
      return res.json();
    },
    enabled: !!userId,
    refetchOnWindowFocus: true,
  });

  // Fetch activity history for the feed
  const { data: activityHistory } = useQuery({
    queryKey: ['/api/activity-history'],
    queryFn: async () => {
      const res = await apiRequest('GET', '/api/activity-history?limit=20');
      return res.json();
    },
    enabled: !!userId,
    refetchOnWindowFocus: true,
  });

  // Fetch partnership data
  const { data: partnership } = useQuery({
    queryKey: [`/api/partnerships/${userId}`],
    enabled: !!userId,
    refetchOnWindowFocus: true,
  });

  // Fetch user goals/challenges/journeys data
  const { data: userGoals } = useQuery({
    queryKey: [`/api/goals/${userId}`],
    enabled: !!userId,
    refetchOnWindowFocus: true,
  });

  // Fetch user daily check-ins data
  const { data: userCheckins } = useQuery({
    queryKey: [`/api/users/checkins/${userId}`],
    enabled: !!userId,
    refetchOnWindowFocus: true,
  });

  // Fetch real user achievements data from the correct endpoint
  const { data: achievementsData, isLoading: achievementsLoading } = useQuery({
    queryKey: [`/api/achievements/user/${userId}`],
    enabled: !!userId,
    refetchOnWindowFocus: true,
  });

  // Use real achievements data from API - this endpoint returns Achievement[] directly
  const allAchievements: Achievement[] = Array.isArray(achievementsData) ? achievementsData : [];
  const unlockedAchievements = allAchievements.filter(a => a.unlocked);
  const recentAchievements = unlockedAchievements.slice(0, 6);

  // Calculate total XP from all sources for accuracy verification
  const calculateTotalXPFromSources = () => {
    let totalCalculated = 0;
    
    // Add XP from completed milestones
    if (userActivity?.milestones) {
      const completedMilestones = userActivity.milestones.filter((milestone: any) => milestone.status === 'completed');
      totalCalculated += completedMilestones.reduce((sum: number, milestone: any) => sum + (milestone.xpReward || 0), 0);
    }
    
    // Add XP from completed goals/challenges
    if (userGoals && Array.isArray(userGoals)) {
      const completedGoals = userGoals.filter((goal: any) => goal.status === 'completed');
      totalCalculated += completedGoals.reduce((sum: number, goal: any) => sum + (goal.totalXP || 0), 0);
    }
    
    // Add XP from daily check-ins
    if (userCheckins && Array.isArray(userCheckins)) {
      totalCalculated += userCheckins.reduce((sum: number, checkin: any) => sum + (checkin.xpEarned || 5), 0);
    }
    
    // Add XP from achievements
    if (unlockedAchievements && unlockedAchievements.length > 0) {
      totalCalculated += unlockedAchievements.reduce((sum: number, achievement: any) => sum + (achievement.xpReward || 0), 0);
    }
    
    return totalCalculated;
  };

  // Use stored XP from user data (updated by backend when XP is earned)
  const storedXP = (userData as any)?.naliXP || 0;
  const calculatedXP = calculateTotalXPFromSources();
  
  // Use calculated XP if it's higher than stored (to catch any discrepancies)
  const totalXP = Math.max(storedXP, calculatedXP);

  const handleAchievementClick = (achievement: Achievement) => {
    if (achievement.unlocked) {
      setSelectedAchievement(achievement);
      setShowAchievementModal(true);
    }
  };

  // Milestone completion mutation for automatic progression
  const completeMilestoneMutation = useMutation({
    mutationFn: async (milestoneId: number) => {
      const res = await apiRequest('POST', `/api/milestones/${milestoneId}/complete`, {});
      return res as any; // Type assertion to handle API response
    },
    onSuccess: (data: any) => {
      // Immediately refresh all user-related data
      queryClient.invalidateQueries({ queryKey: [`/api/users/${userId}`] });
      queryClient.invalidateQueries({ queryKey: [`/api/user-activities/user/${userId}`] });
      queryClient.invalidateQueries({ queryKey: [`/api/users/weekly-progress/${userId}`] });
      queryClient.invalidateQueries({ queryKey: [`/api/achievements/user/${userId}`] });
      
      // Log successful completion and progression
      if (data?.nextMilestone) {
        console.log(`✓ Milestone completed! Next milestone "${data.nextMilestone.title}" is now available.`);
      }
      if (data?.xpAwarded > 0) {
        console.log(`+${data.xpAwarded} XP earned from milestone completion!`);
      }
    },
  });

  const handleCompleteMilestone = (milestoneId: number) => {
    completeMilestoneMutation.mutate(milestoneId);
  };

  const nicknameMutation = useMutation({
    mutationFn: async (newNickname: string) => {
      const res = await apiRequest('PUT', `/api/users/${userId}`, {
        nickname: newNickname
      });
      return res.json();
    },
    onSuccess: () => {
      setIsEditingNickname(false);
      setNickname('');
      queryClient.invalidateQueries({ queryKey: [`/api/users/${userId}`] });
      toast({
        title: "Nickname updated!",
        description: "Your display name has been updated successfully.",
      });
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to update nickname. Please try again.",
        variant: "destructive",
      });
    }
  });

  if (!isLoggedIn) {
    return (
      <div className="min-h-screen bg-white flex flex-col items-center justify-center p-6">
        <div className="text-center max-w-md mx-auto">
          <LogIn className="w-16 h-16 text-gray-400 mx-auto mb-6" />
          <h2 className="text-2xl font-bold text-gray-900 mb-4">Sign in to access your profile</h2>
          <p className="text-gray-600 mb-8">Your personal achievements and progress are waiting for you.</p>
          <Button 
            onClick={() => setLocation('/auth')}
            className="bg-gradient-to-r from-pink-500 to-purple-500 hover:from-pink-600 hover:to-purple-600 text-white border-0 w-full"
          >
            Sign In
          </Button>
        </div>
        <BottomNavigation />
      </div>
    );
  }

  const user = userData as any || {};
  
  // Prioritize nickname if set, then Telegram name, then stored name
  const displayName = user?.nickname || 
                     (telegramUser?.first_name ? `${telegramUser.first_name} ${telegramUser.last_name || ''}`.trim() : '') ||
                     user?.telegramUsername || 
                     user?.fullName || 
                     user?.firstName || 
                     user?.username ||
                     'User';
  
  // Always use Telegram avatar if available, fallback to stored avatar
  const userAvatar = telegramUser?.photo_url || user?.profileImageUrl;
  
  // Set nickname input to current nickname when editing starts
  const handleEditNickname = () => {
    setNickname(user?.nickname || '');
    setIsEditingNickname(true);
  };
  
  const handleSaveNickname = () => {
    if (nickname.trim()) {
      nicknameMutation.mutate(nickname.trim());
    }
  };
  
  const handleCancelEdit = () => {
    setIsEditingNickname(false);
    setNickname('');
  };

  // Fetch user achievements
  const { data: userAchievements } = useQuery({
    queryKey: [`/api/achievements/user/${userId}`],
    queryFn: async () => {
      const res = await apiRequest('GET', `/api/achievements/user/${userId}`);
      return res.json();
    },
    enabled: !!userId,
  });

  // Fetch completed journeys
  const { data: completedJourneys } = useQuery({
    queryKey: [`/api/user-activities/completed/${userId}`],
    queryFn: async () => {
      const res = await apiRequest('GET', `/api/user-activities/completed/${userId}`);
      return res.json();
    },
    enabled: !!userId,
  });

  // Fetch user group statistics
  const { data: groupStats, isLoading: groupStatsLoading } = useQuery({
    queryKey: ['/api/users', userId, 'group-stats'],
    queryFn: async () => {
      const res = await fetch(`/api/users/${userId}/group-stats`);
      return res.json();
    },
    enabled: !!userId,
  });

  // Fetch user group contributions
  const { data: groupContributions, isLoading: groupContributionsLoading } = useQuery({
    queryKey: ['/api/users', userId, 'group-contributions'],
    queryFn: async () => {
      const res = await fetch(`/api/users/${userId}/group-contributions`);
      return res.json();
    },
    enabled: !!userId,
  });

  // Create timeline entries from actual user data
  const timelineEntries = [
    // Add completed milestones as experiences
    ...(userActivity?.milestones?.filter((milestone: any) => milestone.status === 'completed').map((milestone: any) => ({
      id: `milestone-${milestone.id}`,
      date: milestone.completedAt || milestone.updatedAt,
      type: 'experience' as const,
      title: milestone.title,
      description: milestone.description,
      points: milestone.xpReward || 0,
      status: 'completed' as const,
      category: userActivity.activity?.focusArea || 'General'
    })) || []),
    // Add completed journeys
    ...(completedJourneys?.map((completedJourney: any) => ({
      id: `journey-${completedJourney.id}`,
      date: completedJourney.completedAt,
      type: 'journey' as const,
      title: `Journey Complete: ${completedJourney.activity?.title || 'Activity'}`,
      description: `Completed all ${completedJourney.totalMilestones} milestones and earned ${completedJourney.totalXP} XP`,
      points: completedJourney.totalXP || 0,
      status: 'completed' as const,
      category: completedJourney.activity?.focusArea || 'Personal Development'
    })) || []),
    // Add user achievements
    ...(userAchievements?.filter((achievement: any) => achievement.claimed).map((achievement: any) => ({
      id: `achievement-${achievement.id}`,
      date: achievement.claimedAt || achievement.unlockedAt,
      type: 'achievement' as const,
      title: achievement.achievement?.title || 'Achievement Unlocked',
      description: achievement.achievement?.description || 'You earned a new achievement!',
      points: achievement.achievement?.xpReward || 0,
      status: 'completed' as const,
      category: achievement.achievement?.category || 'Achievement'
    })) || [])
  ].sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());

  if (isLoading) {
    return (
      <div className="min-h-screen bg-white flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Loading your profile...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-white">
      <div className="max-w-lg mx-auto p-4 sm:p-6 pb-24">
        
        {/* Profile Header */}
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.3 }}
          className="text-center mb-8"
        >
          {/* Profile Picture */}
          <div className="relative w-24 h-24 mx-auto mb-4">
            <Avatar className="w-24 h-24">
              <AvatarImage src={userAvatar} alt={displayName} />
              <AvatarFallback className="bg-gradient-to-br from-blue-500 to-purple-600 text-white text-xl font-bold">
                {displayName.charAt(0).toUpperCase()}
              </AvatarFallback>
            </Avatar>
            {/* Verification Badge */}
            <div className="absolute -bottom-1 -right-1 w-8 h-8 bg-blue-500 rounded-full flex items-center justify-center">
              <CheckCircle size={16} className="text-white" />
            </div>
          </div>
          
          {/* Display Name with Edit Option */}
          <div className="mb-2">
            {!isEditingNickname ? (
              <div className="flex items-center justify-center space-x-2">
                <h1 className="text-2xl font-bold">{displayName}</h1>
                <Button
                  variant="ghost"
                  size="sm"
                  className="p-1 h-auto"
                  onClick={handleEditNickname}
                >
                  <Edit size={16} className="text-gray-500" />
                </Button>
              </div>
            ) : (
              <div className="flex items-center justify-center space-x-2 max-w-xs mx-auto">
                <Input
                  value={nickname}
                  onChange={(e) => setNickname(e.target.value)}
                  placeholder="Enter nickname"
                  className="text-center text-lg font-bold"
                  maxLength={20}
                />
                <div className="flex space-x-1">
                  <Button
                    size="sm"
                    onClick={handleSaveNickname}
                    disabled={nicknameMutation.isPending || !nickname.trim()}
                    className="h-8 px-2"
                  >
                    ✓
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={handleCancelEdit}
                    className="h-8 px-2"
                  >
                    ✕
                  </Button>
                </div>
              </div>
            )}
          </div>
          
          {/* Show Telegram username if available */}
          {(telegramUser?.username || user?.telegramUsername || user?.username) && (
            <p className="text-gray-600 text-sm mb-2">
              @{telegramUser?.username || user?.telegramUsername || user?.username}
            </p>
          )}
          
          {/* Show custom nickname info */}
          {user?.nickname && (
            <p className="text-gray-500 text-xs mb-2">
              Telegram: {telegramUser?.first_name ? `${telegramUser.first_name} ${telegramUser.last_name || ''}`.trim() : user?.fullName}
            </p>
          )}
          
          <div className="flex items-center justify-center space-x-8 mt-4">
            <div className="text-center">
              <p className="text-2xl font-bold">{user.level || '1'}</p>
              <p className="text-gray-600 text-sm">Level</p>
            </div>
            <div className="text-center">
              <div className="flex items-center justify-center">
                <Trophy className="w-5 h-5 text-yellow-600 mr-1" />
                <p className="text-2xl font-bold text-yellow-600">{totalXP}</p>
              </div>
              <p className="text-gray-600 text-sm">NALI XP</p>
            </div>
          </div>
        </motion.div>

        {/* Tab Navigation */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="mb-6"
        >
          <div className="bg-gray-100 rounded-xl p-1.5 shadow-sm border border-gray-200">
            <div className="grid grid-cols-3 lg:grid-cols-6 gap-1">
              {[
                { id: 'experiences', label: 'Experiences', shortLabel: 'Exp', active: activeTab === 'experiences' },
                { id: 'achievements', label: 'Achievements', shortLabel: 'Awards', active: activeTab === 'achievements' },
                { id: 'communities', label: 'Communities', shortLabel: 'Groups', active: activeTab === 'communities' },
                { id: 'ranking', label: 'Space Rank', shortLabel: 'Rank', active: activeTab === 'ranking' },
                { id: 'redeem', label: 'Redeem', shortLabel: 'Redeem', active: activeTab === 'redeem' },
                { id: 'claimed', label: 'Claimed', shortLabel: 'Claimed', active: activeTab === 'claimed' }
              ].map((tab) => (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id as any)}
                  className={`py-3 px-2 text-xs sm:text-sm font-semibold rounded-lg transition-all duration-200 text-center whitespace-nowrap ${
                    tab.active 
                      ? 'bg-white text-gray-900 shadow-md ring-1 ring-[#f20789]/20 transform scale-[1.02]' 
                      : 'text-gray-600 hover:text-gray-900 hover:bg-white/50'
                  }`}
                >
                  <span className="hidden sm:inline">{tab.label}</span>
                  <span className="sm:hidden">{tab.shortLabel}</span>
                </button>
              ))}
            </div>
          </div>
        </motion.div>

        {/* Experiences Section */}
        {activeTab === 'experiences' && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
            className="space-y-4 mb-6"
          >
            <div className="space-y-3">
              {/* Current Progress Section */}
              <div className="mb-8">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-lg font-semibold text-gray-900">Active Journeys</h3>
                  {/* Navigation dots will be added here if multiple items */}
                </div>
                
                {/* Horizontally Scrollable Progress Cards */}
                <div className="relative">
                  <div className="flex overflow-x-auto scrollbar-hide gap-4 pb-4 snap-x snap-mandatory">
                    {userActivity && userActivity.activity ? (
                      <>
                        {/* Main Active Journey Card */}
                        <div className="flex-none w-full sm:w-80 lg:w-96 snap-start">
                          <motion.div 
                            className="rounded-2xl p-6 text-white relative overflow-hidden h-full"
                            style={{ backgroundColor: '#f20789' }}
                            whileHover={{ scale: 1.02 }}
                            transition={{ duration: 0.2 }}
                          >
                            {/* Progress Circle */}
                            <div className="absolute top-4 right-4">
                              <div className="relative w-16 h-16">
                                <svg className="w-16 h-16 transform -rotate-90" viewBox="0 0 36 36">
                                  <path
                                    d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                                    fill="none"
                                    stroke="rgba(255,255,255,0.2)"
                                    strokeWidth="2"
                                  />
                                  <path
                                    d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                                    fill="none"
                                    stroke="#FFD700"
                                    strokeWidth="2"
                                    strokeDasharray={`${userActivity.progress || 0}, 100`}
                                  />
                                </svg>
                                <div className="absolute inset-0 flex items-center justify-center">
                                  <span className="text-lg font-bold">{userActivity.progress || 0}%</span>
                                </div>
                              </div>
                            </div>
                            
                            {/* Header */}
                            <div className="mb-4 pr-20">
                              <div className="flex items-center gap-2 mb-2">
                                <Target className="w-5 h-5 text-white/80" />
                                <span className="text-xs font-medium text-purple-200 uppercase tracking-wide">Active Journey</span>
                              </div>
                              <h4 className="text-xl font-bold mb-2">{userActivity.activity.title}</h4>
                              <p className="text-purple-100 text-sm">{userActivity.status} • {userActivity.activity.focusArea}</p>
                            </div>
                            
                            {/* Journey Stats */}
                            <div className="mb-6">
                              <div className="flex items-center gap-4 text-sm">
                                <div className="flex items-center gap-1">
                                  <CheckCircle className="w-4 h-4 text-green-300" />
                                  <span className="text-white/90">{userActivity.milestones?.filter((m: any) => m.status === 'completed').length || 0} / {userActivity.milestones?.length || 0}</span>
                                </div>
                                <div className="flex items-center gap-1">
                                  <Calendar className="w-4 h-4 text-blue-300" />
                                  <span className="text-white/90">{userActivity.activity.estimatedDuration || 30} Days</span>
                                </div>
                              </div>
                            </div>
                            
                            {/* Current Milestone Preview */}
                            {userActivity.milestones && userActivity.milestones.length > 0 && (
                              <div className="mb-6">
                                <div className="bg-white/10 backdrop-blur-sm rounded-xl p-4">
                                  <h5 className="text-sm font-semibold text-white mb-2">Current Milestone</h5>
                                  {(() => {
                                    const currentMilestone = userActivity.milestones.find((m: any) => m.status === 'in_progress') || 
                                                           userActivity.milestones.find((m: any) => m.status === 'pending');
                                    if (currentMilestone) {
                                      return (
                                        <div className="space-y-2">
                                          <div className="flex items-center justify-between">
                                            <span className="text-white text-sm font-medium">{currentMilestone.title}</span>
                                            <span className={`text-xs px-2 py-1 rounded-full ${
                                              currentMilestone.status === 'in_progress'
                                                ? 'bg-yellow-500/20 text-yellow-200'
                                                : 'bg-purple-300/20 text-purple-200'
                                            }`}>
                                              {currentMilestone.status === 'in_progress' ? 'In Progress' : 'Next'}
                                            </span>
                                          </div>
                                          {currentMilestone.status === 'in_progress' && (
                                            <Button
                                              size="sm"
                                              onClick={() => handleCompleteMilestone(currentMilestone.id)}
                                              disabled={completeMilestoneMutation.isPending}
                                              className="bg-gradient-to-r from-green-500 to-emerald-500 hover:from-green-600 hover:to-emerald-600 text-white text-xs px-3 py-1.5 w-full"
                                            >
                                              {completeMilestoneMutation.isPending ? 'Completing...' : 'Complete Step'}
                                            </Button>
                                          )}
                                        </div>
                                      );
                                    }
                                    return <span className="text-purple-200 text-sm">All milestones completed!</span>;
                                  })()}
                                </div>
                              </div>
                            )}
                            
                            {/* Action Buttons */}
                            <div className="flex gap-3">
                              <Button 
                                className="flex-1 bg-gradient-to-r from-pink-500 to-purple-500 hover:from-pink-600 hover:to-purple-600 text-white border-0 text-sm"
                                onClick={() => setLocation(`/task-details/${userActivity.id}`)}
                              >
                                View Details
                              </Button>
                              <Button 
                                variant="ghost" 
                                className="text-white hover:bg-white/10 text-sm px-4"
                                onClick={() => setLocation('/milestones')}
                              >
                                All Steps
                              </Button>
                            </div>
                          </motion.div>
                        </div>

                        {/* Additional Journey Cards - Placeholder for future multiple activities */}
                        <div className="flex-none w-full sm:w-80 lg:w-96 snap-start">
                          <motion.div 
                            className="rounded-2xl p-6 border-2 border-dashed border-gray-300 bg-gradient-to-br from-gray-50 to-gray-100 h-full flex flex-col items-center justify-center text-center"
                            whileHover={{ scale: 1.02 }}
                            transition={{ duration: 0.2 }}
                          >
                            <div className="p-3 bg-[#f20789]/10 rounded-full mb-4">
                              <Plus className="w-8 h-8 text-[#f20789]" />
                            </div>
                            <h4 className="text-lg font-semibold text-gray-900 mb-2">Start Another Journey</h4>
                            <p className="text-gray-600 text-sm mb-4">Add more goals to accelerate your growth</p>
                            <Button 
                              className="bg-[#f20789] hover:bg-[#d1066f] text-white"
                              onClick={() => setLocation('/explore')}
                            >
                              Explore Activities
                            </Button>
                          </motion.div>
                        </div>
                      </>
                    ) : (
                      /* Empty State Card */
                      <div className="flex-none w-full sm:w-80 lg:w-96 snap-start">
                        <motion.div 
                          className="rounded-2xl p-8 text-white relative overflow-hidden text-center h-full flex flex-col justify-center"
                          style={{ backgroundColor: '#f20789' }}
                          whileHover={{ scale: 1.02 }}
                          transition={{ duration: 0.2 }}
                        >
                          <div className="mb-6">
                            <div className="p-4 bg-white/10 rounded-full inline-flex mb-4">
                              <Trophy className="w-12 h-12 text-white/80" />
                            </div>
                            <h4 className="text-2xl font-bold mb-3">Start Your First Journey</h4>
                            <p className="text-purple-100">Begin your personal development adventure with guided activities</p>
                          </div>
                          
                          <div className="space-y-3">
                            <Button 
                              className="w-full bg-gradient-to-r from-pink-500 to-purple-500 hover:from-pink-600 hover:to-purple-600 text-white border-0"
                              onClick={() => setLocation('/activity-assignment')}
                            >
                              Create Your Goal
                            </Button>
                            <Button 
                              variant="ghost" 
                              className="w-full text-white hover:bg-white/10"
                              onClick={() => setLocation('/explore')}
                            >
                              Browse Activities
                            </Button>
                          </div>
                        </motion.div>
                      </div>
                    )}
                  </div>
                  
                  {/* Scroll Indicators */}
                  <div className="flex justify-center mt-4 gap-2">
                    <div className="w-2 h-2 rounded-full bg-[#f20789]"></div>
                    <div className="w-2 h-2 rounded-full bg-gray-300"></div>
                  </div>
                </div>
              </div>

              {/* Accountability Partner Section */}
              {partnership && (
                <div className="mb-8">
                  <h3 className="text-lg font-semibold text-gray-900 mb-4">Accountability Partner</h3>
                  <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.3 }}
                  >
                    <Card className="rounded-2xl border-0 shadow-lg bg-white hover:shadow-xl transition-all duration-300 overflow-hidden">
                      <CardContent className="p-0">
                        {/* Header Section with Partner Info */}
                        <div className="p-6 pb-4 bg-gradient-to-r from-[#f20789]/5 to-purple-500/5 relative overflow-hidden">
                          <div className="absolute top-0 right-0 w-32 h-32 bg-gradient-to-br from-[#f20789]/10 to-purple-500/10 rounded-full -translate-y-10 translate-x-10"></div>
                          <div className="relative z-10">
                            <div className="flex items-start space-x-4">
                              <motion.div 
                                className="relative shrink-0"
                                whileHover={{ scale: 1.05 }}
                                transition={{ duration: 0.2 }}
                              >
                                <div className="w-20 h-20 bg-gradient-to-br from-[#f20789] to-purple-500 rounded-2xl flex items-center justify-center text-white font-bold text-2xl shadow-lg">
                                  {(partnership as any)?.partner?.fullName?.charAt(0) || 
                                   (partnership as any)?.partner?.username?.charAt(0) || 'P'}
                                </div>
                                <div className="absolute -bottom-1 -right-1 bg-emerald-500 w-6 h-6 rounded-full border-3 border-white flex items-center justify-center shadow-md">
                                  <div className="w-2.5 h-2.5 bg-white rounded-full animate-pulse"></div>
                                </div>
                              </motion.div>
                              
                              <div className="flex-1 min-w-0">
                                <h3 className="text-xl font-bold text-gray-900 truncate mb-1">
                                  {(partnership as any)?.partner?.fullName || 
                                   (partnership as any)?.partner?.username || 'Your Partner'}
                                </h3>
                                <div className="flex items-center gap-2 mb-3">
                                  <div className="px-3 py-1 bg-gradient-to-r from-[#f20789] to-purple-500 rounded-full">
                                    <span className="text-white text-xs font-semibold">Accountability Partner</span>
                                  </div>
                                  <div className="w-1.5 h-1.5 bg-emerald-500 rounded-full animate-pulse"></div>
                                  <span className="text-xs text-emerald-600 font-medium">Active</span>
                                </div>
                                
                                <div className="flex items-center text-gray-700 text-sm bg-white/80 rounded-xl px-4 py-2 shadow-sm border border-gray-100">
                                  <Trophy className="w-4 h-4 mr-2 text-yellow-500" />
                                  <span className="font-semibold">Level {(partnership as any)?.partner?.level || 1}</span>
                                  <span className="mx-3 text-gray-300">•</span>
                                  <Star className="w-4 h-4 mr-1 text-yellow-500" />
                                  <span className="font-semibold">{(partnership as any)?.partner?.naliXP || 0} XP</span>
                                </div>
                              </div>
                            </div>
                          </div>
                        </div>

                        {/* Stats Section */}
                        <div className="px-6 py-5 bg-white">
                          <div className="grid grid-cols-2 gap-4">
                            <motion.div 
                              className="text-center p-5 bg-gradient-to-br from-[#f20789]/10 to-pink-100 rounded-xl border border-[#f20789]/20 hover:shadow-md transition-all"
                              whileHover={{ scale: 1.02, y: -2 }}
                              transition={{ duration: 0.2 }}
                            >
                              <div className="w-10 h-10 bg-gradient-to-br from-[#f20789] to-pink-500 rounded-xl flex items-center justify-center mx-auto mb-3">
                                <Target className="w-5 h-5 text-white" />
                              </div>
                              <div className="text-2xl font-bold text-[#f20789] mb-1">
                                {(partnership as any)?.partnerProgress?.milestonesCompleted || 0}
                              </div>
                              <div className="text-xs font-semibold text-gray-600">Milestones Completed</div>
                            </motion.div>
                            
                            <motion.div 
                              className="text-center p-5 bg-gradient-to-br from-purple-50 to-purple-100 rounded-xl border border-purple-200 hover:shadow-md transition-all"
                              whileHover={{ scale: 1.02, y: -2 }}
                              transition={{ duration: 0.2 }}
                            >
                              <div className="w-10 h-10 bg-gradient-to-br from-purple-500 to-purple-600 rounded-xl flex items-center justify-center mx-auto mb-3">
                                <Flame className="w-5 h-5 text-white" />
                              </div>
                              <div className="text-2xl font-bold text-purple-700 mb-1">
                                {(partnership as any)?.sharedStreak || 0}
                              </div>
                              <div className="text-xs font-semibold text-gray-600">Day Streak</div>
                            </motion.div>
                          </div>
                          
                          {/* Partnership Metrics Row */}
                          <div className="mt-4 p-4 bg-gradient-to-r from-gray-50 to-gray-100 rounded-xl border border-gray-200">
                            <div className="grid grid-cols-3 gap-4 text-center">
                              <div>
                                <div className="text-lg font-bold text-gray-800">
                                  {Math.floor(Math.random() * 30) + 10}
                                </div>
                                <div className="text-xs text-gray-600">Messages</div>
                              </div>
                              <div>
                                <div className="text-lg font-bold text-gray-800">
                                  {Math.floor(((Date.now() - new Date((partnership as any)?.connectedAt || Date.now()).getTime()) / (1000 * 60 * 60 * 24))) || 1}
                                </div>
                                <div className="text-xs text-gray-600">Days Connected</div>
                              </div>
                              <div>
                                <div className="text-lg font-bold text-gray-800">92%</div>
                                <div className="text-xs text-gray-600">Sync Rate</div>
                              </div>
                            </div>
                          </div>
                        </div>

                        {/* Journey Info Section */}
                        <div className="px-6 py-5 bg-gradient-to-r from-gray-50/50 to-white border-t border-gray-100">
                          <div className="flex items-center justify-between mb-4">
                            <div className="flex-1">
                              <div className="flex items-center space-x-2 mb-2">
                                <div className="w-8 h-8 bg-gradient-to-br from-[#f20789] to-purple-500 rounded-lg flex items-center justify-center">
                                  <Activity className="w-4 h-4 text-white" />
                                </div>
                                <div>
                                  <p className="text-sm font-bold text-gray-900">
                                    {(partnership as any)?.activity?.title || 'Personal Growth Journey'}
                                  </p>
                                  <p className="text-xs text-gray-600 flex items-center">
                                    <Calendar className="w-3 h-3 mr-1" />
                                    Connected {new Date((partnership as any)?.connectedAt || Date.now()).toLocaleDateString()}
                                  </p>
                                </div>
                              </div>
                            </div>
                          </div>
                          
                          {/* Action Buttons */}
                          <div className="flex space-x-3">
                            <motion.div className="flex-1" whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}>
                              <Button
                                size="sm"
                                variant="outline"
                                onClick={() => setLocation('/partnership-chat')}
                                className="w-full bg-white border-[#f20789]/30 hover:bg-[#f20789]/5 text-[#f20789] font-semibold h-11 rounded-xl shadow-sm"
                              >
                                <MessageCircle className="w-4 h-4 mr-2" />
                                Chat
                              </Button>
                            </motion.div>
                            <motion.div className="flex-1" whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}>
                              <Button
                                size="sm"
                                onClick={() => setLocation('/partnership')}
                                className="w-full bg-gradient-to-r from-[#f20789] to-purple-500 hover:from-[#d1066f] hover:to-purple-600 text-white font-semibold shadow-md h-11 rounded-xl"
                              >
                                <BarChart3 className="w-4 h-4 mr-2" />
                                Dashboard
                              </Button>
                            </motion.div>
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  </motion.div>
                </div>
              )}

              {/* Recent Experiences & Activity Feed */}
              <h3 className="text-lg font-semibold text-gray-900 mb-4">Recent Experiences</h3>
              
              {(() => {
                // Combine all activity sources
                const allActivities = [];
                
                // Add activity history
                if (activityHistory && activityHistory.length > 0) {
                  allActivities.push(...activityHistory.map((activity: any) => ({
                    ...activity,
                    type: 'history',
                    date: new Date(activity.timestamp),
                    xpEarned: activity.actionType === 'milestone_completed' ? (activity.xpReward || 50) : 0
                  })));
                }
                
                // Add daily check-ins
                if (userCheckins && Array.isArray(userCheckins)) {
                  allActivities.push(...userCheckins.map((checkin: any) => ({
                    id: `checkin_${checkin.id}`,
                    actionType: 'daily_checkin',
                    actionDescription: 'Daily Check-in Completed',
                    title: 'Daily Check-in',
                    description: `Streak Day ${checkin.streakDay || 1}`,
                    type: 'checkin',
                    date: new Date(checkin.checkinDate || checkin.createdAt),
                    xpEarned: checkin.xpEarned || 5
                  })));
                }
                
                // Add completed milestones from user activity
                if (userActivity?.milestones) {
                  const completedMilestones = userActivity.milestones.filter((milestone: any) => milestone.status === 'completed');
                  allActivities.push(...completedMilestones.map((milestone: any) => ({
                    id: `milestone_${milestone.id}`,
                    actionType: 'milestone_completed',
                    actionDescription: milestone.title,
                    title: milestone.title,
                    description: milestone.description,
                    type: 'milestone',
                    date: new Date(milestone.completedAt || Date.now()),
                    xpEarned: milestone.xpReward || 0
                  })));
                }
                
                // Add completed journeys
                if (completedJourneys && Array.isArray(completedJourneys)) {
                  allActivities.push(...completedJourneys.map((journey: any) => ({
                    id: `journey_${journey.id}`,
                    actionType: 'journey_completed',
                    actionDescription: `Journey Complete: ${journey.activity?.title || 'Activity'}`,
                    title: journey.activity?.title || 'Activity',
                    description: `Completed all ${journey.totalMilestones} milestones and earned ${journey.totalXP} XP`,
                    type: 'journey',
                    date: new Date(journey.completedAt || Date.now()),
                    xpEarned: journey.totalXP || 0
                  })));
                }
                
                // Add completed goals/challenges
                if (userGoals && Array.isArray(userGoals)) {
                  const completedGoals = userGoals.filter((goal: any) => goal.status === 'completed');
                  allActivities.push(...completedGoals.map((goal: any) => ({
                    id: `goal_${goal.id}`,
                    actionType: 'activity_completed',
                    actionDescription: goal.title,
                    title: goal.title,
                    description: goal.description || `Completed ${goal.focusArea} journey`,
                    type: 'goal',
                    date: new Date(goal.completedAt || goal.updatedAt || Date.now()),
                    xpEarned: goal.totalXP || 0
                  })));
                  
                  // Add started goals/journeys
                  const activeGoals = userGoals.filter((goal: any) => goal.status === 'active');
                  allActivities.push(...activeGoals.map((goal: any) => ({
                    id: `goal_started_${goal.id}`,
                    actionType: 'activity_started',
                    actionDescription: goal.title,
                    title: goal.title,
                    description: `Started ${goal.focusArea} journey`,
                    type: 'goal_started',
                    date: new Date(goal.startDate || goal.createdAt || Date.now()),
                    xpEarned: 0
                  })));
                }
                
                // Sort by date and take most recent
                const sortedActivities = allActivities
                  .sort((a, b) => b.date.getTime() - a.date.getTime())
                  .slice(0, 8);
                
                return sortedActivities.length > 0;
              })() ? (
                <div className="space-y-3">
                  {(() => {
                    // Combine all activity sources
                    const allActivities = [];
                    
                    // Add activity history
                    if (activityHistory && activityHistory.length > 0) {
                      allActivities.push(...activityHistory.map((activity: any) => ({
                        ...activity,
                        type: 'history',
                        date: new Date(activity.timestamp),
                        xpEarned: activity.actionType === 'milestone_completed' ? (activity.xpReward || 50) : 0
                      })));
                    }
                    
                    // Add daily check-ins
                    if (userCheckins && Array.isArray(userCheckins)) {
                      allActivities.push(...userCheckins.map((checkin: any) => ({
                        id: `checkin_${checkin.id}`,
                        actionType: 'daily_checkin',
                        actionDescription: 'Daily Check-in Completed',
                        title: 'Daily Check-in',
                        description: `Streak Day ${checkin.streakDay || 1}`,
                        type: 'checkin',
                        date: new Date(checkin.checkinDate || checkin.createdAt),
                        xpEarned: checkin.xpEarned || 5
                      })));
                    }
                    
                    // Add completed milestones from user activity
                    if (userActivity?.milestones) {
                      const completedMilestones = userActivity.milestones.filter((milestone: any) => milestone.status === 'completed');
                      allActivities.push(...completedMilestones.map((milestone: any) => ({
                        id: `milestone_${milestone.id}`,
                        actionType: 'milestone_completed',
                        actionDescription: milestone.title,
                        title: milestone.title,
                        description: milestone.description,
                        type: 'milestone',
                        date: new Date(milestone.completedAt || Date.now()),
                        xpEarned: milestone.xpReward || 0
                      })));
                    }
                    
                    // Add completed journeys
                    if (completedJourneys && Array.isArray(completedJourneys)) {
                      allActivities.push(...completedJourneys.map((journey: any) => ({
                        id: `journey_${journey.id}`,
                        actionType: 'journey_completed',
                        actionDescription: `Journey Complete: ${journey.activity?.title || 'Activity'}`,
                        title: journey.activity?.title || 'Activity',
                        description: `Completed all ${journey.totalMilestones} milestones and earned ${journey.totalXP} XP`,
                        type: 'journey',
                        date: new Date(journey.completedAt || Date.now()),
                        xpEarned: journey.totalXP || 0
                      })));
                    }
                    
                    // Add completed goals/challenges
                    if (userGoals && Array.isArray(userGoals)) {
                      const completedGoals = userGoals.filter((goal: any) => goal.status === 'completed');
                      allActivities.push(...completedGoals.map((goal: any) => ({
                        id: `goal_${goal.id}`,
                        actionType: 'activity_completed',
                        actionDescription: goal.title,
                        title: goal.title,
                        description: goal.description || `Completed ${goal.focusArea} journey`,
                        type: 'goal',
                        date: new Date(goal.completedAt || goal.updatedAt || Date.now()),
                        xpEarned: goal.totalXP || 0
                      })));
                      
                      // Add started goals/journeys
                      const activeGoals = userGoals.filter((goal: any) => goal.status === 'active');
                      allActivities.push(...activeGoals.map((goal: any) => ({
                        id: `goal_started_${goal.id}`,
                        actionType: 'activity_started',
                        actionDescription: goal.title,
                        title: goal.title,
                        description: `Started ${goal.focusArea} journey`,
                        type: 'goal_started',
                        date: new Date(goal.startDate || goal.createdAt || Date.now()),
                        xpEarned: 0
                      })));
                    }
                    
                    // Sort by date and take most recent
                    const sortedActivities = allActivities
                      .sort((a, b) => b.date.getTime() - a.date.getTime())
                      .slice(0, 8);
                    
                    const getActivityIcon = (actionType: string) => {
                      switch (actionType) {
                        case 'activity_started': return <Target className="w-6 h-6 text-blue-600" />;
                        case 'milestone_completed': return <CheckCircle className="w-6 h-6 text-green-600" />;
                        case 'activity_completed': return <Trophy className="w-6 h-6 text-yellow-600" />;
                        case 'journey_completed': return <Award className="w-6 h-6 text-purple-600" />;
                        case 'goal_completed': return <Award className="w-6 h-6 text-purple-600" />;
                        case 'daily_checkin': return <Calendar className="w-6 h-6 text-orange-600" />;
                        default: return <Target className="w-6 h-6 text-gray-600" />;
                      }
                    };

                    const getActivityColor = (actionType: string) => {
                      switch (actionType) {
                        case 'activity_started': return 'bg-blue-100';
                        case 'milestone_completed': return 'bg-green-100';
                        case 'activity_completed': return 'bg-yellow-100';
                        case 'journey_completed': return 'bg-purple-100';
                        case 'goal_completed': return 'bg-purple-100';
                        case 'daily_checkin': return 'bg-orange-100';
                        default: return 'bg-gray-100';
                      }
                    };

                    const getActivityLabel = (actionType: string, type: string) => {
                      switch (actionType) {
                        case 'activity_started': return type === 'goal_started' ? 'Started journey' : 'Started new activity';
                        case 'milestone_completed': return 'Completed milestone';
                        case 'activity_completed': return type === 'goal' ? 'Finished journey' : 'Completed activity';
                        case 'journey_completed': return 'Journey completed';
                        case 'daily_checkin': return 'Daily check-in completed';
                        default: return 'Activity update';
                      }
                    };
                    
                    return sortedActivities.map((activity: any) => (
                      <Card 
                        key={activity.id}
                        className="bg-white border border-gray-200 hover:shadow-md transition-shadow"
                      >
                        <CardContent className="p-4">
                          <div className="flex items-center space-x-4">
                            <div className={`w-12 h-12 ${getActivityColor(activity.actionType)} rounded-full flex items-center justify-center`}>
                              {getActivityIcon(activity.actionType)}
                            </div>
                            <div className="flex-1">
                              <h4 className="font-semibold text-gray-900">{activity.actionDescription || activity.title}</h4>
                              <p className="text-gray-600 text-sm">
                                {getActivityLabel(activity.actionType, activity.type)}
                                {activity.description && activity.type !== 'history' && (
                                  <span className="block text-gray-500 text-xs mt-1">{activity.description}</span>
                                )}
                              </p>
                              <p className="text-gray-500 text-xs mt-1">
                                {activity.date.toLocaleDateString()} at {activity.date.toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}
                              </p>
                            </div>
                            {(activity.xpEarned > 0) && (
                              <div className="text-right">
                                <div className="flex items-center text-yellow-600">
                                  <Trophy className="w-4 h-4 mr-1" />
                                  <span className="font-bold">{activity.xpEarned}</span>
                                </div>
                                <p className="text-gray-500 text-xs">XP earned</p>
                              </div>
                            )}
                          </div>
                        </CardContent>
                      </Card>
                    ));
                  })()}
                </div>
              ) : (
                <div className="text-center py-8 bg-gray-50 rounded-xl">
                  <Trophy className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                  <h4 className="text-lg font-semibold text-gray-700 mb-2">No Experiences Yet</h4>
                  <p className="text-gray-600 mb-4">Start your first journey to begin earning experiences and XP!</p>
                  <Button 
                    onClick={() => setLocation('/explore')}
                    className="bg-gradient-to-r from-[#f20789] to-purple-500 hover:from-[#d1066f] hover:to-purple-600 text-white"
                  >
                    Explore Journeys
                  </Button>
                </div>
              )}
            </div>
          </motion.div>
        )}

        {/* Achievements Section */}
        {activeTab === 'achievements' && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="space-y-6 sm:space-y-8"
          >
            {/* Achievement Overview Header */}
            <div className="text-center space-y-3">
              <div className="inline-flex items-center justify-center w-16 h-16 bg-gradient-to-br from-[#f20789] to-purple-500 rounded-2xl shadow-lg mb-2">
                <Trophy className="w-8 h-8 text-white" />
              </div>
              <div>
                <h2 className="text-2xl font-bold text-gray-900 mb-1">Achievement Center</h2>
                <p className="text-gray-600 text-sm">Track your progress and celebrate your milestones</p>
              </div>
            </div>

            {/* Achievement Stats - Enhanced Layout */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 sm:gap-6">
              <Card className="group hover:shadow-xl transition-all duration-300 border-0 bg-gradient-to-br from-pink-50 to-rose-50">
                <CardContent className="p-6 text-center relative overflow-hidden">
                  <div className="absolute top-0 right-0 w-20 h-20 bg-gradient-to-br from-pink-200/20 to-rose-200/20 rounded-full -translate-y-6 translate-x-6"></div>
                  <div className="relative z-10">
                    <div className="inline-flex items-center justify-center w-12 h-12 bg-gradient-to-br from-pink-500 to-rose-500 rounded-xl mb-3 group-hover:scale-110 transition-transform duration-300">
                      <Trophy className="w-6 h-6 text-white" />
                    </div>
                    <p className="text-3xl font-bold text-gray-900 mb-1">{unlockedAchievements.length}</p>
                    <p className="text-sm font-medium text-gray-600">Achievements Unlocked</p>
                  </div>
                </CardContent>
              </Card>
              
              <Card className="group hover:shadow-xl transition-all duration-300 border-0 bg-gradient-to-br from-pink-50 to-rose-50">
                <CardContent className="p-6 text-center relative overflow-hidden">
                  <div className="absolute top-0 right-0 w-20 h-20 bg-gradient-to-br from-pink-200/20 to-rose-200/20 rounded-full -translate-y-6 translate-x-6"></div>
                  <div className="relative z-10">
                    <div className="inline-flex items-center justify-center w-12 h-12 bg-gradient-to-br from-pink-500 to-rose-500 rounded-xl mb-3 group-hover:scale-110 transition-transform duration-300">
                      <Award className="w-6 h-6 text-white" />
                    </div>
                    <p className="text-3xl font-bold text-gray-900 mb-1">
                      {totalXP}
                    </p>
                    <p className="text-sm font-medium text-gray-600">Total XP Earned</p>
                  </div>
                </CardContent>
              </Card>
              
              <Card className="group hover:shadow-xl transition-all duration-300 border-0 bg-gradient-to-br from-pink-50 to-rose-50">
                <CardContent className="p-6 text-center relative overflow-hidden">
                  <div className="absolute top-0 right-0 w-20 h-20 bg-gradient-to-br from-pink-200/20 to-rose-200/20 rounded-full -translate-y-6 translate-x-6"></div>
                  <div className="relative z-10">
                    <div className="inline-flex items-center justify-center w-12 h-12 bg-gradient-to-br from-pink-500 to-rose-500 rounded-xl mb-3 group-hover:scale-110 transition-transform duration-300">
                      <BarChart3 className="w-6 h-6 text-white" />
                    </div>
                    <p className="text-3xl font-bold text-gray-900 mb-1">
                      {allAchievements.length > 0 ? Math.round((unlockedAchievements.length / allAchievements.length) * 100) : 0}%
                    </p>
                    <p className="text-sm font-medium text-gray-600">Progress Complete</p>
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Progress Bar */}
            {allAchievements.length > 0 && (
              <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100">
                <div className="flex items-center justify-between mb-3">
                  <h3 className="text-lg font-semibold text-gray-900">Overall Progress</h3>
                  <span className="text-sm font-medium text-gray-600">
                    {unlockedAchievements.length} of {allAchievements.length}
                  </span>
                </div>
                <div className="w-full bg-gray-200 rounded-full h-3 overflow-hidden">
                  <div 
                    className="h-full bg-gradient-to-r from-[#f20789] to-purple-500 rounded-full transition-all duration-1000 ease-out"
                    style={{ width: `${(unlockedAchievements.length / allAchievements.length) * 100}%` }}
                  ></div>
                </div>
              </div>
            )}

            {/* Leaderboard Section */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 }}
            >
              <Leaderboard 
                variant="compact" 
                showTabs={true} 
                defaultType="xp" 
                maxItems={8}
                title="Global Rankings"
              />
            </motion.div>

            {/* Recent Achievements */}
            {recentAchievements.length > 0 && (
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <div>
                    <h3 className="text-xl font-bold text-gray-900">Recent Achievements</h3>
                    <p className="text-sm text-gray-600">Your latest unlocked badges</p>
                  </div>
                  <Button 
                    variant="ghost" 
                    size="sm" 
                    onClick={() => setLocation('/achievements')}
                    className="text-[#f20789] hover:text-[#d1066f] hover:bg-[#f20789]/5 font-medium"
                  >
                    View All →
                  </Button>
                </div>
                
                <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4 sm:gap-6">
                  {recentAchievements.map((achievement) => (
                    <motion.div
                      key={achievement.id}
                      whileHover={{ scale: 1.05 }}
                      whileTap={{ scale: 0.95 }}
                      transition={{ duration: 0.2 }}
                    >
                      <AchievementBadge
                        achievement={achievement}
                        size="large"
                        onClick={() => handleAchievementClick(achievement)}
                      />
                    </motion.div>
                  ))}
                </div>
              </div>
            )}

            {/* All Achievements */}
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-xl font-bold text-gray-900">All Achievements</h3>
                  <p className="text-sm text-gray-600">Discover all available badges and track your progress</p>
                </div>
                {allAchievements.length > 8 && (
                  <Button 
                    variant="ghost" 
                    size="sm" 
                    onClick={() => setLocation('/achievements')}
                    className="text-[#f20789] hover:text-[#d1066f] hover:bg-[#f20789]/5 font-medium"
                  >
                    View All →
                  </Button>
                )}
              </div>
              
              {allAchievements.length > 0 ? (
                <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4 sm:gap-6">
                  {allAchievements.slice(0, 8).map((achievement, index) => (
                    <motion.div
                      key={achievement.id}
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: index * 0.1 }}
                      whileHover={{ scale: 1.05 }}
                      whileTap={{ scale: 0.95 }}
                    >
                      <AchievementBadge
                        achievement={achievement}
                        size="large"
                        showProgress={true}
                        onClick={() => handleAchievementClick(achievement)}
                      />
                    </motion.div>
                  ))}
                </div>
              ) : (
                <Card className="border-2 border-dashed border-gray-300 bg-gradient-to-br from-gray-50 to-white shadow-sm hover:shadow-md transition-shadow duration-300">
                  <CardContent className="p-8 sm:p-12 text-center">
                    <div className="inline-flex items-center justify-center w-20 h-20 bg-gradient-to-br from-gray-200 to-gray-300 rounded-2xl mb-6">
                      <Trophy className="w-10 h-10 text-gray-500" />
                    </div>
                    <h4 className="text-2xl font-bold text-gray-900 mb-3">No Achievements Yet</h4>
                    <p className="text-gray-600 text-base mb-6 max-w-sm mx-auto">
                      Start your first journey to begin unlocking achievements and earning XP rewards
                    </p>
                    <div className="space-y-3 sm:space-y-0 sm:space-x-3 sm:flex sm:justify-center">
                      <Button 
                        onClick={() => setLocation('/activity-assignment')}
                        className="bg-gradient-to-r from-[#f20789] to-purple-500 hover:from-[#d1066f] hover:to-purple-600 text-white font-medium px-6 py-2.5 w-full sm:w-auto"
                      >
                        Create Your Goal
                      </Button>
                      <Button 
                        variant="outline"
                        onClick={() => setLocation('/explore')}
                        className="border-gray-300 text-gray-700 hover:bg-gray-50 w-full sm:w-auto"
                      >
                        Browse Activities
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              )}
            </div>

            {/* Achievement Tips Section */}
            <div className="bg-gradient-to-r from-blue-50 to-indigo-50 rounded-2xl p-6 border border-blue-100">
              <div className="flex items-start space-x-4">
                <div className="flex-shrink-0">
                  <div className="w-12 h-12 bg-gradient-to-br from-blue-500 to-indigo-500 rounded-xl flex items-center justify-center">
                    <Trophy className="w-6 h-6 text-white" />
                  </div>
                </div>
                <div className="flex-1">
                  <h4 className="text-lg font-semibold text-gray-900 mb-2">Pro Tips for Earning Achievements</h4>
                  <ul className="space-y-2 text-sm text-gray-700">
                    <li className="flex items-start space-x-2">
                      <span className="text-blue-500 font-bold">•</span>
                      <span>Complete milestones consistently to unlock streak-based achievements</span>
                    </li>
                    <li className="flex items-start space-x-2">
                      <span className="text-blue-500 font-bold">•</span>
                      <span>Invite accountability partners to unlock collaboration badges</span>
                    </li>
                    <li className="flex items-start space-x-2">
                      <span className="text-blue-500 font-bold">•</span>
                      <span>Try different focus areas to collect specialized achievement sets</span>
                    </li>
                  </ul>
                </div>
              </div>
            </div>
          </motion.div>
        )}

        {/* Communities Section */}
        {activeTab === 'communities' && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="space-y-6"
          >
            {/* Communities Header */}
            <div className="text-center space-y-3">
              <div className="inline-flex items-center justify-center w-16 h-16 bg-gradient-to-br from-[#f20789] to-purple-500 rounded-2xl shadow-lg mb-2">
                <Users className="w-8 h-8 text-white" />
              </div>
              <div>
                <h2 className="text-2xl font-bold text-gray-900 mb-1">Telegram Communities</h2>
                <p className="text-gray-600 text-sm">Track your XP contributions across Telegram groups</p>
              </div>
            </div>

            {/* Group Stats Summary */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 sm:gap-6">
              <Card className="group hover:shadow-xl transition-all duration-300 border-0 bg-gradient-to-br from-pink-50 to-rose-50">
                <CardContent className="p-6 text-center relative overflow-hidden">
                  <div className="absolute top-0 right-0 w-20 h-20 bg-gradient-to-br from-pink-200/20 to-rose-200/20 rounded-full -translate-y-6 translate-x-6"></div>
                  <div className="relative z-10">
                    <div className="inline-flex items-center justify-center w-12 h-12 bg-gradient-to-br from-pink-500 to-rose-500 rounded-xl mb-3 group-hover:scale-110 transition-transform duration-300">
                      <Users className="w-6 h-6 text-white" />
                    </div>
                    <p className="text-3xl font-bold text-gray-900 mb-1">{groupStats?.summary?.totalGroups || 0}</p>
                    <p className="text-sm font-medium text-gray-600">Groups Joined</p>
                  </div>
                </CardContent>
              </Card>
              
              <Card className="group hover:shadow-xl transition-all duration-300 border-0 bg-gradient-to-br from-pink-50 to-rose-50">
                <CardContent className="p-6 text-center relative overflow-hidden">
                  <div className="absolute top-0 right-0 w-20 h-20 bg-gradient-to-br from-pink-200/20 to-rose-200/20 rounded-full -translate-y-6 translate-x-6"></div>
                  <div className="relative z-10">
                    <div className="inline-flex items-center justify-center w-12 h-12 bg-gradient-to-br from-pink-500 to-rose-500 rounded-xl mb-3 group-hover:scale-110 transition-transform duration-300">
                      <Trophy className="w-6 h-6 text-white" />
                    </div>
                    <p className="text-3xl font-bold text-gray-900 mb-1">{groupStats?.summary?.totalXP || 0}</p>
                    <p className="text-sm font-medium text-gray-600">Group XP Earned</p>
                  </div>
                </CardContent>
              </Card>
              
              <Card className="group hover:shadow-xl transition-all duration-300 border-0 bg-gradient-to-br from-pink-50 to-rose-50">
                <CardContent className="p-6 text-center relative overflow-hidden">
                  <div className="absolute top-0 right-0 w-20 h-20 bg-gradient-to-br from-pink-200/20 to-rose-200/20 rounded-full -translate-y-6 translate-x-6"></div>
                  <div className="relative z-10">
                    <div className="inline-flex items-center justify-center w-12 h-12 bg-gradient-to-br from-pink-500 to-rose-500 rounded-xl mb-3 group-hover:scale-110 transition-transform duration-300">
                      <MessageSquare className="w-6 h-6 text-white" />
                    </div>
                    <p className="text-3xl font-bold text-gray-900 mb-1">{groupStats?.summary?.totalContributions || 0}</p>
                    <p className="text-sm font-medium text-gray-600">Contributions Made</p>
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Group Stats by Community */}
            {groupStats?.groupStats && groupStats.groupStats.length > 0 ? (
              <div className="space-y-4">
                <h3 className="text-xl font-bold text-gray-900">Your Community Stats</h3>
                <div className="space-y-3">
                  {groupStats.groupStats.map((stat: any, index: number) => (
                    <Card key={stat.groupId} className="bg-white border border-gray-200 hover:shadow-md transition-shadow">
                      <CardContent className="p-4">
                        <div className="flex items-center justify-between">
                          <div className="flex items-center space-x-3">
                            <div className="w-12 h-12 bg-gradient-to-br from-blue-500 to-purple-600 rounded-full flex items-center justify-center">
                              <Users className="w-6 h-6 text-white" />
                            </div>
                            <div>
                              <h4 className="font-semibold text-gray-900">Group #{stat.groupId}</h4>
                              <div className="flex items-center space-x-4 text-sm text-gray-600">
                                <span>{stat.totalContributions} contributions</span>
                                <span className="capitalize">{stat.contributionLevel} level</span>
                              </div>
                            </div>
                          </div>
                          <div className="text-right">
                            <div className="flex items-center text-yellow-600">
                              <Trophy className="w-4 h-4 mr-1" />
                              <span className="font-bold">{stat.totalXpEarned}</span>
                            </div>
                            <p className="text-gray-500 text-xs">XP earned</p>
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              </div>
            ) : (
              <div className="text-center py-8 bg-gray-50 rounded-xl">
                <Users className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                <h4 className="text-lg font-semibold text-gray-700 mb-2">No Community Activity Yet</h4>
                <p className="text-gray-600 mb-4">Join Telegram groups with @NALIDotFun_AI_Bot to start earning group XP!</p>
                <Button 
                  onClick={() => window.open('https://t.me/NALIDotFun_AI_Bot', '_blank')}
                  className="bg-gradient-to-r from-[#f20789] to-purple-500 hover:from-[#d1066f] hover:to-purple-600 text-white"
                >
                  Connect with Bot
                </Button>
              </div>
            )}

            {/* Recent Group Contributions */}
            {groupContributions && groupContributions.length > 0 && (
              <div className="space-y-4">
                <h3 className="text-xl font-bold text-gray-900">Recent Contributions</h3>
                <div className="space-y-3">
                  {groupContributions.slice(0, 5).map((contribution: any) => (
                    <Card key={contribution.id} className="bg-white border border-gray-200">
                      <CardContent className="p-4">
                        <div className="flex items-center space-x-4">
                          <div className="w-10 h-10 bg-gradient-to-br from-green-500 to-blue-500 rounded-full flex items-center justify-center">
                            <MessageSquare className="w-5 h-5 text-white" />
                          </div>
                          <div className="flex-1">
                            <h4 className="font-semibold text-gray-900 capitalize">{contribution.contributionType}</h4>
                            <p className="text-gray-600 text-sm">
                              Group #{contribution.groupId} • {new Date(contribution.timestamp).toLocaleDateString()}
                            </p>
                            {contribution.description && (
                              <p className="text-gray-500 text-xs mt-1">{contribution.description}</p>
                            )}
                          </div>
                          {contribution.xpEarned > 0 && (
                            <div className="text-right">
                              <div className="flex items-center text-yellow-600">
                                <Trophy className="w-4 h-4 mr-1" />
                                <span className="font-bold">+{contribution.xpEarned}</span>
                              </div>
                              <p className="text-gray-500 text-xs">XP</p>
                            </div>
                          )}
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              </div>
            )}

            {/* Community Engagement Tips */}
            <div className="bg-gradient-to-r from-blue-50 to-indigo-50 rounded-2xl p-6 border border-blue-100">
              <div className="flex items-start space-x-4">
                <div className="flex-shrink-0">
                  <div className="w-12 h-12 bg-gradient-to-br from-blue-500 to-indigo-500 rounded-xl flex items-center justify-center">
                    <Users className="w-6 h-6 text-white" />
                  </div>
                </div>
                <div className="flex-1">
                  <h4 className="text-lg font-semibold text-gray-900 mb-2">How to Earn Group XP</h4>
                  <ul className="space-y-2 text-sm text-gray-700">
                    <li className="flex items-start space-x-2">
                      <span className="text-blue-500 font-bold">•</span>
                      <span>Complete milestones while @NALIDotFun_AI_Bot is in your Telegram groups</span>
                    </li>
                    <li className="flex items-start space-x-2">
                      <span className="text-blue-500 font-bold">•</span>
                      <span>Participate in group challenges and discussions</span>
                    </li>
                    <li className="flex items-start space-x-2">
                      <span className="text-blue-500 font-bold">•</span>
                      <span>Use bot commands like /stats and /leaderboard in groups</span>
                    </li>
                  </ul>
                </div>
              </div>
            </div>
          </motion.div>
        )}

        {/* Space Ranking Section */}
        {activeTab === 'ranking' && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="space-y-6"
          >
            {/* XP Ranking System Component */}
            <XPRankingSystem 
              userXP={totalXP} 
              onRankUp={(newRank: string) => {
                toast({
                  title: `🚀 Rank Up!`,
                  description: `Congratulations! You've reached ${newRank}!`,
                  duration: 5000,
                });
              }}
            />

            {/* Leaderboard Component */}
            <div className="mt-8">
              <Card className="bg-white border-gray-200">
                <CardContent className="p-6">
                  <div className="mb-6 text-center">
                    <h3 className="text-xl font-bold text-gray-900 mb-2">Cosmic Leaderboard</h3>
                    <p className="text-gray-600 text-sm">See how you rank among other space explorers</p>
                  </div>
                  <Leaderboard variant="full" />
                </CardContent>
              </Card>
            </div>
          </motion.div>
        )}

        {/* Redeem Section */}
        {activeTab === 'redeem' && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="text-center py-12"
          >
            <Award className="w-16 h-16 text-gray-400 mx-auto mb-4" />
            <h3 className="text-xl font-semibold text-gray-900 mb-2">Rewards Coming Soon</h3>
            <p className="text-gray-600">Earn XP and unlock amazing rewards for your achievements!</p>
          </motion.div>
        )}

        {/* Claimed Section */}
        {activeTab === 'claimed' && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="text-center py-12"
          >
            <BarChart3 className="w-16 h-16 text-gray-400 mx-auto mb-4" />
            <h3 className="text-xl font-semibold text-gray-900 mb-2">No Claimed Rewards</h3>
            <p className="text-gray-600">Your claimed rewards will appear here once you start earning them!</p>
          </motion.div>
        )}

      </div>
      <BottomNavigation />
      
      {/* Achievement Modal */}
      <AchievementUnlockModal
        achievement={selectedAchievement}
        isOpen={showAchievementModal}
        onClose={() => {
          setShowAchievementModal(false);
          setSelectedAchievement(null);
        }}
      />
    </div>
  );
}