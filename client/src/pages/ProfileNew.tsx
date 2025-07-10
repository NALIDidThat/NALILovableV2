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
  Activity,
  Sparkles,
  Crown,
  Gem,
  Info
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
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
  const [showRarityGuide, setShowRarityGuide] = useState(false);
  const [redeemedItems, setRedeemedItems] = useState<string[]>([]);
  const [showRedeemAnimation, setShowRedeemAnimation] = useState<string | null>(null);
  const { toast } = useToast();
  const { user: telegramUser } = useTelegram();
  const userId = localStorage.getItem('nali_user_id');
  const isLoggedIn = !!userId;

  // Rarity system definitions
  const rarityConfig = {
    common: { color: 'bg-gray-500', textColor: 'text-gray-600', name: 'Common', icon: Star, glow: 'shadow-gray-200' },
    rare: { color: 'bg-blue-500', textColor: 'text-blue-600', name: 'Rare', icon: Gem, glow: 'shadow-blue-200' },
    epic: { color: 'bg-purple-500', textColor: 'text-purple-600', name: 'Epic', icon: Sparkles, glow: 'shadow-purple-200' },
    legendary: { color: 'bg-orange-500', textColor: 'text-orange-600', name: 'Legendary', icon: Crown, glow: 'shadow-orange-200' }
  };

  // Shop items with rarity and exclusivity
  const shopItems = {
    premium: [
      { id: 'ai_coach_pro', name: 'AI Coach Pro', price: 500, rarity: 'legendary', exclusive: true, description: 'Unlimited AI coaching sessions' },
      { id: 'advanced_analytics', name: 'Advanced Analytics', price: 300, rarity: 'epic', exclusive: false, description: 'Detailed progress insights' },
      { id: 'priority_partnership', name: 'Priority Partnership', price: 200, rarity: 'rare', exclusive: false, description: 'Enhanced partner matching' }
    ],
    cosmetic: [
      { id: 'golden_frame', name: 'Golden Avatar Frame', price: 150, rarity: 'epic', exclusive: true, description: 'Exclusive golden border' },
      { id: 'achievement_badge', name: 'Achievement Badge', price: 100, rarity: 'rare', exclusive: false, description: 'Special achievement display' },
      { id: 'completion_effects', name: 'Completion Effects', price: 75, rarity: 'rare', exclusive: false, description: 'Animated milestone celebrations' },
      { id: 'custom_theme', name: 'Custom Theme', price: 50, rarity: 'common', exclusive: false, description: 'Personalized color scheme' }
    ]
  };

  // Redeem item function with animations
  const handleRedeemItem = (itemId: string, itemName: string, price: number) => {
    if (totalXP < price) return;
    
    setShowRedeemAnimation(itemId);
    setRedeemedItems(prev => [...prev, itemId]);
    
    toast({
      title: "🎉 Item Unlocked!",
      description: `You successfully redeemed ${itemName} for ${price} XP!`,
      duration: 4000,
    });

    // Clear animation after delay
    setTimeout(() => setShowRedeemAnimation(null), 2000);
  };

  const { data: userData, isLoading } = useQuery({
    queryKey: [`/api/users/${userId}`],
    enabled: !!userId,
    staleTime: 60000, // 1 minute cache for user data
    gcTime: 300000, // 5 minutes in cache
    refetchOnWindowFocus: true,
    // Removed aggressive polling interval
  });

  // Fetch user activities with optimized caching
  const { data: userActivities } = useQuery({
    queryKey: [`/api/user-activities/all/${userId}`],
    enabled: !!userId,
    staleTime: 120000, // 2 minute cache
    gcTime: 600000, // 10 minutes in cache
    refetchOnWindowFocus: false, // Reduce unnecessary refetches
  });

  // Get active activities
  const activeActivities = userActivities?.filter((activity: any) => 
    activity.status === 'active' || activity.status === 'in-progress'
  ) || [];

  const { data: activityHistory } = useQuery({
    queryKey: ['/api/activity-history'],
    enabled: !!userId,
    staleTime: 300000, // 5 minute cache for history
    gcTime: 900000, // 15 minutes in cache
  });

  const { data: partnership } = useQuery({
    queryKey: [`/api/partnerships/${userId}`],
    enabled: !!userId,
    staleTime: 180000, // 3 minute cache for partnerships
    gcTime: 600000,
  });

  const { data: userGoals } = useQuery({
    queryKey: [`/api/goals/${userId}`],
    enabled: !!userId,
    staleTime: 240000, // 4 minute cache for goals
    gcTime: 600000,
  });

  const { data: userCheckins } = useQuery({
    queryKey: [`/api/users/checkins/${userId}`],
    enabled: !!userId,
    staleTime: 86400000, // 24 hour cache for checkins
    gcTime: 172800000, // 48 hours in cache
  });

  const { data: completedJourneys } = useQuery({
    queryKey: [`/api/user-activities/completed/${userId}`],
    enabled: !!userId,
    staleTime: 600000, // 10 minute cache for completed journeys
    gcTime: 1800000, // 30 minutes in cache
  });

  const { data: userAchievements } = useQuery({
    queryKey: [`/api/achievements/user/${userId}`],
    enabled: !!userId,
    refetchOnWindowFocus: true,
  });

  const nicknameMutation = useMutation({
    mutationFn: async (newNickname: string) => {
      const response = await apiRequest('PATCH', `/api/users/${userId}`, {
        nickname: newNickname
      });
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [`/api/users/${userId}`] });
      setIsEditingNickname(false);
      toast({
        title: "Nickname updated",
        description: "Your nickname has been successfully updated!"
      });
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to update nickname. Please try again.",
        variant: "destructive"
      });
    }
  });

  const completeMilestoneMutation = useMutation({
    mutationFn: async (milestoneId: number) => {
      const response = await apiRequest('POST', `/api/milestones/${milestoneId}/complete`);
      return response.json();
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: [`/api/user-activities/all/${userId}`] });
      queryClient.invalidateQueries({ queryKey: [`/api/users/${userId}`] });
      toast({
        title: "🎉 Milestone Complete!",
        description: `You earned ${data.xpReward} XP! Keep up the great work!`,
      });
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to complete milestone. Please try again.",
        variant: "destructive"
      });
    }
  });

  if (!isLoggedIn) {
    return (
      <div className="min-h-screen bg-white flex items-center justify-center">
        <div className="text-center space-y-4">
          <LogIn className="w-16 h-16 text-gray-400 mx-auto" />
          <h2 className="text-2xl font-bold text-gray-900">Please log in</h2>
          <p className="text-gray-600">You need to be logged in to view your profile</p>
          <Button onClick={() => setLocation('/auth')} className="bg-[#f20789] hover:bg-[#d1066f] text-white">
            Log In
          </Button>
        </div>
      </div>
    );
  }

  if (isLoading) {
    return (
      <div className="min-h-screen bg-white flex items-center justify-center">
        <div className="text-center space-y-4">
          <div className="w-8 h-8 border-4 border-[#f20789] border-t-transparent rounded-full animate-spin mx-auto"></div>
          <p className="text-gray-600">Loading your profile...</p>
        </div>
      </div>
    );
  }

  const user = userData || {};
  const displayName = user?.nickname || telegramUser?.first_name || user?.fullName || 'NALI User';
  const userAvatar = telegramUser?.photo_url || user?.profilePicture || '';

  // Calculate XP from multiple sources
  const achievementXP = userAchievements?.reduce((total: number, achievement: any) => 
    total + (achievement.unlocked ? (achievement.xpReward || 0) : 0), 0) || 0;
  const checkinXP = userCheckins?.reduce((total: number, checkin: any) => 
    total + (checkin.xpEarned || 5), 0) || 0;
  const milestoneXP = userActivities?.reduce((total: number, userActivity: any) => {
    const completedMilestones = userActivity.milestones?.filter((m: any) => m.status === 'completed') || [];
    return total + completedMilestones.reduce((sum: number, milestone: any) => sum + (milestone.xpReward || 0), 0);
  }, 0) || 0;
  const goalXP = userGoals?.filter((g: any) => g.status === 'completed')
    ?.reduce((total: number, goal: any) => total + (goal.totalXP || 0), 0) || 0;
  const journeyXP = completedJourneys?.reduce((total: number, journey: any) => 
    total + (journey.totalXP || 0), 0) || 0;

  const calculatedXP = achievementXP + checkinXP + milestoneXP + goalXP + journeyXP;
  const totalXP = Math.max(user?.totalXP || 0, calculatedXP);

  // Achievement stats
  const allAchievements = userAchievements || [];
  const unlockedAchievements = allAchievements.filter((achievement: any) => achievement.unlocked);

  const handleEditNickname = () => {
    setNickname(user?.nickname || displayName);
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

  const handleCompleteMilestone = (milestoneId: number) => {
    completeMilestoneMutation.mutate(milestoneId);
  };

  const handleAchievementClick = (achievement: Achievement) => {
    setSelectedAchievement(achievement);
    setShowAchievementModal(true);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 via-white to-gray-50">
      <div className="max-w-lg mx-auto p-4 sm:p-6 pb-24">
        
        {/* Enhanced Profile Header with Background Pattern */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="relative mb-8 overflow-hidden"
        >
          {/* Background Card */}
          <div className="relative bg-gradient-to-br from-[#f20789] via-purple-600 to-blue-600 rounded-3xl p-6 text-white shadow-2xl">
            {/* Decorative Elements */}
            <div className="absolute top-0 right-0 w-32 h-32 bg-white/10 rounded-full -translate-y-16 translate-x-16"></div>
            <div className="absolute bottom-0 left-0 w-24 h-24 bg-white/5 rounded-full translate-y-12 -translate-x-12"></div>
            
            <div className="relative z-10">
              {/* Profile Picture with Enhanced Styling */}
              <div className="flex items-start justify-between mb-6">
                <div className="flex items-center space-x-4">
                  <motion.div 
                    className="relative"
                    whileHover={{ scale: 1.05 }}
                    transition={{ duration: 0.2 }}
                  >
                    <Avatar className="w-20 h-20 border-4 border-white/20 shadow-xl">
                      <AvatarImage src={userAvatar} alt={displayName} />
                      <AvatarFallback className="bg-gradient-to-br from-white/20 to-white/10 text-white text-2xl font-bold backdrop-blur-sm">
                        {displayName.charAt(0).toUpperCase()}
                      </AvatarFallback>
                    </Avatar>
                    {/* Enhanced Verification Badge */}
                    <div className="absolute -bottom-1 -right-1 w-8 h-8 bg-emerald-500 rounded-full flex items-center justify-center shadow-lg border-2 border-white">
                      <CheckCircle size={16} className="text-white" />
                    </div>
                    {/* Level Badge */}
                    <div className="absolute -top-2 -left-2 w-8 h-8 bg-yellow-500 rounded-full flex items-center justify-center shadow-lg border-2 border-white">
                      <span className="text-white text-xs font-bold">{user.level || '1'}</span>
                    </div>
                  </motion.div>
                  
                  <div className="flex-1">
                    {/* Display Name with Edit Option */}
                    {!isEditingNickname ? (
                      <div className="flex items-center space-x-2 mb-2">
                        <h1 className="text-xl font-bold text-white">{displayName}</h1>
                        <Button
                          variant="ghost"
                          size="sm"
                          className="p-1 h-auto hover:bg-white/10"
                          onClick={handleEditNickname}
                        >
                          <Edit size={14} className="text-white/80" />
                        </Button>
                      </div>
                    ) : (
                      <div className="flex items-center space-x-2 mb-2">
                        <Input
                          value={nickname}
                          onChange={(e) => setNickname(e.target.value)}
                          placeholder="Enter nickname"
                          className="text-sm font-bold bg-white/10 border-white/20 text-white placeholder:text-white/60"
                          maxLength={20}
                        />
                        <div className="flex space-x-1">
                          <Button
                            size="sm"
                            onClick={handleSaveNickname}
                            disabled={nicknameMutation.isPending || !nickname.trim()}
                            className="h-7 px-2 bg-emerald-500 hover:bg-emerald-600"
                          >
                            ✓
                          </Button>
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={handleCancelEdit}
                            className="h-7 px-2 border-white/30 text-white hover:bg-white/10"
                          >
                            ✕
                          </Button>
                        </div>
                      </div>
                    )}
                    
                    {/* Username and Status */}
                    {(telegramUser?.username || user?.telegramUsername || user?.username) && (
                      <p className="text-white/80 text-sm mb-1">
                        @{telegramUser?.username || user?.telegramUsername || user?.username}
                      </p>
                    )}
                    
                    {/* Member Badge */}
                    <div className="inline-flex items-center px-3 py-1 bg-white/20 rounded-full backdrop-blur-sm">
                      <div className="w-2 h-2 bg-emerald-400 rounded-full mr-2 animate-pulse"></div>
                      <span className="text-white/90 text-xs font-medium">Active Member</span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Enhanced Stats Row */}
              <div className="grid grid-cols-3 gap-4">
                <motion.div 
                  className="text-center p-4 bg-white/10 rounded-2xl backdrop-blur-sm border border-white/20"
                  whileHover={{ scale: 1.05, backgroundColor: "rgba(255,255,255,0.15)" }}
                  transition={{ duration: 0.2 }}
                >
                  <div className="text-2xl font-bold text-white mb-1">{user.level || '1'}</div>
                  <div className="text-white/80 text-xs font-medium">Level</div>
                </motion.div>
                
                <motion.div 
                  className="text-center p-4 bg-white/10 rounded-2xl backdrop-blur-sm border border-white/20"
                  whileHover={{ scale: 1.05, backgroundColor: "rgba(255,255,255,0.15)" }}
                  transition={{ duration: 0.2 }}
                >
                  <div className="flex items-center justify-center mb-1">
                    <Trophy className="w-5 h-5 text-yellow-400 mr-1" />
                    <span className="text-2xl font-bold text-white">{totalXP}</span>
                  </div>
                  <div className="text-white/80 text-xs font-medium">NALI XP</div>
                </motion.div>
                
                <motion.div 
                  className="text-center p-4 bg-white/10 rounded-2xl backdrop-blur-sm border border-white/20"
                  whileHover={{ scale: 1.05, backgroundColor: "rgba(255,255,255,0.15)" }}
                  transition={{ duration: 0.2 }}
                >
                  <div className="text-2xl font-bold text-white mb-1">
                    {userAchievements?.filter(a => a.unlocked)?.length || 0}
                  </div>
                  <div className="text-white/80 text-xs font-medium">Achievements</div>
                </motion.div>
              </div>
            </div>
          </div>
        </motion.div>

        {/* Enhanced Tab Navigation */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          className="mb-8"
        >
          <div className="bg-white rounded-2xl p-2 shadow-lg border border-gray-100">
            <div className="grid grid-cols-3 lg:grid-cols-6 gap-2">
              {[
                { id: 'experiences', label: 'Journey', shortLabel: 'Journey', icon: Target, active: activeTab === 'experiences' },
                { id: 'achievements', label: 'Awards', shortLabel: 'Awards', icon: Trophy, active: activeTab === 'achievements' },
                { id: 'communities', label: 'Social', shortLabel: 'Social', icon: Users, active: activeTab === 'communities' },
                { id: 'ranking', label: 'Rank', shortLabel: 'Rank', icon: Award, active: activeTab === 'ranking' },
                { id: 'redeem', label: 'Shop', shortLabel: 'Shop', icon: Star, active: activeTab === 'redeem' },
                { id: 'claimed', label: 'Items', shortLabel: 'Items', icon: CheckCircle, active: activeTab === 'claimed' }
              ].map((tab) => (
                <motion.button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id as any)}
                  className={`relative py-3 px-3 text-xs font-semibold rounded-xl transition-all duration-300 text-center whitespace-nowrap overflow-hidden ${
                    tab.active 
                      ? 'bg-gradient-to-r from-[#f20789] to-purple-600 text-white shadow-lg transform scale-[1.02]' 
                      : 'text-gray-600 hover:text-gray-900 hover:bg-gray-50 hover:scale-[1.01]'
                  }`}
                  whileHover={{ y: -1 }}
                  whileTap={{ scale: 0.95 }}
                  transition={{ duration: 0.2 }}
                >
                  {tab.active && (
                    <motion.div
                      className="absolute inset-0 bg-gradient-to-r from-[#f20789] to-purple-600"
                      layoutId="activeTab"
                      transition={{ type: "spring", bounce: 0.2, duration: 0.6 }}
                    />
                  )}
                  <div className="relative z-10 flex flex-col items-center space-y-1">
                    <tab.icon className={`w-4 h-4 ${tab.active ? 'text-white' : 'text-gray-500'}`} />
                    <span className="hidden sm:inline">{tab.label}</span>
                    <span className="sm:hidden">{tab.shortLabel}</span>
                  </div>
                </motion.button>
              ))}
            </div>
          </div>
        </motion.div>

        {/* Tab Content */}
        {activeTab === 'experiences' && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4 }}
            className="space-y-6"
          >
            {/* Journey Overview Stats */}
            <div className="grid grid-cols-2 gap-4">
              <Card className="border-0 shadow-lg">
                <CardContent className="p-4 bg-white">
                  <div className="flex items-center space-x-3">
                    <div className="w-10 h-10 bg-emerald-500 rounded-xl flex items-center justify-center">
                      <CheckCircle className="w-6 h-6 text-white" />
                    </div>
                    <div>
                      <div className="text-2xl font-bold text-emerald-700">
                        {userActivities?.reduce((total: number, activity: any) => 
                          total + (activity.completedMilestones || 0), 0) || 0}
                      </div>
                      <div className="text-emerald-600 text-sm font-medium">Completed</div>
                    </div>
                  </div>
                </CardContent>
              </Card>
              
              <Card className="border-0 shadow-lg">
                <CardContent className="p-4 bg-white">
                  <div className="flex items-center space-x-3">
                    <div className="w-10 h-10 bg-blue-500 rounded-xl flex items-center justify-center">
                      <Target className="w-6 h-6 text-white" />
                    </div>
                    <div>
                      <div className="text-2xl font-bold text-blue-700">
                        {activeActivities.length}
                      </div>
                      <div className="text-blue-600 text-sm font-medium">Active</div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Active Activities */}
            {activeActivities.length > 0 ? (
              <div className="space-y-4">
                <h3 className="text-lg font-semibold text-gray-900 mb-4">Active Journeys</h3>
                {activeActivities.map((userActivity: any) => (
                  <Card key={userActivity.id} className="border-0 shadow-lg hover:shadow-xl transition-shadow cursor-pointer">
                    <CardContent 
                      className="p-6 bg-white"
                      onClick={() => {
                        // Navigate to the appropriate page based on activity type
                        const activityType = userActivity.activity?.type || 'activity';
                        if (activityType === 'journey') {
                          setLocation(`/journey/${userActivity.activityId}`);
                        } else if (activityType === 'challenge') {
                          setLocation(`/challenge/${userActivity.activityId}`);
                        } else {
                          setLocation('/milestone-tracker');
                        }
                      }}
                    >
                      <div className="flex items-start justify-between">
                        <div className="flex-1">
                          <div className="flex items-center gap-3 mb-3">
                            <div className="w-10 h-10 bg-gradient-to-br from-[#f20789] to-purple-500 rounded-xl flex items-center justify-center">
                              <Target className="w-5 h-5 text-white" />
                            </div>
                            <div>
                              <h4 className="font-semibold text-gray-900">{userActivity.activity?.title}</h4>
                              <p className="text-sm text-gray-600">{userActivity.activity?.focusArea}</p>
                            </div>
                          </div>
                          
                          <p className="text-gray-600 text-sm mb-4 line-clamp-2">
                            {userActivity.activity?.description}
                          </p>
                          
                          <div className="flex items-center justify-between mb-3">
                            <div className="text-sm text-gray-600">
                              Progress: {userActivity.progressPercentage || 0}%
                            </div>
                            <div className="text-sm text-gray-600">
                              {userActivity.completedMilestones || 0}/{userActivity.totalMilestones || 0} milestones
                            </div>
                          </div>
                          
                          <div className="w-full bg-gray-200 rounded-full h-2">
                            <div 
                              className="bg-gradient-to-r from-[#f20789] to-purple-500 h-2 rounded-full transition-all duration-300"
                              style={{ width: `${userActivity.progressPercentage || 0}%` }}
                            />
                          </div>
                        </div>
                        
                        <div className="ml-4">
                          <Button 
                            size="sm"
                            className="bg-gradient-to-r from-[#f20789] to-purple-600 text-white"
                          >
                            Continue
                          </Button>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            ) : (
              /* Journey Empty State */
              <Card className="border-0 shadow-lg">
                <CardContent className="p-8 bg-white text-center">
                  <div className="p-6 bg-[#f20789]/10 rounded-3xl inline-flex mb-6">
                    <Trophy className="w-16 h-16 text-[#f20789]" />
                  </div>
                  <h3 className="text-2xl font-bold text-gray-900 mb-4">Start Your Growth Journey</h3>
                  <p className="text-gray-600 mb-6">Transform your goals into achievements with our guided personal development system</p>
                  <div className="space-y-3">
                    <Button 
                      className="w-full bg-gradient-to-r from-[#f20789] to-purple-600 text-white"
                      onClick={() => setLocation('/explore')}
                    >
                      <Target className="w-5 h-5 mr-2" />
                      Browse All Activities
                    </Button>
                    <Button 
                      variant="outline" 
                      className="w-full"
                      onClick={() => setLocation('/activity-assignment')}
                    >
                      <Plus className="w-5 h-5 mr-2" />
                      Create Custom Goal
                    </Button>
                  </div>
                </CardContent>
              </Card>
            )}
          </motion.div>
        )}

        {activeTab === 'achievements' && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4 }}
            className="space-y-6"
          >
            <div className="text-center">
              <div className="inline-flex items-center justify-center w-16 h-16 bg-gradient-to-br from-[#f20789] to-purple-500 rounded-2xl shadow-lg mb-4">
                <Trophy className="w-8 h-8 text-white" />
              </div>
              <h2 className="text-2xl font-bold text-gray-900 mb-2">Achievement Center</h2>
              <p className="text-gray-600">Track your progress and celebrate your milestones</p>
            </div>

            {/* Achievement Stats */}
            <div className="grid grid-cols-3 gap-4">
              <Card className="border-0 shadow-lg">
                <CardContent className="p-4 bg-white text-center">
                  <div className="w-12 h-12 bg-gradient-to-br from-[#f20789] to-purple-500 rounded-xl mx-auto mb-3 flex items-center justify-center">
                    <Trophy className="w-6 h-6 text-white" />
                  </div>
                  <div className="text-2xl font-bold text-gray-900">{unlockedAchievements.length}</div>
                  <div className="text-sm text-gray-600">Unlocked</div>
                </CardContent>
              </Card>
              
              <Card className="border-0 shadow-lg">
                <CardContent className="p-4 bg-white text-center">
                  <div className="w-12 h-12 bg-gradient-to-br from-[#f20789] to-purple-500 rounded-xl mx-auto mb-3 flex items-center justify-center">
                    <Award className="w-6 h-6 text-white" />
                  </div>
                  <div className="text-2xl font-bold text-gray-900">{totalXP}</div>
                  <div className="text-sm text-gray-600">Total XP</div>
                </CardContent>
              </Card>
              
              <Card className="border-0 shadow-lg">
                <CardContent className="p-4 bg-white text-center">
                  <div className="w-12 h-12 bg-gradient-to-br from-[#f20789] to-purple-500 rounded-xl mx-auto mb-3 flex items-center justify-center">
                    <BarChart3 className="w-6 h-6 text-white" />
                  </div>
                  <div className="text-2xl font-bold text-gray-900">
                    {allAchievements.length > 0 ? Math.round((unlockedAchievements.length / allAchievements.length) * 100) : 0}%
                  </div>
                  <div className="text-sm text-gray-600">Complete</div>
                </CardContent>
              </Card>
            </div>

            {/* Achievement Badges */}
            {unlockedAchievements.length > 0 ? (
              <div className="grid grid-cols-2 gap-4">
                {unlockedAchievements.slice(0, 6).map((achievement: any) => (
                  <motion.div
                    key={achievement.id}
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                  >
                    <AchievementBadge 
                      achievement={achievement} 
                      onClick={() => handleAchievementClick(achievement)}
                    />
                  </motion.div>
                ))}
              </div>
            ) : (
              <Card className="border-0 shadow-lg">
                <CardContent className="p-8 bg-white text-center">
                  <Trophy className="w-16 h-16 text-gray-400 mx-auto mb-4" />
                  <h3 className="text-xl font-bold text-gray-900 mb-2">No Achievements Yet</h3>
                  <p className="text-gray-600 mb-4">Complete activities and milestones to unlock achievements!</p>
                  <Button 
                    onClick={() => setLocation('/explore')}
                    className="bg-gradient-to-r from-[#f20789] to-purple-500 text-white"
                  >
                    Start Your Journey
                  </Button>
                </CardContent>
              </Card>
            )}
          </motion.div>
        )}

        {activeTab === 'communities' && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4 }}
            className="space-y-6"
          >
            {/* Partnership Hub Header */}
            <div className="text-center">
              <div className="inline-flex items-center justify-center w-16 h-16 bg-gradient-to-br from-[#f20789] to-purple-500 rounded-2xl shadow-lg mb-4">
                <Users className="w-8 h-8 text-white" />
              </div>
              <h2 className="text-2xl font-bold text-gray-900 mb-2">Partnership Hub</h2>
              <p className="text-gray-600">Connect with accountability partners and grow together</p>
            </div>

            {/* Partnership Status */}
            {partnership ? (
              <Card className="border-0 shadow-lg">
                <CardContent className="p-6 bg-white">
                  <div className="flex items-center justify-between mb-4">
                    <h3 className="text-lg font-semibold text-gray-900">Active Partnership</h3>
                    <div className="flex items-center space-x-2">
                      <div className="w-2 h-2 bg-emerald-500 rounded-full animate-pulse"></div>
                      <span className="text-emerald-600 text-sm font-medium">Connected</span>
                    </div>
                  </div>
                  
                  <div className="flex items-center space-x-4 mb-4">
                    <Avatar className="w-12 h-12 border-2 border-emerald-200">
                      <AvatarFallback className="bg-emerald-100 text-emerald-700">
                        {partnership.partnerName?.charAt(0).toUpperCase() || 'P'}
                      </AvatarFallback>
                    </Avatar>
                    <div className="flex-1">
                      <h4 className="font-semibold text-gray-900">{partnership.partnerName || 'Partner'}</h4>
                      <p className="text-gray-600 text-sm">Level {partnership.partnerLevel || 1} • {partnership.partnerXP || 0} XP</p>
                    </div>
                    <Button
                      size="sm"
                      onClick={() => setLocation('/partnership-chat')}
                      className="bg-gradient-to-r from-[#f20789] to-purple-500 text-white"
                    >
                      <MessageCircle className="w-4 h-4 mr-1" />
                      Chat
                    </Button>
                  </div>

                  <div className="grid grid-cols-3 gap-4 text-center">
                    <div className="p-3 bg-blue-50 rounded-xl">
                      <div className="text-xl font-bold text-blue-700">{partnership.daysConnected || 0}</div>
                      <div className="text-blue-600 text-xs">Days</div>
                    </div>
                    <div className="p-3 bg-green-50 rounded-xl">
                      <div className="text-xl font-bold text-green-700">{partnership.messagesSent || 0}</div>
                      <div className="text-green-600 text-xs">Messages</div>
                    </div>
                    <div className="p-3 bg-purple-50 rounded-xl">
                      <div className="text-xl font-bold text-purple-700">{partnership.syncRate || 85}%</div>
                      <div className="text-purple-600 text-xs">Sync Rate</div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ) : (
              <Card className="border-0 shadow-lg">
                <CardContent className="p-8 bg-white text-center">
                  <div className="p-6 bg-[#f20789]/10 rounded-3xl inline-flex mb-6">
                    <UserPlus className="w-16 h-16 text-[#f20789]" />
                  </div>
                  <h3 className="text-2xl font-bold text-gray-900 mb-4">Find Your Accountability Partner</h3>
                  <p className="text-gray-600 mb-6">Partner with someone to stay motivated and achieve your goals together</p>
                  <Button 
                    className="w-full bg-gradient-to-r from-[#f20789] to-purple-600 text-white mb-3"
                    onClick={() => setLocation('/partnership-chat')}
                  >
                    <UserPlus className="w-5 h-5 mr-2" />
                    Connect with Partner
                  </Button>
                  <Button 
                    variant="outline" 
                    className="w-full"
                    onClick={() => setLocation('/partnership-chat?tab=features')}
                  >
                    Learn About Partnerships
                  </Button>
                </CardContent>
              </Card>
            )}

            {/* Quick Partnership Actions */}
            <div className="grid grid-cols-2 gap-4">
              <Card className="border-0 shadow-lg hover:shadow-xl transition-shadow cursor-pointer" onClick={() => setLocation('/partnership-chat')}>
                <CardContent className="p-6 bg-white text-center">
                  <div className="w-12 h-12 bg-gradient-to-br from-blue-500 to-indigo-500 rounded-xl mx-auto mb-3 flex items-center justify-center">
                    <MessageSquare className="w-6 h-6 text-white" />
                  </div>
                  <h4 className="font-semibold text-gray-900 mb-2">Partnership Chat</h4>
                  <p className="text-gray-600 text-sm">Connect and communicate with your accountability partner</p>
                </CardContent>
              </Card>

              <Card className="border-0 shadow-lg hover:shadow-xl transition-shadow cursor-pointer" onClick={() => setLocation('/partner-profile/1')}>
                <CardContent className="p-6 bg-white text-center">
                  <div className="w-12 h-12 bg-gradient-to-br from-emerald-500 to-green-500 rounded-xl mx-auto mb-3 flex items-center justify-center">
                    <Target className="w-6 h-6 text-white" />
                  </div>
                  <h4 className="font-semibold text-gray-900 mb-2">Progress Tracking</h4>
                  <p className="text-gray-600 text-sm">View your partner's milestones and achievements</p>
                </CardContent>
              </Card>
            </div>

            {/* Partnership Features */}
            <Card className="border-0 shadow-lg">
              <CardContent className="p-6 bg-white">
                <h3 className="text-lg font-semibold text-gray-900 mb-4">Partnership Benefits</h3>
                <div className="space-y-3">
                  <div className="flex items-center space-x-3">
                    <div className="w-8 h-8 bg-emerald-100 rounded-full flex items-center justify-center">
                      <CheckCircle className="w-5 h-5 text-emerald-600" />
                    </div>
                    <div>
                      <h4 className="font-medium text-gray-900">Milestone Celebrations</h4>
                      <p className="text-gray-600 text-sm">Get notified when your partner completes goals</p>
                    </div>
                  </div>
                  
                  <div className="flex items-center space-x-3">
                    <div className="w-8 h-8 bg-blue-100 rounded-full flex items-center justify-center">
                      <MessageCircle className="w-5 h-5 text-blue-600" />
                    </div>
                    <div>
                      <h4 className="font-medium text-gray-900">Motivational Messaging</h4>
                      <p className="text-gray-600 text-sm">Send encouragement and stay connected</p>
                    </div>
                  </div>
                  
                  <div className="flex items-center space-x-3">
                    <div className="w-8 h-8 bg-purple-100 rounded-full flex items-center justify-center">
                      <Activity className="w-5 h-5 text-purple-600" />
                    </div>
                    <div>
                      <h4 className="font-medium text-gray-900">Shared Progress</h4>
                      <p className="text-gray-600 text-sm">Track each other's journey and achievements</p>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Leaderboard Preview */}
            <Card className="border-0 shadow-lg">
              <CardContent className="p-6 bg-white">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-lg font-semibold text-gray-900">Community Leaderboard</h3>
                  <Button 
                    variant="outline" 
                    size="sm"
                    onClick={() => setActiveTab('ranking')}
                  >
                    View Full Ranking
                  </Button>
                </div>
                <Leaderboard variant="compact" />
              </CardContent>
            </Card>
          </motion.div>
        )}

        {activeTab === 'ranking' && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4 }}
            className="space-y-6"
          >
            <XPRankingSystem userXP={totalXP} />
            <Leaderboard variant="full" />
          </motion.div>
        )}

        {activeTab === 'redeem' && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4 }}
            className="space-y-6"
          >
            {/* Shop Header */}
            <div className="text-center">
              <div className="inline-flex items-center justify-center w-16 h-16 bg-gradient-to-br from-[#f20789] to-purple-500 rounded-2xl shadow-lg mb-4">
                <Star className="w-8 h-8 text-white" />
              </div>
              <h2 className="text-2xl font-bold text-gray-900 mb-2">XP Rewards Shop</h2>
              <p className="text-gray-600">Redeem your hard-earned XP for exclusive rewards and benefits</p>
              
              {/* Rarity Guide Button */}
              <Dialog open={showRarityGuide} onOpenChange={setShowRarityGuide}>
                <DialogTrigger asChild>
                  <Button 
                    variant="outline" 
                    size="sm" 
                    className="mt-3 border-[#f20789] text-[#f20789] hover:bg-[#f20789] hover:text-white"
                  >
                    <Info className="w-4 h-4 mr-2" />
                    Rarity Guide
                  </Button>
                </DialogTrigger>
                <DialogContent className="max-w-md bg-white border-0 shadow-2xl">
                  <DialogHeader>
                    <DialogTitle className="flex items-center space-x-2">
                      <Sparkles className="w-5 h-5 text-[#f20789]" />
                      <span>Item Rarity & Exclusivity Guide</span>
                    </DialogTitle>
                  </DialogHeader>
                  <div className="space-y-4 pt-4">
                    <div className="space-y-3">
                      {Object.entries(rarityConfig).map(([key, config]) => {
                        const IconComponent = config.icon;
                        return (
                          <div key={key} className="flex items-center space-x-3 p-3 bg-gray-50 rounded-xl">
                            <div className={`w-10 h-10 ${config.color} rounded-xl flex items-center justify-center`}>
                              <IconComponent className="w-5 h-5 text-white" />
                            </div>
                            <div>
                              <h4 className={`font-semibold ${config.textColor} capitalize`}>{config.name}</h4>
                              <p className="text-gray-600 text-sm">
                                {key === 'common' && 'Standard items available to all users'}
                                {key === 'rare' && 'Special items with enhanced features'}
                                {key === 'epic' && 'Premium items with exclusive benefits'}
                                {key === 'legendary' && 'Ultra-rare items with maximum perks'}
                              </p>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                    
                    <div className="border-t pt-4">
                      <h4 className="font-semibold text-gray-900 mb-2">Exclusivity Indicators</h4>
                      <div className="space-y-2 text-sm">
                        <div className="flex items-center space-x-2">
                          <Crown className="w-4 h-4 text-orange-500" />
                          <span className="text-gray-700">Limited Edition - Only available for a limited time</span>
                        </div>
                        <div className="flex items-center space-x-2">
                          <Sparkles className="w-4 h-4 text-purple-500" />
                          <span className="text-gray-700">Exclusive - Special unlock requirements</span>
                        </div>
                      </div>
                    </div>
                  </div>
                </DialogContent>
              </Dialog>
            </div>

            {/* XP Balance Card */}
            <Card className="border-0 shadow-lg">
              <CardContent className="p-6 bg-gradient-to-r from-[#f20789] to-purple-600 text-white">
                <div className="flex items-center justify-between">
                  <div>
                    <h3 className="text-lg font-semibold mb-1">Available XP Balance</h3>
                    <div className="text-3xl font-bold">{totalXP} XP</div>
                  </div>
                  <div className="w-16 h-16 bg-white/20 rounded-2xl flex items-center justify-center">
                    <Star className="w-8 h-8 text-white" />
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Shop Categories */}
            <div className="grid grid-cols-2 gap-4 mb-6">
              <Card className="border-0 shadow-lg hover:shadow-xl transition-shadow cursor-pointer">
                <CardContent className="p-4 bg-white text-center">
                  <div className="w-12 h-12 bg-gradient-to-br from-purple-500 to-indigo-500 rounded-xl mx-auto mb-3 flex items-center justify-center">
                    <Trophy className="w-6 h-6 text-white" />
                  </div>
                  <h4 className="font-semibold text-gray-900 mb-1">Premium Features</h4>
                  <p className="text-gray-600 text-xs">Unlock advanced functionality</p>
                </CardContent>
              </Card>

              <Card className="border-0 shadow-lg hover:shadow-xl transition-shadow cursor-pointer">
                <CardContent className="p-4 bg-white text-center">
                  <div className="w-12 h-12 bg-gradient-to-br from-emerald-500 to-green-500 rounded-xl mx-auto mb-3 flex items-center justify-center">
                    <Award className="w-6 h-6 text-white" />
                  </div>
                  <h4 className="font-semibold text-gray-900 mb-1">Cosmetic Items</h4>
                  <p className="text-gray-600 text-xs">Customize your profile</p>
                </CardContent>
              </Card>
            </div>

            {/* Premium Features */}
            <Card className="border-0 shadow-lg">
              <CardContent className="p-6 bg-white">
                <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
                  <Trophy className="w-5 h-5 text-purple-600 mr-2" />
                  Premium Features
                </h3>
                <div className="space-y-4">
                  {shopItems.premium.map((item) => {
                    const rarity = rarityConfig[item.rarity as keyof typeof rarityConfig];
                    const RarityIcon = rarity.icon;
                    const isRedeemed = redeemedItems.includes(item.id);
                    const isAnimating = showRedeemAnimation === item.id;
                    
                    return (
                      <motion.div
                        key={item.id}
                        className={`relative flex items-center justify-between p-4 rounded-xl border transition-all duration-300 ${
                          isRedeemed ? 'bg-emerald-50 border-emerald-200' : 'bg-gray-50 border-gray-100 hover:shadow-lg'
                        } ${isAnimating ? `animate-pulse ${rarity.glow}` : ''}`}
                        whileHover={{ scale: 1.02, y: -2 }}
                        whileTap={{ scale: 0.98 }}
                      >
                        {/* Rarity indicator */}
                        <div className="absolute top-2 right-2 flex items-center space-x-1">
                          <RarityIcon className={`w-4 h-4 ${rarity.textColor}`} />
                          {item.exclusive && <Crown className="w-3 h-3 text-orange-500" />}
                        </div>
                        
                        <div className="flex items-center space-x-3">
                          <div className={`w-10 h-10 ${rarity.color} rounded-xl flex items-center justify-center relative`}>
                            <Target className="w-5 h-5 text-white" />
                            {isAnimating && (
                              <motion.div
                                className="absolute inset-0 rounded-xl bg-white/30"
                                animate={{ scale: [1, 1.2, 1], opacity: [0.7, 0, 0.7] }}
                                transition={{ duration: 0.6, repeat: 3 }}
                              />
                            )}
                          </div>
                          <div>
                            <div className="flex items-center space-x-2">
                              <h4 className="font-semibold text-gray-900">{item.name}</h4>
                              <span className={`text-xs px-2 py-1 rounded-full ${rarity.color} text-white capitalize`}>
                                {item.rarity}
                              </span>
                            </div>
                            <p className="text-gray-600 text-sm">{item.description}</p>
                          </div>
                        </div>
                        
                        <div className="text-right">
                          <div className={`text-lg font-bold ${rarity.textColor}`}>{item.price} XP</div>
                          <Button 
                            size="sm" 
                            className={`${rarity.color} hover:opacity-90 text-white transition-all duration-300`}
                            disabled={totalXP < item.price || isRedeemed}
                            onClick={() => handleRedeemItem(item.id, item.name, item.price)}
                          >
                            {isRedeemed ? '✓ Owned' : totalXP >= item.price ? 'Redeem' : 'Need More XP'}
                          </Button>
                        </div>
                        
                        {/* Unlock animation effect */}
                        {isAnimating && (
                          <motion.div
                            className="absolute inset-0 rounded-xl bg-gradient-to-r from-yellow-400/20 to-orange-400/20 pointer-events-none"
                            initial={{ opacity: 0, scale: 0.8 }}
                            animate={{ opacity: 1, scale: 1 }}
                            exit={{ opacity: 0, scale: 1.2 }}
                            transition={{ duration: 0.5 }}
                          />
                        )}
                      </motion.div>
                    );
                  })}
                </div>
              </CardContent>
            </Card>

            {/* Cosmetic Items */}
            <Card className="border-0 shadow-lg">
              <CardContent className="p-6 bg-white">
                <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
                  <Award className="w-5 h-5 text-emerald-600 mr-2" />
                  Profile Customization
                </h3>
                <div className="grid grid-cols-2 gap-4">
                  {shopItems.cosmetic.map((item) => {
                    const rarity = rarityConfig[item.rarity as keyof typeof rarityConfig];
                    const RarityIcon = rarity.icon;
                    const isRedeemed = redeemedItems.includes(item.id);
                    const isAnimating = showRedeemAnimation === item.id;
                    
                    return (
                      <motion.div
                        key={item.id}
                        className={`relative p-4 rounded-xl border transition-all duration-300 ${
                          isRedeemed ? 'bg-emerald-50 border-emerald-200' : 'bg-gradient-to-br from-gray-50 to-gray-100 border-gray-200 hover:shadow-xl'
                        } ${isAnimating ? `animate-pulse ${rarity.glow}` : ''}`}
                        whileHover={{ scale: 1.05, y: -3 }}
                        whileTap={{ scale: 0.95 }}
                      >
                        {/* Rarity indicator */}
                        <div className="absolute top-2 right-2 flex items-center space-x-1">
                          <RarityIcon className={`w-3 h-3 ${rarity.textColor}`} />
                          {item.exclusive && <Crown className="w-3 h-3 text-orange-500" />}
                        </div>
                        
                        <div className={`w-12 h-12 ${rarity.color} rounded-xl mx-auto mb-3 flex items-center justify-center relative`}>
                          <Star className="w-6 h-6 text-white" />
                          {isAnimating && (
                            <motion.div
                              className="absolute inset-0 rounded-xl bg-white/30"
                              animate={{ scale: [1, 1.2, 1], opacity: [0.7, 0, 0.7] }}
                              transition={{ duration: 0.6, repeat: 3 }}
                            />
                          )}
                        </div>
                        
                        <div className="text-center">
                          <div className="flex items-center justify-center space-x-1 mb-2">
                            <h4 className="font-semibold text-gray-900 text-sm">{item.name}</h4>
                          </div>
                          <span className={`inline-block text-xs px-2 py-1 rounded-full ${rarity.color} text-white capitalize mb-2`}>
                            {item.rarity}
                          </span>
                          <div className={`text-lg font-bold ${rarity.textColor} mb-2`}>{item.price} XP</div>
                          <Button 
                            size="sm" 
                            className={`w-full ${rarity.color} hover:opacity-90 text-white transition-all duration-300`}
                            disabled={totalXP < item.price || isRedeemed}
                            onClick={() => handleRedeemItem(item.id, item.name, item.price)}
                          >
                            {isRedeemed ? '✓ Owned' : totalXP >= item.price ? 'Redeem' : 'Locked'}
                          </Button>
                        </div>
                        
                        {/* Unlock animation effect */}
                        {isAnimating && (
                          <motion.div
                            className="absolute inset-0 rounded-xl bg-gradient-to-r from-yellow-400/20 to-orange-400/20 pointer-events-none"
                            initial={{ opacity: 0, scale: 0.8 }}
                            animate={{ opacity: 1, scale: 1 }}
                            exit={{ opacity: 0, scale: 1.2 }}
                            transition={{ duration: 0.5 }}
                          />
                        )}
                        
                        {/* Collection sparkle effect for redeemed items */}
                        {isRedeemed && (
                          <motion.div
                            className="absolute -top-1 -right-1 w-6 h-6 bg-emerald-500 rounded-full flex items-center justify-center"
                            initial={{ scale: 0 }}
                            animate={{ scale: 1 }}
                            transition={{ type: "spring", stiffness: 500, damping: 25 }}
                          >
                            <CheckCircle className="w-4 h-4 text-white" />
                          </motion.div>
                        )}
                      </motion.div>
                    );
                  })}
                </div>
              </CardContent>
            </Card>

            {/* XP Earning Tips */}
            <Card className="border-0 shadow-lg">
              <CardContent className="p-6 bg-gradient-to-r from-blue-50 to-indigo-50">
                <h3 className="text-lg font-semibold text-gray-900 mb-4">💡 Earn More XP</h3>
                <div className="grid grid-cols-2 gap-4 text-sm">
                  <div className="flex items-center space-x-2">
                    <CheckCircle className="w-4 h-4 text-emerald-600" />
                    <span className="text-gray-700">Complete milestones: 10-200 XP</span>
                  </div>
                  <div className="flex items-center space-x-2">
                    <CheckCircle className="w-4 h-4 text-emerald-600" />
                    <span className="text-gray-700">Daily check-ins: 5 XP</span>
                  </div>
                  <div className="flex items-center space-x-2">
                    <CheckCircle className="w-4 h-4 text-emerald-600" />
                    <span className="text-gray-700">Achievement unlocks: 25-100 XP</span>
                  </div>
                  <div className="flex items-center space-x-2">
                    <CheckCircle className="w-4 h-4 text-emerald-600" />
                    <span className="text-gray-700">Partnership activities: Bonus XP</span>
                  </div>
                </div>
              </CardContent>
            </Card>
          </motion.div>
        )}

        {activeTab === 'claimed' && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4 }}
            className="space-y-6"
          >
            {/* Items Header */}
            <div className="text-center">
              <div className="inline-flex items-center justify-center w-16 h-16 bg-gradient-to-br from-[#f20789] to-purple-500 rounded-2xl shadow-lg mb-4">
                <CheckCircle className="w-8 h-8 text-white" />
              </div>
              <h2 className="text-2xl font-bold text-gray-900 mb-2">My Items</h2>
              <p className="text-gray-600">View and manage your redeemed rewards and achievements</p>
            </div>

            {/* Items Stats */}
            <div className="grid grid-cols-3 gap-4">
              <Card className="border-0 shadow-lg">
                <CardContent className="p-4 bg-white text-center">
                  <div className="w-12 h-12 bg-gradient-to-br from-[#f20789] to-purple-500 rounded-xl mx-auto mb-3 flex items-center justify-center">
                    <Trophy className="w-6 h-6 text-white" />
                  </div>
                  <div className="text-2xl font-bold text-gray-900">
                    {redeemedItems.filter(id => shopItems.premium.some(item => item.id === id)).length}
                  </div>
                  <div className="text-sm text-gray-600">Premium Items</div>
                </CardContent>
              </Card>
              
              <Card className="border-0 shadow-lg">
                <CardContent className="p-4 bg-white text-center">
                  <div className="w-12 h-12 bg-gradient-to-br from-emerald-500 to-green-500 rounded-xl mx-auto mb-3 flex items-center justify-center">
                    <Star className="w-6 h-6 text-white" />
                  </div>
                  <div className="text-2xl font-bold text-gray-900">
                    {redeemedItems.filter(id => shopItems.cosmetic.some(item => item.id === id)).length}
                  </div>
                  <div className="text-sm text-gray-600">Cosmetics</div>
                </CardContent>
              </Card>
              
              <Card className="border-0 shadow-lg">
                <CardContent className="p-4 bg-white text-center">
                  <div className="w-12 h-12 bg-gradient-to-br from-blue-500 to-indigo-500 rounded-xl mx-auto mb-3 flex items-center justify-center">
                    <Award className="w-6 h-6 text-white" />
                  </div>
                  <div className="text-2xl font-bold text-gray-900">
                    {redeemedItems.reduce((total, id) => {
                      const item = [...shopItems.premium, ...shopItems.cosmetic].find(item => item.id === id);
                      return total + (item?.price || 0);
                    }, 0)}
                  </div>
                  <div className="text-sm text-gray-600">XP Spent</div>
                </CardContent>
              </Card>
            </div>

            {/* Collection Display or Empty State */}
            {redeemedItems.length > 0 ? (
              <Card className="border-0 shadow-lg">
                <CardContent className="p-6 bg-white">
                  <h3 className="text-lg font-semibold text-gray-900 mb-4">My Collection</h3>
                  <div className="grid grid-cols-2 gap-4">
                    {redeemedItems.map((itemId) => {
                      const item = [...shopItems.premium, ...shopItems.cosmetic].find(item => item.id === itemId);
                      if (!item) return null;
                      
                      const rarity = rarityConfig[item.rarity as keyof typeof rarityConfig];
                      const RarityIcon = rarity.icon;
                      
                      return (
                        <motion.div
                          key={itemId}
                          className="p-4 bg-gradient-to-br from-emerald-50 to-green-50 rounded-xl border-2 border-emerald-200"
                          whileHover={{ scale: 1.02 }}
                          initial={{ opacity: 0, y: 20 }}
                          animate={{ opacity: 1, y: 0 }}
                          transition={{ duration: 0.3 }}
                        >
                          <div className="flex items-center justify-between mb-2">
                            <RarityIcon className={`w-4 h-4 ${rarity.textColor}`} />
                            <CheckCircle className="w-5 h-5 text-emerald-500" />
                          </div>
                          <h4 className="font-semibold text-gray-900 text-sm mb-1">{item.name}</h4>
                          <span className={`inline-block text-xs px-2 py-1 rounded-full ${rarity.color} text-white capitalize`}>
                            {item.rarity}
                          </span>
                        </motion.div>
                      );
                    })}
                  </div>
                </CardContent>
              </Card>
            ) : (
              <Card className="border-0 shadow-lg">
                <CardContent className="p-12 bg-white text-center">
                  <div className="p-6 bg-gray-100 rounded-3xl inline-flex mb-6">
                    <CheckCircle className="w-16 h-16 text-gray-400" />
                  </div>
                  <h3 className="text-2xl font-bold text-gray-900 mb-4">No Items Yet</h3>
                  <p className="text-gray-600 mb-6">Start redeeming XP rewards to build your collection of premium features and cosmetic items</p>
                  <div className="space-y-3">
                    <Button 
                      className="w-full bg-gradient-to-r from-[#f20789] to-purple-600 text-white"
                      onClick={() => setActiveTab('redeem')}
                    >
                      <Star className="w-5 h-5 mr-2" />
                      Browse Shop
                    </Button>
                    <Button 
                      variant="outline" 
                      className="w-full"
                      onClick={() => setLocation('/explore')}
                    >
                      <Target className="w-5 h-5 mr-2" />
                      Earn More XP
                    </Button>
                  </div>
                </CardContent>
              </Card>
            )}

            {/* How to Use Items */}
            <Card className="border-0 shadow-lg">
              <CardContent className="p-6 bg-gradient-to-r from-purple-50 to-indigo-50">
                <h3 className="text-lg font-semibold text-gray-900 mb-4">🎯 How to Use Your Items</h3>
                <div className="space-y-3 text-sm">
                  <div className="flex items-start space-x-3">
                    <div className="w-6 h-6 bg-purple-500 rounded-full flex items-center justify-center mt-0.5">
                      <span className="text-white text-xs font-bold">1</span>
                    </div>
                    <div>
                      <h4 className="font-semibold text-gray-900">Premium Features</h4>
                      <p className="text-gray-600">Automatically activated after redemption. Access via your dashboard or settings.</p>
                    </div>
                  </div>
                  
                  <div className="flex items-start space-x-3">
                    <div className="w-6 h-6 bg-purple-500 rounded-full flex items-center justify-center mt-0.5">
                      <span className="text-white text-xs font-bold">2</span>
                    </div>
                    <div>
                      <h4 className="font-semibold text-gray-900">Cosmetic Items</h4>
                      <p className="text-gray-600">Apply from your profile settings to customize your appearance and avatar.</p>
                    </div>
                  </div>
                  
                  <div className="flex items-start space-x-3">
                    <div className="w-6 h-6 bg-purple-500 rounded-full flex items-center justify-center mt-0.5">
                      <span className="text-white text-xs font-bold">3</span>
                    </div>
                    <div>
                      <h4 className="font-semibold text-gray-900">Achievement Badges</h4>
                      <p className="text-gray-600">Display on your profile to showcase your accomplishments to partners and the community.</p>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </motion.div>
        )}

        {/* Achievement Modal */}
        {selectedAchievement && (
          <AchievementUnlockModal
            achievement={selectedAchievement}
            isOpen={showAchievementModal}
            onClose={() => {
              setShowAchievementModal(false);
              setSelectedAchievement(null);
            }}
          />
        )}

        <BottomNavigation />
      </div>
    </div>
  );
}