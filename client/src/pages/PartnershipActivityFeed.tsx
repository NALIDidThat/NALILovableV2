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
  Zap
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
  const { data: activities = [], isLoading } = useQuery({
    queryKey: [`/api/partnerships/activity-feed/${userId}`],
    enabled: !!userId,
  });

  // Mock data for demonstration (would be replaced with real API data)
  const mockActivities: ActivityItem[] = [
    {
      id: '1',
      type: 'milestone',
      title: 'Morning Routine Milestone Completed',
      description: 'Completed "Create a 15-minute morning routine" - 3 days in a row!',
      timestamp: new Date(Date.now() - 30 * 60 * 1000).toISOString(),
      user: { id: 'partner1', name: 'Limitless' },
      metadata: { xpGained: 25 }
    },
    {
      id: '2',
      type: 'achievement',
      title: 'Early Bird Badge Unlocked',
      description: 'Woke up before 7 AM for 7 consecutive days',
      timestamp: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString(),
      user: { id: 'partner1', name: 'Limitless' },
      metadata: { xpGained: 50, achievementIcon: '🌅' }
    },
    {
      id: '3',
      type: 'streak',
      title: '5-Day Productivity Streak',
      description: 'Maintained daily progress for 5 consecutive days',
      timestamp: new Date(Date.now() - 4 * 60 * 60 * 1000).toISOString(),
      user: { id: 'user', name: 'You' },
      metadata: { streakCount: 5, xpGained: 30 }
    },
    {
      id: '4',
      type: 'goal_start',
      title: 'Started New Journey',
      description: 'Began "Mindfulness & Meditation Practice" challenge',
      timestamp: new Date(Date.now() - 6 * 60 * 60 * 1000).toISOString(),
      user: { id: 'partner1', name: 'Limitless' },
    },
    {
      id: '5',
      type: 'check_in',
      title: 'Daily Check-in Completed',
      description: 'Shared progress update and reflection for today',
      timestamp: new Date(Date.now() - 8 * 60 * 60 * 1000).toISOString(),
      user: { id: 'user', name: 'You' },
      metadata: { xpGained: 10 }
    }
  ];

  const filteredActivities = activeTab === 'all' 
    ? mockActivities
    : mockActivities.filter(activity => 
        activeTab === 'partner' ? activity.user.id !== 'user' : activity.user.id === 'user'
      );

  return (
    <div className="min-h-screen bg-white pb-20">
      <div className="p-6 space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <Button 
            variant="ghost" 
            size="sm"
            onClick={() => setLocation('/partnership-chat')}
          >
            <ArrowLeft size={16} className="mr-2" />
            Back
          </Button>
          <div className="text-center">
            <h1 className="text-xl font-bold text-gray-900">Partnership Activity</h1>
            <p className="text-sm text-gray-600">Track progress with your accountability partner</p>
          </div>
          <div className="w-8"></div>
        </div>

        {/* Activity Tabs */}
        <Tabs value={activeTab} onValueChange={setActiveTab}>
          <TabsList className="grid w-full grid-cols-3 bg-white">
            <TabsTrigger 
              value="all" 
              className="data-[state=active]:bg-[#f20789] data-[state=active]:text-white"
            >
              All Activity
            </TabsTrigger>
            <TabsTrigger 
              value="partner" 
              className="data-[state=active]:bg-[#f20789] data-[state=active]:text-white"
            >
              Partner Updates
            </TabsTrigger>
            <TabsTrigger 
              value="yours" 
              className="data-[state=active]:bg-[#f20789] data-[state=active]:text-white"
            >
              Your Progress
            </TabsTrigger>
          </TabsList>

          {/* Activity Feed */}
          <TabsContent value={activeTab} className="space-y-4">
            <Card className="bg-white">
              <CardHeader>
                <div className="flex items-center space-x-3">
                  <div className="w-8 h-8 bg-gradient-to-r from-[#f20789] to-pink-500 rounded-full flex items-center justify-center">
                    <Activity className="text-white" size={16} />
                  </div>
                  <div>
                    <CardTitle className="text-lg text-gray-900">Recent Activity</CardTitle>
                    <p className="text-sm text-gray-600">Stay updated on partnership progress</p>
                  </div>
                </div>
              </CardHeader>
              <CardContent className="space-y-4">
                {isLoading ? (
                  <div className="space-y-4">
                    {[1, 2, 3].map(i => (
                      <div key={i} className="animate-pulse bg-gray-100 h-20 rounded-xl"></div>
                    ))}
                  </div>
                ) : filteredActivities.length > 0 ? (
                  <div className="space-y-3">
                    {filteredActivities.map(activity => (
                      <ActivityCard key={activity.id} activity={activity} />
                    ))}
                  </div>
                ) : (
                  <div className="text-center py-8">
                    <Activity className="mx-auto mb-4 text-gray-400" size={48} />
                    <h3 className="text-lg font-semibold text-gray-900 mb-2">No Activity Yet</h3>
                    <p className="text-gray-600">
                      Start working on your goals to see activity updates here.
                    </p>
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>

        {/* Quick Actions */}
        <Card className="bg-white">
          <CardHeader>
            <CardTitle className="text-lg text-gray-900">Partnership Actions</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-2 gap-3">
              <Button
                variant="outline"
                onClick={() => setLocation('/partnership')}
                className="bg-white border-blue-200 hover:bg-blue-50"
              >
                <TrendingUp size={16} className="mr-2" />
                Progress Dashboard
              </Button>
              <Button
                variant="outline"
                onClick={() => setLocation('/partnership-chat')}
                className="bg-white border-pink-200 hover:bg-pink-50"
              >
                <Calendar size={16} className="mr-2" />
                Communication
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}