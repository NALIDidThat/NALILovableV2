import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { useLocation } from "wouter";
import { motion } from "framer-motion";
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
  Users
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

interface ActivityItem {
  id: string;
  type: 'milestone' | 'achievement' | 'streak' | 'goal_start' | 'check_in';
  title: string;
  description: string;
  timestamp: string;
  user: {
    id: string;
    name: string;
    avatar?: string;
    isCurrentUser: boolean;
  };
  metadata?: {
    xpGained?: number;
    streakCount?: number;
    achievementIcon?: string;
  };
}

function ActivityCard({ activity }: { activity: ActivityItem }) {
  const getIcon = () => {
    switch (activity.type) {
      case 'milestone': return <Target className="text-blue-600" size={20} />;
      case 'achievement': return <Trophy className="text-yellow-600" size={20} />;
      case 'streak': return <Zap className="text-orange-600" size={20} />;
      case 'goal_start': return <TrendingUp className="text-green-600" size={20} />;
      case 'check_in': return <CheckCircle2 className="text-purple-600" size={20} />;
      default: return <Activity className="text-gray-600" size={20} />;
    }
  };

  const getBadgeColor = () => {
    switch (activity.type) {
      case 'milestone': return 'bg-blue-50 text-blue-700 border-blue-200';
      case 'achievement': return 'bg-yellow-50 text-yellow-700 border-yellow-200';
      case 'streak': return 'bg-orange-50 text-orange-700 border-orange-200';
      case 'goal_start': return 'bg-green-50 text-green-700 border-green-200';
      case 'check_in': return 'bg-purple-50 text-purple-700 border-purple-200';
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
      className="p-4 bg-white rounded-xl border border-gray-200 hover:shadow-md transition-shadow"
    >
      <div className="flex items-start space-x-4">
        <div className="w-10 h-10 bg-gradient-to-r from-[#f20789] to-pink-500 rounded-full flex items-center justify-center flex-shrink-0">
          {getIcon()}
        </div>
        <div className="flex-1 min-w-0">
          <div className="flex items-center justify-between mb-2">
            <div className="flex items-center space-x-2">
              <h4 className="font-semibold text-gray-900 text-sm">{activity.user.name}</h4>
              <Badge className={`text-xs ${getBadgeColor()}`}>
                {activity.type.replace('_', ' ')}
              </Badge>
            </div>
            <span className="text-xs text-gray-500 flex items-center">
              <Clock size={12} className="mr-1" />
              {formatTimestamp(activity.timestamp)}
            </span>
          </div>
          <h5 className="font-medium text-gray-800 mb-1">{activity.title}</h5>
          <p className="text-sm text-gray-600 mb-2">{activity.description}</p>
          {activity.metadata && (
            <div className="flex items-center space-x-3 text-xs">
              {activity.metadata.xpGained && (
                <span className="text-green-600 font-medium">+{activity.metadata.xpGained} XP</span>
              )}
              {activity.metadata.streakCount && (
                <span className="text-orange-600 font-medium">{activity.metadata.streakCount} day streak</span>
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
  const userId = localStorage.getItem('nali_user_id');

  // Fetch partnership activity feed
  const { data: activities = [], isLoading } = useQuery<ActivityItem[]>({
    queryKey: [`/api/partnerships/activity-feed/${userId}`],
    enabled: !!userId,
  });

  const filteredActivities = activeTab === 'all' 
    ? activities
    : activities.filter((activity) => 
        activeTab === 'partner' ? !activity.user.isCurrentUser : activity.user.isCurrentUser
      );

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-white pb-20">
      <motion.div 
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.5 }}
        className="p-6 space-y-6"
      >
        {/* Enhanced Header with Gradient */}
        <div className="bg-gradient-to-r from-[#f20789] to-pink-500 rounded-2xl p-6 text-white shadow-lg">
          <div className="flex items-center justify-between mb-4">
            <Button 
              variant="ghost" 
              size="sm"
              onClick={() => setLocation('/partnership-chat')}
              className="text-white hover:bg-white/20"
            >
              <ArrowLeft size={16} className="mr-2" />
              Partnership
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
          <div className="text-center">
            <h1 className="text-2xl font-bold mb-2">Activity Feed</h1>
            <p className="text-pink-100">Track progress with your accountability partner</p>
            
            {/* Activity Stats */}
            <div className="flex justify-center gap-6 mt-4">
              <div className="text-center">
                <div className="text-xl font-bold">{filteredActivities.length}</div>
                <div className="text-xs text-pink-200">Recent Activities</div>
              </div>
              <div className="text-center">
                <div className="text-xl font-bold">{filteredActivities.filter(a => a.user.isCurrentUser).length}</div>
                <div className="text-xs text-pink-200">Your Progress</div>
              </div>
              <div className="text-center">
                <div className="text-xl font-bold">{filteredActivities.filter(a => !a.user.isCurrentUser).length}</div>
                <div className="text-xs text-pink-200">Partner Updates</div>
              </div>
            </div>
          </div>
        </div>

        {/* Enhanced Activity Tabs */}
        <Tabs value={activeTab} onValueChange={setActiveTab}>
          <TabsList className="grid w-full grid-cols-3 bg-white rounded-xl shadow-sm border border-gray-100 p-1">
            <TabsTrigger 
              value="all" 
              className="data-[state=active]:bg-gradient-to-r data-[state=active]:from-[#f20789] data-[state=active]:to-pink-500 data-[state=active]:text-white rounded-lg transition-all duration-200 text-sm font-medium"
            >
              <Activity size={14} className="mr-1" />
              All Activity
            </TabsTrigger>
            <TabsTrigger 
              value="partner" 
              className="data-[state=active]:bg-gradient-to-r data-[state=active]:from-[#f20789] data-[state=active]:to-pink-500 data-[state=active]:text-white rounded-lg transition-all duration-200 text-sm font-medium"
            >
              <Users size={14} className="mr-1" />
              Partner
            </TabsTrigger>
            <TabsTrigger 
              value="yours" 
              className="data-[state=active]:bg-gradient-to-r data-[state=active]:from-[#f20789] data-[state=active]:to-pink-500 data-[state=active]:text-white rounded-lg transition-all duration-200 text-sm font-medium"
            >
              <TrendingUp size={14} className="mr-1" />
              Yours
            </TabsTrigger>
          </TabsList>

          {/* Enhanced Activity Feed */}
          <TabsContent value={activeTab} className="space-y-4">
            <Card className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
              <CardHeader className="bg-gradient-to-r from-gray-50 to-blue-50 border-b border-gray-100">
                <div className="flex items-center space-x-3">
                  <div className="w-10 h-10 bg-gradient-to-r from-[#f20789] to-pink-500 rounded-xl flex items-center justify-center shadow-sm">
                    <Activity className="text-white" size={18} />
                  </div>
                  <div>
                    <CardTitle className="text-lg text-gray-900">Recent Activity</CardTitle>
                    <p className="text-sm text-gray-600">Stay updated on partnership progress</p>
                  </div>
                  {filteredActivities.length > 0 && (
                    <div className="ml-auto">
                      <div className="bg-white px-3 py-1 rounded-full border shadow-sm">
                        <span className="text-xs font-medium text-gray-600">{filteredActivities.length} updates</span>
                      </div>
                    </div>
                  )}
                </div>
              </CardHeader>
              <CardContent className="p-6">
                {isLoading ? (
                  <div className="space-y-4">
                    {[1, 2, 3].map(i => (
                      <div key={i} className="animate-pulse bg-gradient-to-r from-gray-100 to-gray-200 h-20 rounded-xl"></div>
                    ))}
                  </div>
                ) : filteredActivities.length > 0 ? (
                  <div className="space-y-4">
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
                  </div>
                ) : (
                  <div className="text-center py-12">
                    <div className="w-16 h-16 bg-gradient-to-r from-gray-100 to-gray-200 rounded-full flex items-center justify-center mx-auto mb-4">
                      <Activity className="text-gray-400" size={24} />
                    </div>
                    <h3 className="text-lg font-semibold text-gray-900 mb-2">No Activity Yet</h3>
                    <p className="text-gray-600 mb-6">
                      Start working on your goals to see activity updates here.
                    </p>
                    <div className="flex gap-3 justify-center">
                      <Button 
                        onClick={() => setLocation('/activity-assignment')}
                        className="bg-[#f20789] hover:bg-pink-600"
                      >
                        Start New Activity
                      </Button>
                      <Button 
                        variant="outline" 
                        onClick={() => setLocation('/milestone-tracker')}
                        className="border-gray-300 hover:bg-gray-50"
                      >
                        Track Progress
                      </Button>
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>

        {/* Enhanced Quick Actions */}
        <Card className="bg-white rounded-2xl shadow-sm border border-gray-100">
          <CardHeader className="bg-gradient-to-r from-blue-50 to-purple-50 border-b border-gray-100">
            <div className="flex items-center space-x-3">
              <div className="w-8 h-8 bg-gradient-to-r from-blue-500 to-purple-500 rounded-lg flex items-center justify-center">
                <Zap className="text-white" size={16} />
              </div>
              <div>
                <CardTitle className="text-lg text-gray-900">Partnership Actions</CardTitle>
                <p className="text-sm text-gray-600">Quick access to key features</p>
              </div>
            </div>
          </CardHeader>
          <CardContent className="p-6">
            <div className="grid grid-cols-2 gap-4">
              <motion.div whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}>
                <Button
                  variant="outline"
                  onClick={() => setLocation('/partnership')}
                  className="h-16 bg-gradient-to-r from-blue-50 to-blue-100 border-blue-200 hover:from-blue-100 hover:to-blue-200 transition-all duration-200 flex-col gap-1"
                >
                  <TrendingUp size={20} className="text-blue-600" />
                  <span className="text-sm font-medium text-blue-700">Progress Dashboard</span>
                </Button>
              </motion.div>
              <motion.div whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}>
                <Button
                  variant="outline"
                  onClick={() => setLocation('/partnership-chat')}
                  className="h-16 bg-gradient-to-r from-pink-50 to-pink-100 border-pink-200 hover:from-pink-100 hover:to-pink-200 transition-all duration-200 flex-col gap-1"
                >
                  <Calendar size={20} className="text-pink-600" />
                  <span className="text-sm font-medium text-pink-700">Communication</span>
                </Button>
              </motion.div>
              <motion.div whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}>
                <Button
                  variant="outline"
                  onClick={() => setLocation('/milestone-tracker')}
                  className="h-16 bg-gradient-to-r from-green-50 to-green-100 border-green-200 hover:from-green-100 hover:to-green-200 transition-all duration-200 flex-col gap-1"
                >
                  <Target size={20} className="text-green-600" />
                  <span className="text-sm font-medium text-green-700">Track Milestones</span>
                </Button>
              </motion.div>
              <motion.div whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}>
                <Button
                  variant="outline"
                  onClick={() => setLocation('/activity-assignment')}
                  className="h-16 bg-gradient-to-r from-purple-50 to-purple-100 border-purple-200 hover:from-purple-100 hover:to-purple-200 transition-all duration-200 flex-col gap-1"
                >
                  <Activity size={20} className="text-purple-600" />
                  <span className="text-sm font-medium text-purple-700">New Challenge</span>
                </Button>
              </motion.div>
            </div>
          </CardContent>
        </Card>
      </motion.div>
    </div>
  );
}