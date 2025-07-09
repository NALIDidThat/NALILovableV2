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

  // Full variant - Compact and streamlined
  return (
    <Card className="border-0 shadow-lg">
      <CardHeader className="bg-gradient-to-r from-[#f20789] to-pink-600 text-white pb-3">
        <CardTitle className="flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <Zap className="w-5 h-5" />
            <span>XP Opportunities</span>
          </div>
          <Badge className="bg-white/20 text-white">
            {dailyXPEarned}/{maxDailyXP} XP Today
          </Badge>
        </CardTitle>
      </CardHeader>
      <CardContent className="p-4 bg-white">
        {/* Daily Progress Bar */}
        <div className="mb-4">
          <Progress value={dailyProgress} className="h-2" />
          <div className="flex justify-between text-xs text-gray-500 mt-1">
            <span>{Math.round(dailyProgress)}% Complete</span>
            <span>{maxDailyXP - dailyXPEarned} XP remaining</span>
          </div>
        </div>

        {/* Quick Actions Grid */}
        <div className="grid grid-cols-2 gap-3">
          {quickWins.slice(0, 4).map((item, index) => {
            const Icon = item.icon;
            const xpAction = XP_ACTIONS[item.action];
            return (
              <motion.div
                key={index}
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                className="p-3 bg-gradient-to-br from-gray-50 to-gray-100 rounded-lg cursor-pointer hover:shadow-md transition-all"
                onClick={() => setLocation(item.path)}
              >
                <div className="flex items-center space-x-2">
                  <div className="p-1.5 bg-[#f20789]/10 rounded-md">
                    <Icon className="w-4 h-4 text-[#f20789]" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="font-medium text-sm text-gray-900 truncate">{item.label}</div>
                    <div className="text-xs text-gray-500">+{xpAction?.baseXP || 0} XP</div>
                  </div>
                </div>
              </motion.div>
            );
          })}
        </div>

        {/* More Actions - Collapsed by default */}
        <div className="mt-4 pt-3 border-t border-gray-100">
          <div className="text-xs text-gray-500 mb-2">More Ways to Earn XP</div>
          <div className="grid grid-cols-1 gap-2">
            {[...coreActions.slice(0, 2), ...socialActions.slice(0, 2)].map((action, index) => (
              <div key={index} className="flex items-center justify-between p-2 bg-gray-50 rounded-md">
                <div className="text-xs text-gray-700">{action.description}</div>
                <Badge className="bg-gray-400 text-white text-xs">+{action.baseXP}</Badge>
              </div>
            ))}
          </div>
        </div>

        {/* Streak Bonus */}
        {userStreak > 0 && (
          <div className="mt-4 pt-3 border-t border-gray-100">
            <div className="flex items-center justify-between p-2 bg-gradient-to-r from-orange-50 to-red-50 rounded-md">
              <div className="flex items-center space-x-2">
                <Flame className="w-4 h-4 text-orange-500" />
                <div className="text-sm font-medium text-gray-900">
                  {userStreak} Day Streak
                </div>
              </div>
              <Badge className="bg-orange-500 text-white">
                +{Math.min(userStreak * 5, 50)} XP Bonus
              </Badge>
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
}