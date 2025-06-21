import { motion } from "framer-motion";
import { useQuery } from "@tanstack/react-query";
import { useLocation } from "wouter";
import { ArrowLeft, Calendar, Clock, Flame, Target, TrendingUp, MessageCircle, CheckCircle2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";

export default function PartnerProfile() {
  const [, setLocation] = useLocation();
  const userId = localStorage.getItem('nali_user_id');

  const { data: partnershipData, isLoading } = useQuery({
    queryKey: [`/api/partnerships/user/${userId}`],
    enabled: !!userId,
  });

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-pink-50 to-purple-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-pink-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Loading partner details...</p>
        </div>
      </div>
    );
  }

  if (!partnershipData) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-pink-50 to-purple-50 flex items-center justify-center">
        <div className="text-center">
          <p className="text-gray-600 mb-4">No active partnership found</p>
          <Button onClick={() => setLocation('/invite-partner')}>
            Find a Partner
          </Button>
        </div>
      </div>
    );
  }

  const partner = (partnershipData as any)?.partner;
  const partnerActivity = (partnershipData as any)?.partnerActivity;
  const partnerProgress = (partnershipData as any)?.partnerProgress;
  const connectedAt = (partnershipData as any)?.connectedAt;
  const lastInteractionAt = (partnershipData as any)?.lastInteractionAt;
  const interests = partner?.interests ? JSON.parse(partner.interests) : [];

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric'
    });
  };

  const formatTimeAgo = (dateString: string) => {
    const date = new Date(dateString);
    const now = new Date();
    const diffInHours = Math.floor((now.getTime() - date.getTime()) / (1000 * 60 * 60));
    
    if (diffInHours < 1) return 'Just now';
    if (diffInHours < 24) return `${diffInHours}h ago`;
    const diffInDays = Math.floor(diffInHours / 24);
    if (diffInDays < 7) return `${diffInDays}d ago`;
    return formatDate(dateString);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-pink-50 to-purple-50">
      <div className="p-4 sm:p-6">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex items-center mb-6"
        >
          <Button
            variant="ghost"
            size="sm"
            onClick={() => setLocation('/dashboard')}
            className="mr-4 p-2"
          >
            <ArrowLeft size={20} />
          </Button>
          <div className="text-center flex-1">
            <h1 className="text-2xl font-bold text-gray-900">Accountability Partner</h1>
            <p className="text-gray-600">Your journey companion</p>
          </div>
        </motion.div>

        {/* Partner Info Card */}
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          className="mb-6"
        >
          <Card>
            <CardContent className="p-6">
              <div className="flex items-center space-x-4 mb-4">
                <div className="w-16 h-16 bg-gradient-to-br from-pink-500 to-purple-600 rounded-full flex items-center justify-center text-white text-xl font-bold">
                  {partner?.fullName?.charAt(0) || partner?.username?.charAt(0) || 'P'}
                </div>
                <div className="flex-1">
                  <h2 className="text-xl font-bold text-gray-900">{partner?.fullName || partner?.username}</h2>
                  <p className="text-gray-600">@{partner?.username}</p>
                  <div className="flex items-center space-x-2 mt-1">
                    <Badge variant="secondary" className="text-xs">
                      {partner?.userType || 'Student'}
                    </Badge>
                    {partner?.focusArea && (
                      <Badge variant="outline" className="text-xs">
                        {partner.focusArea}
                      </Badge>
                    )}
                  </div>
                </div>
              </div>

              {/* Interests */}
              {interests.length > 0 && (
                <div className="mb-4">
                  <h3 className="text-sm font-medium text-gray-700 mb-2">Interests</h3>
                  <div className="flex flex-wrap gap-2">
                    {interests.map((interest: string, index: number) => (
                      <Badge key={index} variant="outline" className="text-xs">
                        {interest}
                      </Badge>
                    ))}
                  </div>
                </div>
              )}

              {/* Connection Info */}
              <div className="grid grid-cols-2 gap-4 pt-4 border-t border-gray-200">
                <div className="text-center">
                  <div className="flex items-center justify-center space-x-1 text-green-600 mb-1">
                    <Calendar size={16} />
                    <span className="text-xs font-medium">Connected</span>
                  </div>
                  <p className="text-sm text-gray-900">{formatDate(connectedAt)}</p>
                </div>
                <div className="text-center">
                  <div className="flex items-center justify-center space-x-1 text-blue-600 mb-1">
                    <Clock size={16} />
                    <span className="text-xs font-medium">Last Active</span>
                  </div>
                  <p className="text-sm text-gray-900">
                    {partner?.lastActiveAt ? formatTimeAgo(partner.lastActiveAt) : 'Unknown'}
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
        </motion.div>

        {/* Progress Overview */}
        {partnerProgress && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="mb-6"
          >
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center space-x-2">
                  <Target size={20} className="text-pink-600" />
                  <span>Current Journey</span>
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <h3 className="font-medium text-gray-900">{partnerProgress.activity?.title}</h3>
                    <span className="text-sm text-gray-600">
                      {partnerProgress.progress?.completionPercentage}% complete
                    </span>
                  </div>
                  <Progress 
                    value={partnerProgress.progress?.completionPercentage} 
                    className="h-2"
                  />
                  <p className="text-sm text-gray-600 mt-2">
                    {partnerProgress.progress?.completedMilestones} of {partnerProgress.progress?.totalMilestones} milestones completed
                  </p>
                </div>

                {/* Stats Grid */}
                <div className="grid grid-cols-3 gap-4 pt-4 border-t border-gray-200">
                  <div className="text-center">
                    <div className="flex items-center justify-center space-x-1 text-orange-600 mb-1">
                      <Flame size={16} />
                      <span className="text-xs font-medium">Streak</span>
                    </div>
                    <p className="text-lg font-bold text-gray-900">{partnerProgress.progress?.currentStreak || 0}</p>
                    <p className="text-xs text-gray-600">days</p>
                  </div>
                  <div className="text-center">
                    <div className="flex items-center justify-center space-x-1 text-green-600 mb-1">
                      <TrendingUp size={16} />
                      <span className="text-xs font-medium">This Week</span>
                    </div>
                    <p className="text-lg font-bold text-gray-900">{partnerProgress.progress?.weeklyCompletedCount || 0}</p>
                    <p className="text-xs text-gray-600">completed</p>
                  </div>
                  <div className="text-center">
                    <div className="flex items-center justify-center space-x-1 text-blue-600 mb-1">
                      <MessageCircle size={16} />
                      <span className="text-xs font-medium">Last Message</span>
                    </div>
                    <p className="text-sm font-medium text-gray-900">
                      {partner?.lastTelegramMessageAt ? formatTimeAgo(partner.lastTelegramMessageAt) : '--'}
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </motion.div>
        )}

        {/* Recent Achievements */}
        {partnerProgress?.progress?.weeklyMilestones?.length > 0 && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4 }}
            className="mb-6"
          >
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center space-x-2">
                  <CheckCircle2 size={20} className="text-green-600" />
                  <span>Recent Achievements</span>
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {partnerProgress.progress.weeklyMilestones.map((milestone: any, index: number) => (
                    <div key={index} className="flex items-center space-x-3 p-3 bg-green-50 rounded-lg border border-green-200">
                      <div className="w-8 h-8 bg-green-500 rounded-full flex items-center justify-center">
                        <CheckCircle2 size={16} className="text-white" />
                      </div>
                      <div className="flex-1">
                        <p className="font-medium text-gray-900">{milestone.title}</p>
                        <p className="text-sm text-gray-600">
                          Completed {formatDate(milestone.completedAt)}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </motion.div>
        )}

        {/* Action Buttons */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.6 }}
          className="space-y-3"
        >
          <Button 
            className="w-full h-12 bg-gradient-to-r from-pink-500 to-purple-500 hover:from-pink-600 hover:to-purple-600 text-white border-0"
            onClick={() => window.open(`https://t.me/${partner?.username}`, '_blank')}
          >
            <MessageCircle size={16} className="mr-2" />
            Message on Telegram
          </Button>
          
          <Button 
            variant="outline"
            className="w-full h-12"
            onClick={() => setLocation('/dashboard')}
          >
            View My Progress
          </Button>
        </motion.div>
      </div>
    </div>
  );
}