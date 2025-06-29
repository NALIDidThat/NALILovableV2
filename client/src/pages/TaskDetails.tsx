import { useState } from 'react';
import { motion } from 'framer-motion';
import { useLocation, useParams } from 'wouter';
import { useQuery, useMutation } from '@tanstack/react-query';
import { 
  ArrowLeft, 
  Calendar, 
  Clock, 
  Target, 
  CheckCircle, 
  PlayCircle, 
  Pause, 
  Trophy,
  Zap,
  BarChart3,
  Users,
  Book,
  Star,
  MapPin
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { apiRequest, queryClient } from '@/lib/queryClient';
import { triggerHapticFeedback } from '@/lib/telegram';
import { useToast } from '@/hooks/use-toast';

export default function TaskDetails() {
  const [, setLocation] = useLocation();
  const { id } = useParams();
  const { toast } = useToast();
  const userId = localStorage.getItem('nali_user_id');

  // Fetch detailed user activity data
  const { data: userActivity, isLoading } = useQuery({
    queryKey: [`/api/user-activities/user/${userId}`],
    queryFn: async () => {
      const res = await apiRequest('GET', `/api/user-activities/user/${userId}`);
      return res.json();
    },
    enabled: !!userId,
  });

  // Complete milestone mutation
  const completeMilestoneMutation = useMutation({
    mutationFn: async (milestoneId: number) => {
      const response = await apiRequest('POST', `/api/milestones/${milestoneId}/complete`, {
        userId: userId
      });
      return response.json();
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: [`/api/user-activities/user/${userId}`] });
      triggerHapticFeedback('impact');
      
      if (data.goalCompleted) {
        // Goal completed - show special notification
        if (data.nextGoalInfo?.activity) {
          toast({
            title: "🎉 Goal Completed!",
            description: `Amazing! Starting next goal: ${data.nextGoalInfo.activity.title}`,
            duration: 5000,
          });
        } else if (data.nextGoalInfo?.suggestNewGoal) {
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
        // Create engaging congratulations based on XP earned
        const xpEarned = data.xpAwarded;
        const congratsMessages = [
          { threshold: 150, message: `🔥 Outstanding achievement! You earned ${xpEarned} XP - that's a major milestone! Your accountability partner will be impressed with this dedication!`, emoji: "🔥" },
          { threshold: 100, message: `🎯 Excellent work! You earned ${xpEarned} XP and proved your commitment to growth. Your partner has been notified of your progress!`, emoji: "🎯" },
          { threshold: 50, message: `⭐ Great progress! You earned ${xpEarned} XP and stayed consistent. Your accountability partner will celebrate this milestone with you!`, emoji: "⭐" },
          { threshold: 0, message: `🎉 Milestone completed! You earned ${xpEarned} XP and made real progress. Keep the momentum going!`, emoji: "🎉" }
        ];
        
        const congratsMessage = congratsMessages.find(msg => xpEarned >= msg.threshold) || congratsMessages[congratsMessages.length - 1];
        
        toast({
          title: `${congratsMessage.emoji} Milestone Completed!`,
          description: congratsMessage.message,
          duration: 5000,
        });
      }
    },
  });

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-50 to-blue-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-pink-500 mx-auto mb-4"></div>
          <p className="text-gray-600">Loading goal details...</p>
        </div>
      </div>
    );
  }

  if (!userActivity) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-50 to-blue-50 flex items-center justify-center">
        <div className="text-center">
          <Target className="w-16 h-16 text-gray-400 mx-auto mb-4" />
          <h2 className="text-xl font-semibold text-gray-900 mb-2">No Active Goal Found</h2>
          <p className="text-gray-600 mb-4">Start your journey by creating your first goal</p>
          <Button 
            onClick={() => setLocation('/activity-assignment')}
            className="bg-gradient-to-r from-pink-500 to-purple-500 hover:from-pink-600 hover:to-purple-600"
          >
            Create Goal
          </Button>
        </div>
      </div>
    );
  }

  const completedMilestones = userActivity.milestones?.filter((m: any) => m.status === 'completed').length || 0;
  const totalMilestones = userActivity.milestones?.length || 0;
  const progressPercentage = totalMilestones > 0 ? (completedMilestones / totalMilestones) * 100 : 0;

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-blue-50">
      {/* Header */}
      <div className="bg-white shadow-sm border-b sticky top-0 z-10">
        <div className="p-4">
          <div className="flex items-center gap-3">
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setLocation('/profile')}
              className="p-2"
            >
              <ArrowLeft size={20} />
            </Button>
            <div>
              <h1 className="text-xl font-bold text-gray-900">Goal Details</h1>
              <p className="text-sm text-gray-600">Track your progress and milestones</p>
            </div>
          </div>
        </div>
      </div>

      <div className="p-4 space-y-6 max-w-4xl mx-auto">
        {/* Goal Overview Card */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
        >
          <Card className="bg-gradient-to-br from-pink-500 to-purple-600 text-white border-0 shadow-xl overflow-hidden">
            <CardContent className="p-6">
              <div className="flex items-start justify-between mb-4">
                <div className="flex-1">
                  <h2 className="text-2xl font-bold mb-2">{userActivity.activity.title}</h2>
                  <p className="text-pink-100 mb-4 leading-relaxed">{userActivity.activity.description}</p>
                  
                  <div className="flex flex-wrap gap-3">
                    <Badge className="bg-white/20 text-white border-white/30">
                      <Target className="w-3 h-3 mr-1" />
                      {userActivity.activity.focusArea}
                    </Badge>
                    <Badge className="bg-white/20 text-white border-white/30">
                      <Calendar className="w-3 h-3 mr-1" />
                      {userActivity.activity.estimatedDuration} days
                    </Badge>
                    <Badge className="bg-white/20 text-white border-white/30">
                      <MapPin className="w-3 h-3 mr-1" />
                      {totalMilestones} milestones
                    </Badge>
                  </div>
                </div>
                
                <div className="text-center">
                  <div className="w-20 h-20 bg-white/20 rounded-full flex items-center justify-center mb-2">
                    <Trophy className="w-10 h-10 text-yellow-300" />
                  </div>
                  <p className="text-xs text-pink-100">Goal Progress</p>
                </div>
              </div>

              {/* Progress Summary */}
              <div className="space-y-3">
                <div className="flex justify-between text-sm">
                  <span>Progress</span>
                  <span className="font-semibold">{completedMilestones}/{totalMilestones} milestones</span>
                </div>
                <Progress value={progressPercentage} className="h-3 bg-white/20" />
                <div className="flex justify-between text-xs text-pink-100">
                  <span>{Math.round(progressPercentage)}% complete</span>
                  <span>Started {new Date(userActivity.startDate).toLocaleDateString()}</span>
                </div>
              </div>
            </CardContent>
          </Card>
        </motion.div>

        {/* Stats Cards */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="grid grid-cols-2 md:grid-cols-4 gap-4"
        >
          <Card className="bg-white shadow-lg border-0">
            <CardContent className="p-4 text-center">
              <div className="w-12 h-12 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-2">
                <CheckCircle className="w-6 h-6 text-green-600" />
              </div>
              <div className="text-2xl font-bold text-gray-900">{completedMilestones}</div>
              <p className="text-sm text-gray-600">Completed</p>
            </CardContent>
          </Card>

          <Card className="bg-white shadow-lg border-0">
            <CardContent className="p-4 text-center">
              <div className="w-12 h-12 bg-yellow-100 rounded-full flex items-center justify-center mx-auto mb-2">
                <PlayCircle className="w-6 h-6 text-yellow-600" />
              </div>
              <div className="text-2xl font-bold text-gray-900">{totalMilestones - completedMilestones}</div>
              <p className="text-sm text-gray-600">Remaining</p>
            </CardContent>
          </Card>

          <Card className="bg-white shadow-lg border-0">
            <CardContent className="p-4 text-center">
              <div className="w-12 h-12 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-2">
                <Clock className="w-6 h-6 text-blue-600" />
              </div>
              <div className="text-2xl font-bold text-gray-900">{userActivity.activity.estimatedDuration}</div>
              <p className="text-sm text-gray-600">Days Total</p>
            </CardContent>
          </Card>

          <Card className="bg-white shadow-lg border-0">
            <CardContent className="p-4 text-center">
              <div className="w-12 h-12 bg-purple-100 rounded-full flex items-center justify-center mx-auto mb-2">
                <Zap className="w-6 h-6 text-purple-600" />
              </div>
              <div className="text-2xl font-bold text-gray-900">
                {userActivity.milestones?.reduce((sum: number, m: any) => sum + (m.xpReward || 0), 0) || 0}
              </div>
              <p className="text-sm text-gray-600">Total XP</p>
            </CardContent>
          </Card>
        </motion.div>

        {/* Detailed Milestones */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
        >
          <Card className="bg-white shadow-lg border-0">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <BarChart3 className="w-5 h-5 text-blue-500" />
                Milestone Progress
              </CardTitle>
            </CardHeader>
            <CardContent className="p-6">
              <div className="space-y-4">
                {userActivity.milestones?.map((milestone: any, index: number) => (
                  <div key={milestone.id} className="relative">
                    <div className="flex items-start gap-4 p-4 bg-gray-50 rounded-xl hover:bg-gray-100 transition-colors">
                      <div className={`w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0 ${
                        milestone.status === 'completed' 
                          ? 'bg-green-500' 
                          : milestone.status === 'in_progress'
                          ? 'bg-yellow-500'
                          : 'bg-gray-300'
                      }`}>
                        {milestone.status === 'completed' ? (
                          <CheckCircle className="w-5 h-5 text-white" />
                        ) : milestone.status === 'in_progress' ? (
                          <PlayCircle className="w-5 h-5 text-white" />
                        ) : (
                          <span className="text-white text-xs font-bold">{index + 1}</span>
                        )}
                      </div>
                      
                      <div className="flex-1">
                        <div className="flex items-center justify-between mb-2">
                          <h4 className="font-semibold text-gray-900">{milestone.title}</h4>
                          <div className="flex items-center gap-2">
                            {milestone.xpReward && (
                              <Badge variant="secondary" className="bg-yellow-100 text-yellow-700">
                                <Zap className="w-3 h-3 mr-1" />
                                {milestone.xpReward} XP
                              </Badge>
                            )}
                            <Badge 
                              variant={milestone.status === 'completed' ? 'default' : 'secondary'}
                              className={milestone.status === 'completed' ? 'bg-green-100 text-green-700' : ''}
                            >
                              {milestone.status === 'completed' ? 'Completed' : 
                               milestone.status === 'in_progress' ? 'In Progress' : 'Pending'}
                            </Badge>
                          </div>
                        </div>
                        <p className="text-gray-600 text-sm mb-3">{milestone.description}</p>
                        
                        {milestone.status === 'pending' && (
                          <Button
                            size="sm"
                            onClick={() => completeMilestoneMutation.mutate(milestone.id)}
                            disabled={completeMilestoneMutation.isPending}
                            className="bg-gradient-to-r from-pink-500 to-purple-500 hover:from-pink-600 hover:to-purple-600"
                          >
                            <CheckCircle size={14} className="mr-1" />
                            Complete Milestone
                          </Button>
                        )}
                      </div>
                    </div>
                    
                    {/* Connector line */}
                    {index < (userActivity.milestones?.length || 0) - 1 && (
                      <div className="absolute left-7 top-16 w-0.5 h-6 bg-gray-200"></div>
                    )}
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </motion.div>

        {/* Action Buttons */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
          className="flex gap-3 pb-20"
        >
          <Button
            onClick={() => setLocation('/milestones')}
            className="flex-1 bg-gradient-to-r from-blue-500 to-indigo-500 hover:from-blue-600 hover:to-indigo-600"
          >
            <BarChart3 className="w-4 h-4 mr-2" />
            View All Activities
          </Button>
          <Button
            variant="outline"
            onClick={() => setLocation('/profile')}
            className="flex-1"
          >
            <ArrowLeft className="w-4 h-4 mr-2" />
            Back to Profile
          </Button>
        </motion.div>
      </div>
    </div>
  );
}