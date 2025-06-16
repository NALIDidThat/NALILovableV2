import { motion } from "framer-motion";
import { useQuery, useMutation } from "@tanstack/react-query";
import { useLocation } from "wouter";
import { ArrowLeft, Edit, User, Calendar, Clock, Trophy, Target, Flame, Settings, LogOut, LogIn, Phone, Mail, MapPin, Wallet } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { useToast } from "@/hooks/use-toast";
import { apiRequest, queryClient } from "@/lib/queryClient";
import BottomNavigation from "@/components/BottomNavigation";

export default function Profile() {
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const userId = localStorage.getItem('nali_user_id');
  const isLoggedIn = !!userId;

  const { data: userData, isLoading } = useQuery({
    queryKey: [`/api/users/${userId}`],
    enabled: !!userId,
  });

  const { data: userActivity } = useQuery({
    queryKey: [`/api/user-activities/user/demo_user_id`],
    queryFn: async () => {
      const res = await apiRequest('GET', '/api/user-activities/user/demo_user_id');
      return res.json();
    },
  });

  const { data: partnershipData } = useQuery({
    queryKey: [`/api/partnerships/user/${userId}`],
    enabled: !!userId,
  });



  if (isLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-pink-50 to-purple-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-pink-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Loading profile...</p>
        </div>
      </div>
    );
  }

  const user = (userData as any)?.user || {};
  const activity = (userActivity as any)?.activity || {};
  const milestones = (userActivity as any)?.milestones || [];
  const completions = (userActivity as any)?.completions || [];
  const partnership = (partnershipData as any)?.partner;

  // Calculate user stats
  const totalMilestones = milestones.length;
  const completedMilestones = completions.length;
  const progressPercentage = totalMilestones > 0 ? (completedMilestones / totalMilestones) * 100 : 0;
  
  const joinDate = new Date(user.createdAt || Date.now());
  const daysSinceJoined = Math.floor((Date.now() - joinDate.getTime()) / (1000 * 60 * 60 * 24));

  const interests = user.interests ? JSON.parse(user.interests) : [];

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      month: 'long',
      day: 'numeric',
      year: 'numeric'
    });
  };

  const authMutation = useMutation({
    mutationFn: async () => {
      await apiRequest('POST', '/api/auth/logout');
    },
    onSuccess: () => {
      localStorage.removeItem('nali_user_id');
      queryClient.clear();
      toast({
        title: "Logged out successfully",
        description: "You have been signed out of your account.",
      });
      setLocation('/');
    },
    onError: (error: any) => {
      toast({
        title: "Logout failed",
        description: "There was an error signing you out.",
        variant: "destructive",
      });
    },
  });

  const handleLogin = () => {
    setLocation('/auth');
  };

  const handleLogout = () => {
    authMutation.mutate();
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-pink-50 to-purple-50">
      <div className="p-4 sm:p-6 pb-20">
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
            <h1 className="text-2xl font-bold text-gray-900">Profile</h1>
            <p className="text-gray-600">Manage your account and preferences</p>
          </div>
          
          {/* Auth Controls */}
          <div className="flex space-x-2">
            {isLoggedIn ? (
              <Button
                onClick={handleLogout}
                variant="outline"
                size="sm"
                disabled={authMutation.isPending}
                className="text-red-600 border-red-200 hover:bg-red-50"
              >
                <LogOut size={16} className="mr-2" />
                {authMutation.isPending ? 'Signing out...' : 'Sign Out'}
              </Button>
            ) : (
              <Button
                onClick={handleLogin}
                variant="default"
                size="sm"
                className="bg-gradient-to-r from-pink-500 to-purple-500"
              >
                <LogIn size={16} className="mr-2" />
                Sign In
              </Button>
            )}
            <Button
              variant="outline"
              size="sm"
              onClick={() => setLocation('/settings')}
            >
              <Settings size={16} />
            </Button>
          </div>
        </motion.div>

        {/* Profile Header Card */}
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          className="mb-6"
        >
          <Card>
            <CardContent className="p-6">
              <div className="flex items-center space-x-4 mb-4">
                <Avatar className="w-20 h-20">
                  <AvatarFallback className="bg-gradient-to-br from-pink-500 to-purple-600 text-white text-2xl font-bold">
                    {user.fullName?.charAt(0) || user.username?.charAt(0) || 'U'}
                  </AvatarFallback>
                </Avatar>
                <div className="flex-1">
                  <h2 className="text-2xl font-bold text-gray-900">{user.fullName || user.username}</h2>
                  <p className="text-gray-600">@{user.username}</p>
                  <div className="flex items-center space-x-2 mt-2">
                    <Badge variant="secondary" className="text-xs">
                      {user.userType || 'Student'}
                    </Badge>
                    {user.focusArea && (
                      <Badge variant="outline" className="text-xs">
                        {user.focusArea}
                      </Badge>
                    )}
                  </div>
                </div>
                <Button variant="outline" size="sm">
                  <Edit size={16} className="mr-2" />
                  Edit
                </Button>
              </div>

              {/* Contact Info */}
              <div className="grid grid-cols-1 gap-3 pt-4 border-t border-gray-200">
                {user.phoneNumber && (
                  <div className="flex items-center space-x-3 text-sm">
                    <Phone size={16} className="text-gray-400" />
                    <span className="text-gray-700">{user.phoneNumber}</span>
                  </div>
                )}
                {user.email && (
                  <div className="flex items-center space-x-3 text-sm">
                    <Mail size={16} className="text-gray-400" />
                    <span className="text-gray-700">{user.email}</span>
                  </div>
                )}
                <div className="flex items-center space-x-3 text-sm">
                  <Calendar size={16} className="text-gray-400" />
                  <span className="text-gray-700">Joined {formatDate(user.createdAt)}</span>
                </div>
              </div>
            </CardContent>
          </Card>
        </motion.div>

        {/* Active Journeys Card */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.15 }}
          className="mb-6"
        >
          <Card className="border-2 border-gradient-to-r from-blue-200 to-purple-200 bg-gradient-to-br from-blue-50 to-purple-50">
            <CardHeader className="pb-3">
              <div className="flex items-center justify-between">
                <CardTitle className="text-lg font-bold text-gray-900 flex items-center">
                  <Target className="w-5 h-5 mr-2 text-blue-600" />
                  Active Journeys
                </CardTitle>
                <Button 
                  variant="ghost" 
                  size="sm" 
                  onClick={() => setLocation('/dashboard')}
                  className="text-blue-600 hover:text-blue-700"
                >
                  View All
                </Button>
              </div>
            </CardHeader>
            <CardContent className="pt-0">
              {userActivity?.activity ? (
                <div className="bg-white rounded-lg p-4 border border-gray-200">
                  <div className="flex items-start space-x-3">
                    <div className="w-12 h-12 rounded-lg bg-gradient-to-br from-blue-500 to-purple-500 flex items-center justify-center text-white flex-shrink-0">
                      <Target size={20} />
                    </div>
                    <div className="flex-1 min-w-0">
                      <h3 className="font-semibold text-gray-900 truncate mb-1">
                        {userActivity.activity.title}
                      </h3>
                      <p className="text-sm text-gray-600 mb-2 line-clamp-1">
                        {userActivity.activity.description}
                      </p>
                      <div className="flex items-center space-x-4 text-xs text-gray-500">
                        <span className="flex items-center">
                          <Trophy size={12} className="mr-1" />
                          {completedMilestones}/{totalMilestones} milestones
                        </span>
                        <span className="flex items-center">
                          <Clock size={12} className="mr-1" />
                          Day {Math.ceil((Date.now() - new Date(userActivity.startDate).getTime()) / (1000 * 60 * 60 * 24))}
                        </span>
                      </div>
                      <div className="mt-3">
                        <div className="flex justify-between items-center mb-1">
                          <span className="text-xs font-medium text-gray-700">Progress</span>
                          <span className="text-xs text-gray-500">{Math.round(progressPercentage)}%</span>
                        </div>
                        <div className="w-full bg-gray-200 rounded-full h-2">
                          <div 
                            className="bg-gradient-to-r from-blue-500 to-purple-500 h-2 rounded-full transition-all duration-300"
                            style={{ width: `${progressPercentage}%` }}
                          ></div>
                        </div>
                      </div>
                    </div>
                  </div>
                  
                  {/* Next Milestone */}
                  {milestones.length > 0 && (
                    <div className="mt-4 pt-3 border-t border-gray-100">
                      <h4 className="text-xs font-semibold text-gray-700 mb-2">Next Milestone:</h4>
                      <div className="bg-gray-50 rounded-lg p-3">
                        <p className="text-sm font-medium text-gray-900 mb-1">
                          {milestones.find((m: any) => !completions.find((c: any) => c.milestoneId === m.id))?.title || milestones[0]?.title}
                        </p>
                        <p className="text-xs text-gray-600">
                          Day {milestones.find((m: any) => !completions.find((c: any) => c.milestoneId === m.id))?.dayNumber || milestones[0]?.dayNumber}
                        </p>
                      </div>
                    </div>
                  )}
                </div>
              ) : (
                <div className="text-center py-6">
                  <Target className="w-12 h-12 text-gray-400 mx-auto mb-3" />
                  <p className="text-gray-600 mb-3">No active journey yet</p>
                  <Button 
                    onClick={() => setLocation('/activity-selection')}
                    className="bg-gradient-to-r from-blue-500 to-purple-500 text-white hover:from-blue-600 hover:to-purple-600"
                  >
                    Start Your Journey
                  </Button>
                </div>
              )}
            </CardContent>
          </Card>
        </motion.div>

        {/* User Dashboard Information */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="mb-6"
        >
          <Card className="bg-gradient-to-br from-indigo-50 to-blue-50 border-indigo-200">
            <CardHeader className="pb-3">
              <CardTitle className="text-lg font-bold text-gray-900 flex items-center">
                <User className="w-5 h-5 mr-2 text-indigo-600" />
                Account Overview
              </CardTitle>
            </CardHeader>
            <CardContent className="pt-0">
              <div className="grid grid-cols-2 gap-4">
                {/* NALI XP Card */}
                <div className="bg-white rounded-lg p-4 border border-indigo-200">
                  <div className="flex items-center justify-between mb-2">
                    <div className="flex items-center space-x-2">
                      <div className="w-8 h-8 rounded-full bg-gradient-to-r from-purple-500 to-indigo-500 flex items-center justify-center">
                        <Trophy size={16} className="text-white" />
                      </div>
                      <span className="text-sm font-medium text-gray-700">NALI XP</span>
                    </div>
                    <span className="text-xs text-gray-500">Level {user.level || 1}</span>
                  </div>
                  <p className="text-2xl font-bold text-gray-900">{user.naliXP || 0}</p>
                  <div className="mt-2">
                    <div className="w-full bg-gray-200 rounded-full h-1.5">
                      <div 
                        className="bg-gradient-to-r from-purple-500 to-indigo-500 h-1.5 rounded-full"
                        style={{ width: `${((user.naliXP || 0) % 100)}%` }}
                      ></div>
                    </div>
                    <p className="text-xs text-gray-500 mt-1">{100 - ((user.naliXP || 0) % 100)} XP to next level</p>
                  </div>
                </div>

                {/* Telegram Info Card */}
                <div className="bg-white rounded-lg p-4 border border-indigo-200">
                  <div className="flex items-center space-x-2 mb-2">
                    <div className="w-8 h-8 rounded-full bg-gradient-to-r from-blue-500 to-cyan-500 flex items-center justify-center">
                      <Phone size={16} className="text-white" />
                    </div>
                    <span className="text-sm font-medium text-gray-700">Telegram</span>
                  </div>
                  <p className="text-lg font-semibold text-gray-900">
                    @{user.telegramUsername || user.username}
                  </p>
                  <p className="text-xs text-gray-500 mt-1">
                    ID: {user.telegramId || 'Connected'}
                  </p>
                </div>
              </div>

              {/* Additional Profile Info */}
              <div className="mt-4 pt-4 border-t border-indigo-200">
                <div className="grid grid-cols-2 gap-4 text-sm">
                  <div>
                    <span className="text-gray-600">Age Range:</span>
                    <p className="font-medium text-gray-900">{user.ageRange || 'Not specified'}</p>
                  </div>
                  <div>
                    <span className="text-gray-600">Location:</span>
                    <p className="font-medium text-gray-900">{user.location || 'Not specified'}</p>
                  </div>
                  <div>
                    <span className="text-gray-600">Challenge Level:</span>
                    <p className="font-medium text-gray-900 capitalize">{user.challengeLevel || 'Beginner'}</p>
                  </div>
                  <div>
                    <span className="text-gray-600">Motivation Style:</span>
                    <p className="font-medium text-gray-900 capitalize">{user.motivationStyle?.replace('-', ' ') || 'Self-driven'}</p>
                  </div>
                </div>
              </div>

              {/* Goals Display */}
              {user.primaryGoals && user.primaryGoals.length > 0 && (
                <div className="mt-4 pt-4 border-t border-indigo-200">
                  <span className="text-sm text-gray-600 mb-2 block">Primary Goals:</span>
                  <div className="flex flex-wrap gap-2">
                    {user.primaryGoals.map((goal: string, index: number) => (
                      <Badge key={index} variant="secondary" className="text-xs bg-indigo-100 text-indigo-800">
                        {goal}
                      </Badge>
                    ))}
                  </div>
                </div>
              )}
            </CardContent>
          </Card>
        </motion.div>

        {/* Stats Cards */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="grid grid-cols-2 gap-4 mb-6"
        >
          <Card>
            <CardContent className="p-4 text-center">
              <div className="flex items-center justify-center space-x-2 text-orange-600 mb-2">
                <Flame size={20} />
                <span className="text-sm font-medium">Current Streak</span>
              </div>
              <p className="text-2xl font-bold text-gray-900">{user.currentStreak || 0}</p>
              <p className="text-xs text-gray-600">days</p>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-4 text-center">
              <div className="flex items-center justify-center space-x-2 text-green-600 mb-2">
                <Trophy size={20} />
                <span className="text-sm font-medium">Completed</span>
              </div>
              <p className="text-2xl font-bold text-gray-900">{completedMilestones}</p>
              <p className="text-xs text-gray-600">milestones</p>
            </CardContent>
          </Card>
        </motion.div>

        {/* Current Activity */}
        {activity.title && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4 }}
            className="mb-6"
          >
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center space-x-2">
                  <Target size={20} className="text-pink-600" />
                  <span>Current Activity</span>
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  <div>
                    <h3 className="font-medium text-gray-900">{activity.title}</h3>
                    <p className="text-sm text-gray-600 mt-1">{activity.description}</p>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-gray-600">Progress</span>
                    <span className="text-sm font-medium">{Math.round(progressPercentage)}%</span>
                  </div>
                  <div className="w-full bg-gray-200 rounded-full h-2">
                    <div 
                      className="bg-gradient-to-r from-pink-500 to-purple-600 h-2 rounded-full transition-all duration-300" 
                      style={{ width: `${progressPercentage}%` }}
                    />
                  </div>
                </div>
              </CardContent>
            </Card>
          </motion.div>
        )}

        {/* Partnership Status */}
        {partnership && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.6 }}
            className="mb-6"
          >
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center space-x-2">
                  <User size={20} className="text-purple-600" />
                  <span>Accountability Partner</span>
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="flex items-center space-x-3">
                  <Avatar>
                    <AvatarFallback className="bg-purple-100 text-purple-600">
                      {partnership.fullName?.charAt(0) || partnership.username?.charAt(0) || 'P'}
                    </AvatarFallback>
                  </Avatar>
                  <div className="flex-1">
                    <p className="font-medium text-gray-900">{partnership.fullName || partnership.username}</p>
                    <p className="text-sm text-gray-600">@{partnership.username}</p>
                  </div>
                  <Button 
                    variant="outline" 
                    size="sm"
                    onClick={() => setLocation('/partner-profile')}
                  >
                    View Profile
                  </Button>
                </div>
              </CardContent>
            </Card>
          </motion.div>
        )}

        {/* Interests */}
        {interests.length > 0 && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.8 }}
            className="mb-6"
          >
            <Card>
              <CardHeader>
                <CardTitle>Interests</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="flex flex-wrap gap-2">
                  {interests.map((interest: string, index: number) => (
                    <Badge key={index} variant="outline" className="text-xs">
                      {interest}
                    </Badge>
                  ))}
                </div>
              </CardContent>
            </Card>
          </motion.div>
        )}

        {/* Wallet Access */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.9 }}
          className="mb-6"
        >
          <Card className="bg-gradient-to-br from-purple-50 to-blue-50 border-purple-200">
            <CardHeader className="pb-3">
              <CardTitle className="text-lg font-bold text-gray-900 flex items-center">
                <Wallet className="w-5 h-5 mr-2 text-purple-600" />
                Wallet & Rewards
              </CardTitle>
            </CardHeader>
            <CardContent className="pt-0">
              <div className="space-y-4">
                <div className="bg-white rounded-lg p-4 border border-purple-200">
                  <div className="flex items-center justify-between mb-3">
                    <div>
                      <p className="text-sm text-gray-600">NALI Tokens</p>
                      <p className="text-2xl font-bold text-gray-900">125</p>
                    </div>
                    <div className="w-12 h-12 rounded-full bg-gradient-to-r from-purple-500 to-blue-500 flex items-center justify-center">
                      <Wallet size={24} className="text-white" />
                    </div>
                  </div>
                  <div className="text-sm text-gray-600 mb-3">
                    ≈ $12.50 USD
                  </div>
                  <Button
                    onClick={() => setLocation('/wallet')}
                    className="w-full bg-gradient-to-r from-purple-500 to-blue-500 hover:from-purple-600 hover:to-blue-600 text-white"
                  >
                    Manage Wallet
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>
        </motion.div>

        {/* Account Actions */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 1.0 }}
          className="space-y-3"
        >
          <Button 
            variant="outline"
            className="w-full h-12 justify-start"
            onClick={() => {
              toast({
                title: "Settings",
                description: "Settings page coming soon!",
              });
            }}
          >
            <Settings size={16} className="mr-3" />
            Settings & Preferences
          </Button>
          
          <Button 
            variant="outline"
            className="w-full h-12 justify-start text-red-600 border-red-200 hover:bg-red-50"
            onClick={() => authMutation.mutate()}
            disabled={authMutation.isPending}
          >
            <LogOut size={16} className="mr-3" />
            {authMutation.isPending ? 'Logging out...' : 'Logout'}
          </Button>
        </motion.div>
      </div>
      
      {/* Bottom Navigation */}
      <BottomNavigation />
    </div>
  );
}