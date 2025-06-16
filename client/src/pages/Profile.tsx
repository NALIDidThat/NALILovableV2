import { useState } from "react";
import { motion } from "framer-motion";
import { useQuery, useMutation } from "@tanstack/react-query";
import { useLocation } from "wouter";
import { ArrowLeft, Edit, User, Calendar, Clock, Trophy, Target, Flame, Settings, LogOut, LogIn, Phone, Mail, MapPin, Wallet, Menu, CheckCircle, Award, BarChart3 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { useToast } from "@/hooks/use-toast";
import { apiRequest, queryClient } from "@/lib/queryClient";
import BottomNavigation from "@/components/BottomNavigation";
import Timeline from "@/components/Timeline";

export default function Profile() {
  const [, setLocation] = useLocation();
  const [activeTab, setActiveTab] = useState<'playlist' | 'achievements' | 'redeem' | 'claimed'>('playlist');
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

  // Sample timeline data for demonstration
  const timelineEntries = [
    {
      id: '1',
      date: '2024-05-09',
      type: 'achievement' as const,
      title: 'Claimed 250 Points on offer',
      description: 'Successfully completed morning workout challenge',
      points: 250,
      status: 'completed' as const,
      category: 'Fitness'
    },
    {
      id: '2',
      date: '2024-01-26',
      type: 'achievement' as const,
      title: 'Claimed 3000 Points on offer',
      description: 'Reached monthly fitness milestone',
      points: 3000,
      status: 'completed' as const,
      category: 'Achievement'
    },
    {
      id: '3',
      date: '2024-01-20',
      type: 'milestone' as const,
      title: 'Claimed 50 Points on offer',
      description: 'Daily check-in completed',
      points: 50,
      status: 'completed' as const,
      category: 'Daily'
    },
    {
      id: '4',
      date: '2023-12-28',
      type: 'achievement' as const,
      title: 'Claimed 250 Points on offer',
      description: 'Week streak achievement unlocked',
      points: 250,
      status: 'completed' as const,
      category: 'Streak'
    }
  ];

  return (
    <div className="min-h-screen bg-black text-white">
      <div className="p-4 pb-20">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex items-center justify-between mb-6"
        >
          <div className="text-left">
            <p className="text-gray-400 text-sm">9:41</p>
          </div>
          <div className="flex items-center space-x-2">
            <div className="flex space-x-1">
              <div className="w-1 h-1 bg-white rounded-full"></div>
              <div className="w-1 h-1 bg-white rounded-full"></div>
              <div className="w-1 h-1 bg-gray-600 rounded-full"></div>
            </div>
            <Button
              variant="ghost"
              size="sm"
              className="text-white p-2"
            >
              <Menu size={20} />
            </Button>
          </div>
        </motion.div>

        {/* Profile Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center mb-8"
        >
          <div className="relative mb-4">
            <Avatar className="w-24 h-24 mx-auto border-4 border-blue-500">
              <AvatarFallback className="bg-gradient-to-br from-blue-500 to-purple-600 text-white text-3xl font-bold">
                {user.fullName?.charAt(0) || user.username?.charAt(0) || 'R'}
              </AvatarFallback>
            </Avatar>
            <div className="absolute -bottom-1 -right-1 w-8 h-8 bg-blue-500 rounded-full flex items-center justify-center">
              <CheckCircle size={16} className="text-white" />
            </div>
          </div>
          
          <h1 className="text-2xl font-bold mb-1">
            {user.fullName || user.username || 'Ralph Dibny'}
          </h1>
          
          <div className="flex items-center justify-center space-x-8 mt-4">
            <div className="text-center">
              <p className="text-2xl font-bold">{user.level || '172'}</p>
              <p className="text-gray-400 text-sm">Level</p>
            </div>
            <div className="text-center">
              <div className="flex items-center">
                <Trophy className="w-5 h-5 text-yellow-500 mr-1" />
                <p className="text-2xl font-bold text-yellow-500">{user.naliXP || '7842'}</p>
              </div>
              <p className="text-gray-400 text-sm">NALI Points</p>
            </div>
          </div>
        </motion.div>

        {/* Tab Navigation */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="mb-6"
        >
          <div className="flex bg-gray-900 rounded-lg p-1">
            {[
              { id: 'playlist', label: 'Playlist', active: activeTab === 'playlist' },
              { id: 'achievements', label: 'Achievements', active: activeTab === 'achievements' },
              { id: 'redeem', label: 'Redeem', active: activeTab === 'redeem' },
              { id: 'claimed', label: 'Claimed', active: activeTab === 'claimed' }
            ].map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id as any)}
                className={`flex-1 py-2 px-4 text-sm font-medium rounded-md transition-all ${
                  tab.active 
                    ? 'bg-white text-black' 
                    : 'text-gray-400 hover:text-white'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </motion.div>

        {/* Activity Cards Section for Playlist Tab */}
        {activeTab === 'playlist' && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
            className="space-y-4 mb-6"
          >
            <div className="grid grid-cols-2 gap-4">
              <Card className="bg-gradient-to-br from-blue-600 to-blue-800 border-0 text-white">
                <CardContent className="p-4">
                  <div className="flex items-center justify-between mb-3">
                    <div>
                      <h3 className="font-semibold">Morning</h3>
                      <h3 className="font-semibold">Workout</h3>
                      <p className="text-blue-100 text-sm mt-1">10 videos</p>
                    </div>
                    <div className="w-10 h-10 bg-white bg-opacity-20 rounded-full flex items-center justify-center">
                      <div className="w-0 h-0 border-l-[6px] border-l-white border-y-[4px] border-y-transparent ml-1"></div>
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card className="bg-gradient-to-br from-orange-500 to-yellow-600 border-0 text-white">
                <CardContent className="p-4">
                  <div className="flex items-center justify-between mb-3">
                    <div>
                      <h3 className="font-semibold">Gym</h3>
                      <p className="text-orange-100 text-sm mt-1">5 videos</p>
                    </div>
                    <div className="w-10 h-10 bg-white bg-opacity-20 rounded-full flex items-center justify-center">
                      <div className="w-0 h-0 border-l-[6px] border-l-white border-y-[4px] border-y-transparent ml-1"></div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>

            <Button 
              className="w-full bg-blue-600 hover:bg-blue-700 text-white py-3 rounded-lg"
              onClick={() => setLocation('/activity-selection')}
            >
              + Create New Playlist
            </Button>
          </motion.div>
        )}

        {/* Timeline Section for other tabs */}
        {activeTab === 'claimed' && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
          >
            <Timeline 
              entries={timelineEntries} 
              userXP={user.naliXP || 7842} 
              userLevel={user.level || 172} 
            />
          </motion.div>
        )}

        {/* Placeholder content for other tabs */}
        {(activeTab === 'achievements' || activeTab === 'redeem') && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
            className="text-center py-12"
          >
            <div className="w-16 h-16 bg-gray-800 rounded-full flex items-center justify-center mx-auto mb-4">
              {activeTab === 'achievements' ? (
                <Award className="w-8 h-8 text-gray-400" />
              ) : (
                <BarChart3 className="w-8 h-8 text-gray-400" />
              )}
            </div>
            <h3 className="text-lg font-medium text-gray-300 mb-2">
              {activeTab === 'achievements' ? 'Achievements' : 'Redeem Points'}
            </h3>
            <p className="text-gray-500">
              {activeTab === 'achievements' 
                ? 'Your earned achievements will appear here' 
                : 'Redeem your NALI points for rewards'
              }
            </p>
          </motion.div>
        )}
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
          <Card className="border-2 border-blue-200 bg-white">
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
          <Card className="bg-white border-gray-200">
            <CardHeader className="pb-3">
              <CardTitle className="text-lg font-bold text-gray-900 flex items-center">
                <User className="w-5 h-5 mr-2 text-indigo-600" />
                Account Overview
              </CardTitle>
            </CardHeader>
            <CardContent className="pt-0">
              <div className="grid grid-cols-2 gap-4">
                {/* NALI XP Card */}
                <div className="bg-white rounded-lg p-4 border border-gray-200">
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
                <div className="bg-white rounded-lg p-4 border border-gray-200">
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
              <div className="mt-4 pt-4 border-t border-gray-200">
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
                <div className="mt-4 pt-4 border-t border-gray-200">
                  <span className="text-sm text-gray-600 mb-2 block">Primary Goals:</span>
                  <div className="flex flex-wrap gap-2">
                    {user.primaryGoals.map((goal: string, index: number) => (
                      <Badge key={index} variant="secondary" className="text-xs bg-gray-100 text-gray-800">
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
          <Card className="bg-white border-gray-200">
            <CardHeader className="pb-3">
              <CardTitle className="text-lg font-bold text-gray-900 flex items-center">
                <Wallet className="w-5 h-5 mr-2 text-purple-600" />
                Wallet & Rewards
              </CardTitle>
            </CardHeader>
            <CardContent className="pt-0">
              <div className="space-y-4">
                <div className="bg-white rounded-lg p-4 border border-gray-200">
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