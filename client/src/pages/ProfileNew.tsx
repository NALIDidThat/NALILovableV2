import { motion } from "framer-motion";
import { useQuery, useMutation } from "@tanstack/react-query";
import { useLocation } from "wouter";
import { ArrowLeft, Edit, User, Calendar, Clock, Trophy, Target, Flame, Settings, LogOut, LogIn, Phone, Mail, MapPin } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { useToast } from "@/hooks/use-toast";
import { apiRequest, queryClient } from "@/lib/queryClient";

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

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-pink-50 to-purple-50 flex items-center justify-center">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-pink-500"></div>
      </div>
    );
  }

  if (!isLoggedIn) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-pink-50 to-purple-50 flex items-center justify-center p-6">
        <Card className="w-full max-w-md">
          <CardHeader className="text-center">
            <CardTitle className="text-2xl font-bold text-gray-900">Welcome to NALI</CardTitle>
            <p className="text-gray-600">Sign in to access your profile and continue your journey</p>
          </CardHeader>
          <CardContent className="space-y-4">
            <Button
              onClick={handleLogin}
              className="w-full h-12 bg-gradient-to-r from-pink-500 to-purple-500 hover:from-pink-600 hover:to-purple-600"
            >
              <LogIn size={16} className="mr-2" />
              Sign In or Create Account
            </Button>
            <Button
              onClick={() => setLocation('/dashboard')}
              variant="outline"
              className="w-full h-12"
            >
              Continue as Guest
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  const user = userData || {};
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

              {user.bio && (
                <p className="text-gray-600 mb-4">{user.bio}</p>
              )}

              <div className="grid grid-cols-2 gap-4 text-sm">
                <div className="flex items-center space-x-2">
                  <Calendar size={16} className="text-gray-500" />
                  <span className="text-gray-600">Joined {formatDate(user.createdAt || new Date().toISOString())}</span>
                </div>
                <div className="flex items-center space-x-2">
                  <Clock size={16} className="text-gray-500" />
                  <span className="text-gray-600">{daysSinceJoined} days on NALI</span>
                </div>
                {user.location && (
                  <div className="flex items-center space-x-2">
                    <MapPin size={16} className="text-gray-500" />
                    <span className="text-gray-600">{user.location}</span>
                  </div>
                )}
                {user.email && (
                  <div className="flex items-center space-x-2">
                    <Mail size={16} className="text-gray-500" />
                    <span className="text-gray-600">{user.email}</span>
                  </div>
                )}
              </div>

              {interests.length > 0 && (
                <div className="mt-4 pt-4 border-t border-gray-100">
                  <h4 className="text-sm font-semibold text-gray-700 mb-2">Interests</h4>
                  <div className="flex flex-wrap gap-2">
                    {interests.map((interest: string, index: number) => (
                      <Badge key={index} variant="outline" className="text-xs">
                        {interest}
                      </Badge>
                    ))}
                  </div>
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

        {/* Active Journeys */}
        {userActivity && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
            className="mb-6"
          >
            <Card>
              <CardHeader>
                <CardTitle className="text-lg font-bold text-gray-900 flex items-center">
                  <Target className="w-5 h-5 mr-2 text-green-600" />
                  Active Journey
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="bg-gradient-to-r from-green-50 to-emerald-50 rounded-lg p-4 border border-green-200">
                  <div className="flex items-start justify-between mb-3">
                    <div>
                      <h3 className="font-semibold text-gray-900 mb-1">
                        {userActivity.activity?.title || 'Personal Development Journey'}
                      </h3>
                      <p className="text-sm text-gray-600 mb-2">
                        {userActivity.activity?.description || 'Building healthy habits and achieving goals'}
                      </p>
                      <div className="flex items-center space-x-4 text-sm text-gray-500">
                        <span>Started: {formatDate(userActivity.startDate || new Date().toISOString())}</span>
                        <span>•</span>
                        <span>Focus: {userActivity.activity?.focusArea || 'Personal Growth'}</span>
                      </div>
                    </div>
                    <Badge className="bg-green-100 text-green-800 border-green-300">
                      Active
                    </Badge>
                  </div>
                </div>
              </CardContent>
            </Card>
          </motion.div>
        )}

        {/* Quick Actions */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
          className="space-y-3"
        >
          <Button
            variant="outline"
            className="w-full h-12 justify-start"
            onClick={() => setLocation('/activity-selection')}
          >
            <Target size={16} className="mr-3" />
            Start New Journey
          </Button>
          
          <Button
            variant="outline"
            className="w-full h-12 justify-start"
            onClick={() => setLocation('/settings')}
          >
            <Settings size={16} className="mr-3" />
            Settings & Preferences
          </Button>
          
          {isLoggedIn && (
            <Button 
              variant="outline"
              className="w-full h-12 justify-start text-red-600 border-red-200 hover:bg-red-50"
              onClick={handleLogout}
              disabled={authMutation.isPending}
            >
              <LogOut size={16} className="mr-3" />
              {authMutation.isPending ? 'Logging out...' : 'Logout'}
            </Button>
          )}
        </motion.div>
      </div>
    </div>
  );
}