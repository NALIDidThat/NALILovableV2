import { motion } from "framer-motion";
import { useQuery } from "@tanstack/react-query";
import { useLocation, useParams } from "wouter";
import { ArrowLeft, Calendar, Clock, Flame, Target, TrendingUp, MessageCircle, CheckCircle2, User, Trophy, Star, Activity, Heart, Award, Users, Zap, Medal } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";

export default function PartnerProfile() {
  const [, setLocation] = useLocation();
  const params = useParams();
  const { toast } = useToast();
  const userId = localStorage.getItem('nali_user_id');
  const partnerId = params.partnerId;

  // Fetch all partnerships to find the specific partner
  const { data: partnerships = [], isLoading } = useQuery({
    queryKey: [`/api/partnerships/all/${userId}`],
    enabled: !!userId,
  });

  // Find the specific partnership by partner ID or use first partnership if no ID specified
  const partnership = partnerId 
    ? (partnerships as any[]).find((p: any) => p.partner?.id === partnerId || p.id === partnerId)
    : (partnerships as any[])[0];

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-50 via-white to-pink-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-[#f20789] mx-auto mb-4"></div>
          <p className="text-gray-600">Loading partner details...</p>
        </div>
      </div>
    );
  }

  if (!partnership) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-50 via-white to-pink-50 flex items-center justify-center">
        <div className="text-center p-6">
          <div className="w-16 h-16 bg-gray-200 rounded-full flex items-center justify-center mx-auto mb-4">
            <Users className="text-gray-400" size={32} />
          </div>
          <h2 className="text-xl font-semibold text-gray-900 mb-2">No Partner Found</h2>
          <p className="text-gray-600 mb-6">The requested partner profile could not be found or you don't have an active partnership.</p>
          <div className="space-y-3">
            <Button 
              onClick={() => setLocation('/partnership-chat')}
              className="bg-[#f20789] hover:bg-[#d1066b] text-white"
            >
              Back to Partnership Hub
            </Button>
            <Button 
              variant="outline"
              onClick={() => setLocation('/dashboard')}
            >
              Return to Dashboard
            </Button>
          </div>
        </div>
      </div>
    );
  }

  const partner = partnership?.partner;
  const activity = partnership?.activity;
  const connectedAt = partnership?.connectedAt;
  const lastInteractionAt = partnership?.lastInteractionAt;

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
    <div className="min-h-screen bg-gradient-to-br from-gray-50 via-white to-pink-50 pb-20">
      <div className="p-6 space-y-6">
        {/* Enhanced Header */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex items-center justify-between"
        >
          <Button
            variant="ghost"
            size="sm"
            onClick={() => setLocation('/partnership-chat')}
            className="hover:bg-[#f20789]/10 transition-colors"
          >
            <ArrowLeft size={16} className="mr-2" />
            Partnership Hub
          </Button>
          <div className="text-center">
            <h1 className="text-xl font-bold text-gray-900">Partner Profile</h1>
            <p className="text-sm text-gray-600">Comprehensive overview</p>
          </div>
          <div className="w-8"></div>
        </motion.div>

        {/* Partner Info Card */}
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.1 }}
        >
          <Card className="rounded-2xl border-0 shadow-lg bg-white">
            <CardContent className="p-6">
              <div className="flex items-center space-x-4 mb-6">
                <div className="relative">
                  <div className="w-20 h-20 bg-gradient-to-br from-[#f20789] to-purple-500 rounded-2xl flex items-center justify-center text-white font-bold text-2xl shadow-lg">
                    {partner?.fullName?.charAt(0) || partner?.username?.charAt(0) || 'P'}
                  </div>
                  <div className="absolute -bottom-1 -right-1 bg-emerald-500 w-6 h-6 rounded-full border-3 border-white flex items-center justify-center shadow-md">
                    <div className="w-2.5 h-2.5 bg-white rounded-full animate-pulse"></div>
                  </div>
                </div>
                <div className="flex-1">
                  <h2 className="text-2xl font-bold text-gray-900 mb-1">
                    {partner?.fullName || partner?.username || 'Partner'}
                  </h2>
                  <p className="text-gray-600 mb-2">@{partner?.username || 'username'}</p>
                  <div className="flex items-center space-x-2">
                    <Badge className="bg-gradient-to-r from-[#f20789] to-purple-500 text-white border-0">
                      Accountability Partner
                    </Badge>
                    <Badge variant="outline" className="text-xs border-emerald-300 text-emerald-700">
                      Active
                    </Badge>
                  </div>
                </div>
              </div>

              {/* Stats Grid */}
              <div className="grid grid-cols-3 gap-4 p-4 bg-gradient-to-r from-gray-50 to-white rounded-xl border border-gray-200">
                <div className="text-center">
                  <div className="flex items-center justify-center space-x-1 text-purple-600 mb-2">
                    <Trophy size={18} />
                    <span className="text-sm font-medium">Level</span>
                  </div>
                  <p className="text-xl font-bold text-gray-900">{partner?.level || 1}</p>
                </div>
                <div className="text-center">
                  <div className="flex items-center justify-center space-x-1 text-yellow-600 mb-2">
                    <Star size={18} />
                    <span className="text-sm font-medium">XP</span>
                  </div>
                  <p className="text-xl font-bold text-gray-900">{partner?.naliXP || 0}</p>
                </div>
                <div className="text-center">
                  <div className="flex items-center justify-center space-x-1 text-orange-600 mb-2">
                    <Flame size={18} />
                    <span className="text-sm font-medium">Streak</span>
                  </div>
                  <p className="text-xl font-bold text-gray-900">{partner?.currentStreak || 0}</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </motion.div>

        {/* Partnership Overview */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
        >
          <Card className="rounded-2xl border-0 shadow-lg bg-white">
            <CardHeader className="pb-4">
              <CardTitle className="flex items-center space-x-2">
                <Target className="text-[#f20789]" size={24} />
                <span>Partnership Details</span>
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {/* Current Journey */}
              {activity && (
                <div className="p-4 bg-gradient-to-r from-blue-50 to-purple-50 rounded-xl border border-purple-200">
                  <div className="flex items-center space-x-3 mb-2">
                    <Calendar className="text-purple-600" size={20} />
                    <span className="font-medium text-gray-900">Shared Journey</span>
                  </div>
                  <h3 className="font-semibold text-gray-900 mb-1">{activity.title}</h3>
                  <p className="text-sm text-gray-600">
                    Focus: {activity.focusArea || 'Personal Development'}
                  </p>
                </div>
              )}

              {/* Connection Info */}
              <div className="grid grid-cols-2 gap-4">
                <div className="text-center p-3 bg-green-50 rounded-xl border border-green-200">
                  <div className="flex items-center justify-center space-x-1 text-green-600 mb-1">
                    <CheckCircle2 size={16} />
                    <span className="text-xs font-medium">Connected</span>
                  </div>
                  <p className="text-sm font-semibold text-gray-900">
                    {connectedAt ? formatDate(connectedAt) : 'Recently'}
                  </p>
                </div>
                <div className="text-center p-3 bg-blue-50 rounded-xl border border-blue-200">
                  <div className="flex items-center justify-center space-x-1 text-blue-600 mb-1">
                    <Clock size={16} />
                    <span className="text-xs font-medium">Last Active</span>
                  </div>
                  <p className="text-sm font-semibold text-gray-900">
                    {lastInteractionAt ? formatTimeAgo(lastInteractionAt) : 'Today'}
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
        </motion.div>

        {/* Partnership Metrics */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
        >
          <Card className="rounded-2xl border-0 shadow-lg bg-white">
            <CardHeader className="pb-4">
              <CardTitle className="flex items-center space-x-2">
                <TrendingUp className="text-green-600" size={24} />
                <span>Partnership Metrics</span>
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-3 gap-4">
                <div className="text-center p-4 bg-gradient-to-br from-pink-50 to-rose-50 rounded-xl border border-pink-200">
                  <div className="w-12 h-12 bg-pink-500 rounded-full flex items-center justify-center mx-auto mb-3">
                    <MessageCircle className="text-white" size={20} />
                  </div>
                  <div className="text-2xl font-bold text-gray-900 mb-1">12</div>
                  <div className="text-xs text-gray-600">Messages Sent</div>
                </div>
                <div className="text-center p-4 bg-gradient-to-br from-blue-50 to-blue-100 rounded-xl border border-blue-200">
                  <div className="w-12 h-12 bg-blue-500 rounded-full flex items-center justify-center mx-auto mb-3">
                    <Activity className="text-white" size={20} />
                  </div>
                  <div className="text-2xl font-bold text-gray-900 mb-1">5</div>
                  <div className="text-xs text-gray-600">Days Connected</div>
                </div>
                <div className="text-center p-4 bg-gradient-to-br from-purple-50 to-purple-100 rounded-xl border border-purple-200">
                  <div className="w-12 h-12 bg-purple-500 rounded-full flex items-center justify-center mx-auto mb-3">
                    <Zap className="text-white" size={20} />
                  </div>
                  <div className="text-2xl font-bold text-gray-900 mb-1">98%</div>
                  <div className="text-xs text-gray-600">Sync Rate</div>
                </div>
              </div>
            </CardContent>
          </Card>
        </motion.div>

        {/* Recent Achievements */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
        >
          <Card className="rounded-2xl border-0 shadow-lg bg-white">
            <CardHeader className="pb-4">
              <CardTitle className="flex items-center space-x-2">
                <Award className="text-yellow-600" size={24} />
                <span>Recent Achievements</span>
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                <div className="flex items-center space-x-3 p-3 bg-green-50 rounded-xl border border-green-200">
                  <div className="w-10 h-10 bg-green-500 rounded-full flex items-center justify-center">
                    <Medal className="text-white" size={18} />
                  </div>
                  <div className="flex-1">
                    <p className="font-medium text-gray-900">Consistency Champion</p>
                    <p className="text-sm text-gray-600">Completed 7 consecutive daily check-ins</p>
                  </div>
                  <div className="text-xs text-gray-500">2 days ago</div>
                </div>
                <div className="flex items-center space-x-3 p-3 bg-blue-50 rounded-xl border border-blue-200">
                  <div className="w-10 h-10 bg-blue-500 rounded-full flex items-center justify-center">
                    <Target className="text-white" size={18} />
                  </div>
                  <div className="flex-1">
                    <p className="font-medium text-gray-900">Milestone Master</p>
                    <p className="text-sm text-gray-600">Reached milestone 3 in shared journey</p>
                  </div>
                  <div className="text-xs text-gray-500">5 days ago</div>
                </div>
              </div>
            </CardContent>
          </Card>
        </motion.div>

        {/* Action Buttons */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.5 }}
          className="space-y-3"
        >
          <Button 
            className="w-full h-12 bg-gradient-to-r from-[#f20789] to-purple-500 hover:from-[#d1066b] hover:to-purple-600 text-white border-0 font-medium"
            onClick={() => {
              toast({
                title: "💬 Opening Chat",
                description: "Redirecting to partnership communication...",
              });
              setTimeout(() => setLocation('/partnership-chat'), 1000);
            }}
          >
            <MessageCircle size={18} className="mr-2" />
            Send Message
          </Button>
          
          <div className="grid grid-cols-2 gap-3">
            <Button 
              variant="outline"
              className="h-12 border-[#f20789] text-[#f20789] hover:bg-[#f20789]/10"
              onClick={() => setLocation('/partnership-activity')}
            >
              <Activity size={16} className="mr-2" />
              View Activity
            </Button>
            <Button 
              variant="outline"
              className="h-12"
              onClick={() => setLocation('/dashboard')}
            >
              <ArrowLeft size={16} className="mr-2" />
              Dashboard
            </Button>
          </div>
        </motion.div>
      </div>
    </div>
  );
}