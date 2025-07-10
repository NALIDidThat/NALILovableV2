import { useState } from 'react';
import { motion } from 'framer-motion';
import { useQuery, useMutation } from '@tanstack/react-query';
import { useLocation } from 'wouter';
import { 
  CheckCircle, 
  Circle, 
  Target, 
  Calendar,
  Trophy,
  Zap,
  ArrowLeft,
  Clock,
  Star,
  Flame,
  BookOpen,
  TrendingUp,
  Award,
  PlayCircle,
  PauseCircle,
  BarChart3
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { triggerHapticFeedback } from '@/lib/telegram';
import { apiRequest, queryClient } from '@/lib/queryClient';
import { useToast } from '@/hooks/use-toast';
import XPEarnedAnimation from '@/components/XPEarnedAnimation';
import { playSound } from '@/lib/sounds';

interface Milestone {
  id: number;
  title: string;
  description: string;
  dayNumber: number;
  status: 'pending' | 'completed';
  completedAt?: Date;
}

interface UserActivity {
  id: number;
  activity: {
    id: number;
    title: string;
    description: string;
    totalMilestones: number;
  };
  milestones: Milestone[];
  startedAt: Date;
}

interface UserData {
  user: {
    id: string;
    firstName?: string;
  };
}

export default function MilestoneTracker() {
  const [, setLocation] = useLocation();
  const [activeTab, setActiveTab] = useState('current');
  const { toast } = useToast();
  const [xpAnimation, setXpAnimation] = useState({ show: false, amount: 0 });
  
  const { data: userData } = useQuery({
    queryKey: ['/api/auth/me'],
  });

  const userId = (userData as any)?.user?.id;

  const { data: userActivity, isLoading } = useQuery({
    queryKey: ['/api/user-activities/user', userId],
    enabled: !!userId,
  });

  // Fetch all user activities (active and completed)
  const { data: allUserActivities } = useQuery({
    queryKey: ['/api/user-activities/all', userId],
    enabled: !!userId,
  });

  // Fetch all available activities for browsing
  const { data: activitiesData } = useQuery({
    queryKey: ['/api/activities'],
    enabled: !!userId,
  });

  // Extract activities array from the response
  const allActivities = (activitiesData as any)?.activities || [];

  // Fetch user goals
  const { data: goals } = useQuery({
    queryKey: [`/api/goals/${userId}`],
    enabled: !!userId,
  });

  // Fetch challenge recommendations
  const { data: recommendations } = useQuery({
    queryKey: ['/api/recommendations'],
    enabled: !!userId,
  });

  // Get real-time XP data
  const { data: xpData } = useQuery({
    queryKey: [`/api/users/${userId}/xp`],
    enabled: !!userId,
    refetchInterval: 3000, // Refresh every 3 seconds
    refetchIntervalInBackground: true
  });

  // Fetch user activity history for comprehensive tracking
  const { data: activityHistory } = useQuery({
    queryKey: [`/api/activity-history/${userId}`],
    enabled: !!userId,
  });

  // Fetch user achievements for progress tracking
  const { data: userAchievements } = useQuery({
    queryKey: [`/api/achievements/user/${userId}`],
    enabled: !!userId,
  });

  // Filter active activities (those with incomplete milestones)
  const activeActivities = (allUserActivities as any[])?.filter((activity: any) => {
    const incompleteMilestones = activity.milestones?.filter((m: any) => m.status !== 'completed') || [];
    return incompleteMilestones.length > 0;
  }) || [];

  // Calculate milestone progress variables early
  const completedMilestones = (userActivity as any)?.milestones?.filter((m: any) => m.status === 'completed').length || 0;
  const totalMilestones = (userActivity as any)?.activity?.totalMilestones || 0;
  const progressPercentage = totalMilestones > 0 ? (completedMilestones / totalMilestones) * 100 : 0;

  const completeMilestoneMutation = useMutation({
    mutationFn: async (milestoneId: number) => {
      const response = await apiRequest('POST', `/api/milestones/${milestoneId}/complete`, {
        userId: userId
      });
      return response.json();
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ['/api/user-activities/user', userId] });
      queryClient.invalidateQueries({ queryKey: ['/api/user/progress'] });
      queryClient.invalidateQueries({ queryKey: [`/api/users/${userId}`] });
      queryClient.invalidateQueries({ queryKey: ['/api/auth/me'] });
      triggerHapticFeedback('impact');
      
      if (data.goalCompleted) {
        // Goal completed - show special notification
        playSound.levelUp();
        if (data.nextGoalInfo?.activity) {
          setXpAnimation({ show: true, amount: data.xpAwarded || 100 });
          playSound.coinsEarned();
          toast({
            title: "Goal Completed!",
            description: `Amazing! Starting next goal: ${data.nextGoalInfo.activity.title}`,
            duration: 5000,
          });
        } else if (data.nextGoalInfo?.suggestNewGoal) {
          setXpAnimation({ show: true, amount: data.xpAwarded || 100 });
          playSound.achievementUnlock();
          toast({
            title: "All Goals Completed!",
            description: "You've completed all available goals in this area. Time to explore new challenges!",
            duration: 5000,
          });
          // Navigate to activity assignment after a delay
          setTimeout(() => {
            setLocation('/activity-assignment');
          }, 2000);
        }
      } else if (data.xpAwarded > 0) {
        setXpAnimation({ show: true, amount: data.xpAwarded });
        playSound.milestoneComplete();
        setTimeout(() => playSound.coinsEarned(), 300);
        
        // Create engaging congratulations based on XP earned
        const xpEarned = data.xpAwarded;
        const milestoneTitle = data.milestoneTitle || "Milestone";
        const congratsMessages = [
          { threshold: 150, message: `🔥 Incredible achievement! "${milestoneTitle}" conquered! You earned ${xpEarned} XP - that's a major breakthrough! Your accountability partner will be amazed!`, emoji: "🔥" },
          { threshold: 100, message: `🎯 Excellent work! "${milestoneTitle}" completed! You earned ${xpEarned} XP and proved your unstoppable dedication. Your partner has been notified!`, emoji: "🎯" },
          { threshold: 50, message: `⭐ Great progress! "${milestoneTitle}" achieved! You earned ${xpEarned} XP and maintained amazing momentum. Your accountability partner will celebrate with you!`, emoji: "⭐" },
          { threshold: 0, message: `🎉 Milestone completed! "${milestoneTitle}" finished! You earned ${xpEarned} XP and made real progress. Keep building that unstoppable momentum!`, emoji: "🎉" }
        ];
        
        const congratsMessage = congratsMessages.find(msg => xpEarned >= msg.threshold) || congratsMessages[congratsMessages.length - 1];
        
        toast({
          title: `${congratsMessage.emoji} Milestone Achieved!`,
          description: congratsMessage.message,
          duration: 5000,
        });
      } else {
        playSound.success();
        toast({
          title: "🎯 Milestone Completed!",
          description: "🌟 Fantastic effort! Every step forward counts. You're building incredible habits!",
          duration: 3000,
        });
      }
    },
  });

  const handleCompleteMilestone = (milestoneId: number) => {
    triggerHapticFeedback('light');
    playSound.buttonPress();
    completeMilestoneMutation.mutate(milestoneId);
  };

  // Helper function to determine which milestone is currently available for completion
  const getCurrentMilestone = (milestones: Milestone[]) => {
    if (!milestones || milestones.length === 0) return null;
    
    // Sort milestones by day number to ensure proper order
    const sortedMilestones = milestones.sort((a, b) => a.dayNumber - b.dayNumber);
    
    // Find the first milestone that isn't completed
    return sortedMilestones.find(milestone => milestone.status !== 'completed');
  };

  // Start new journey mutation
  const startJourneyMutation = useMutation({
    mutationFn: async (activityId: number) => {
      const response = await fetch('/api/user-activities', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'user-id': userId || ''
        },
        body: JSON.stringify({
          userId,
          activityId,
          status: 'active'
        })
      });
      
      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error || 'Failed to start activity');
      }
      
      return response.json();
    },
    onSuccess: (data) => {
      // Invalidate all relevant queries to refresh the UI
      queryClient.invalidateQueries({ queryKey: ['/api/user-activities/user', userId] });
      queryClient.invalidateQueries({ queryKey: ['/api/user-activities/all', userId] });
      queryClient.invalidateQueries({ queryKey: ['/api/activity-history', userId] });
      queryClient.invalidateQueries({ queryKey: ['/api/goals', userId] });
      queryClient.invalidateQueries({ queryKey: ['/api/auth/me'] });
      
      toast({
        title: "Journey Started!",
        description: "Your new activity has been activated and you can now track your progress.",
      });
      
      // Switch to Current tab to show the active activity
      setActiveTab('current');
    },
    onError: (error: Error) => {
      toast({
        title: "Failed to Start Journey",
        description: error.message || "Unable to start this journey. Please try again.",
        variant: "destructive",
      });
    },
  });

  const handleStartJourney = (activityId: number) => {
    startJourneyMutation.mutate(activityId);
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-nali-primary mx-auto mb-4"></div>
          <p className="text-gray-600">Loading milestones...</p>
        </div>
      </div>
    );
  }

  if (!userActivity) {
    return (
      <div className="min-h-screen bg-white pb-20">
        <div className="p-6 space-y-6">
          {/* Header */}
          <div className="flex items-center justify-between">
            <Button 
              variant="ghost" 
              size="sm"
              onClick={() => setLocation('/dashboard')}
            >
              <ArrowLeft size={16} className="mr-2" />
              Back
            </Button>
            <h1 className="text-xl font-bold text-gray-900">Activity Hub</h1>
            {/* XP Display */}
            {xpData && (
              <div className="bg-gradient-to-r from-[#f20789] to-pink-600 rounded-xl px-3 py-1.5 text-white">
                <div className="flex items-center space-x-2">
                  <Zap size={14} />
                  <span className="text-sm font-semibold">{(xpData as any).totalXP} XP</span>
                  <span className="text-xs bg-white/20 px-1.5 py-0.5 rounded-full">
                    L{(xpData as any).level}
                  </span>
                </div>
              </div>
            )}
          </div>

          {/* Overview Cards */}
          <div className="grid grid-cols-2 gap-4">
            <Card className="rounded-[20px]">
              <CardContent className="p-4 text-center bg-[#f20789] rounded-[20px]">
                <Target className="mx-auto mb-2 text-white" size={32} />
                <p className="text-2xl font-bold text-white">{activeActivities.length || 0}</p>
                <p className="text-sm text-white/80">Active Activities</p>
              </CardContent>
            </Card>
            <Card className="rounded-[20px]">
              <CardContent className="p-4 text-center bg-[#f20789] rounded-[20px]">
                <Trophy className="mx-auto mb-2 text-white" size={32} />
                <p className="text-2xl font-bold text-white">{allActivities.length || 0}</p>
                <p className="text-sm text-white/80">Available Activities</p>
              </CardContent>
            </Card>
          </div>

          {/* Tabs for different sections */}
          <Tabs value={activeTab} onValueChange={setActiveTab}>
            <TabsList className="grid w-full grid-cols-4 bg-white">
              <TabsTrigger value="current" className="data-[state=active]:bg-[#f20789] data-[state=active]:text-white">Current</TabsTrigger>
              <TabsTrigger value="goals" className="data-[state=active]:bg-[#f20789] data-[state=active]:text-white">Goals</TabsTrigger>
              <TabsTrigger value="browse" className="data-[state=active]:bg-[#f20789] data-[state=active]:text-white">Browse</TabsTrigger>
              <TabsTrigger value="history" className="data-[state=active]:bg-[#f20789] data-[state=active]:text-white">History</TabsTrigger>
            </TabsList>

            {/* Current Activities Tab */}
            <TabsContent value="current" className="space-y-4">
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="space-y-6"
              >
                {/* Active Activities Display */}
                {activeActivities.length > 0 ? (
                  <div className="space-y-4">
                    <h3 className="text-lg font-semibold text-gray-900">Your Active Activities</h3>
                    {activeActivities.map((activity: any, index: number) => (
                      <motion.div
                        key={activity.id}
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: index * 0.1 }}
                      >
                        <Card className="border-blue-200 bg-gradient-to-r from-blue-50 to-indigo-50">
                          <CardContent className="p-6 bg-white">
                            <div className="flex items-center justify-between mb-4">
                              <div className="flex items-center space-x-3">
                                <div className="w-12 h-12 bg-gradient-to-r from-blue-500 to-indigo-500 rounded-lg flex items-center justify-center">
                                  <PlayCircle className="text-white" size={24} />
                                </div>
                                <div>
                                  <h2 className="text-xl font-semibold text-gray-900">{activity.activity?.title}</h2>
                                  <p className="text-gray-600">{activity.activity?.description}</p>
                                  <div className="flex items-center mt-1 space-x-2">
                                    <Badge variant="outline" className="text-xs">
                                      {activity.activity?.focusArea}
                                    </Badge>
                                    <span className="text-xs text-gray-500">
                                      Started {new Date(activity.startDate).toLocaleDateString()}
                                    </span>
                                  </div>
                                </div>
                              </div>
                              <Badge className="bg-blue-500 text-white">
                                Active
                              </Badge>
                            </div>
                            
                            <div className="grid grid-cols-3 gap-4 mb-4">
                              <div className="text-center">
                                <p className="text-2xl font-bold text-blue-600">{activity.completedMilestones}</p>
                                <p className="text-sm text-gray-600">Completed</p>
                              </div>
                              <div className="text-center">
                                <p className="text-2xl font-bold text-indigo-600">{activity.totalMilestones}</p>
                                <p className="text-sm text-gray-600">Total</p>
                              </div>
                              <div className="text-center">
                                <p className="text-2xl font-bold text-purple-600">{activity.progressPercentage}%</p>
                                <p className="text-sm text-gray-600">Progress</p>
                              </div>
                            </div>

                            <Button 
                              onClick={() => setLocation('/journey-timeline')}
                              className="w-full bg-gradient-to-r from-blue-500 to-indigo-500 hover:from-blue-600 hover:to-indigo-600"
                            >
                              Continue Journey
                            </Button>
                          </CardContent>
                        </Card>
                      </motion.div>
                    ))}
                  </div>
                ) : (
                  <Card className="border-purple-200 bg-gradient-to-r from-purple-50 to-pink-50">
                    <CardContent className="p-6 bg-white">
                      <div className="text-center mb-4">
                        <PlayCircle className="mx-auto mb-3 text-purple-600" size={48} />
                        <h2 className="text-xl font-semibold text-gray-900 mb-2">Ready to Start Your Journey?</h2>
                        <p className="text-gray-600">Choose an activity and begin building your personal growth habits</p>
                      </div>
                      <Button 
                        onClick={() => setLocation('/activity-assignment')}
                        className="w-full bg-gradient-to-r from-pink-500 to-purple-500 hover:from-pink-600 hover:to-purple-600 h-12"
                      >
                        <PlayCircle className="mr-2" size={20} />
                        Start Your First Activity
                      </Button>
                    </CardContent>
                  </Card>
                )}

                {/* Quick Start Options */}
                <div className="grid gap-4">
                  <h3 className="text-lg font-semibold text-gray-900">Quick Start Options</h3>
                  
                  {allActivities.length > 0 ? (
                    allActivities.slice(0, 3).map((activity: any, index: number) => (
                      <motion.div
                        key={activity.id}
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: index * 0.1 }}
                      >
                        <Card className="hover:shadow-md transition-shadow border-l-4 border-l-blue-500">
                          <CardContent className="p-4 bg-white">
                            <div className="flex items-center justify-between">
                              <div className="flex items-center space-x-3">
                                <div className="w-12 h-12 bg-gradient-to-r from-blue-500 to-purple-500 rounded-lg flex items-center justify-center">
                                  <BookOpen className="text-white" size={20} />
                                </div>
                                <div>
                                  <h4 className="font-medium text-gray-900">{activity.title}</h4>
                                  <p className="text-sm text-gray-600 line-clamp-2">{activity.description}</p>
                                  <div className="flex items-center mt-1 space-x-2">
                                    <Badge variant="outline" className="text-xs">
                                      {activity.focusArea}
                                    </Badge>
                                    <span className="text-xs text-gray-500">
                                      {activity.estimatedDuration} days
                                    </span>
                                  </div>
                                </div>
                              </div>
                              <div className="flex gap-2">
                                <Button 
                                  size="sm" 
                                  variant="outline"
                                  onClick={() => setLocation(`/journey/${activity.id}`)}
                                >
                                  View
                                </Button>
                                <Button 
                                  size="sm" 
                                  onClick={() => handleStartJourney(activity.id)}
                                  disabled={startJourneyMutation.isPending}
                                  className="bg-gradient-to-r from-pink-500 to-purple-500 hover:from-pink-600 hover:to-purple-600"
                                >
                                  {startJourneyMutation.isPending ? 'Starting...' : 'Start'}
                                </Button>
                              </div>
                            </div>
                          </CardContent>
                        </Card>
                      </motion.div>
                    ))
                  ) : (
                    <Card>
                      <CardContent className="p-6 text-center">
                        <BookOpen className="mx-auto mb-3 text-gray-400" size={40} />
                        <p className="text-gray-600">Loading available activities...</p>
                      </CardContent>
                    </Card>
                  )}
                </div>

                {/* Benefits Preview */}
                <Card className="bg-gradient-to-r from-green-50 to-blue-50 border-green-200">
                  <CardContent className="p-6">
                    <h3 className="font-semibold text-gray-900 mb-4">What You'll Track</h3>
                    <div className="grid grid-cols-2 gap-4 text-sm">
                      <div className="flex items-center space-x-2">
                        <CheckCircle className="text-green-600" size={16} />
                        <span>Daily milestones</span>
                      </div>
                      <div className="flex items-center space-x-2">
                        <Trophy className="text-yellow-600" size={16} />
                        <span>XP rewards</span>
                      </div>
                      <div className="flex items-center space-x-2">
                        <Target className="text-blue-600" size={16} />
                        <span>Progress tracking</span>
                      </div>
                      <div className="flex items-center space-x-2">
                        <Calendar className="text-purple-600" size={16} />
                        <span>Activity history</span>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </motion.div>
            </TabsContent>

            {/* Goals Tab - Enhanced Goal Tracking */}
            <TabsContent value="goals" className="space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="text-lg font-semibold text-gray-900">Your Goals</h3>
                <Button 
                  size="sm" 
                  onClick={() => setLocation('/activity-assignment')}
                  className="bg-gradient-to-r from-pink-500 to-purple-500 hover:from-pink-600 hover:to-purple-600"
                >
                  Create Goal
                </Button>
              </div>

              {/* Goal Progress Overview */}
              {goals && goals.length > 0 && (
                <div className="grid grid-cols-2 gap-3 mb-4">
                  <Card className="bg-gradient-to-r from-green-50 to-emerald-50 border-green-200">
                    <CardContent className="p-3 text-center">
                      <Trophy className="mx-auto mb-1 text-green-600" size={20} />
                      <p className="text-sm font-bold text-green-800">
                        {goals.filter((g: any) => g.progress === 100).length}
                      </p>
                      <p className="text-xs text-green-600">Completed</p>
                    </CardContent>
                  </Card>
                  <Card className="bg-gradient-to-r from-blue-50 to-indigo-50 border-blue-200">
                    <CardContent className="p-3 text-center">
                      <TrendingUp className="mx-auto mb-1 text-blue-600" size={20} />
                      <p className="text-sm font-bold text-blue-800">
                        {Math.round(goals.reduce((acc: number, g: any) => acc + g.progress, 0) / goals.length)}%
                      </p>
                      <p className="text-xs text-blue-600">Avg Progress</p>
                    </CardContent>
                  </Card>
                </div>
              )}
              
              {goals && goals.length > 0 ? (
                <div className="space-y-3">
                  {goals.map((goal: any, index: number) => (
                    <motion.div
                      key={goal.id}
                      initial={{ opacity: 0, x: -20 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: index * 0.1 }}
                    >
                      <Card className={`hover:shadow-md transition-shadow ${
                        goal.progress === 100 ? 'bg-gradient-to-r from-green-50 to-emerald-50 border-green-200' : 
                        goal.progress > 50 ? 'bg-gradient-to-r from-blue-50 to-indigo-50 border-blue-200' :
                        'bg-white border-gray-200'
                      }`}>
                        <CardContent className="p-4 bg-white">
                          <div className="flex items-center justify-between mb-3">
                            <div className="flex items-center space-x-3">
                              <div className={`w-12 h-12 rounded-full flex items-center justify-center ${
                                goal.progress === 100 ? 'bg-green-100' :
                                goal.progress > 50 ? 'bg-blue-100' :
                                'bg-gray-100'
                              }`}>
                                {goal.progress === 100 ? (
                                  <Trophy className="text-green-600" size={24} />
                                ) : (
                                  <Target className={`${
                                    goal.progress > 50 ? 'text-blue-600' : 'text-gray-600'
                                  }`} size={24} />
                                )}
                              </div>
                              <div>
                                <h4 className="font-medium text-gray-900">{goal.title}</h4>
                                <p className="text-sm text-gray-600">{goal.category}</p>
                                {goal.description && (
                                  <p className="text-xs text-gray-500 mt-1 line-clamp-2">{goal.description}</p>
                                )}
                              </div>
                            </div>
                            <div className="text-right">
                              <Badge 
                                className={`mb-2 ${
                                  goal.progress === 100 ? 'bg-green-500 text-white' :
                                  goal.progress > 75 ? 'bg-blue-500 text-white' :
                                  goal.progress > 50 ? 'bg-yellow-500 text-white' :
                                  'bg-gray-500 text-white'
                                }`}
                              >
                                {goal.progress}% Complete
                              </Badge>
                              {goal.dueDate && (
                                <p className="text-xs text-gray-500 flex items-center">
                                  <Calendar size={10} className="mr-1" />
                                  {goal.dueDate}
                                </p>
                              )}
                            </div>
                          </div>
                          
                          <div className="space-y-2">
                            <Progress 
                              value={goal.progress} 
                              className={`h-2 ${
                                goal.progress === 100 ? 'bg-green-100' :
                                goal.progress > 50 ? 'bg-blue-100' :
                                'bg-gray-100'
                              }`}
                            />
                            
                            {/* Goal-specific metrics */}
                            <div className="flex items-center justify-between text-xs text-gray-600">
                              <span>
                                {goal.milestones ? `${goal.milestonesCompleted || 0} / ${goal.milestones} milestones` : 'Progress tracking'}
                              </span>
                              {goal.streak && (
                                <span className="flex items-center">
                                  <Flame size={12} className="mr-1 text-orange-500" />
                                  {goal.streak} day streak
                                </span>
                              )}
                            </div>
                          </div>

                          {/* Action buttons for active goals */}
                          {goal.progress < 100 && (
                            <div className="flex gap-2 mt-3">
                              <Button 
                                size="sm" 
                                variant="outline"
                                onClick={() => setLocation('/milestones')}
                                className="text-xs"
                              >
                                View Progress
                              </Button>
                              <Button 
                                size="sm" 
                                variant="outline"
                                onClick={() => setLocation('/ai-agent')}
                                className="text-xs"
                              >
                                Get Help
                              </Button>
                            </div>
                          )}

                          {/* Completion celebration */}
                          {goal.progress === 100 && (
                            <div className="mt-3 p-2 bg-green-50 rounded-lg text-center">
                              <Trophy className="mx-auto mb-1 text-green-600" size={16} />
                              <p className="text-xs text-green-700 font-medium">Goal Completed!</p>
                            </div>
                          )}
                        </CardContent>
                      </Card>
                    </motion.div>
                  ))}
                </div>
              ) : (
                <div className="text-center p-8">
                  <Target className="mx-auto mb-4 text-gray-400" size={48} />
                  <h3 className="text-lg font-semibold text-gray-900 mb-2">No Goals Yet</h3>
                  <p className="text-gray-600 mb-4">Create your first goal to start tracking progress</p>
                  
                  {/* Suggested goal types */}
                  <div className="space-y-2 max-w-sm mx-auto">
                    <p className="text-sm font-medium text-gray-700">Popular Goal Types:</p>
                    <div className="flex flex-wrap gap-2 justify-center">
                      <Badge variant="outline" className="text-xs">Health & Fitness</Badge>
                      <Badge variant="outline" className="text-xs">Learning</Badge>
                      <Badge variant="outline" className="text-xs">Productivity</Badge>
                      <Badge variant="outline" className="text-xs">Mindfulness</Badge>
                    </div>
                    <Button 
                      className="mt-4 bg-gradient-to-r from-pink-500 to-purple-500 hover:from-pink-600 hover:to-purple-600"
                      onClick={() => setLocation('/activity-assignment')}
                    >
                      Create Your First Goal
                    </Button>
                  </div>
                </div>
              )}
            </TabsContent>

            {/* Browse Activities Tab */}
            <TabsContent value="browse" className="space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="text-lg font-semibold text-gray-900">Available Activities</h3>
                <Badge variant="outline">{allActivities.length || 0} Activities</Badge>
              </div>
              
              {allActivities.length > 0 ? (
                <div className="grid gap-4">
                  {allActivities.slice(0, 6).map((activity: any, index: number) => (
                    <motion.div
                      key={activity.id}
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: index * 0.1 }}
                    >
                      <Card className="hover:shadow-md transition-shadow">
                        <CardContent className="p-4 bg-white">
                          <div className="flex items-center justify-between">
                            <div className="flex items-center space-x-3">
                              <div className="w-12 h-12 bg-gradient-to-r from-pink-500 to-purple-500 rounded-lg flex items-center justify-center">
                                <BookOpen className="text-white" size={20} />
                              </div>
                              <div>
                                <h4 className="font-medium text-gray-900">{activity.title}</h4>
                                <p className="text-sm text-gray-600 line-clamp-2">{activity.description}</p>
                                <div className="flex items-center mt-1 space-x-2">
                                  <Badge 
                                    variant="secondary" 
                                    className="text-xs"
                                    style={{ backgroundColor: '#04adbf', color: 'white' }}
                                  >
                                    {activity.focusArea}
                                  </Badge>
                                  <span className="text-xs text-gray-500">{activity.estimatedDuration} days</span>
                                </div>
                              </div>
                            </div>
                            <div className="flex gap-2">
                              <Button 
                                size="sm" 
                                variant="outline"
                                onClick={() => setLocation(`/journey/${activity.id}`)}
                              >
                                View
                              </Button>
                              <Button 
                                size="sm" 
                                onClick={() => handleStartJourney(activity.id)}
                                disabled={startJourneyMutation.isPending}
                                className="bg-gradient-to-r from-pink-500 to-purple-500 hover:from-pink-600 hover:to-purple-600"
                              >
                                {startJourneyMutation.isPending ? 'Starting...' : 'Start'}
                              </Button>
                            </div>
                          </div>
                        </CardContent>
                      </Card>
                    </motion.div>
                  ))}
                </div>
              ) : (
                <div className="text-center p-8">
                  <BookOpen className="mx-auto mb-4 text-gray-400" size={48} />
                  <h3 className="text-lg font-semibold text-gray-900 mb-2">Loading Activities</h3>
                  <p className="text-gray-600">Discovering activities for you...</p>
                </div>
              )}
            </TabsContent>

            {/* History Tab - Comprehensive Activity Tracking */}
            <TabsContent value="history" className="space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="text-lg font-semibold text-gray-900">Activity History</h3>
                <Badge variant="outline">
                  {activityHistory ? activityHistory.length : 0} Activities
                </Badge>
              </div>
              
              {activityHistory && activityHistory.length > 0 ? (
                <div className="space-y-3">
                  {/* Recent Activity Stats */}
                  <div className="grid grid-cols-3 gap-3 mb-4">
                    <Card className="bg-green-50 border-green-200">
                      <CardContent className="p-3 text-center bg-white">
                        <CheckCircle className="mx-auto mb-1 text-green-600" size={20} />
                        <p className="text-sm font-bold text-green-800">
                          {activityHistory.filter((h: any) => h.actionType === 'milestone_completed').length}
                        </p>
                        <p className="text-xs text-green-600">Milestones</p>
                      </CardContent>
                    </Card>
                    <Card className="bg-blue-50 border-blue-200">
                      <CardContent className="p-3 text-center bg-white">
                        <PlayCircle className="mx-auto mb-1 text-blue-600" size={20} />
                        <p className="text-sm font-bold text-blue-800">
                          {activityHistory.filter((h: any) => h.actionType === 'journey_started').length}
                        </p>
                        <p className="text-xs text-blue-600">Journeys</p>
                      </CardContent>
                    </Card>
                    <Card className="bg-purple-50 border-purple-200">
                      <CardContent className="p-3 text-center bg-white">
                        <Award className="mx-auto mb-1 text-purple-600" size={20} />
                        <p className="text-sm font-bold text-purple-800">
                          {activityHistory.filter((h: any) => h.actionType === 'achievement_unlocked').length}
                        </p>
                        <p className="text-xs text-purple-600">Achievements</p>
                      </CardContent>
                    </Card>
                  </div>

                  {/* Activity Timeline */}
                  <div className="space-y-2">
                    <h4 className="font-semibold text-gray-900 mb-3">Recent Activities</h4>
                    {activityHistory.map((activity: any, index: number) => (
                      <motion.div
                        key={activity.id}
                        initial={{ opacity: 0, x: -20 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: index * 0.05 }}
                      >
                        <Card className="hover:shadow-sm transition-shadow">
                          <CardContent className="p-4 bg-white">
                            <div className="flex items-start space-x-3">
                              <div className="flex-shrink-0 mt-1">
                                {activity.actionType === 'milestone_completed' && (
                                  <CheckCircle className="text-green-500" size={20} />
                                )}
                                {activity.actionType === 'journey_started' && (
                                  <PlayCircle className="text-blue-500" size={20} />
                                )}
                                {activity.actionType === 'activity_created' && (
                                  <Target className="text-purple-500" size={20} />
                                )}
                                {activity.actionType === 'achievement_unlocked' && (
                                  <Award className="text-yellow-500" size={20} />
                                )}
                                {activity.actionType === 'progress_updated' && (
                                  <TrendingUp className="text-orange-500" size={20} />
                                )}
                                {!['milestone_completed', 'journey_started', 'activity_created', 'achievement_unlocked', 'progress_updated'].includes(activity.actionType) && (
                                  <Circle className="text-gray-400" size={20} />
                                )}
                              </div>
                              <div className="flex-1 min-w-0">
                                <div className="flex items-center justify-between">
                                  <p className="font-medium text-gray-900 truncate">
                                    {activity.actionDescription}
                                  </p>
                                  <div className="flex items-center text-xs text-gray-500">
                                    <Calendar size={12} className="mr-1" />
                                    {new Date(activity.createdAt).toLocaleDateString('en-US', {
                                      month: 'short',
                                      day: 'numeric',
                                      hour: '2-digit',
                                      minute: '2-digit'
                                    })}
                                  </div>
                                </div>
                                <div className="flex items-center justify-between mt-1">
                                  <Badge 
                                    variant="outline" 
                                    className={`text-xs ${
                                      activity.actionType === 'milestone_completed' ? 'bg-green-50 text-green-700 border-green-200' :
                                      activity.actionType === 'journey_started' ? 'bg-blue-50 text-blue-700 border-blue-200' :
                                      activity.actionType === 'achievement_unlocked' ? 'bg-yellow-50 text-yellow-700 border-yellow-200' :
                                      'bg-gray-50 text-gray-700 border-gray-200'
                                    }`}
                                  >
                                    {activity.actionType.replace('_', ' ').toUpperCase()}
                                  </Badge>
                                  {activity.metadata?.xpEarned && (
                                    <Badge className="bg-[#f20789] text-white text-xs">
                                      +{activity.metadata.xpEarned} XP
                                    </Badge>
                                  )}
                                </div>
                              </div>
                            </div>
                          </CardContent>
                        </Card>
                      </motion.div>
                    ))}
                  </div>

                  {/* View More Button */}
                  {activityHistory.length > 10 && (
                    <div className="text-center mt-4">
                      <Button 
                        variant="outline" 
                        onClick={() => setLocation('/profile')}
                        className="w-full"
                      >
                        View Complete History
                      </Button>
                    </div>
                  )}
                </div>
              ) : (
                <div className="text-center p-8">
                  <BarChart3 className="mx-auto mb-4 text-gray-400" size={48} />
                  <h3 className="text-lg font-semibold text-gray-900 mb-2">No History Yet</h3>
                  <p className="text-gray-600">Start your first activity to begin tracking your progress</p>
                  <Button 
                    className="mt-4 bg-gradient-to-r from-pink-500 to-purple-500 hover:from-pink-600 hover:to-purple-600"
                    onClick={() => setLocation('/activity-assignment')}
                  >
                    Start Your Journey
                  </Button>
                </div>
              )}
            </TabsContent>
          </Tabs>

          {/* Quick Actions Panel - Activity Hub Controls */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
          >
            <Card className="bg-gradient-to-r from-indigo-50 via-purple-50 to-pink-50 border-indigo-200">
              <CardHeader>
                <CardTitle className="flex items-center text-indigo-800">
                  <Target className="mr-2" size={20} />
                  Quick Actions
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                {/* Action buttons grid */}
                <div className="grid grid-cols-2 gap-3">
                  <Button 
                    onClick={() => setLocation('/ai-agent')}
                    className="bg-[#f20789] hover:bg-[#d1066b] text-white"
                  >
                    <PlayCircle className="mr-2" size={16} />
                    Chat with NALI
                  </Button>
                  <Button 
                    onClick={() => setLocation('/insights')}
                    variant="outline"
                    className="bg-white border-purple-200 hover:bg-purple-50"
                  >
                    <BarChart3 className="mr-2" size={16} />
                    View Insights
                  </Button>
                  <Button 
                    onClick={() => setLocation('/profile')}
                    variant="outline"
                    className="bg-white border-green-200 hover:bg-green-50"
                  >
                    <Award className="mr-2" size={16} />
                    Achievements
                  </Button>
                  <Button 
                    onClick={() => setLocation('/activity-assignment')}
                    variant="outline"
                    className="bg-white border-pink-200 hover:bg-pink-50"
                  >
                    <Target className="mr-2" size={16} />
                    New Goal
                  </Button>
                </div>

                {/* Real-time activity insights */}
                <div className="bg-white/70 rounded-lg p-3 border border-indigo-100">
                  <div className="flex items-center justify-between mb-2">
                    <h4 className="font-medium text-indigo-900 text-sm">Today's Activity</h4>
                    <Badge variant="outline" className="text-xs bg-indigo-50 text-indigo-700 border-indigo-200">
                      Live
                    </Badge>
                  </div>
                  <div className="grid grid-cols-3 gap-3 text-center">
                    <div>
                      <p className="text-lg font-bold text-indigo-600">
                        {activityHistory ? 
                          activityHistory.filter((h: any) => {
                            const today = new Date().toDateString();
                            return new Date(h.createdAt).toDateString() === today;
                          }).length : 0
                        }
                      </p>
                      <p className="text-xs text-indigo-600">Actions Today</p>
                    </div>
                    <div>
                      <p className="text-lg font-bold text-green-600">
                        {userAchievements ? userAchievements.filter((a: any) => !a.claimedAt).length : 0}
                      </p>
                      <p className="text-xs text-green-600">Unclaimed</p>
                    </div>
                    <div>
                      <p className="text-lg font-bold text-purple-600">
                        {completedMilestones}
                      </p>
                      <p className="text-xs text-purple-600">Milestones</p>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </motion.div>

          {/* Recommendations Section */}
          {recommendations && recommendations.length > 0 && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.4 }}
            >
              <Card className="bg-gradient-to-r from-purple-50 to-pink-50 border-purple-200">
                <CardHeader>
                  <CardTitle className="flex items-center text-purple-800">
                    <Star className="mr-2" size={20} />
                    Recommended for You
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-3">
                  {recommendations.slice(0, 2).map((rec: any, index: number) => (
                    <div key={rec.id} className="flex items-center justify-between p-3 bg-white rounded-lg">
                      <div>
                        <h4 className="font-medium text-gray-900">{rec.activity?.title}</h4>
                        <p className="text-sm text-gray-600">{rec.reason}</p>
                      </div>
                      <Button 
                        size="sm" 
                        variant="outline"
                        onClick={() => setLocation('/activity-assignment')}
                        className="bg-white border-gray-200 hover:bg-gray-50"
                      >
                        Try It
                      </Button>
                    </div>
                  ))}
                </CardContent>
              </Card>
            </motion.div>
          )}
        </div>
      </div>
    );
  }



  return (
    <div className="min-h-screen bg-white pb-20">
      <div className="p-6 space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <Button 
            variant="ghost" 
            size="sm"
            onClick={() => setLocation('/dashboard')}
          >
            <ArrowLeft size={16} className="mr-2" />
            Back
          </Button>
          <h1 className="text-xl font-bold text-gray-900">Activity Hub</h1>
          <div></div>
        </div>

        {/* Overview Stats */}
        <div className="grid grid-cols-3 gap-3">
          <Card className="rounded-[20px]">
            <CardContent className="p-3 text-center bg-[#f20789] rounded-[20px]">
              <Target className="mx-auto mb-1 text-white" size={24} />
              <p className="text-lg font-bold text-white">1</p>
              <p className="text-xs text-white/80">Active Goal</p>
            </CardContent>
          </Card>
          <Card className="rounded-[20px]">
            <CardContent className="p-3 text-center bg-[#f20789] rounded-[20px]">
              <CheckCircle className="mx-auto mb-1 text-white" size={24} />
              <p className="text-lg font-bold text-white">{completedMilestones}</p>
              <p className="text-xs text-white/80">Completed</p>
            </CardContent>
          </Card>
          <Card className="rounded-[20px]">
            <CardContent className="p-3 text-center bg-[#f20789] rounded-[20px]">
              <Flame className="mx-auto mb-1 text-white" size={24} />
              <p className="text-lg font-bold text-white">{Math.round(progressPercentage)}%</p>
              <p className="text-xs text-white/80">Progress</p>
            </CardContent>
          </Card>
        </div>

        {/* Tabs for different sections */}
        <Tabs value={activeTab} onValueChange={setActiveTab}>
          <TabsList className="grid w-full grid-cols-4 bg-white">
            <TabsTrigger value="current" className="data-[state=active]:bg-[#f20789] data-[state=active]:text-white">Current</TabsTrigger>
            <TabsTrigger value="goals" className="data-[state=active]:bg-[#f20789] data-[state=active]:text-white">Goals</TabsTrigger>
            <TabsTrigger value="browse" className="data-[state=active]:bg-[#f20789] data-[state=active]:text-white">Browse</TabsTrigger>
            <TabsTrigger value="history" className="data-[state=active]:bg-[#f20789] data-[state=active]:text-white">History</TabsTrigger>
          </TabsList>

          {/* Current Activity Tab */}
          <TabsContent value="current" className="space-y-4">
            {/* Activity Header */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
            >
              <Card className="bg-gradient-to-r from-pink-500 to-purple-500 text-white">
                <CardContent className="p-6">
                  <div className="flex items-center justify-between mb-4">
                    <div>
                      <h2 className="text-xl font-bold mb-2">{(userActivity as any)?.activity?.title}</h2>
                      <p className="text-white/90 text-sm">{(userActivity as any)?.activity?.description}</p>
                    </div>
                    <div className="text-right">
                      <div className="text-2xl font-bold">{completedMilestones}/{totalMilestones}</div>
                      <div className="text-sm text-white/80">Milestones</div>
                    </div>
                  </div>
                  <Progress value={progressPercentage} className="h-2 bg-white/20" />
                  <p className="text-xs text-white/80 mt-2">
                    {Math.round(progressPercentage)}% Complete
                  </p>
                </CardContent>
              </Card>
            </motion.div>

            {/* Daily Milestones */}
            <div className="space-y-3">
              <h3 className="text-lg font-semibold text-gray-900">Daily Milestones</h3>
              
              {(() => {
                const milestones = (userActivity as any)?.milestones || [];
                const currentMilestone = getCurrentMilestone(milestones);
                
                return milestones.map((milestone: any, index: number) => (
                  <motion.div
                    key={milestone.id}
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: index * 0.05 }}
                  >
                    <Card className={`transition-colors ${
                      milestone.status === 'completed' 
                        ? 'bg-green-50 border-green-200' 
                        : currentMilestone?.id === milestone.id
                        ? 'bg-yellow-50 border-yellow-200'
                        : 'bg-white border-gray-200'
                    }`}>
                      <CardContent className="p-4 bg-white">
                        <div className="flex items-center justify-between">
                          <div className="flex items-center space-x-3">
                            <div className="flex-shrink-0">
                              {milestone.status === 'completed' ? (
                                <CheckCircle className="text-green-500" size={24} />
                              ) : currentMilestone?.id === milestone.id ? (
                                <Circle className="text-yellow-500" size={24} />
                              ) : (
                                <Circle className="text-gray-400" size={24} />
                              )}
                            </div>
                            <div className="flex-1">
                              <h4 className={`font-medium ${
                                milestone.status === 'completed' 
                                  ? 'text-green-900 line-through' 
                                  : currentMilestone?.id === milestone.id
                                  ? 'text-yellow-900'
                                  : 'text-gray-900'
                              }`}>
                                {milestone.title}
                              </h4>
                              <p className={`text-sm ${
                                milestone.status === 'completed' 
                                  ? 'text-green-600' 
                                  : currentMilestone?.id === milestone.id
                                  ? 'text-yellow-600'
                                  : 'text-gray-600'
                              }`}>
                                {milestone.description}
                              </p>
                              {milestone.completedAt && (
                                <div className="flex items-center mt-1">
                                  <Calendar size={12} className="text-green-500 mr-1" />
                                  <span className="text-xs text-green-600">
                                    Completed {new Date(milestone.completedAt).toLocaleDateString()}
                                  </span>
                                </div>
                              )}
                            </div>
                          </div>
                          
                          <div className="flex items-center space-x-2">
                            <Badge variant="outline" className="text-xs">
                              Day {milestone.dayNumber}
                            </Badge>
                            
                            {/* Only show Complete button for the current available milestone */}
                            {currentMilestone?.id === milestone.id && (
                              <Button
                                size="sm"
                                onClick={() => handleCompleteMilestone(milestone.id)}
                                disabled={completeMilestoneMutation.isPending}
                                className="bg-gradient-to-r from-pink-500 to-purple-500 hover:from-pink-600 hover:to-purple-600"
                              >
                                <Zap size={14} className="mr-1" />
                                {completeMilestoneMutation.isPending ? 'Completing...' : 'Complete'}
                              </Button>
                            )}
                            
                            {milestone.status === 'completed' && (
                              <Badge className="bg-green-500 text-white">
                                <Trophy size={12} className="mr-1" />
                                +{milestone.xpReward || 50} XP
                              </Badge>
                            )}
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  </motion.div>
                ));
              })()}
            </div>

            {/* Progress Summary */}
            {completedMilestones === totalMilestones && (
              <motion.div
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                className="text-center p-6"
              >
                <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
                  <Trophy className="text-green-600" size={32} />
                </div>
                <h3 className="text-xl font-bold text-gray-900 mb-2">Activity Complete!</h3>
                <p className="text-gray-600 mb-4">
                  Congratulations! You've completed all milestones for this activity.
                </p>
                <Button 
                  onClick={() => setLocation('/activity-assignment')}
                  className="bg-white border border-gray-200 hover:bg-gray-50 text-gray-900"
                >
                  Start New Activity
                </Button>
              </motion.div>
            )}
          </TabsContent>

          {/* Goals Tab */}
          <TabsContent value="goals" className="space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-semibold text-gray-900">Your Goals</h3>
              <Button 
                size="sm" 
                onClick={() => setLocation('/activity-assignment')}
                className="bg-white border border-gray-200 hover:bg-gray-50 text-gray-900"
              >
                Create Goal
              </Button>
            </div>
            
            {/* Current Active Goal */}
            <Card className="border-blue-200 bg-blue-50">
              <CardContent className="p-4 bg-white">
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-3">
                    <div className="w-10 h-10 bg-blue-100 rounded-full flex items-center justify-center">
                      <Target className="text-blue-600" size={20} />
                    </div>
                    <div>
                      <h4 className="font-medium text-gray-900">{(userActivity as any)?.activity?.title}</h4>
                      <p className="text-sm text-gray-600">{(userActivity as any)?.activity?.focusArea}</p>
                    </div>
                  </div>
                  <div className="text-right">
                    <Badge variant="outline" className="mb-1">
                      {Math.round(progressPercentage)}% Complete
                    </Badge>
                    <p className="text-xs text-gray-500">Active</p>
                  </div>
                </div>
                <Progress value={progressPercentage} className="mt-3 h-2" />
              </CardContent>
            </Card>

            {/* Additional Goals from API */}
            {goals && goals.length > 0 && goals.map((goal: any, index: number) => (
              <motion.div
                key={goal.id}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: index * 0.1 }}
              >
                <Card className="hover:shadow-md transition-shadow">
                  <CardContent className="p-4 bg-white">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center space-x-3">
                        <div className="w-10 h-10 bg-purple-100 rounded-full flex items-center justify-center">
                          <Star className="text-purple-600" size={20} />
                        </div>
                        <div>
                          <h4 className="font-medium text-gray-900">{goal.title}</h4>
                          <p className="text-sm text-gray-600">{goal.category}</p>
                        </div>
                      </div>
                      <div className="text-right">
                        <Badge variant="outline" className="mb-1">
                          {goal.progress}% Complete
                        </Badge>
                        <p className="text-xs text-gray-500">{goal.dueDate}</p>
                      </div>
                    </div>
                    <Progress value={goal.progress} className="mt-3 h-2" />
                  </CardContent>
                </Card>
              </motion.div>
            ))}
          </TabsContent>

          {/* Browse Activities Tab */}
          <TabsContent value="browse" className="space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-semibold text-gray-900">Available Activities</h3>
              <Badge variant="outline">{allActivities?.length || 0} Activities</Badge>
            </div>
            
            {allActivities && allActivities.length > 0 ? (
              <div className="grid gap-4">
                {allActivities.slice(0, 6).map((activity: any, index: number) => (
                  <motion.div
                    key={activity.id}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: index * 0.1 }}
                  >
                    <Card className="hover:shadow-md transition-shadow cursor-pointer" 
                          onClick={() => setLocation('/activity-assignment')}>
                      <CardContent className="p-4 bg-white">
                        <div className="flex items-center justify-between">
                          <div className="flex items-center space-x-3">
                            <div className="w-12 h-12 bg-gradient-to-r from-pink-500 to-purple-500 rounded-lg flex items-center justify-center">
                              <BookOpen className="text-white" size={20} />
                            </div>
                            <div>
                              <h4 className="font-medium text-gray-900">{activity.title}</h4>
                              <p className="text-sm text-gray-600 line-clamp-2">{activity.description}</p>
                            </div>
                          </div>
                          <div className="text-right">
                            <Badge 
                              variant="secondary" 
                              className="mb-1"
                              style={{ backgroundColor: '#04adbf', color: 'white' }}
                            >
                              {activity.focusArea}
                            </Badge>
                            <p className="text-xs text-gray-500">{activity.estimatedDuration} days</p>
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  </motion.div>
                ))}
              </div>
            ) : (
              <div className="text-center p-8">
                <BookOpen className="mx-auto mb-4 text-gray-400" size={48} />
                <h3 className="text-lg font-semibold text-gray-900 mb-2">Loading Activities</h3>
                <p className="text-gray-600">Discovering activities for you...</p>
              </div>
            )}
          </TabsContent>

          {/* History Tab */}
          <TabsContent value="history" className="space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-semibold text-gray-900">Activity History</h3>
              <Badge variant="outline">1 In Progress</Badge>
            </div>
            
            {/* Activity Timeline */}
            <div className="space-y-4">
              {/* Current Activity - Started */}
              <Card className="border-l-4 border-l-blue-500 bg-blue-50">
                <CardContent className="p-4 bg-white">
                  <div className="flex items-start justify-between">
                    <div className="flex items-start space-x-3">
                      <div className="w-10 h-10 bg-blue-100 rounded-full flex items-center justify-center mt-0.5">
                        <PlayCircle className="text-blue-600" size={20} />
                      </div>
                      <div className="flex-1">
                        <h4 className="font-medium text-gray-900 mb-1">Started Activity</h4>
                        <p className="font-semibold text-blue-900">{(userActivity as any)?.activity?.title}</p>
                        <p className="text-sm text-gray-600 mt-1">{(userActivity as any)?.activity?.description}</p>
                        <div className="flex items-center mt-2 space-x-4">
                          <div className="flex items-center text-xs text-gray-500">
                            <Calendar size={12} className="mr-1" />
                            Started {(userActivity as any)?.startDate ? new Date((userActivity as any).startDate).toLocaleDateString() : 'recently'}
                          </div>
                          <Badge variant="outline" className="text-xs">
                            {(userActivity as any)?.activity?.focusArea}
                          </Badge>
                        </div>
                      </div>
                    </div>
                    <Badge className="bg-blue-500 text-white">
                      Active
                    </Badge>
                  </div>
                </CardContent>
              </Card>

              {/* Progress Milestones */}
              {((userActivity as any)?.milestones || [])
                .filter((m: any) => m.status === 'completed')
                .slice(0, 3)
                .map((milestone: any, index: number) => (
                <motion.div
                  key={milestone.id}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: index * 0.1 }}
                >
                  <Card className="border-l-4 border-l-green-500 bg-green-50">
                    <CardContent className="p-4 bg-white">
                      <div className="flex items-start justify-between">
                        <div className="flex items-start space-x-3">
                          <div className="w-10 h-10 bg-green-100 rounded-full flex items-center justify-center mt-0.5">
                            <CheckCircle className="text-green-600" size={20} />
                          </div>
                          <div className="flex-1">
                            <h4 className="font-medium text-gray-900 mb-1">Milestone Completed</h4>
                            <p className="font-semibold text-green-900">{milestone.title}</p>
                            <p className="text-sm text-gray-600 mt-1">{milestone.description}</p>
                            <div className="flex items-center mt-2 space-x-4">
                              <div className="flex items-center text-xs text-gray-500">
                                <Calendar size={12} className="mr-1" />
                                {milestone.completedAt ? new Date(milestone.completedAt).toLocaleDateString() : 'Recently'}
                              </div>
                              <Badge variant="outline" className="text-xs">
                                Day {milestone.dayNumber}
                              </Badge>
                            </div>
                          </div>
                        </div>
                        <Badge className="bg-green-500 text-white">
                          +{milestone.xpReward || 50} XP
                        </Badge>
                      </div>
                    </CardContent>
                  </Card>
                </motion.div>
              ))}

              {/* Activity Statistics */}
              <Card className="bg-gradient-to-r from-purple-50 to-pink-50 border-purple-200">
                <CardContent className="p-4 bg-white">
                  <h4 className="font-semibold text-purple-900 mb-3">Your Journey So Far</h4>
                  <div className="grid grid-cols-3 gap-4">
                    <div className="text-center">
                      <div className="text-2xl font-bold text-purple-700">{completedMilestones}</div>
                      <div className="text-xs text-purple-600">Milestones</div>
                    </div>
                    <div className="text-center">
                      <div className="text-2xl font-bold text-purple-700">{Math.round(progressPercentage)}%</div>
                      <div className="text-xs text-purple-600">Complete</div>
                    </div>
                    <div className="text-center">
                      <div className="text-2xl font-bold text-purple-700">{(userActivity as any)?.activity?.estimatedDuration || 30}</div>
                      <div className="text-xs text-purple-600">Days Goal</div>
                    </div>
                  </div>
                </CardContent>
              </Card>

              {/* Upcoming Activities Placeholder */}
              <div className="text-center p-6 border-2 border-dashed border-gray-300 rounded-lg">
                <BarChart3 className="mx-auto mb-3 text-gray-400" size={40} />
                <h4 className="font-medium text-gray-700 mb-1">More Activities Coming</h4>
                <p className="text-sm text-gray-500">Complete your current activity to unlock more achievements</p>
              </div>
            </div>
          </TabsContent>
        </Tabs>

        {/* Recommendations Section */}
        {recommendations && recommendations.length > 0 && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4 }}
          >
            <Card className="bg-gradient-to-r from-purple-50 to-pink-50 border-purple-200">
              <CardHeader>
                <CardTitle className="flex items-center text-purple-800">
                  <Star className="mr-2" size={20} />
                  Recommended for You
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                {recommendations.slice(0, 2).map((rec: any, index: number) => (
                  <div key={rec.id} className="flex items-center justify-between p-3 bg-white rounded-lg">
                    <div>
                      <h4 className="font-medium text-gray-900">{rec.activity?.title}</h4>
                      <p className="text-sm text-gray-600">{rec.reason}</p>
                    </div>
                    <Button 
                      size="sm" 
                      variant="outline"
                      onClick={() => setLocation('/activity-assignment')}
                    >
                      Try It
                    </Button>
                  </div>
                ))}
              </CardContent>
            </Card>
          </motion.div>
        )}
      </div>

      {/* XP Earned Animation */}
      <XPEarnedAnimation
        xpAmount={xpAnimation.amount}
        isVisible={xpAnimation.show}
        onAnimationComplete={() => setXpAnimation({ show: false, amount: 0 })}
      />
    </div>
  );
}