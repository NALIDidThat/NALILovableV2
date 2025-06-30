import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { 
  Users, 
  Trophy, 
  Target, 
  Calendar,
  Award,
  Flame,
  Star,
  Crown,
  Medal,
  TrendingUp,
  Activity,
  Zap
} from "lucide-react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useToast } from "@/hooks/use-toast";

interface GroupStats {
  group: {
    id: number;
    title: string;
    description: string;
    memberCount: number;
    createdAt: string;
  };
  stats: {
    totalMembers: number;
    totalXP: number;
    totalMilestones: number;
    totalActivities: number;
    averageStreak: number;
    hasActiveChallenge: boolean;
  };
}

interface LeaderboardEntry {
  userId: string;
  value: number;
  rank: number;
  user: {
    firstName: string;
    username: string;
    currentStreak: number;
  };
}

interface GroupChallenge {
  challenge: {
    id: number;
    title: string;
    description: string;
    challengeType: string;
    targetValue: number;
    endDate: string;
    status: string;
  } | null;
  participants: number;
  completed: number;
}

export default function GroupDashboard() {
  const [selectedMetric, setSelectedMetric] = useState<'xp' | 'milestones' | 'activities' | 'streaks'>('xp');
  const { toast } = useToast();
  const queryClient = useQueryClient();
  
  // Mock group ID for demo - in real app this would come from URL params or context
  const groupId = 1;

  const { data: groupStats, isLoading: statsLoading } = useQuery<GroupStats>({
    queryKey: ['/api/groups', groupId, 'stats'],
    enabled: !!groupId
  });

  const { data: leaderboard, isLoading: leaderboardLoading } = useQuery<{leaderboard: LeaderboardEntry[], totalMembers: number}>({
    queryKey: ['/api/groups', groupId, 'leaderboard', selectedMetric],
    enabled: !!groupId
  });

  const { data: challenge, isLoading: challengeLoading } = useQuery<GroupChallenge>({
    queryKey: ['/api/groups', groupId, 'challenge'],
    enabled: !!groupId
  });

  // Auto-refresh data every 30 seconds
  useEffect(() => {
    const interval = setInterval(() => {
      queryClient.invalidateQueries({ queryKey: ['/api/groups'] });
    }, 30000);
    return () => clearInterval(interval);
  }, [queryClient]);

  const handleJoinChallenge = async () => {
    try {
      if (!challenge?.challenge) return;
      
      const userId = localStorage.getItem('user-id') || 'demo_user_id';
      
      const response = await fetch(`/api/groups/${groupId}/challenge/${challenge.challenge.id}/join`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ userId })
      });
      
      if (response.ok) {
        toast({
          title: "Challenge Joined!",
          description: "You're now participating in the group challenge.",
        });
        queryClient.invalidateQueries({ queryKey: ['/api/groups'] });
      }
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to join challenge. Please try again.",
        variant: "destructive",
      });
    }
  };

  const getMetricIcon = (metric: string) => {
    switch (metric) {
      case 'xp': return <Star className="w-4 h-4" />;
      case 'milestones': return <Target className="w-4 h-4" />;
      case 'activities': return <Activity className="w-4 h-4" />;
      case 'streaks': return <Flame className="w-4 h-4" />;
      default: return <TrendingUp className="w-4 h-4" />;
    }
  };

  const getRankIcon = (rank: number) => {
    if (rank === 1) return <Crown className="w-5 h-5 text-yellow-500" />;
    if (rank === 2) return <Medal className="w-5 h-5 text-gray-400" />;
    if (rank === 3) return <Award className="w-5 h-5 text-amber-600" />;
    return <span className="w-5 h-5 flex items-center justify-center text-sm font-semibold">{rank}</span>;
  };

  const getSpaceRank = (xp: number): string => {
    if (xp >= 5000) return "Starwalker";
    if (xp >= 2500) return "Admiral";
    if (xp >= 1500) return "Commander";
    if (xp >= 1000) return "Captain";
    if (xp >= 500) return "Navigator";
    if (xp >= 200) return "Explorer";
    return "Recruit";
  };

  if (statsLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-pink-50 to-purple-50 p-4">
        <div className="max-w-6xl mx-auto">
          <div className="animate-pulse space-y-6">
            <div className="h-8 bg-gray-200 rounded w-1/3"></div>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
              {[1, 2, 3, 4].map((i) => (
                <div key={i} className="h-32 bg-gray-200 rounded-lg"></div>
              ))}
            </div>
            <div className="h-96 bg-gray-200 rounded-lg"></div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-pink-50 to-purple-50 p-4">
      <div className="max-w-6xl mx-auto space-y-6">
        
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center space-y-2"
        >
          <h1 className="text-3xl font-bold text-gray-900">
            {groupStats?.group?.title || 'NALI Growth Hub'}
          </h1>
          <p className="text-gray-600">
            {groupStats?.group?.description || 'Group accountability and progress tracking'}
          </p>
          <Badge variant="secondary" className="bg-[#f20789] text-white">
            <Users className="w-4 h-4 mr-1" />
            {groupStats?.stats?.totalMembers || 0} Members
          </Badge>
        </motion.div>

        {/* Stats Overview */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4"
        >
          <Card className="bg-white">
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-600">Total XP</p>
                  <p className="text-2xl font-bold text-[#f20789]">
                    {groupStats?.stats?.totalXP?.toLocaleString() || 0}
                  </p>
                </div>
                <Star className="w-8 h-8 text-[#f20789]" />
              </div>
            </CardContent>
          </Card>

          <Card className="bg-white">
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-600">Milestones</p>
                  <p className="text-2xl font-bold text-[#f20789]">
                    {groupStats?.stats?.totalMilestones || 0}
                  </p>
                </div>
                <Target className="w-8 h-8 text-[#f20789]" />
              </div>
            </CardContent>
          </Card>

          <Card className="bg-white">
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-600">Activities</p>
                  <p className="text-2xl font-bold text-[#f20789]">
                    {groupStats?.stats?.totalActivities || 0}
                  </p>
                </div>
                <Activity className="w-8 h-8 text-[#f20789]" />
              </div>
            </CardContent>
          </Card>

          <Card className="bg-white">
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-600">Avg Streak</p>
                  <p className="text-2xl font-bold text-[#f20789]">
                    {groupStats?.stats?.averageStreak || 0} days
                  </p>
                </div>
                <Flame className="w-8 h-8 text-[#f20789]" />
              </div>
            </CardContent>
          </Card>
        </motion.div>

        {/* Main Content */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
        >
          <Tabs defaultValue="leaderboard" className="space-y-6">
            <TabsList className="grid w-full grid-cols-2 lg:grid-cols-3 bg-white rounded-xl p-1">
              <TabsTrigger 
                value="leaderboard" 
                className="flex items-center gap-2 data-[state=active]:bg-[#f20789] data-[state=active]:text-white"
              >
                <Trophy className="w-4 h-4" />
                Leaderboard
              </TabsTrigger>
              <TabsTrigger 
                value="challenge" 
                className="flex items-center gap-2 data-[state=active]:bg-[#f20789] data-[state=active]:text-white"
              >
                <Target className="w-4 h-4" />
                Challenge
              </TabsTrigger>
              <TabsTrigger 
                value="activity" 
                className="flex items-center gap-2 data-[state=active]:bg-[#f20789] data-[state=active]:text-white"
              >
                <Zap className="w-4 h-4" />
                Activity
              </TabsTrigger>
            </TabsList>

            {/* Leaderboard Tab */}
            <TabsContent value="leaderboard" className="space-y-4">
              <Card className="bg-white">
                <CardHeader>
                  <div className="flex items-center justify-between">
                    <CardTitle className="flex items-center gap-2">
                      <Trophy className="w-5 h-5 text-[#f20789]" />
                      Group Leaderboard
                    </CardTitle>
                    <div className="flex gap-2">
                      {(['xp', 'milestones', 'activities', 'streaks'] as const).map((metric) => (
                        <Button
                          key={metric}
                          variant={selectedMetric === metric ? "default" : "outline"}
                          size="sm"
                          onClick={() => setSelectedMetric(metric)}
                          className={selectedMetric === metric ? "bg-[#f20789] hover:bg-[#f20789]/90" : ""}
                        >
                          {getMetricIcon(metric)}
                          {metric.charAt(0).toUpperCase() + metric.slice(1)}
                        </Button>
                      ))}
                    </div>
                  </div>
                </CardHeader>
                <CardContent className="bg-white">
                  {leaderboardLoading ? (
                    <div className="space-y-3">
                      {[1, 2, 3, 4, 5].map((i) => (
                        <div key={i} className="animate-pulse flex items-center space-x-4">
                          <div className="w-8 h-8 bg-gray-200 rounded-full"></div>
                          <div className="h-4 bg-gray-200 rounded w-1/3"></div>
                          <div className="h-4 bg-gray-200 rounded w-16 ml-auto"></div>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div className="space-y-3">
                      {leaderboard?.leaderboard?.map((entry, index) => (
                        <motion.div
                          key={entry.userId}
                          initial={{ opacity: 0, x: -20 }}
                          animate={{ opacity: 1, x: 0 }}
                          transition={{ delay: index * 0.1 }}
                          className="flex items-center justify-between p-3 rounded-lg bg-gray-50 hover:bg-gray-100 transition-colors"
                        >
                          <div className="flex items-center gap-3">
                            {getRankIcon(entry.rank)}
                            <div>
                              <p className="font-medium">
                                {entry.user?.firstName || entry.user?.username || 'User'}
                              </p>
                              {selectedMetric === 'xp' && (
                                <p className="text-sm text-gray-500">
                                  Space {getSpaceRank(entry.value)}
                                </p>
                              )}
                            </div>
                          </div>
                          <div className="text-right">
                            <p className="font-semibold text-[#f20789]">
                              {entry.value.toLocaleString()}
                              {selectedMetric === 'xp' && ' XP'}
                              {selectedMetric === 'streaks' && ' days'}
                            </p>
                            {entry.user?.currentStreak && selectedMetric !== 'streaks' && (
                              <p className="text-sm text-gray-500">
                                {entry.user.currentStreak} day streak
                              </p>
                            )}
                          </div>
                        </motion.div>
                      ))}
                      {(!leaderboard?.leaderboard || leaderboard.leaderboard.length === 0) && (
                        <div className="text-center py-8 text-gray-500">
                          <Trophy className="w-12 h-12 mx-auto mb-3 opacity-50" />
                          <p>No ranking data yet</p>
                          <p className="text-sm">Complete activities to appear on the leaderboard!</p>
                        </div>
                      )}
                    </div>
                  )}
                </CardContent>
              </Card>
            </TabsContent>

            {/* Challenge Tab */}
            <TabsContent value="challenge" className="space-y-4">
              <Card className="bg-white">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Target className="w-5 h-5 text-[#f20789]" />
                    Group Challenge
                  </CardTitle>
                </CardHeader>
                <CardContent className="bg-white">
                  {challengeLoading ? (
                    <div className="animate-pulse space-y-4">
                      <div className="h-4 bg-gray-200 rounded w-3/4"></div>
                      <div className="h-4 bg-gray-200 rounded w-1/2"></div>
                      <div className="h-8 bg-gray-200 rounded w-32"></div>
                    </div>
                  ) : challenge?.challenge ? (
                    <div className="space-y-4">
                      <div>
                        <h3 className="text-xl font-semibold mb-2">{challenge.challenge.title}</h3>
                        <p className="text-gray-600 mb-4">{challenge.challenge.description}</p>
                        
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
                          <div className="text-center p-3 bg-gray-50 rounded-lg">
                            <p className="text-sm text-gray-600">Target</p>
                            <p className="text-lg font-semibold">
                              {challenge.challenge.targetValue} {challenge.challenge.challengeType.replace('_', ' ')}
                            </p>
                          </div>
                          <div className="text-center p-3 bg-gray-50 rounded-lg">
                            <p className="text-sm text-gray-600">Participants</p>
                            <p className="text-lg font-semibold">{challenge.participants}</p>
                          </div>
                          <div className="text-center p-3 bg-gray-50 rounded-lg">
                            <p className="text-sm text-gray-600">Completed</p>
                            <p className="text-lg font-semibold">{challenge.completed}</p>
                          </div>
                        </div>

                        <div className="mb-4">
                          <div className="flex justify-between text-sm mb-1">
                            <span>Progress</span>
                            <span>{Math.round((challenge.completed / challenge.participants) * 100)}%</span>
                          </div>
                          <Progress 
                            value={(challenge.completed / challenge.participants) * 100} 
                            className="h-2"
                          />
                        </div>

                        <div className="flex gap-2">
                          <Button 
                            onClick={handleJoinChallenge}
                            className="bg-[#f20789] hover:bg-[#f20789]/90"
                          >
                            Join Challenge
                          </Button>
                          <Button variant="outline">
                            View Details
                          </Button>
                        </div>
                      </div>
                    </div>
                  ) : (
                    <div className="text-center py-8 text-gray-500">
                      <Target className="w-12 h-12 mx-auto mb-3 opacity-50" />
                      <p>No active challenge</p>
                      <p className="text-sm mb-4">Start a group challenge to motivate everyone!</p>
                      <Button className="bg-[#f20789] hover:bg-[#f20789]/90">
                        Create Challenge
                      </Button>
                    </div>
                  )}
                </CardContent>
              </Card>
            </TabsContent>

            {/* Activity Tab */}
            <TabsContent value="activity" className="space-y-4">
              <Card className="bg-white">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Zap className="w-5 h-5 text-[#f20789]" />
                    Recent Activity
                  </CardTitle>
                </CardHeader>
                <CardContent className="bg-white">
                  <div className="text-center py-8 text-gray-500">
                    <Zap className="w-12 h-12 mx-auto mb-3 opacity-50" />
                    <p>Activity feed coming soon</p>
                    <p className="text-sm">Track group member achievements and milestones</p>
                  </div>
                </CardContent>
              </Card>
            </TabsContent>
          </Tabs>
        </motion.div>
      </div>
    </div>
  );
}