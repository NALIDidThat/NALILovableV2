import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { useLocation } from "wouter";
import { motion, AnimatePresence } from "framer-motion";
import { 
  ArrowLeft, 
  Activity, 
  Trophy, 
  Target, 
  Calendar,
  TrendingUp,
  CheckCircle2,
  Clock,
  Zap,
  Users,
  Filter,
  Search,
  RefreshCw,
  Award,
  Star,
  Heart
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

interface ActivityItem {
  id: string;
  type: 'milestone' | 'achievement' | 'streak' | 'goal_start' | 'check_in' | 'activity_complete' | 'level_up' | 'partnership_start';
  title: string;
  description: string;
  timestamp: string;
  user: {
    id: string;
    name: string;
    avatar?: string;
    isCurrentUser: boolean;
    level?: number;
    totalXP?: number;
  };
  metadata?: {
    xpGained?: number;
    streakCount?: number;
    achievementIcon?: string;
    activityName?: string;
    difficulty?: string;
    completionRate?: number;
  };
}

function ActivityCard({ activity }: { activity: ActivityItem }) {
  const getIcon = () => {
    switch (activity.type) {
      case 'milestone': return <Target className="text-white" size={20} />;
      case 'achievement': return <Trophy className="text-white" size={20} />;
      case 'streak': return <Zap className="text-white" size={20} />;
      case 'goal_start': return <TrendingUp className="text-white" size={20} />;
      case 'check_in': return <CheckCircle2 className="text-white" size={20} />;
      case 'activity_complete': return <Award className="text-white" size={20} />;
      case 'level_up': return <Star className="text-white" size={20} />;
      case 'partnership_start': return <Heart className="text-white" size={20} />;
      default: return <Activity className="text-white" size={20} />;
    }
  };

  const getIconBackground = () => {
    switch (activity.type) {
      case 'milestone': return 'from-blue-500 to-blue-600';
      case 'achievement': return 'from-yellow-500 to-yellow-600';
      case 'streak': return 'from-orange-500 to-orange-600';
      case 'goal_start': return 'from-green-500 to-green-600';
      case 'check_in': return 'from-purple-500 to-purple-600';
      case 'activity_complete': return 'from-[#f20789] to-pink-600';
      case 'level_up': return 'from-indigo-500 to-indigo-600';
      case 'partnership_start': return 'from-rose-500 to-rose-600';
      default: return 'from-gray-500 to-gray-600';
    }
  };

  const getBadgeColor = () => {
    switch (activity.type) {
      case 'milestone': return 'bg-blue-50 text-blue-700 border-blue-200';
      case 'achievement': return 'bg-yellow-50 text-yellow-700 border-yellow-200';
      case 'streak': return 'bg-orange-50 text-orange-700 border-orange-200';
      case 'goal_start': return 'bg-green-50 text-green-700 border-green-200';
      case 'check_in': return 'bg-purple-50 text-purple-700 border-purple-200';
      case 'activity_complete': return 'bg-[#f20789]/10 text-[#f20789] border-[#f20789]/20';
      case 'level_up': return 'bg-indigo-50 text-indigo-700 border-indigo-200';
      case 'partnership_start': return 'bg-rose-50 text-rose-700 border-rose-200';
      default: return 'bg-gray-50 text-gray-700 border-gray-200';
    }
  };

  const formatTimestamp = (timestamp: string) => {
    const date = new Date(timestamp);
    const now = new Date();
    const diffInMinutes = Math.floor((now.getTime() - date.getTime()) / (1000 * 60));
    
    if (diffInMinutes < 60) return `${diffInMinutes}m ago`;
    if (diffInMinutes < 1440) return `${Math.floor(diffInMinutes / 60)}h ago`;
    return `${Math.floor(diffInMinutes / 1440)}d ago`;
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      whileHover={{ scale: 1.02, y: -2 }}
      className="p-5 bg-gradient-to-br from-white to-gray-50 rounded-2xl border-2 border-gray-100 hover:border-[#f20789]/20 hover:shadow-xl transition-all duration-300"
    >
      <div className="flex items-start space-x-4">
        <div className={`w-12 h-12 bg-gradient-to-br ${getIconBackground()} rounded-2xl flex items-center justify-center flex-shrink-0 shadow-lg`}>
          {getIcon()}
        </div>
        <div className="flex-1 min-w-0">
          <div className="flex items-center justify-between mb-2">
            <div className="flex items-center space-x-3">
              <div className="flex items-center space-x-2">
                <h4 className="font-bold text-gray-900">{activity.user.name}</h4>
                {activity.user.level && (
                  <span className="text-xs bg-[#f20789]/10 text-[#f20789] px-2 py-1 rounded-full font-medium">
                    Level {activity.user.level}
                  </span>
                )}
              </div>
              <Badge className={`text-xs font-medium ${getBadgeColor()}`}>
                {activity.type.replace('_', ' ')}
              </Badge>
            </div>
            <span className="text-xs text-gray-500 flex items-center bg-gray-100 px-2 py-1 rounded-full">
              <Clock size={12} className="mr-1" />
              {formatTimestamp(activity.timestamp)}
            </span>
          </div>
          <h5 className="font-bold text-gray-800 mb-2 text-lg">{activity.title}</h5>
          <p className="text-gray-600 mb-3 leading-relaxed">{activity.description}</p>
          {activity.metadata && (
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-3 text-sm">
                {activity.metadata.xpGained && (
                  <span className="bg-green-100 text-green-700 px-3 py-1 rounded-full font-bold">
                    +{activity.metadata.xpGained} XP
                  </span>
                )}
                {activity.metadata.streakCount && (
                  <span className="bg-orange-100 text-orange-700 px-3 py-1 rounded-full font-bold">
                    🔥 {activity.metadata.streakCount} day streak
                  </span>
                )}
                {activity.metadata.completionRate && (
                  <span className="bg-blue-100 text-blue-700 px-3 py-1 rounded-full font-bold">
                    {activity.metadata.completionRate}% complete
                  </span>
                )}
              </div>
              {activity.user.isCurrentUser && (
                <div className="text-xs text-[#f20789] font-medium bg-[#f20789]/10 px-2 py-1 rounded-full">
                  You
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </motion.div>
  );
}

export default function PartnershipActivityFeed() {
  const [, setLocation] = useLocation();
  const [activeTab, setActiveTab] = useState('all');
  const [refreshKey, setRefreshKey] = useState(0);
  const userId = localStorage.getItem('nali_user_id');

  // Fetch partnership activity feed with enhanced real-time updates
  const { data: activities = [], isLoading, refetch } = useQuery<ActivityItem[]>({
    queryKey: [`/api/partnerships/activity-feed/${userId}`, refreshKey],
    enabled: !!userId,
    refetchInterval: 30000, // Refresh every 30 seconds
    refetchOnWindowFocus: true,
    refetchOnMount: true,
  });

  // Fetch current user data for enhanced user experience
  const { data: currentUser } = useQuery({
    queryKey: [`/api/users/${userId}`],
    enabled: !!userId,
  });

  // Enhanced refresh function
  const handleRefresh = () => {
    setRefreshKey(prev => prev + 1);
    refetch();
  };

  const filteredActivities = activeTab === 'all' 
    ? activities
    : activities.filter((activity) => 
        activeTab === 'partner' ? !activity.user.isCurrentUser : activity.user.isCurrentUser
      );

  return (
    <div className="min-h-screen bg-gradient-to-br from-white via-[#f20789]/5 to-purple-50 pb-20">
      <motion.div 
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.5 }}
        className="p-6 space-y-6"
      >
        {/* Enhanced Header with Modern Design */}
        <motion.div 
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="relative"
        >
          <div className="bg-gradient-to-r from-[#f20789] to-purple-600 rounded-3xl p-6 text-white shadow-2xl overflow-hidden">
            <div className="absolute top-0 right-0 w-32 h-32 bg-white/10 rounded-full -translate-y-16 translate-x-16"></div>
            <div className="absolute bottom-0 left-0 w-24 h-24 bg-white/10 rounded-full translate-y-12 -translate-x-12"></div>
            
            <div className="relative z-10">
              <div className="flex items-center justify-between mb-6">
                <Button 
                  variant="ghost" 
                  size="sm"
                  onClick={() => setLocation('/partnership-chat')}
                  className="text-white hover:bg-white/20 transition-colors"
                >
                  <ArrowLeft size={16} className="mr-2" />
                  Partnership Hub
                </Button>
                <div className="flex items-center space-x-3">
                  <Button 
                    variant="ghost" 
                    size="sm"
                    onClick={handleRefresh}
                    className="text-white hover:bg-white/20 transition-colors"
                  >
                    <RefreshCw size={16} className="mr-2" />
                    Refresh
                  </Button>
                  <Button 
                    variant="ghost" 
                    size="sm"
                    onClick={() => setLocation('/dashboard')}
                    className="text-white hover:bg-white/20 font-medium"
                  >
                    Dashboard
                  </Button>
                </div>
              </div>
              
              <div className="text-center">
                <motion.h1 
                  initial={{ scale: 0.9 }}
                  animate={{ scale: 1 }}
                  className="text-3xl font-bold mb-2"
                >
                  Partnership Activity Feed
                </motion.h1>
                <p className="text-white/90 mb-6">Real-time progress tracking with your accountability partner</p>
                
                {/* Enhanced Activity Stats Grid */}
                <div className="grid grid-cols-3 gap-4">
                  <motion.div 
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                    transition={{ delay: 0.1 }}
                    className="bg-white/20 rounded-2xl p-4 backdrop-blur-sm"
                  >
                    <div className="text-2xl font-bold">{activities.length}</div>
                    <div className="text-sm text-white/80">Total Activities</div>
                  </motion.div>
                  <motion.div 
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                    transition={{ delay: 0.2 }}
                    className="bg-white/20 rounded-2xl p-4 backdrop-blur-sm"
                  >
                    <div className="text-2xl font-bold">{activities.filter(a => a.user.isCurrentUser).length}</div>
                    <div className="text-sm text-white/80">Your Progress</div>
                  </motion.div>
                  <motion.div 
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                    transition={{ delay: 0.3 }}
                    className="bg-white/20 rounded-2xl p-4 backdrop-blur-sm"
                  >
                    <div className="text-2xl font-bold">{activities.filter(a => !a.user.isCurrentUser).length}</div>
                    <div className="text-sm text-white/80">Partner Updates</div>
                  </motion.div>
                </div>
              </div>
            </div>
          </div>
        </motion.div>

        {/* Enhanced Activity Tabs with Modern Design */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
        >
          <Tabs value={activeTab} onValueChange={setActiveTab}>
            <div className="bg-white rounded-2xl shadow-xl border-0 p-2 mb-6">
              <TabsList className="grid w-full grid-cols-3 bg-transparent rounded-xl p-1 relative">
                <motion.div
                  className="absolute top-1 bottom-1 bg-gradient-to-r from-[#f20789] to-purple-600 rounded-xl shadow-lg"
                  layoutId="activeTabIndicator"
                  animate={{
                    x: activeTab === 'all' ? '0%' : 
                       activeTab === 'partner' ? '100%' : '200%',
                    width: '33.333%'
                  }}
                  transition={{ type: "spring", stiffness: 300, damping: 30 }}
                />
                <TabsTrigger 
                  value="all" 
                  className={`relative z-10 rounded-xl transition-all duration-200 text-sm font-bold ${
                    activeTab === 'all' ? 'text-white' : 'text-gray-600 hover:text-[#f20789]'
                  }`}
                >
                  <Activity size={16} className="mr-2" />
                  All Activity
                </TabsTrigger>
                <TabsTrigger 
                  value="partner" 
                  className={`relative z-10 rounded-xl transition-all duration-200 text-sm font-bold ${
                    activeTab === 'partner' ? 'text-white' : 'text-gray-600 hover:text-[#f20789]'
                  }`}
                >
                  <Users size={16} className="mr-2" />
                  Partner
                </TabsTrigger>
                <TabsTrigger 
                  value="yours" 
                  className={`relative z-10 rounded-xl transition-all duration-200 text-sm font-bold ${
                    activeTab === 'yours' ? 'text-white' : 'text-gray-600 hover:text-[#f20789]'
                  }`}
                >
                  <TrendingUp size={16} className="mr-2" />
                  Your Progress
                </TabsTrigger>
              </TabsList>
            </div>

            {/* Enhanced Activity Feed Content */}
            <TabsContent value={activeTab} className="space-y-6">
              <Card className="bg-white rounded-3xl shadow-2xl border-0 overflow-hidden">
                <CardHeader className="bg-gradient-to-r from-[#f20789]/5 to-purple-50 border-b border-gray-100">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-3">
                      <div className="w-12 h-12 bg-gradient-to-r from-[#f20789] to-purple-500 rounded-2xl flex items-center justify-center shadow-lg">
                        <Activity className="text-white" size={20} />
                      </div>
                      <div>
                        <CardTitle className="text-xl font-bold text-gray-900">
                          {activeTab === 'all' ? 'All Activity' : 
                           activeTab === 'partner' ? 'Partner Updates' : 'Your Progress'}
                        </CardTitle>
                        <p className="text-gray-600">
                          {activeTab === 'all' ? 'Complete partnership activity timeline' : 
                           activeTab === 'partner' ? 'See what your partner has been up to' : 'Track your personal achievements'}
                        </p>
                      </div>
                    </div>
                    {filteredActivities.length > 0 && (
                      <div className="flex items-center space-x-3">
                        <div className="bg-gradient-to-r from-[#f20789] to-purple-500 text-white px-4 py-2 rounded-full shadow-lg">
                          <span className="text-sm font-bold">{filteredActivities.length} updates</span>
                        </div>
                        <div className="w-3 h-3 bg-green-500 rounded-full animate-pulse"></div>
                      </div>
                    )}
                  </div>
                </CardHeader>
                <CardContent className="p-6">
                  <AnimatePresence mode="wait">
                    {isLoading ? (
                      <motion.div 
                        key="loading"
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        className="space-y-4"
                      >
                        {[1, 2, 3, 4, 5].map(i => (
                          <div key={i} className="animate-pulse">
                            <div className="flex items-center space-x-4 p-4">
                              <div className="w-12 h-12 bg-gradient-to-r from-gray-200 to-gray-300 rounded-2xl"></div>
                              <div className="flex-1 space-y-2">
                                <div className="h-4 bg-gradient-to-r from-gray-200 to-gray-300 rounded w-3/4"></div>
                                <div className="h-3 bg-gradient-to-r from-gray-200 to-gray-300 rounded w-1/2"></div>
                              </div>
                            </div>
                          </div>
                        ))}
                      </motion.div>
                    ) : filteredActivities.length > 0 ? (
                      <motion.div 
                        key="activities"
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        className="space-y-6"
                      >
                        {filteredActivities.map((activity, index) => (
                          <motion.div
                            key={activity.id}
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: index * 0.1 }}
                          >
                            <ActivityCard activity={activity} />
                          </motion.div>
                        ))}
                      </motion.div>
                    ) : (
                      <motion.div 
                        key="empty"
                        initial={{ opacity: 0, scale: 0.9 }}
                        animate={{ opacity: 1, scale: 1 }}
                        exit={{ opacity: 0, scale: 0.9 }}
                        className="text-center py-16"
                      >
                        <div className="w-20 h-20 bg-gradient-to-r from-[#f20789]/20 to-purple-200 rounded-full flex items-center justify-center mx-auto mb-6">
                          <Activity className="text-[#f20789]" size={32} />
                        </div>
                        <h3 className="text-2xl font-bold text-gray-900 mb-3">
                          {activeTab === 'partner' ? 'No Partner Activity Yet' : 
                           activeTab === 'yours' ? 'No Progress Updates Yet' : 'No Activity Yet'}
                        </h3>
                        <p className="text-gray-600 mb-8 max-w-md mx-auto">
                          {activeTab === 'partner' ? 'Your partner hasn\'t started any activities yet. Send them a motivational message!' : 
                           activeTab === 'yours' ? 'Start working on your goals to see your progress updates here.' : 
                           'Begin your partnership journey by starting activities and tracking progress together.'}
                        </p>
                        <div className="flex gap-4 justify-center">
                          <Button 
                            onClick={() => setLocation('/explore')}
                            className="bg-gradient-to-r from-[#f20789] to-purple-600 hover:from-[#f20789]/90 hover:to-purple-700 text-white font-bold px-6 py-3 rounded-xl shadow-lg"
                          >
                            <TrendingUp size={18} className="mr-2" />
                            Start New Activity
                          </Button>
                          <Button 
                            variant="outline" 
                            onClick={() => setLocation('/partnership-chat')}
                            className="border-2 border-[#f20789] text-[#f20789] hover:bg-[#f20789] hover:text-white font-bold px-6 py-3 rounded-xl"
                          >
                            <Heart size={18} className="mr-2" />
                            Message Partner
                          </Button>
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </CardContent>
              </Card>
            </TabsContent>
          </Tabs>
        </motion.div>

        {/* Enhanced Quick Actions with Modern Design */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
        >
          <Card className="bg-white rounded-3xl shadow-2xl border-0 overflow-hidden">
            <CardHeader className="bg-gradient-to-r from-[#f20789]/5 to-purple-50 border-b border-gray-100">
              <div className="flex items-center space-x-4">
                <div className="w-12 h-12 bg-gradient-to-r from-[#f20789] to-purple-500 rounded-2xl flex items-center justify-center shadow-lg">
                  <Zap className="text-white" size={20} />
                </div>
                <div>
                  <CardTitle className="text-xl font-bold text-gray-900">Partnership Actions</CardTitle>
                  <p className="text-gray-600">Quick access to partnership features and tools</p>
                </div>
              </div>
            </CardHeader>
            <CardContent className="p-8">
              <div className="grid grid-cols-2 gap-6">
                <motion.div 
                  whileHover={{ scale: 1.05, y: -5 }} 
                  whileTap={{ scale: 0.95 }}
                  transition={{ type: "spring", stiffness: 400, damping: 25 }}
                >
                  <Button
                    variant="outline"
                    onClick={() => setLocation('/partnership-chat')}
                    className="w-full h-20 bg-gradient-to-br from-[#f20789]/10 to-pink-50 border-2 border-[#f20789]/20 hover:border-[#f20789] hover:shadow-xl transition-all duration-300 flex-col gap-2"
                  >
                    <Heart size={24} className="text-[#f20789]" />
                    <span className="text-sm font-bold text-[#f20789]">Partnership Hub</span>
                  </Button>
                </motion.div>

                <motion.div 
                  whileHover={{ scale: 1.05, y: -5 }} 
                  whileTap={{ scale: 0.95 }}
                  transition={{ type: "spring", stiffness: 400, damping: 25 }}
                >
                  <Button
                    variant="outline"
                    onClick={() => setLocation('/milestone-tracker')}
                    className="w-full h-20 bg-gradient-to-br from-green-50 to-emerald-50 border-2 border-green-200 hover:border-green-400 hover:shadow-xl transition-all duration-300 flex-col gap-2"
                  >
                    <Target size={24} className="text-green-600" />
                    <span className="text-sm font-bold text-green-700">Track Progress</span>
                  </Button>
                </motion.div>

                <motion.div 
                  whileHover={{ scale: 1.05, y: -5 }} 
                  whileTap={{ scale: 0.95 }}
                  transition={{ type: "spring", stiffness: 400, damping: 25 }}
                >
                  <Button
                    variant="outline"
                    onClick={() => setLocation('/explore')}
                    className="w-full h-20 bg-gradient-to-br from-purple-50 to-indigo-50 border-2 border-purple-200 hover:border-purple-400 hover:shadow-xl transition-all duration-300 flex-col gap-2"
                  >
                    <TrendingUp size={24} className="text-purple-600" />
                    <span className="text-sm font-bold text-purple-700">New Activity</span>
                  </Button>
                </motion.div>

                <motion.div 
                  whileHover={{ scale: 1.05, y: -5 }} 
                  whileTap={{ scale: 0.95 }}
                  transition={{ type: "spring", stiffness: 400, damping: 25 }}
                >
                  <Button
                    variant="outline"
                    onClick={() => setLocation('/dashboard')}
                    className="w-full h-20 bg-gradient-to-br from-blue-50 to-cyan-50 border-2 border-blue-200 hover:border-blue-400 hover:shadow-xl transition-all duration-300 flex-col gap-2"
                  >
                    <Activity size={24} className="text-blue-600" />
                    <span className="text-sm font-bold text-blue-700">Dashboard</span>
                  </Button>
                </motion.div>
              </div>

              {/* Partnership Status Indicator */}
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.6 }}
                className="mt-8 p-4 bg-gradient-to-r from-[#f20789]/5 to-purple-50 rounded-2xl border border-[#f20789]/10"
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-3">
                    <div className="w-3 h-3 bg-green-500 rounded-full animate-pulse"></div>
                    <span className="text-sm font-medium text-gray-700">Partnership Active</span>
                  </div>
                  <div className="text-xs text-gray-500">
                    Real-time sync enabled
                  </div>
                </div>
              </motion.div>
            </CardContent>
          </Card>
        </motion.div>
      </motion.div>
    </div>
  );
}