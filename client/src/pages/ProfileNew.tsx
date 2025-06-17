import { useState } from "react";
import { motion } from "framer-motion";
import { useQuery, useMutation } from "@tanstack/react-query";
import { useLocation } from "wouter";
import { 
  Menu, 
  CheckCircle, 
  Trophy, 
  Award, 
  BarChart3,
  Edit,
  Settings,
  LogOut,
  LogIn,
  Brain,
  User,
  MapPin,
  Clock,
  Target,
  Calendar,
  TrendingUp,
  Lightbulb,
  Star,
  ArrowRight
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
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

  const { data: insights } = useQuery({
    queryKey: [`/api/users/${userId}/insights`],
    enabled: !!userId,
  });

  const { data: authUser } = useQuery({
    queryKey: ['/api/auth/me'],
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
        title: "Error",
        description: "Failed to logout. Please try again.",
        variant: "destructive",
      });
    },
  });

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Loading profile...</p>
        </div>
      </div>
    );
  }

  if (!isLoggedIn) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center p-6">
          <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <LogIn className="w-8 h-8 text-gray-600" />
          </div>
          <h2 className="text-xl font-semibold text-gray-900 mb-2">Sign In Required</h2>
          <p className="text-gray-600 mb-6">Please sign in to view your profile</p>
          <Button 
            onClick={() => setLocation('/auth')}
            className="bg-blue-600 hover:bg-blue-700 text-white"
          >
            Sign In
          </Button>
        </div>
        <BottomNavigation />
      </div>
    );
  }

  const user = (userData as any)?.user || {};
  const profileUser = (authUser as any)?.user || user;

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
    <div className="min-h-screen bg-gray-50 text-gray-900">
      <div className="p-4 pb-20">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex items-center justify-between mb-6"
        >
          <div className="text-left">
            <p className="text-gray-600 text-sm">9:41</p>
          </div>
          <div className="flex items-center space-x-2">
            <Button
              variant="ghost"
              size="sm"
              className="text-gray-700 p-2"
              onClick={() => setLocation('/insights')}
            >
              <Brain size={20} />
            </Button>
            <Button
              variant="ghost"
              size="sm"
              className="text-gray-700 p-2"
              onClick={() => setLocation('/wallet')}
            >
              <Settings size={20} />
            </Button>
            <Button
              variant="ghost"
              size="sm"
              className="text-gray-700 p-2"
              onClick={() => authMutation.mutate()}
              disabled={authMutation.isPending}
            >
              <LogOut size={20} />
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
                {user.fullName?.charAt(0) || user.username?.charAt(0) || 'U'}
              </AvatarFallback>
            </Avatar>
            <div className="absolute -bottom-1 -right-1 w-8 h-8 bg-blue-500 rounded-full flex items-center justify-center">
              <CheckCircle size={16} className="text-white" />
            </div>
          </div>
          
          <h1 className="text-2xl font-bold mb-1">
            {user.fullName || user.username || 'User'}
          </h1>
          
          <div className="flex items-center justify-center space-x-8 mt-4">
            <div className="text-center">
              <p className="text-2xl font-bold">{user.level || '1'}</p>
              <p className="text-gray-600 text-sm">Level</p>
            </div>
            <div className="text-center">
              <div className="flex items-center justify-center">
                <Trophy className="w-5 h-5 text-yellow-600 mr-1" />
                <p className="text-2xl font-bold text-yellow-600">{user.naliXP || '0'}</p>
              </div>
              <p className="text-gray-600 text-sm">NALI Points</p>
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
          <div className="flex bg-gray-100 rounded-lg p-1">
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
                    ? 'bg-white text-gray-900 shadow-sm' 
                    : 'text-gray-600 hover:text-gray-900'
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

        {/* Timeline Section for Claimed tab */}
        {activeTab === 'claimed' && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
          >
            <Timeline 
              entries={timelineEntries} 
              userXP={user.naliXP || 0} 
              userLevel={user.level || 1} 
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
            <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
              {activeTab === 'achievements' ? (
                <Award className="w-8 h-8 text-gray-600" />
              ) : (
                <BarChart3 className="w-8 h-8 text-gray-600" />
              )}
            </div>
            <h3 className="text-lg font-medium text-gray-700 mb-2">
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

        {/* Personal Profile Summary */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="mt-6"
        >
          <Card className="bg-white">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <User className="text-blue-500" size={20} />
                Your Profile Overview
              </CardTitle>
            </CardHeader>
            <CardContent>
              {profileUser ? (
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-3">
                    <div className="flex items-center gap-2">
                      <Badge variant="outline" className="bg-blue-50">
                        {(profileUser as any).userType || 'Professional'}
                      </Badge>
                      <span className="text-sm text-gray-600">Role</span>
                    </div>
                    
                    <div className="flex items-center gap-2">
                      <MapPin size={16} className="text-gray-400" />
                      <span className="text-sm">{(profileUser as any).location || 'Location not set'}</span>
                    </div>
                    
                    <div className="flex items-center gap-2">
                      <Clock size={16} className="text-gray-400" />
                      <span className="text-sm capitalize">{(profileUser as any).preferredTime || 'flexible'} person</span>
                    </div>
                  </div>
                  
                  <div className="space-y-3">
                    <div className="flex items-center gap-2">
                      <Brain size={16} className="text-gray-400" />
                      <span className="text-sm capitalize">{(profileUser as any).motivationStyle?.replace('-', ' ') || 'self-driven'}</span>
                    </div>
                    
                    <div className="flex items-center gap-2">
                      <Target size={16} className="text-gray-400" />
                      <span className="text-sm">{(profileUser as any).challengeLevel || 'intermediate'} level</span>
                    </div>
                    
                    <div className="flex items-center gap-2">
                      <Calendar size={16} className="text-gray-400" />
                      <span className="text-sm">{(profileUser as any).availableTimePerDay || 30} min/day</span>
                    </div>
                  </div>
                </div>
              ) : (
                <div className="text-center py-4">
                  <p className="text-gray-500">Complete your profile to see personalized insights</p>
                  <Button 
                    onClick={() => setLocation('/onboarding/welcome')}
                    className="mt-3"
                    size="sm"
                  >
                    Complete Profile
                  </Button>
                </div>
              )}
            </CardContent>
          </Card>
        </motion.div>

        {/* Recommended Actions */}
        {(insights as any)?.recommendedActions && (insights as any).recommendedActions.length > 0 && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="mt-6"
          >
            <Card className="bg-white">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <TrendingUp className="text-green-500" size={20} />
                  Recommended Actions
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {(insights as any).recommendedActions.map((action: any, index: number) => (
                    <div 
                      key={index}
                      className="flex items-start justify-between p-4 bg-gray-50 rounded-lg"
                    >
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-1">
                          <h4 className="font-medium text-gray-900">{action.title}</h4>
                          <Badge 
                            variant={action.priority === 'high' ? 'default' : 'secondary'}
                            className={action.priority === 'high' ? 'bg-red-100 text-red-800' : ''}
                          >
                            {action.priority}
                          </Badge>
                        </div>
                        <p className="text-sm text-gray-600">{action.description}</p>
                      </div>
                      <Button 
                        size="sm"
                        onClick={() => setLocation('/activity-selection')}
                        className="ml-4"
                      >
                        <ArrowRight size={16} />
                      </Button>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </motion.div>
        )}

        {/* Personal Insights */}
        {(insights as any)?.personalProfile?.insights && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
            className="mt-6"
          >
            <Card className="bg-white">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Lightbulb className="text-yellow-500" size={20} />
                  Personal Insights
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {(insights as any).personalProfile.insights.map((insight: string, index: number) => (
                    <div key={index} className="flex items-start gap-3">
                      <CheckCircle className="text-blue-500 mt-0.5 flex-shrink-0" size={16} />
                      <p className="text-sm text-gray-700">{insight}</p>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </motion.div>
        )}

        {/* Optimization Tips */}
        {(insights as any)?.optimizationTips && (insights as any).optimizationTips.length > 0 && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4 }}
            className="mt-6"
          >
            <Card className="bg-white">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Star className="text-purple-500" size={20} />
                  Optimization Tips
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {(insights as any).optimizationTips.map((tip: string, index: number) => (
                    <div key={index} className="flex items-start gap-3 p-3 bg-purple-50 rounded-lg">
                      <Trophy className="text-purple-500 mt-0.5 flex-shrink-0" size={16} />
                      <p className="text-sm text-gray-700">{tip}</p>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </motion.div>
        )}

        {/* Progress Insights */}
        {(insights as any)?.progressInsights && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.5 }}
            className="mt-6"
          >
            <Card className="bg-white">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <TrendingUp className="text-blue-500" size={20} />
                  Progress Analysis
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="text-center">
                    <p className="text-sm text-gray-600 mb-2">{(insights as any).progressInsights.message}</p>
                    {(insights as any).progressInsights.completionRate !== undefined && (
                      <div className="space-y-2">
                        <div className="flex justify-between text-sm">
                          <span>Completion Rate</span>
                          <span>{(insights as any).progressInsights.completionRate}%</span>
                        </div>
                        <Progress value={(insights as any).progressInsights.completionRate} className="h-2" />
                      </div>
                    )}
                  </div>
                  
                  {(insights as any).progressInsights.recommendations && (
                    <div className="space-y-2">
                      <h4 className="font-medium text-gray-900">Recommendations:</h4>
                      {(insights as any).progressInsights.recommendations.map((rec: string, index: number) => (
                        <p key={index} className="text-sm text-gray-600 pl-4 border-l-2 border-blue-200">
                          {rec}
                        </p>
                      ))}
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>
          </motion.div>
        )}

        {/* Next Steps */}
        {(insights as any)?.nextSteps && (insights as any).nextSteps.length > 0 && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.6 }}
            className="mt-6"
          >
            <Card className="bg-white border-green-200">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <ArrowRight className="text-green-500" size={20} />
                  Your Next Steps
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {(insights as any).nextSteps.map((step: any, index: number) => (
                    <div key={index} className="flex items-start gap-4 p-4 bg-green-50 rounded-lg">
                      <div className="flex-shrink-0 w-8 h-8 bg-green-500 text-white rounded-full flex items-center justify-center text-sm font-medium">
                        {step.step}
                      </div>
                      <div className="flex-1">
                        <h4 className="font-medium text-gray-900 mb-1">{step.action}</h4>
                        <p className="text-sm text-gray-600">{step.description}</p>
                      </div>
                    </div>
                  ))}
                </div>
              
                <div className="mt-6 pt-4 border-t">
                  <Button 
                    onClick={() => setLocation('/activity-selection')}
                    className="w-full bg-green-500 hover:bg-green-600"
                  >
                    Start Your Journey
                  </Button>
                </div>
              </CardContent>
            </Card>
          </motion.div>
        )}
      </div>
      <BottomNavigation />
    </div>
  );
}