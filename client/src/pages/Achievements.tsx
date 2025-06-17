import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Trophy, Star, Gift, CheckCircle } from "lucide-react";
import { motion } from "framer-motion";
import PageHeader from "@/components/PageHeader";
import { triggerHapticFeedback } from "@/lib/telegram";
import { useTelegram } from "@/hooks/use-telegram";

interface Achievement {
  id: number;
  name: string;
  description: string;
  icon: string;
  xpReward: number;
  category: string;
  isActive: boolean;
  createdAt: string;
}

interface UserAchievement {
  id: number;
  userId: string;
  achievementId: number;
  earnedAt: string;
  claimed: boolean;
  claimedAt?: string;
  achievement?: Achievement;
}

export default function Achievements() {
  const { user: telegramUser } = useTelegram();
  const queryClient = useQueryClient();
  const [claimingId, setClaimingId] = useState<number | null>(null);

  // Get all achievements
  const { data: allAchievements, isLoading: loadingAll } = useQuery({
    queryKey: ['/api/achievements'],
    queryFn: () => fetch('/api/achievements').then(res => res.json()).then(data => data.achievements),
  });

  // Get user's unclaimed achievements
  const { data: unclaimedAchievements, isLoading: loadingUnclaimed } = useQuery({
    queryKey: ['/api/users', telegramUser?.id, 'achievements', 'unclaimed'],
    queryFn: () => fetch(`/api/users/${telegramUser?.id}/achievements/unclaimed`).then(res => res.json()).then(data => data.unclaimedAchievements),
    enabled: !!telegramUser?.id,
  });

  // Get user's all achievements
  const { data: userAchievements, isLoading: loadingUser } = useQuery({
    queryKey: ['/api/users', telegramUser?.id, 'achievements'],
    queryFn: () => fetch(`/api/users/${telegramUser?.id}/achievements`).then(res => res.json()).then(data => data.userAchievements),
    enabled: !!telegramUser?.id,
  });

  // Claim achievement mutation
  const claimMutation = useMutation({
    mutationFn: async (userAchievementId: number) => {
      return apiRequest(`/api/achievements/${userAchievementId}/claim`, 'POST');
    },
    onSuccess: () => {
      triggerHapticFeedback('medium');
      // Invalidate relevant queries
      queryClient.invalidateQueries({ queryKey: ['/api/users', telegramUser?.id, 'achievements'] });
      queryClient.invalidateQueries({ queryKey: ['/api/users', telegramUser?.id, 'achievements', 'unclaimed'] });
      queryClient.invalidateQueries({ queryKey: ['/api/auth/me'] }); // Refresh user data for updated XP
      setClaimingId(null);
    },
    onError: (error) => {
      console.error('Failed to claim achievement:', error);
      setClaimingId(null);
    },
  });

  const handleClaimAchievement = (userAchievementId: number) => {
    setClaimingId(userAchievementId);
    triggerHapticFeedback('light');
    claimMutation.mutate(userAchievementId);
  };

  // Create a map of user achievements for easy lookup
  const userAchievementMap = new Map();
  userAchievements?.forEach((ua: UserAchievement) => {
    userAchievementMap.set(ua.achievementId, ua);
  });

  // Get achievement with user achievement data
  const getAchievementWithUserData = (achievement: Achievement) => {
    const userAchievement = userAchievementMap.get(achievement.id);
    return {
      ...achievement,
      userAchievement,
      isEarned: !!userAchievement,
      isClaimed: userAchievement?.claimed || false,
    };
  };

  const getCategoryIcon = (category: string) => {
    switch (category) {
      case 'onboarding': return <Star className="w-5 h-5" />;
      case 'milestone': return <Trophy className="w-5 h-5" />;
      case 'social': return <Gift className="w-5 h-5" />;
      case 'streak': return <CheckCircle className="w-5 h-5" />;
      default: return <Trophy className="w-5 h-5" />;
    }
  };

  const getCategoryColor = (category: string) => {
    switch (category) {
      case 'onboarding': return 'bg-blue-500/10 text-blue-600 border-blue-500/20';
      case 'milestone': return 'bg-yellow-500/10 text-yellow-600 border-yellow-500/20';
      case 'social': return 'bg-green-500/10 text-green-600 border-green-500/20';
      case 'streak': return 'bg-purple-500/10 text-purple-600 border-purple-500/20';
      default: return 'bg-gray-500/10 text-gray-600 border-gray-500/20';
    }
  };

  if (loadingAll || loadingUnclaimed || loadingUser) {
    return (
      <div className="p-6">
        <PageHeader title="Achievements" showBack />
        <div className="space-y-4 mt-6">
          {[1, 2, 3].map((i) => (
            <div key={i} className="bg-white dark:bg-gray-800 rounded-lg p-4 animate-pulse">
              <div className="flex items-center space-x-4">
                <div className="w-12 h-12 bg-gray-300 dark:bg-gray-600 rounded-full"></div>
                <div className="flex-1 space-y-2">
                  <div className="h-4 bg-gray-300 dark:bg-gray-600 rounded w-3/4"></div>
                  <div className="h-3 bg-gray-300 dark:bg-gray-600 rounded w-1/2"></div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  const achievementsWithUserData = allAchievements?.map(getAchievementWithUserData) || [];
  const unclaimedCount = unclaimedAchievements?.length || 0;
  const earnedCount = achievementsWithUserData.filter((a: any) => a.isEarned).length;
  const totalCount = achievementsWithUserData.length;

  return (
    <div className="p-6 bg-gray-50 dark:bg-gray-900 min-h-screen">
      <PageHeader title="Achievements" showBack />
      
      {/* Stats Section */}
      <div className="grid grid-cols-3 gap-4 mt-6 mb-6">
        <Card>
          <CardContent className="p-4 text-center">
            <div className="text-2xl font-bold text-blue-600">{earnedCount}</div>
            <div className="text-sm text-gray-600 dark:text-gray-300">Earned</div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4 text-center">
            <div className="text-2xl font-bold text-green-600">{unclaimedCount}</div>
            <div className="text-sm text-gray-600 dark:text-gray-300">Unclaimed</div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4 text-center">
            <div className="text-2xl font-bold text-purple-600">{totalCount}</div>
            <div className="text-sm text-gray-600 dark:text-gray-300">Total</div>
          </CardContent>
        </Card>
      </div>

      {/* Unclaimed Achievements Section */}
      {unclaimedCount > 0 && (
        <div className="mb-8">
          <h2 className="text-xl font-bold text-gray-900 dark:text-white mb-4 flex items-center">
            <Gift className="w-6 h-6 mr-2 text-yellow-500" />
            Ready to Claim ({unclaimedCount})
          </h2>
          <div className="space-y-3">
            {unclaimedAchievements?.map((userAchievement: UserAchievement) => {
              const achievement = allAchievements?.find((a: Achievement) => a.id === userAchievement.achievementId);
              if (!achievement) return null;

              return (
                <motion.div
                  key={userAchievement.id}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="bg-gradient-to-r from-yellow-50 to-orange-50 dark:from-yellow-900/20 dark:to-orange-900/20 border-2 border-yellow-200 dark:border-yellow-700 rounded-lg p-4"
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-4">
                      <div className="text-3xl">{achievement.icon}</div>
                      <div className="flex-1">
                        <h3 className="font-semibold text-gray-900 dark:text-white">{achievement.name}</h3>
                        <p className="text-sm text-gray-600 dark:text-gray-300 mb-2">{achievement.description}</p>
                        <div className="flex items-center space-x-2">
                          <Badge className={getCategoryColor(achievement.category)}>
                            {getCategoryIcon(achievement.category)}
                            <span className="ml-1 capitalize">{achievement.category}</span>
                          </Badge>
                          <Badge variant="outline" className="text-green-600 border-green-500/20">
                            +{achievement.xpReward} XP
                          </Badge>
                        </div>
                      </div>
                    </div>
                    <Button 
                      onClick={() => handleClaimAchievement(userAchievement.id)}
                      disabled={claimingId === userAchievement.id}
                      className="bg-yellow-500 hover:bg-yellow-600 text-white"
                    >
                      {claimingId === userAchievement.id ? 'Claiming...' : 'Claim'}
                    </Button>
                  </div>
                </motion.div>
              );
            })}
          </div>
        </div>
      )}

      {/* All Achievements Section */}
      <div>
        <h2 className="text-xl font-bold text-gray-900 dark:text-white mb-4 flex items-center">
          <Trophy className="w-6 h-6 mr-2 text-blue-500" />
          All Achievements
        </h2>
        <div className="grid gap-4">
          {achievementsWithUserData.map((achievement: any) => (
            <motion.div
              key={achievement.id}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className={`bg-white dark:bg-gray-800 rounded-lg p-4 border ${
                achievement.isEarned 
                  ? achievement.isClaimed 
                    ? 'border-green-200 dark:border-green-700' 
                    : 'border-yellow-200 dark:border-yellow-700'
                  : 'border-gray-200 dark:border-gray-700'
              }`}
            >
              <div className="flex items-center space-x-4">
                <div className={`text-3xl ${achievement.isEarned ? '' : 'grayscale opacity-50'}`}>
                  {achievement.icon}
                </div>
                <div className="flex-1">
                  <div className="flex items-center space-x-2 mb-1">
                    <h3 className={`font-semibold ${achievement.isEarned ? 'text-gray-900 dark:text-white' : 'text-gray-500 dark:text-gray-400'}`}>
                      {achievement.name}
                    </h3>
                    {achievement.isClaimed && (
                      <CheckCircle className="w-5 h-5 text-green-500" />
                    )}
                  </div>
                  <p className={`text-sm mb-2 ${achievement.isEarned ? 'text-gray-600 dark:text-gray-300' : 'text-gray-400 dark:text-gray-500'}`}>
                    {achievement.description}
                  </p>
                  <div className="flex items-center space-x-2">
                    <Badge className={getCategoryColor(achievement.category)}>
                      {getCategoryIcon(achievement.category)}
                      <span className="ml-1 capitalize">{achievement.category}</span>
                    </Badge>
                    <Badge variant="outline" className="text-green-600 border-green-500/20">
                      +{achievement.xpReward} XP
                    </Badge>
                    {achievement.isEarned && (
                      <Badge variant={achievement.isClaimed ? "default" : "secondary"}>
                        {achievement.isClaimed ? 'Claimed' : 'Earned'}
                      </Badge>
                    )}
                  </div>
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </div>
  );
}