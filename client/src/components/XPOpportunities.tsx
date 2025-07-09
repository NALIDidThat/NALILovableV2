import { motion } from "framer-motion";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { useLocation } from "wouter";
import { 
  Zap, 
  Target, 
  Users, 
  MessageSquare, 
  Award, 
  Flame, 
  Star,
  TrendingUp,
  Gift,
  Calendar
} from "lucide-react";
import { XP_ACTIONS, getXPActionsByCategory, calculateMaxDailyXP, XP_TIPS } from "@/lib/xpSystem";

interface XPOpportunitiesProps {
  userXP: number;
  dailyXPEarned: number;
  userStreak: number;
  hasPartner: boolean;
  variant?: 'full' | 'compact' | 'mini';
}

export default function XPOpportunities({ 
  userXP, 
  dailyXPEarned,
  userStreak,
  hasPartner,
  variant = 'full'
}: XPOpportunitiesProps) {
  const [, setLocation] = useLocation();
  const maxDailyXP = calculateMaxDailyXP();
  const dailyProgress = Math.min(100, (dailyXPEarned / maxDailyXP) * 100);

  // Get actions by category
  const coreActions = getXPActionsByCategory('core');
  const socialActions = getXPActionsByCategory('social');
  const engagementActions = getXPActionsByCategory('engagement');
  const streakActions = getXPActionsByCategory('streak');

  // Quick XP opportunities
  const quickWins = [
    { action: 'daily_checkin', icon: Calendar, path: '/dashboard', label: 'Daily Check-in' },
    { action: 'explore_browsed', icon: Target, path: '/explore', label: 'Browse Activities' },
    { action: 'ai_chat_session', icon: MessageSquare, path: '/ai-agent', label: 'AI Chat' },
    { action: 'leaderboard_viewed', icon: TrendingUp, path: '/profile', label: 'Check Leaderboard' },
    { action: 'profile_updated', icon: Users, path: '/profile', label: 'Update Profile' }
  ];

  const getCategoryIcon = (category: string) => {
    switch (category) {
      case 'core': return Target;
      case 'social': return Users;
      case 'engagement': return Star;
      case 'streak': return Flame;
      case 'achievement': return Award;
      default: return Zap;
    }
  };

  const getCategoryColor = (category: string) => {
    switch (category) {
      case 'core': return 'from-blue-500 to-blue-600';
      case 'social': return 'from-green-500 to-green-600';
      case 'engagement': return 'from-purple-500 to-purple-600';
      case 'streak': return 'from-orange-500 to-orange-600';
      case 'achievement': return 'from-yellow-500 to-yellow-600';
      default: return 'from-gray-500 to-gray-600';
    }
  };

  if (variant === 'mini') {
    return (
      <Card className="border-0 shadow-sm">
        <CardContent className="p-4 bg-white">
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center space-x-2">
              <Zap className="w-4 h-4 text-[#f20789]" />
              <span className="text-sm font-semibold text-gray-900">Daily XP</span>
            </div>
            <Badge className="bg-[#f20789]/10 text-[#f20789] text-xs">
              {dailyXPEarned}/{maxDailyXP}
            </Badge>
          </div>
          <Progress value={dailyProgress} className="h-2 mb-3" />
          <div className="grid grid-cols-2 gap-2">
            {quickWins.slice(0, 4).map((item, index) => {
              const Icon = item.icon;
              return (
                <Button
                  key={index}
                  variant="ghost"
                  size="sm"
                  onClick={() => setLocation(item.path)}
                  className="h-8 text-xs bg-gray-50 hover:bg-gray-100"
                >
                  <Icon className="w-3 h-3 mr-1" />
                  {item.label}
                </Button>
              );
            })}
          </div>
        </CardContent>
      </Card>
    );
  }

  if (variant === 'compact') {
    return (
      <Card className="border-0 shadow-lg">
        <CardHeader className="pb-3">
          <CardTitle className="flex items-center space-x-2 text-lg">
            <Zap className="w-5 h-5 text-[#f20789]" />
            <span>XP Opportunities</span>
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4 bg-white">
          {/* Daily Progress */}
          <div className="space-y-2">
            <div className="flex justify-between text-sm">
              <span className="text-gray-600">Daily Progress</span>
              <span className="font-medium">{dailyXPEarned}/{maxDailyXP} XP</span>
            </div>
            <Progress value={dailyProgress} className="h-2" />
          </div>

          {/* Quick Actions */}
          <div className="grid grid-cols-2 gap-2">
            {quickWins.map((item, index) => {
              const Icon = item.icon;
              const xpAction = XP_ACTIONS[item.action];
              return (
                <motion.div
                  key={index}
                  whileHover={{ scale: 1.02 }}
                  className="p-3 bg-gradient-to-r from-gray-50 to-gray-100 rounded-lg cursor-pointer hover:shadow-md transition-all"
                  onClick={() => setLocation(item.path)}
                >
                  <div className="flex items-center space-x-2">
                    <Icon className="w-4 h-4 text-[#f20789]" />
                    <div className="flex-1 min-w-0">
                      <div className="text-sm font-medium text-gray-900 truncate">{item.label}</div>
                      <div className="text-xs text-gray-500">+{xpAction?.baseXP || 0} XP</div>
                    </div>
                  </div>
                </motion.div>
              );
            })}
          </div>

          {/* XP Tip */}
          <div className="p-3 bg-gradient-to-r from-[#f20789]/10 to-pink-100 rounded-lg">
            <div className="flex items-start space-x-2">
              <Gift className="w-4 h-4 text-[#f20789] mt-0.5 flex-shrink-0" />
              <div className="text-sm text-gray-700">
                <strong>Tip:</strong> {XP_TIPS[Math.floor(Math.random() * XP_TIPS.length)]}
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    );
  }

  // Full variant
  return (
    <div className="space-y-6">
      {/* Header with Daily Progress */}
      <Card className="border-0 shadow-lg">
        <CardHeader className="bg-gradient-to-r from-[#f20789] to-pink-600 text-white">
          <CardTitle className="flex items-center space-x-2">
            <Zap className="w-6 h-6" />
            <span>XP Earning Opportunities</span>
          </CardTitle>
        </CardHeader>
        <CardContent className="p-6 bg-white">
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-lg font-semibold text-gray-900">Daily XP Progress</h3>
                <p className="text-sm text-gray-600">Earn up to {maxDailyXP.toLocaleString()} XP daily</p>
              </div>
              <div className="text-right">
                <div className="text-2xl font-bold text-[#f20789]">{dailyXPEarned.toLocaleString()}</div>
                <div className="text-sm text-gray-500">Today's XP</div>
              </div>
            </div>
            <Progress value={dailyProgress} className="h-3" />
            <div className="flex justify-between text-sm text-gray-500">
              <span>0 XP</span>
              <span>{Math.round(dailyProgress)}% Complete</span>
              <span>{maxDailyXP.toLocaleString()} XP</span>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Quick Win Actions */}
      <Card className="border-0 shadow-lg">
        <CardHeader>
          <CardTitle className="flex items-center space-x-2">
            <Target className="w-5 h-5 text-[#f20789]" />
            <span>Quick XP Wins</span>
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-3 bg-white">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {quickWins.map((item, index) => {
              const Icon = item.icon;
              const xpAction = XP_ACTIONS[item.action];
              return (
                <motion.div
                  key={index}
                  whileHover={{ scale: 1.02 }}
                  className="p-4 bg-gradient-to-r from-gray-50 to-gray-100 rounded-xl cursor-pointer hover:shadow-md transition-all"
                  onClick={() => setLocation(item.path)}
                >
                  <div className="flex items-center space-x-3">
                    <div className="p-2 bg-[#f20789]/10 rounded-lg">
                      <Icon className="w-5 h-5 text-[#f20789]" />
                    </div>
                    <div className="flex-1">
                      <div className="font-medium text-gray-900">{item.label}</div>
                      <div className="text-sm text-gray-500">{xpAction?.description || 'Earn XP'}</div>
                    </div>
                    <Badge className="bg-gradient-to-r from-yellow-400 to-orange-500 text-white">
                      +{xpAction?.baseXP || 0} XP
                    </Badge>
                  </div>
                </motion.div>
              );
            })}
          </div>
        </CardContent>
      </Card>

      {/* XP Categories */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Core Activities */}
        <Card className="border-0 shadow-lg">
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              <Target className="w-5 h-5 text-blue-500" />
              <span>Core Activities</span>
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3 bg-white">
            {coreActions.slice(0, 5).map((action, index) => (
              <div key={index} className="flex items-center justify-between p-3 bg-blue-50 rounded-lg">
                <div className="flex-1">
                  <div className="font-medium text-gray-900 text-sm">{action.description}</div>
                  <div className="text-xs text-gray-500">{action.category}</div>
                </div>
                <Badge className="bg-blue-500 text-white">+{action.baseXP} XP</Badge>
              </div>
            ))}
          </CardContent>
        </Card>

        {/* Social Actions */}
        <Card className="border-0 shadow-lg">
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              <Users className="w-5 h-5 text-green-500" />
              <span>Social & Partnership</span>
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3 bg-white">
            {socialActions.slice(0, 5).map((action, index) => (
              <div key={index} className="flex items-center justify-between p-3 bg-green-50 rounded-lg">
                <div className="flex-1">
                  <div className="font-medium text-gray-900 text-sm">{action.description}</div>
                  <div className="text-xs text-gray-500">{action.category}</div>
                </div>
                <Badge className="bg-green-500 text-white">+{action.baseXP} XP</Badge>
              </div>
            ))}
          </CardContent>
        </Card>

        {/* Engagement Actions */}
        <Card className="border-0 shadow-lg">
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              <Star className="w-5 h-5 text-purple-500" />
              <span>Engagement</span>
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3 bg-white">
            {engagementActions.slice(0, 5).map((action, index) => (
              <div key={index} className="flex items-center justify-between p-3 bg-purple-50 rounded-lg">
                <div className="flex-1">
                  <div className="font-medium text-gray-900 text-sm">{action.description}</div>
                  <div className="text-xs text-gray-500">
                    {action.maxDaily ? `Max ${action.maxDaily}/day` : 'Unlimited'}
                  </div>
                </div>
                <Badge className="bg-purple-500 text-white">+{action.baseXP} XP</Badge>
              </div>
            ))}
          </CardContent>
        </Card>

        {/* Streak Rewards */}
        <Card className="border-0 shadow-lg">
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              <Flame className="w-5 h-5 text-orange-500" />
              <span>Streak Rewards</span>
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3 bg-white">
            {streakActions.map((action, index) => (
              <div key={index} className="flex items-center justify-between p-3 bg-orange-50 rounded-lg">
                <div className="flex-1">
                  <div className="font-medium text-gray-900 text-sm">{action.description}</div>
                  <div className="text-xs text-gray-500">
                    {userStreak >= parseInt(action.actionType.split('_')[1]) ? 'Achieved!' : 'Keep going!'}
                  </div>
                </div>
                <Badge className={`${userStreak >= parseInt(action.actionType.split('_')[1]) ? 'bg-green-500' : 'bg-orange-500'} text-white`}>
                  +{action.baseXP} XP
                </Badge>
              </div>
            ))}
          </CardContent>
        </Card>
      </div>

      {/* XP Tips */}
      <Card className="border-0 shadow-lg">
        <CardHeader>
          <CardTitle className="flex items-center space-x-2">
            <Gift className="w-5 h-5 text-[#f20789]" />
            <span>XP Earning Tips</span>
          </CardTitle>
        </CardHeader>
        <CardContent className="bg-white">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {XP_TIPS.slice(0, 8).map((tip, index) => (
              <div key={index} className="flex items-start space-x-3 p-3 bg-gradient-to-r from-[#f20789]/10 to-pink-100 rounded-lg">
                <div className="p-1 bg-[#f20789]/20 rounded-full mt-1">
                  <Zap className="w-3 h-3 text-[#f20789]" />
                </div>
                <div className="text-sm text-gray-700">{tip}</div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}