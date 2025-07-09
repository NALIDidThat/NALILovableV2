import { useState, useEffect } from "react";
import { useLocation } from "wouter";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { motion } from "framer-motion";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { useToast } from "@/hooks/use-toast";
import BottomNavigation from "@/components/BottomNavigation";
import { apiRequest } from "@/lib/queryClient";
import {
  Users,
  MessageSquare,
  Trophy,
  Calendar,
  TrendingUp,
  ArrowLeft,
  Send,
  Heart,
  Target,
  Zap,
  Crown,
  Activity,
  Clock,
  Star,
  CheckCircle2,
  Award,
  Share,
  Copy,
  CheckCircle,
} from "lucide-react";

interface Partnership {
  id: number;
  partner: {
    id: string;
    fullName: string;
    username: string;
    profileImageUrl?: string;
    currentStreak: number;
    naliXP: number;
    level: number;
    lastActiveAt?: string;
  };
  activity: {
    id: number;
    title: string;
    description: string;
    focusArea: string;
  };
  status: string;
  connectedAt: string;
  lastInteractionAt: string;
  partnerProgress: {
    milestonesCompleted: number;
    totalMilestones: number;
    currentMilestone?: string;
    weeklyXP: number;
    weeklyMilestones: number;
    completionRate: number;
    recentAchievements: string[];
  };
  sharedStats: {
    combinedXP: number;
    sharedStreak: number;
    totalInteractions: number;
    motivationalMessages: number;
    milestonesCompleted: number;
  };
}

// Invite Partner Button Component
function InvitePartnerButton() {
  const { toast } = useToast();
  const [isLoading, setIsLoading] = useState(false);
  const [inviteCode, setInviteCode] = useState<string | null>(null);

  const createInviteMutation = useMutation({
    mutationFn: async () => {
      const userId = localStorage.getItem('currentUserId') || localStorage.getItem('nali_user_id');
      const response = await fetch('/api/partnerships/invite', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'user-id': userId || '',
        },
        body: JSON.stringify({}),
      });
      
      if (!response.ok) {
        throw new Error('Failed to create invitation');
      }
      
      return response.json();
    },
    onSuccess: (data) => {
      setInviteCode(data.inviteCode);
      toast({
        title: "Invitation Created!",
        description: "Share this invite code with a friend to become accountability partners.",
      });
    },
    onError: (error) => {
      console.error('Failed to create invite:', error);
      toast({
        title: "Error",
        description: "Failed to create invitation. Please try again.",
        variant: "destructive",
      });
    },
  });

  const copyToClipboard = async (text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      toast({
        title: "Copied!",
        description: "Invite link copied to clipboard.",
      });
    } catch (error) {
      console.error('Failed to copy:', error);
      toast({
        title: "Error",
        description: "Failed to copy link. Please try again.",
        variant: "destructive",
      });
    }
  };

  const shareViaTelegram = () => {
    if (!inviteCode) return;
    
    const inviteUrl = `https://t.me/${process.env.NODE_ENV === 'development' ? 'nali_development_bot' : 'nali_official_bot'}?start=invite_${inviteCode}`;
    const message = `🌟 Join me on NALI for accountability! Let's achieve our goals together.\n\nUse this link to become my accountability partner: ${inviteUrl}`;
    
    // Open Telegram share
    const telegramUrl = `https://t.me/share/url?url=${encodeURIComponent(inviteUrl)}&text=${encodeURIComponent(message)}`;
    window.open(telegramUrl, '_blank');
  };

  if (inviteCode) {
    const inviteUrl = `https://t.me/${process.env.NODE_ENV === 'development' ? 'nali_development_bot' : 'nali_official_bot'}?start=invite_${inviteCode}`;
    
    return (
      <Card className="w-full max-w-md bg-gradient-to-br from-[#f20789]/10 to-purple-50 border-[#f20789]/20">
        <CardContent className="p-4">
          <div className="text-center space-y-4">
            <div className="w-16 h-16 bg-[#f20789] rounded-full flex items-center justify-center mx-auto">
              <Share className="w-8 h-8 text-white" />
            </div>
            
            <div>
              <h3 className="font-semibold text-gray-900 mb-2">
                Invitation Created!
              </h3>
              <p className="text-sm text-gray-600 mb-4">
                Share this link with a friend to become accountability partners
              </p>
            </div>

            <div className="space-y-3">
              <div className="p-3 bg-white rounded-lg border border-gray-200">
                <p className="text-xs text-gray-500 mb-1">Invite Code</p>
                <code className="text-sm font-mono text-gray-900 break-all">
                  {inviteCode}
                </code>
              </div>

              <div className="flex space-x-2">
                <Button
                  onClick={shareViaTelegram}
                  className="flex-1 bg-[#f20789] hover:bg-[#f20789]/90"
                  size="sm"
                >
                  <Send className="w-4 h-4 mr-2" />
                  Share via Telegram
                </Button>
                
                <Button
                  onClick={() => copyToClipboard(inviteUrl)}
                  variant="outline"
                  size="sm"
                >
                  <Copy className="w-4 h-4" />
                </Button>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Button
      onClick={() => createInviteMutation.mutate()}
      disabled={createInviteMutation.isPending}
      className="w-full bg-[#f20789] hover:bg-[#f20789]/90"
    >
      {createInviteMutation.isPending ? (
        <>
          <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin mr-2" />
          Creating Invite...
        </>
      ) : (
        <>
          <Send className="w-4 h-4 mr-2" />
          Invite via Telegram
        </>
      )}
    </Button>
  );
}

