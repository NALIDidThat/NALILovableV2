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

  // Fetch all available activities for browsing
  const { data: allActivities } = useQuery({
    queryKey: ['/api/activities'],
    enabled: !!userId,
  });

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
        if (data.nextGoalInfo?.activity) {
          setXpAnimation({ show: true, amount: data.xpAwarded || 100 });
          toast({
            title: "🎉 Goal Completed!",
            description: `Amazing! Starting next goal: ${data.nextGoalInfo.activity.title}`,
            duration: 5000,
          });
        } else if (data.nextGoalInfo?.suggestNewGoal) {
          setXpAnimation({ show: true, amount: data.xpAwarded || 100 });
          toast({
            title: "🎉 All Goals Completed!",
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
        toast({
          title: "Milestone Completed!",
          description: `Great job! You earned ${data.xpAwarded} XP`,
          duration: 3000,
        });
      } else {
        toast({
          title: "Milestone Completed!",
          description: "Keep up the great work!",
          duration: 2000,
        });
      }
    },
  });

  const handleCompleteMilestone = (milestoneId: number) => {
    triggerHapticFeedback('light');
    completeMilestoneMutation.mutate(milestoneId);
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
            <div></div>
          </div>

          {/* Overview Cards */}
          <div className="grid grid-cols-2 gap-4">
            <Card className="rounded-[20px]">
              <CardContent className="p-4 text-center bg-[#f20789] rounded-[20px]">
                <Target className="mx-auto mb-2 text-white" size={32} />
                <p className="text-2xl font-bold text-white">{goals?.length || 0}</p>
                <p className="text-sm text-white/80">Active Goals</p>
              </CardContent>
            </Card>
            <Card className="rounded-[20px]">
              <CardContent className="p-4 text-center bg-[#f20789] rounded-[20px]">
                <Trophy className="mx-auto mb-2 text-white" size={32} />
                <p className="text-2xl font-bold text-white">{allActivities?.length || 0}</p>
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
                className="text-center p-8"
              >
                <PlayCircle className="mx-auto mb-4 text-gray-400" size={48} />
                <h2 className="text-xl font-semibold text-gray-900 mb-2">No Active Activity</h2>
                <p className="text-gray-600 mb-6">Start your first activity to begin tracking progress</p>
                <Button 
                  onClick={() => setLocation('/activity-assignment')}
                  className="bg-gradient-to-r from-pink-500 to-purple-500 hover:from-pink-600 hover:to-purple-600"
                >
                  Start Activity
                </Button>
              </motion.div>
            </TabsContent>

            {/* Goals Tab */}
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
              
              {goals && goals.length > 0 ? (
                goals.map((goal: any, index: number) => (
                  <motion.div
                    key={goal.id}
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: index * 0.1 }}
                  >
                    <Card className="hover:shadow-md transition-shadow">
                      <CardContent className="p-4">
                        <div className="flex items-center justify-between">
                          <div className="flex items-center space-x-3">
                            <div className="w-10 h-10 bg-blue-100 rounded-full flex items-center justify-center">
                              <Target className="text-blue-600" size={20} />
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
                ))
              ) : (
                <div className="text-center p-8">
                  <Target className="mx-auto mb-4 text-gray-400" size={48} />
                  <h3 className="text-lg font-semibold text-gray-900 mb-2">No Goals Yet</h3>
                  <p className="text-gray-600">Create your first goal to start tracking progress</p>
                </div>
              )}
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
                        <CardContent className="p-4">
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
                <Badge variant="outline">0 Completed</Badge>
              </div>
              
              <div className="text-center p-8">
                <BarChart3 className="mx-auto mb-4 text-gray-400" size={48} />
                <h3 className="text-lg font-semibold text-gray-900 mb-2">No History Yet</h3>
                <p className="text-gray-600">Complete activities to build your progress history</p>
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
      </div>
    );
  }

  const completedMilestones = (userActivity as any)?.milestones?.filter((m: any) => m.status === 'completed').length || 0;
  const totalMilestones = (userActivity as any)?.activity?.totalMilestones || 0;
  const progressPercentage = (completedMilestones / totalMilestones) * 100;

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
              
              {((userActivity as any)?.milestones || []).map((milestone: any, index: number) => (
                <motion.div
                  key={milestone.id}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: index * 0.05 }}
                >
                  <Card className={`transition-colors ${
                    milestone.status === 'completed' 
                      ? 'bg-green-50 border-green-200' 
                      : 'bg-white border-gray-200'
                  }`}>
                    <CardContent className="p-4">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center space-x-3">
                          <div className="flex-shrink-0">
                            {milestone.status === 'completed' ? (
                              <CheckCircle className="text-green-500" size={24} />
                            ) : (
                              <Circle className="text-gray-400" size={24} />
                            )}
                          </div>
                          <div className="flex-1">
                            <h4 className={`font-medium ${
                              milestone.status === 'completed' 
                                ? 'text-green-900 line-through' 
                                : 'text-gray-900'
                            }`}>
                              {milestone.title}
                            </h4>
                            <p className={`text-sm ${
                              milestone.status === 'completed' 
                                ? 'text-green-600' 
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
                          
                          {milestone.status === 'pending' && (
                            <Button
                              size="sm"
                              onClick={() => handleCompleteMilestone(milestone.id)}
                              disabled={completeMilestoneMutation.isPending}
                              className="bg-gradient-to-r from-pink-500 to-purple-500 hover:from-pink-600 hover:to-purple-600"
                            >
                              <Zap size={14} className="mr-1" />
                              Complete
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
              ))}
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
                  className="bg-gradient-to-r from-pink-500 to-purple-500 hover:from-pink-600 hover:to-purple-600"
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
                className="bg-gradient-to-r from-pink-500 to-purple-500 hover:from-pink-600 hover:to-purple-600"
              >
                Create Goal
              </Button>
            </div>
            
            {/* Current Active Goal */}
            <Card className="border-blue-200 bg-blue-50">
              <CardContent className="p-4">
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
                  <CardContent className="p-4">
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
                      <CardContent className="p-4">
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
            
            {/* Current activity in history view */}
            <Card className="border-orange-200 bg-orange-50">
              <CardContent className="p-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-3">
                    <div className="w-10 h-10 bg-orange-100 rounded-full flex items-center justify-center">
                      <Clock className="text-orange-600" size={20} />
                    </div>
                    <div>
                      <h4 className="font-medium text-gray-900">{(userActivity as any)?.activity?.title}</h4>
                      <p className="text-sm text-gray-600">Started recently</p>
                    </div>
                  </div>
                  <div className="text-right">
                    <Badge className="bg-orange-500 text-white mb-1">
                      In Progress
                    </Badge>
                    <p className="text-xs text-gray-500">{completedMilestones}/{totalMilestones} milestones</p>
                  </div>
                </div>
                <Progress value={progressPercentage} className="mt-3 h-2" />
              </CardContent>
            </Card>
            
            <div className="text-center p-8">
              <BarChart3 className="mx-auto mb-4 text-gray-400" size={48} />
              <h3 className="text-lg font-semibold text-gray-900 mb-2">More History Coming</h3>
              <p className="text-gray-600">Complete activities to build your progress history</p>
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