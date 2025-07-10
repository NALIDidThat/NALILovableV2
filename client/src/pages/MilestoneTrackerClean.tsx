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
  BarChart3,
  Eye,
  Play,
  Loader2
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

  // Fetch all activities
  const { data: allActivities = [] } = useQuery({
    queryKey: ['/api/activities'],
  });

  // Fetch goals
  const { data: goals } = useQuery({
    queryKey: ['/api/goals', userId],
    enabled: !!userId,
  });

  // Fetch user achievements
  const { data: userAchievements } = useQuery({
    queryKey: ['/api/achievements/user', userId],
    enabled: !!userId,
  });

  // Fetch activity history
  const { data: activityHistory } = useQuery({
    queryKey: ['/api/users/activity-history', userId],
    enabled: !!userId,
  });

  // Fetch recommendations
  const { data: recommendations } = useQuery({
    queryKey: ['/api/recommendations', userId],
    enabled: !!userId,
  });

  // Start journey mutation
  const startJourneyMutation = useMutation({
    mutationFn: (activityId: number) => apiRequest(`/api/activities/${activityId}/start`, {
      method: 'POST',
    }),
    onSuccess: () => {
      toast({
        title: "Journey Started!",
        description: "Your new activity has begun. Let's make progress together!",
      });
      queryClient.invalidateQueries({ queryKey: ['/api/user-activities/user', userId] });
      queryClient.invalidateQueries({ queryKey: ['/api/user-activities/all', userId] });
    },
    onError: (error: any) => {
      toast({
        title: "Error Starting Journey",
        description: error.message || "Could not start the activity. Please try again.",
        variant: "destructive",
      });
    }
  });

  // Complete milestone mutation
  const completeMilestoneMutation = useMutation({
    mutationFn: (milestoneId: number) => apiRequest(`/api/milestones/${milestoneId}/complete`, {
      method: 'POST',
    }),
    onSuccess: (data) => {
      triggerHapticFeedback();
      playSound('milestone');
      
      // Show XP animation
      setXpAnimation({ show: true, amount: data.xpEarned || 50 });
      setTimeout(() => setXpAnimation({ show: false, amount: 0 }), 3000);

      toast({
        title: "🎉 Milestone Completed!",
        description: `Excellent work! You earned ${data.xpEarned || 50} XP.`,
      });

      // Invalidate relevant queries
      queryClient.invalidateQueries({ queryKey: ['/api/user-activities/user', userId] });
      queryClient.invalidateQueries({ queryKey: ['/api/users/activity-history', userId] });
      queryClient.invalidateQueries({ queryKey: ['/api/achievements/user', userId] });
    },
    onError: (error: any) => {
      toast({
        title: "Error Completing Milestone",
        description: error.message || "Could not complete milestone. Please try again.",
        variant: "destructive",
      });
    }
  });

  const handleCompleteMilestone = (milestoneId: number) => {
    completeMilestoneMutation.mutate(milestoneId);
  };

  const handleStartJourney = (activityId: number) => {
    startJourneyMutation.mutate(activityId);
  };

  // Helper function to get current milestone
  const getCurrentMilestone = (milestones: any[]) => {
    return milestones.find(m => m.status === 'pending') || null;
  };

  // Calculate progress
  const milestones = (userActivity as any)?.milestones || [];
  const completedMilestones = milestones.filter((m: any) => m.status === 'completed').length;
  const totalMilestones = milestones.length;
  const progressPercentage = totalMilestones > 0 ? (completedMilestones / totalMilestones) * 100 : 0;

  // Loading state
  if (isLoading) {
    return (
      <div className="min-h-screen bg-white pb-20">
        <div className="p-6 space-y-6">
          <div className="flex items-center justify-center py-20">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-[#f20789]"></div>
          </div>
        </div>
      </div>
    );
  }

  // If no active activity, show starting state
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
            <div></div>
          </div>

          {/* Welcome State */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-center py-20"
          >
            <div className="w-20 h-20 bg-gradient-to-br from-[#f20789] to-purple-500 rounded-3xl mx-auto mb-6 flex items-center justify-center">
              <Target className="text-white" size={40} />
            </div>
            <h2 className="text-2xl font-bold text-gray-900 mb-4">Ready to Start Your Journey?</h2>
            <p className="text-gray-600 text-lg mb-8 max-w-md mx-auto">
              Begin tracking your personal growth with milestone-based activities designed to help you achieve your goals.
            </p>
            <Button 
              onClick={() => setLocation('/activity-assignment')}
              className="bg-gradient-to-r from-[#f20789] to-purple-500 hover:from-[#d1066b] hover:to-purple-600 text-white h-12 px-8 rounded-xl font-semibold shadow-lg"
            >
              <PlayCircle className="mr-3" size={20} />
              Start Your First Activity
            </Button>
          </motion.div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-white pb-20">
      <div className="p-6 space-y-6">
        {/* XP Earned Animation */}
        <XPEarnedAnimation 
          show={xpAnimation.show} 
          amount={xpAnimation.amount} 
          onComplete={() => setXpAnimation({ show: false, amount: 0 })} 
        />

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
          <TabsContent value="browse" className="space-y-6">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="space-y-6"
            >
              {/* Header with Stats */}
              <div className="flex items-center justify-between">
                <h3 className="text-xl font-bold text-gray-900 flex items-center">
                  <BookOpen className="w-6 h-6 mr-2 text-[#f20789]" />
                  Discover Activities
                </h3>
                <div className="flex items-center space-x-3">
                  <Badge 
                    variant="outline" 
                    className="bg-[#f20789]/10 text-[#f20789] border-[#f20789]/20 px-3 py-1 font-medium"
                  >
                    {allActivities.length || 0} Available
                  </Badge>
                  <Button 
                    variant="outline" 
                    size="sm"
                    onClick={() => setLocation('/explore')}
                    className="border-[#f20789] text-[#f20789] hover:bg-[#f20789] hover:text-white"
                  >
                    View More
                  </Button>
                </div>
              </div>
              
              {allActivities.length > 0 ? (
                <div className="grid gap-5">
                  {allActivities.slice(0, 6).map((activity: any, index: number) => (
                    <motion.div
                      key={activity.id}
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: index * 0.1 }}
                    >
                      <Card className="border-0 shadow-lg hover:shadow-xl transition-all duration-300 rounded-xl overflow-hidden group">
                        <div className="bg-gradient-to-r from-[#f20789] via-purple-500 to-blue-500 h-1"></div>
                        <CardContent className="p-6 bg-white">
                          <div className="flex items-center justify-between">
                            <div className="flex items-center space-x-4">
                              <div className="w-16 h-16 bg-gradient-to-br from-[#f20789] to-purple-500 rounded-2xl flex items-center justify-center shadow-lg group-hover:scale-105 transition-transform duration-300">
                                <BookOpen className="text-white" size={24} />
                              </div>
                              <div className="flex-1">
                                <h4 className="font-bold text-gray-900 text-lg mb-2">{activity.title}</h4>
                                <p className="text-sm text-gray-600 line-clamp-2 mb-3 leading-relaxed">{activity.description}</p>
                                <div className="flex items-center space-x-3">
                                  <Badge 
                                    variant="outline" 
                                    className="bg-blue-50 text-blue-700 border-blue-200 text-xs font-medium"
                                  >
                                    {activity.focusArea}
                                  </Badge>
                                  <span className="text-xs text-gray-500 flex items-center">
                                    <Clock className="w-3 h-3 mr-1" />
                                    {activity.estimatedDuration} days
                                  </span>
                                  <span className="text-xs text-gray-500 flex items-center">
                                    <Target className="w-3 h-3 mr-1" />
                                    {activity.totalMilestones} milestones
                                  </span>
                                </div>
                              </div>
                            </div>
                            <div className="flex flex-col gap-2 ml-4">
                              <Button 
                                size="sm" 
                                variant="outline"
                                onClick={() => setLocation(`/journey/${activity.id}`)}
                                className="border-gray-200 hover:border-[#f20789] hover:text-[#f20789] min-w-[80px]"
                              >
                                <Eye className="w-4 h-4 mr-1" />
                                View
                              </Button>
                              <Button 
                                size="sm" 
                                onClick={() => handleStartJourney(activity.id)}
                                disabled={startJourneyMutation.isPending}
                                className="bg-gradient-to-r from-[#f20789] to-purple-500 hover:from-[#d1066b] hover:to-purple-600 text-white shadow-md min-w-[80px]"
                              >
                                {startJourneyMutation.isPending ? (
                                  <>
                                    <Loader2 className="w-4 h-4 mr-1 animate-spin" />
                                    Starting...
                                  </>
                                ) : (
                                  <>
                                    <Play className="w-4 h-4 mr-1" />
                                    Start
                                  </>
                                )}
                              </Button>
                            </div>
                          </div>
                        </CardContent>
                      </Card>
                    </motion.div>
                  ))}
                </div>
              ) : (
                <Card className="border-0 shadow-lg rounded-xl">
                  <CardContent className="p-12 text-center bg-white">
                    <div className="w-20 h-20 bg-gradient-to-br from-gray-100 to-gray-200 rounded-3xl mx-auto mb-6 flex items-center justify-center">
                      <BookOpen className="text-gray-400" size={40} />
                    </div>
                    <h3 className="text-2xl font-bold text-gray-900 mb-3">Discovering Activities</h3>
                    <p className="text-gray-600 text-lg mb-6">We're finding the perfect activities for your personal growth journey</p>
                    <div className="flex justify-center">
                      <div className="animate-pulse flex space-x-2">
                        <div className="w-3 h-3 bg-[#f20789] rounded-full"></div>
                        <div className="w-3 h-3 bg-purple-500 rounded-full"></div>
                        <div className="w-3 h-3 bg-blue-500 rounded-full"></div>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              )}
            </motion.div>
          </TabsContent>

          {/* History Tab */}
          <TabsContent value="history" className="space-y-6">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="space-y-6"
            >
              {/* Header with Enhanced Stats */}
              <div className="flex items-center justify-between">
                <h3 className="text-xl font-bold text-gray-900 flex items-center">
                  <BarChart3 className="w-6 h-6 mr-2 text-[#f20789]" />
                  Activity History
                </h3>
                <div className="flex items-center space-x-3">
                  <Badge 
                    variant="outline" 
                    className="bg-[#f20789]/10 text-[#f20789] border-[#f20789]/20 px-3 py-1 font-medium"
                  >
                    {activityHistory ? activityHistory.length : 0} Total
                  </Badge>
                  <Button 
                    variant="outline" 
                    size="sm"
                    onClick={() => setLocation('/profile')}
                    className="border-[#f20789] text-[#f20789] hover:bg-[#f20789] hover:text-white"
                  >
                    Full History
                  </Button>
                </div>
              </div>
              
              {activityHistory && activityHistory.length > 0 ? (
                <div className="space-y-6">
                  {/* Enhanced Activity Stats Grid */}
                  <div className="grid grid-cols-3 gap-4">
                    <Card className="border-0 shadow-lg rounded-xl overflow-hidden">
                      <div className="bg-gradient-to-r from-green-500 to-emerald-500 h-1"></div>
                      <CardContent className="p-5 text-center bg-white">
                        <div className="w-12 h-12 bg-green-500 rounded-xl mx-auto mb-3 flex items-center justify-center">
                          <CheckCircle className="text-white" size={24} />
                        </div>
                        <p className="text-2xl font-bold text-green-800 mb-1">
                          {activityHistory.filter((h: any) => h.actionType === 'milestone_completed').length}
                        </p>
                        <p className="text-sm text-green-600 font-medium">Milestones</p>
                      </CardContent>
                    </Card>
                    <Card className="border-0 shadow-lg rounded-xl overflow-hidden">
                      <div className="bg-gradient-to-r from-blue-500 to-indigo-500 h-1"></div>
                      <CardContent className="p-5 text-center bg-white">
                        <div className="w-12 h-12 bg-blue-500 rounded-xl mx-auto mb-3 flex items-center justify-center">
                          <PlayCircle className="text-white" size={24} />
                        </div>
                        <p className="text-2xl font-bold text-blue-800 mb-1">
                          {activityHistory.filter((h: any) => h.actionType === 'journey_started').length}
                        </p>
                        <p className="text-sm text-blue-600 font-medium">Journeys</p>
                      </CardContent>
                    </Card>
                    <Card className="border-0 shadow-lg rounded-xl overflow-hidden">
                      <div className="bg-gradient-to-r from-purple-500 to-pink-500 h-1"></div>
                      <CardContent className="p-5 text-center bg-white">
                        <div className="w-12 h-12 bg-purple-500 rounded-xl mx-auto mb-3 flex items-center justify-center">
                          <Award className="text-white" size={24} />
                        </div>
                        <p className="text-2xl font-bold text-purple-800 mb-1">
                          {activityHistory.filter((h: any) => h.actionType === 'achievement_unlocked').length}
                        </p>
                        <p className="text-sm text-purple-600 font-medium">Achievements</p>
                      </CardContent>
                    </Card>
                  </div>
                  
                  {/* Recent Activity Timeline */}
                  <Card className="border-0 shadow-lg rounded-xl">
                    <CardContent className="p-6 bg-white">
                      <h4 className="text-lg font-bold text-gray-900 mb-4 flex items-center">
                        <Calendar className="w-5 h-5 mr-2 text-[#f20789]" />
                        Recent Activities
                      </h4>
                      <div className="space-y-3">
                        {activityHistory.slice(0, 5).map((activity: any, index: number) => (
                          <div
                            key={activity.id}
                            className="flex items-center space-x-3 p-3 rounded-lg border border-gray-100 hover:bg-gray-50 transition-colors"
                          >
                            <div className="w-8 h-8 bg-[#f20789] rounded-lg flex items-center justify-center flex-shrink-0">
                              <CheckCircle className="text-white" size={16} />
                            </div>
                            <div className="flex-1">
                              <p className="font-medium text-gray-900">{activity.actionDescription}</p>
                              <p className="text-sm text-gray-500">
                                {new Date(activity.createdAt).toLocaleDateString('en-US', {
                                  month: 'short',
                                  day: 'numeric',
                                  hour: '2-digit',
                                  minute: '2-digit'
                                })}
                              </p>
                            </div>
                            <Badge variant="outline" className="text-xs">
                              {activity.actionType.replace('_', ' ').toUpperCase()}
                            </Badge>
                          </div>
                        ))}
                      </div>
                      
                      {activityHistory.length > 5 && (
                        <div className="text-center mt-4">
                          <Button 
                            variant="outline" 
                            onClick={() => setLocation('/profile')}
                            className="border-[#f20789] text-[#f20789] hover:bg-[#f20789] hover:text-white"
                          >
                            <Eye className="w-4 h-4 mr-2" />
                            View All ({activityHistory.length - 5} more)
                          </Button>
                        </div>
                      )}
                    </CardContent>
                  </Card>
                </div>
              ) : (
                <Card className="border-0 shadow-lg rounded-xl">
                  <CardContent className="p-12 text-center bg-white">
                    <div className="w-20 h-20 bg-gradient-to-br from-gray-100 to-gray-200 rounded-3xl mx-auto mb-6 flex items-center justify-center">
                      <BarChart3 className="text-gray-400" size={40} />
                    </div>
                    <h3 className="text-2xl font-bold text-gray-900 mb-3">No History Yet</h3>
                    <p className="text-gray-600 text-lg mb-6">Start your first activity to begin tracking your amazing journey</p>
                    <Button 
                      className="bg-gradient-to-r from-[#f20789] to-purple-500 hover:from-[#d1066b] hover:to-purple-600 text-white h-12 px-8 rounded-xl font-semibold shadow-lg"
                      onClick={() => setLocation('/activity-assignment')}
                    >
                      <PlayCircle className="mr-3" size={20} />
                      Start Your Journey
                    </Button>
                  </CardContent>
                </Card>
              )}
            </motion.div>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}