export default function PartnershipDashboard() {
  const [, setLocation] = useLocation();
  const [activeTab, setActiveTab] = useState<
    "overview" | "progress" | "challenges" | "messages"
  >("overview");
  const [motivationMessage, setMotivationMessage] = useState("");
  const { toast } = useToast();
  const queryClient = useQueryClient();

  // Get current user ID from localStorage or context
  const currentUserId = localStorage.getItem("currentUserId") || "demo_user_id";

  const { data: partnership, isLoading } = useQuery({
    queryKey: ["partnership", currentUserId],
    queryFn: async () => {
      const res = await apiRequest("GET", `/api/partnerships/${currentUserId}`);
      return await res.json();
    },
  });

  const { data: weeklyProgress } = useQuery({
    queryKey: ["weekly-progress", currentUserId],
    queryFn: async () => {
      const res = await apiRequest(
        "GET",
        `/api/users/${currentUserId}/weekly-progress`,
      );
      return await res.json();
    },
  });

  const sendMotivationMutation = useMutation({
    mutationFn: async (message: string) => {
      const res = await apiRequest(
        "POST",
        "/api/partnerships/send-motivation",
        {
          fromUserId: currentUserId,
          toUserId: partnership?.partner?.id,
          message,
        },
      );
      return await res.json();
    },
    onSuccess: () => {
      toast({
        title: "Message Sent!",
        description: "Your motivational message has been sent to your partner.",
      });
      setMotivationMessage("");
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to send message. Please try again.",
        variant: "destructive",
      });
    },
  });

  const handleSendMotivation = () => {
    if (motivationMessage.trim()) {
      sendMotivationMutation.mutate(motivationMessage);
    }
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-white flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-nali-primary mx-auto mb-4"></div>
          <p className="text-gray-600">Loading partnership...</p>
        </div>
      </div>
    );
  }

  if (!partnership) {
    return (
      <div className="min-h-screen bg-white flex items-center justify-center p-6">
        <div className="text-center max-w-md">
          <Users className="w-16 h-16 text-gray-400 mx-auto mb-4" />
          <h3 className="text-xl font-semibold text-gray-900 mb-2">
            No Active Partnership
          </h3>
          <p className="text-gray-600 mb-6">
            Connect with an accountability partner to share your journey and
            stay motivated together.
          </p>
          
          <div className="space-y-3">
            <InvitePartnerButton />
            
            <Button
              onClick={() => setLocation("/invite-partner")}
              variant="outline"
              className="w-full"
            >
              Find a Partner
            </Button>
          </div>
        </div>
      </div>
    );
  }

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric",
    });
  };

  const formatTimeAgo = (dateString: string) => {
    const date = new Date(dateString);
    const now = new Date();
    const diffInHours = Math.floor(
      (now.getTime() - date.getTime()) / (1000 * 60 * 60),
    );

    if (diffInHours < 1) return "Just now";
    if (diffInHours < 24) return `${diffInHours}h ago`;
    const diffInDays = Math.floor(diffInHours / 24);
    if (diffInDays < 7) return `${diffInDays}d ago`;
    return formatDate(dateString);
  };

  const progressPercentage = partnership.partnerProgress
    ? Math.round(
        (partnership.partnerProgress.milestonesCompleted /
          partnership.partnerProgress.totalMilestones) *
          100,
      )
    : 0;

  return (
    <div className="min-h-screen bg-white">
      <div className="max-w-lg mx-auto p-4 sm:p-6 pb-24">
        {/* Header */}
        <div className="flex items-center justify-between mb-6">
          <Button
            variant="ghost"
            size="sm"
            onClick={() => setLocation("/dashboard")}
            className="p-2"
          >
            <ArrowLeft className="w-5 h-5" />
          </Button>
          <h1 className="text-xl font-semibold text-gray-900">Partnership</h1>
          <div className="w-9"></div>
        </div>

        {/* Partner Profile Card */}
        <Card className="mb-6 bg-gradient-to-br from-purple-50 to-pink-50 border-purple-200">
          <CardContent className="p-4 sm:p-6">
            <div className="flex items-center space-x-4">
              <div className="relative">
                <div className="w-16 h-16 bg-gradient-to-br from-purple-500 to-pink-500 rounded-full flex items-center justify-center text-white font-bold text-xl">
                  {partnership.partner.fullName?.charAt(0) ||
                    partnership.partner.username?.charAt(0) ||
                    "P"}
                </div>
                <div className="absolute -bottom-1 -right-1 bg-green-500 w-5 h-5 rounded-full border-2 border-white flex items-center justify-center">
                  <div className="w-2 h-2 bg-white rounded-full"></div>
                </div>
              </div>

              <div className="flex-1">
                <h3 className="font-semibold text-gray-900 text-lg">
                  {partnership.partner.fullName || partnership.partner.username}
                </h3>
                <p className="text-purple-600 text-sm font-medium">
                  Accountability Partner
                </p>
                <p className="text-gray-600 text-sm">
                  Connected {formatTimeAgo(partnership.connectedAt)}
                </p>
              </div>

              <div className="text-right">
                <div className="flex items-center text-orange-600 mb-1">
                  <Crown className="w-4 h-4 mr-1" />
                  <span className="font-semibold text-sm">
                    Level {partnership.partner.level}
                  </span>
                </div>
                <div className="flex items-center text-purple-600">
                  <Zap className="w-4 h-4 mr-1" />
                  <span className="font-semibold text-sm">
                    {partnership.partner.naliXP} XP
                  </span>
                </div>
              </div>
            </div>

            <div className="mt-4 pt-4 border-t border-purple-200">
              <div className="text-center">
                <h4 className="font-medium text-gray-900 mb-2">
                  "{partnership.activity.title}"
                </h4>
                <p className="text-gray-600 text-sm">
                  {partnership.activity.description}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Tab Navigation */}
        <div className="flex bg-gray-100 rounded-xl p-1 mb-6 overflow-x-auto">
          {[
            { id: "overview", label: "Overview", icon: Activity },
            { id: "progress", label: "Progress", icon: TrendingUp },
            { id: "challenges", label: "Challenges", icon: Target },
            { id: "messages", label: "Messages", icon: MessageSquare },
          ].map(({ id, label, icon: Icon }) => (
            <button
              key={id}
              onClick={() => setActiveTab(id as any)}
              className={`flex-1 flex items-center justify-center py-2 px-3 text-sm font-medium rounded-lg transition-all duration-200 ${
                activeTab === id
                  ? "bg-white text-gray-900 shadow-sm"
                  : "text-gray-600 hover:text-gray-900 hover:bg-white/50"
              }`}
            >
              <Icon className="w-4 h-4 mr-2" />
              {label}
            </button>
          ))}
        </div>

        {/* Tab Content */}
        <motion.div
          key={activeTab}
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3 }}
        >
          {activeTab === "overview" && (
            <div className="space-y-4">
              {/* Shared Achievement Stats */}
              <Card className="bg-gradient-to-r from-indigo-50 to-purple-50 border-indigo-200">
                <CardHeader>
                  <CardTitle className="flex items-center text-lg">
                    <Award className="w-5 h-5 mr-2 text-indigo-600" />
                    Partnership Power
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-2 gap-4">
                    <div className="text-center">
                      <p className="text-3xl font-bold text-indigo-600">
                        {partnership.sharedStats?.combinedXP || (partnership.partner.naliXP + (weeklyProgress?.user?.naliXP || 0))}
                      </p>
                      <p className="text-sm text-gray-600">Combined XP</p>
                    </div>
                    <div className="text-center">
                      <p className="text-3xl font-bold text-purple-600">
                        {partnership.sharedStats?.sharedStreak || Math.min(partnership.partner.currentStreak, weeklyProgress?.user?.currentStreak || 0)}
                      </p>
                      <p className="text-sm text-gray-600">Shared Streak</p>
                    </div>
                  </div>
                  <div className="mt-4 p-3 bg-white/50 rounded-lg">
                    <div className="flex items-center justify-between text-sm">
                      <span className="text-gray-600">Partnership Level</span>
                      <span className="font-semibold text-indigo-600">
                        Level {Math.floor((partnership.sharedStats?.totalInteractions || 0) / 10) + 1}
                      </span>
                    </div>
                  </div>
                </CardContent>
              </Card>

              {/* Progress Comparison */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center text-lg">
                    <Trophy className="w-5 h-5 mr-2 text-[#f20789]" />
                    Progress Race
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  {/* Partner Progress */}
                  <div>
                    <div className="flex justify-between items-center mb-2">
                      <div className="flex items-center">
                        <div className="w-8 h-8 bg-purple-500 rounded-full flex items-center justify-center text-white font-bold text-xs mr-2">
                          {partnership.partner.fullName?.charAt(0) || 'P'}
                        </div>
                        <span className="text-sm font-medium text-gray-700">
                          {partnership.partner.fullName || partnership.partner.username}
                        </span>
                      </div>
                      <span className="text-sm text-gray-600">
                        {partnership.partnerProgress?.milestonesCompleted || 0} / {partnership.partnerProgress?.totalMilestones || 0}
                      </span>
                    </div>
                    <div className="w-full bg-gray-200 rounded-full h-3">
                      <div
                        className="bg-gradient-to-r from-purple-500 to-pink-500 h-3 rounded-full transition-all duration-700 relative"
                        style={{ width: `${progressPercentage}%` }}
                      >
                        {progressPercentage > 15 && (
                          <span className="absolute right-2 top-0 text-xs text-white font-medium leading-3">
                            {Math.round(progressPercentage)}%
                          </span>
                        )}
                      </div>
                    </div>
                  </div>

                  {/* Your Progress */}
                  <div>
                    <div className="flex justify-between items-center mb-2">
                      <div className="flex items-center">
                        <div className="w-8 h-8 bg-[#f20789] rounded-full flex items-center justify-center text-white font-bold text-xs mr-2">
                          {weeklyProgress?.user?.fullName?.charAt(0) || 'Y'}
                        </div>
                        <span className="text-sm font-medium text-gray-700">You</span>
                      </div>
                      <span className="text-sm text-gray-600">
                        {weeklyProgress?.milestonesCompleted || 0} / {weeklyProgress?.totalMilestones || 0}
                      </span>
                    </div>
                    <div className="w-full bg-gray-200 rounded-full h-3">
                      <div
                        className="bg-gradient-to-r from-[#f20789] to-orange-500 h-3 rounded-full transition-all duration-700 relative"
                        style={{
                          width: `${weeklyProgress ? Math.round((weeklyProgress.milestonesCompleted / weeklyProgress.totalMilestones) * 100) : 0}%`,
                        }}
                      >
                        {weeklyProgress && Math.round((weeklyProgress.milestonesCompleted / weeklyProgress.totalMilestones) * 100) > 15 && (
                          <span className="absolute right-2 top-0 text-xs text-white font-medium leading-3">
                            {Math.round((weeklyProgress.milestonesCompleted / weeklyProgress.totalMilestones) * 100)}%
                          </span>
                        )}
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>

              {/* Weekly Competition */}
              <div className="grid grid-cols-2 gap-4">
                <Card className="text-center relative overflow-hidden">
                  <CardContent className="p-4">
                    <div className="w-12 h-12 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-2">
                      <Target className="w-6 h-6 text-green-600" />
                    </div>
                    <p className="text-2xl font-bold text-gray-900">
                      {partnership.partnerProgress?.weeklyMilestones || 0}
                    </p>
                    <p className="text-sm text-gray-600">Partner Milestones</p>
                    <div className="text-xs text-green-600 font-medium mt-1">
                      This Week
                    </div>
                  </CardContent>
                </Card>

                <Card className="text-center relative overflow-hidden">
                  <CardContent className="p-4">
                    <div className="w-12 h-12 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-2">
                      <Star className="w-6 h-6 text-blue-600" />
                    </div>
                    <p className="text-2xl font-bold text-gray-900">
                      {weeklyProgress?.milestonesCompleted || 0}
                    </p>
                    <p className="text-sm text-gray-600">Your Milestones</p>
                    <div className="text-xs text-blue-600 font-medium mt-1">
                      This Week
                    </div>
                  </CardContent>
                </Card>
              </div>

              {/* Motivation & Activity Status */}
              <Card>
                <CardContent className="p-4">
                  <div className="flex items-center justify-between mb-4">
                    <div>
                      <h4 className="font-medium text-gray-900 flex items-center">
                        <Activity className="w-4 h-4 mr-2 text-[#f20789]" />
                        Current Focus
                      </h4>
                      <p className="text-gray-600 text-sm">
                        {partnership.partnerProgress?.currentMilestone || "Getting started"}
                      </p>
                    </div>
                    <div className="text-right">
                      <p className="text-sm text-gray-500">Last seen</p>
                      <p className="text-sm font-medium text-gray-900">
                        {formatTimeAgo(partnership.partner.lastActiveAt || partnership.lastInteractionAt)}
                      </p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
          )}

          {activeTab === "progress" && (
            <div className="space-y-4">
              {/* Detailed Progress Chart */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center text-lg">
                    <TrendingUp className="w-5 h-5 mr-2 text-nali-primary" />
                    Detailed Progress
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-6">
                    {/* Progress Rings */}
                    <div className="flex justify-around">
                      <div className="text-center">
                        <div className="relative w-20 h-20 mx-auto mb-2">
                          <svg
                            className="w-20 h-20 transform -rotate-90"
                            viewBox="0 0 36 36"
                          >
                            <path
                              d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                              fill="none"
                              stroke="#e5e7eb"
                              strokeWidth="2"
                            />
                            <path
                              d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                              fill="none"
                              stroke="#f20789"
                              strokeWidth="2"
                              strokeDasharray={`${progressPercentage}, 100`}
                            />
                          </svg>
                          <div className="absolute inset-0 flex items-center justify-center">
                            <span className="text-sm font-semibold text-gray-900">
                              {progressPercentage}%
                            </span>
                          </div>
                        </div>
                        <p className="text-sm text-gray-600">
                          Partner Progress
                        </p>
                      </div>

                      <div className="text-center">
                        <div className="relative w-20 h-20 mx-auto mb-2">
                          <svg
                            className="w-20 h-20 transform -rotate-90"
                            viewBox="0 0 36 36"
                          >
                            <path
                              d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                              fill="none"
                              stroke="#e5e7eb"
                              strokeWidth="2"
                            />
                            <path
                              d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                              fill="none"
                              stroke="#8b5cf6"
                              strokeWidth="2"
                              strokeDasharray={`${weeklyProgress ? Math.round((weeklyProgress.milestonesCompleted / weeklyProgress.totalMilestones) * 100) : 0}, 100`}
                            />
                          </svg>
                          <div className="absolute inset-0 flex items-center justify-center">
                            <span className="text-sm font-semibold text-gray-900">
                              {weeklyProgress
                                ? Math.round(
                                    (weeklyProgress.milestonesCompleted /
                                      weeklyProgress.totalMilestones) *
                                      100,
                                  )
                                : 0}
                              %
                            </span>
                          </div>
                        </div>
                        <p className="text-sm text-gray-600">Your Progress</p>
                      </div>
                    </div>

                    {/* Achievement Comparison */}
                    <div className="space-y-3">
                      <h4 className="font-medium text-gray-900">
                        Recent Achievements
                      </h4>
                      <div className="space-y-2">
                        <div className="flex items-center justify-between p-3 bg-purple-50 rounded-lg">
                          <div className="flex items-center">
                            <Award className="w-5 h-5 text-purple-600 mr-3" />
                            <div>
                              <p className="text-sm font-medium text-gray-900">
                                First Milestone
                              </p>
                              <p className="text-xs text-gray-600">
                                Completed by partner
                              </p>
                            </div>
                          </div>
                          <span className="text-xs text-purple-600">
                            2d ago
                          </span>
                        </div>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
          )}

          {activeTab === "challenges" && (
            <div className="space-y-4">
              {/* Active Challenge */}
              <Card className="bg-gradient-to-r from-orange-50 to-red-50 border-orange-200">
                <CardHeader>
                  <CardTitle className="flex items-center text-lg">
                    <Target className="w-5 h-5 mr-2 text-orange-600" />
                    Weekly Challenge
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    <div className="text-center p-4 bg-white/50 rounded-lg">
                      <h3 className="font-semibold text-gray-900 mb-2">
                        🏃‍♀️ Most Milestones This Week
                      </h3>
                      <p className="text-sm text-gray-600 mb-4">
                        See who can complete the most milestones by Sunday!
                      </p>
                      
                      <div className="flex justify-center items-center space-x-8">
                        <div className="text-center">
                          <div className="w-12 h-12 bg-[#f20789] rounded-full flex items-center justify-center text-white font-bold text-lg mb-2">
                            {weeklyProgress?.milestonesCompleted || 0}
                          </div>
                          <p className="text-sm font-medium text-gray-900">You</p>
                        </div>
                        
                        <div className="text-2xl font-bold text-gray-400">VS</div>
                        
                        <div className="text-center">
                          <div className="w-12 h-12 bg-purple-500 rounded-full flex items-center justify-center text-white font-bold text-lg mb-2">
                            {partnership.partnerProgress?.weeklyMilestones || 0}
                          </div>
                          <p className="text-sm font-medium text-gray-900">
                            {partnership.partner.fullName?.split(' ')[0] || 'Partner'}
                          </p>
                        </div>
                      </div>
                      
                      <div className="mt-4 pt-4 border-t border-orange-200">
                        <p className="text-xs text-gray-500">
                          Challenge ends in {7 - new Date().getDay()} days • Winner gets 50 bonus XP
                        </p>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>

              {/* Mini Challenges */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center text-lg">
                    <Zap className="w-5 h-5 mr-2 text-yellow-600" />
                    Daily Mini-Challenges
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    {[
                      {
                        title: "Morning Check-in",
                        description: "Both complete morning routines before 10 AM",
                        reward: "10 XP each",
                        status: "active",
                        progress: { you: true, partner: false }
                      },
                      {
                        title: "Support Message",
                        description: "Send an encouraging message to your partner",
                        reward: "5 XP each",
                        status: "completed",
                        progress: { you: true, partner: true }
                      },
                      {
                        title: "Sync Progress",
                        description: "Both update progress within 2 hours of each other",
                        reward: "15 XP each",
                        status: "pending",
                        progress: { you: false, partner: false }
                      }
                    ].map((challenge, index) => (
                      <div key={index} className={`p-4 rounded-lg border-2 ${
                        challenge.status === 'completed' ? 'bg-green-50 border-green-200' :
                        challenge.status === 'active' ? 'bg-blue-50 border-blue-200' :
                        'bg-gray-50 border-gray-200'
                      }`}>
                        <div className="flex items-start justify-between">
                          <div className="flex-1">
                            <h4 className="font-medium text-gray-900 mb-1">
                              {challenge.title}
                            </h4>
                            <p className="text-sm text-gray-600 mb-2">
                              {challenge.description}
                            </p>
                            <div className="flex items-center space-x-4">
                              <div className="flex items-center space-x-2">
                                <div className={`w-4 h-4 rounded-full ${challenge.progress.you ? 'bg-green-500' : 'bg-gray-300'}`} />
                                <span className="text-xs text-gray-600">You</span>
                              </div>
                              <div className="flex items-center space-x-2">
                                <div className={`w-4 h-4 rounded-full ${challenge.progress.partner ? 'bg-green-500' : 'bg-gray-300'}`} />
                                <span className="text-xs text-gray-600">Partner</span>
                              </div>
                            </div>
                          </div>
                          <div className="text-right">
                            <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${
                              challenge.status === 'completed' ? 'bg-green-100 text-green-800' :
                              challenge.status === 'active' ? 'bg-blue-100 text-blue-800' :
                              'bg-gray-100 text-gray-800'
                            }`}>
                              {challenge.status === 'completed' ? 'Completed' :
                               challenge.status === 'active' ? 'Active' : 'Pending'}
                            </span>
                            <p className="text-xs text-gray-500 mt-1">
                              {challenge.reward}
                            </p>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>

              {/* Partnership Goals */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center text-lg">
                    <Heart className="w-5 h-5 mr-2 text-pink-600" />
                    Partnership Goals
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    <div className="p-4 bg-pink-50 rounded-lg border border-pink-200">
                      <h4 className="font-medium text-gray-900 mb-2">
                        🎯 30-Day Milestone Streak
                      </h4>
                      <p className="text-sm text-gray-600 mb-3">
                        Complete at least one milestone every day for 30 days together
                      </p>
                      <div className="flex items-center justify-between">
                        <div className="flex-1">
                          <div className="flex justify-between text-sm text-gray-600 mb-1">
                            <span>Progress</span>
                            <span>{Math.min(partnership.partner.currentStreak, weeklyProgress?.user?.currentStreak || 0)}/30 days</span>
                          </div>
                          <div className="w-full bg-gray-200 rounded-full h-2">
                            <div 
                              className="bg-gradient-to-r from-pink-500 to-purple-500 h-2 rounded-full transition-all duration-500"
                              style={{ width: `${Math.min(partnership.partner.currentStreak, weeklyProgress?.user?.currentStreak || 0) / 30 * 100}%` }}
                            />
                          </div>
                        </div>
                        <div className="ml-4">
                          <span className="text-sm font-medium text-pink-600">
                            {partnership.sharedStats?.combinedXP ? '+500 XP' : 'Reward: 500 XP each'}
                          </span>
                        </div>
                      </div>
                    </div>

                    <div className="p-4 bg-blue-50 rounded-lg border border-blue-200">
                      <h4 className="font-medium text-gray-900 mb-2">
                        🚀 Level Up Together
                      </h4>
                      <p className="text-sm text-gray-600 mb-3">
                        Both reach the next level within the same week
                      </p>
                      <div className="grid grid-cols-2 gap-4">
                        <div className="text-center">
                          <p className="text-sm text-gray-600">Your Level</p>
                          <p className="text-2xl font-bold text-blue-600">
                            {weeklyProgress?.user?.level || 1}
                          </p>
                        </div>
                        <div className="text-center">
                          <p className="text-sm text-gray-600">Partner Level</p>
                          <p className="text-2xl font-bold text-purple-600">
                            {partnership.partner.level}
                          </p>
                        </div>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
          )}

          {activeTab === "messages" && (
            <div className="space-y-4">
              {/* Send Motivation Message */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center text-lg">
                    <Heart className="w-5 h-5 mr-2 text-red-500" />
                    Send Motivation
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    <Textarea
                      placeholder="Write an encouraging message to your partner..."
                      value={motivationMessage}
                      onChange={(e) => setMotivationMessage(e.target.value)}
                      className="min-h-[100px] bg-white"
                      maxLength={500}
                    />
                    <div className="flex justify-between items-center">
                      <span className="text-xs text-gray-500">
                        {motivationMessage.length}/500 characters
                      </span>
                      <Button
                        onClick={handleSendMotivation}
                        disabled={
                          !motivationMessage.trim() ||
                          sendMotivationMutation.isPending
                        }
                        className="bg-nali-primary hover:bg-nali-primary/90"
                      >
                        <Send className="w-4 h-4 mr-2" />
                        Send Message
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>

              {/* Quick Messages */}
              <Card>
                <CardHeader>
                  <CardTitle className="text-lg">Quick Messages</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-1 gap-2">
                    {[
                      "Great job on completing that milestone! 🎉",
                      "You're doing amazing! Keep up the great work! 💪",
                      "I believe in you! You've got this! ✨",
                      "Your progress is inspiring me too! 🚀",
                    ].map((message, index) => (
                      <Button
                        key={index}
                        variant="outline"
                        className="justify-start text-left h-auto p-3 bg-white hover:bg-gray-50"
                        onClick={() => sendMotivationMutation.mutate(message)}
                        disabled={sendMotivationMutation.isPending}
                      >
                        {message}
                      </Button>
                    ))}
                  </div>
                </CardContent>
              </Card>

              {/* Communication History */}
              <Card>
                <CardHeader>
                  <CardTitle className="text-lg">Recent Interactions</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    <div className="flex items-start space-x-3 p-3 bg-blue-50 rounded-lg">
                      <div className="w-8 h-8 bg-blue-500 rounded-full flex items-center justify-center text-white text-sm font-medium">
                        N
                      </div>
                      <div className="flex-1">
                        <p className="text-sm text-gray-900">
                          <strong>NALI Bot:</strong> Partnership milestone
                          notification sent
                        </p>
                        <p className="text-xs text-gray-500">
                          Yesterday at 2:30 PM
                        </p>
                      </div>
                    </div>

                    <div className="text-center py-4">
                      <p className="text-sm text-gray-500">
                        More communication features coming soon!
                      </p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
          )}
        </motion.div>
      </div>
      <BottomNavigation />
    </div>
  );
}
