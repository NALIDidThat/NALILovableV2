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
  ArrowLeft
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { triggerHapticFeedback } from '@/lib/telegram';
import { apiRequest, queryClient } from '@/lib/queryClient';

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
  
  const { data: userData } = useQuery({
    queryKey: ['/api/auth/me'],
  });

  const userId = (userData as any)?.user?.id;

  const { data: userActivity, isLoading } = useQuery({
    queryKey: ['/api/user-activities/user', userId],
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
      triggerHapticFeedback('impact');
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
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center p-6">
          <Target className="mx-auto mb-4 text-gray-400" size={48} />
          <h2 className="text-xl font-semibold text-gray-900 mb-2">No Active Activity</h2>
          <p className="text-gray-600 mb-4">Start an activity to track your milestones</p>
          <Button onClick={() => setLocation('/activity-selection')}>
            Browse Activities
          </Button>
        </div>
      </div>
    );
  }

  const completedMilestones = (userActivity as any)?.milestones?.filter((m: any) => m.status === 'completed').length || 0;
  const totalMilestones = (userActivity as any)?.activity?.totalMilestones || 0;
  const progressPercentage = (completedMilestones / totalMilestones) * 100;

  return (
    <div className="min-h-screen bg-gray-50 pb-20">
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
        </div>

        {/* Activity Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
        >
          <Card className="bg-gradient-to-r from-nali-primary to-nali-secondary text-white">
            <CardContent className="p-6">
              <div className="flex items-center justify-between mb-4">
                <div>
                  <h1 className="text-xl font-bold mb-2">{(userActivity as any)?.activity?.title}</h1>
                  <p className="text-white/90 text-sm">{(userActivity as any)?.activity?.description}</p>
                </div>
                <div className="text-right">
                  <div className="text-2xl font-bold">{completedMilestones}/{totalMilestones}</div>
                  <div className="text-sm text-white/80">Completed</div>
                </div>
              </div>
              <Progress value={progressPercentage} className="h-2 bg-white/20" />
              <p className="text-xs text-white/80 mt-2">
                {Math.round(progressPercentage)}% Complete
              </p>
            </CardContent>
          </Card>
        </motion.div>

        {/* Milestones List */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="space-y-3"
        >
          <h2 className="text-lg font-semibold text-gray-900 mb-4">Daily Milestones</h2>
          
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
                        <h3 className={`font-medium ${
                          milestone.status === 'completed' 
                            ? 'text-green-900 line-through' 
                            : 'text-gray-900'
                        }`}>
                          {milestone.title}
                        </h3>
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
                          className="bg-nali-primary hover:bg-nali-primary/90"
                        >
                          <Zap size={14} className="mr-1" />
                          Complete
                        </Button>
                      )}
                      
                      {milestone.status === 'completed' && (
                        <Badge className="bg-green-500 text-white">
                          <Trophy size={12} className="mr-1" />
                          +50 XP
                        </Badge>
                      )}
                    </div>
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          ))}
        </motion.div>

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
            <h2 className="text-xl font-bold text-gray-900 mb-2">Activity Complete!</h2>
            <p className="text-gray-600 mb-4">
              Congratulations! You've completed all milestones for this activity.
            </p>
            <Button 
              onClick={() => setLocation('/activity-selection')}
              className="bg-nali-primary hover:bg-nali-primary/90"
            >
              Start New Activity
            </Button>
          </motion.div>
        )}
      </div>
    </div>
  );
}