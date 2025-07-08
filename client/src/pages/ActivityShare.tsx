import React, { useState } from 'react';
import { useParams, useLocation } from 'wouter';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { useToast } from '@/hooks/use-toast';
import { Play, Share2, Trophy, Clock, Target, Users } from 'lucide-react';
import { motion } from 'framer-motion';

interface Activity {
  id: number;
  title: string;
  description: string;
  focusArea: string;
  activityType: string;
  estimatedDuration: number;
  difficulty: string;
  totalMilestones: number;
  isPublic: boolean;
}

interface Milestone {
  id: number;
  title: string;
  description: string;
  dayNumber: number;
  xpReward: number;
}

interface PublicActivityResponse {
  activity: Activity;
  milestones: Milestone[];
  shareableLink: string;
  canStart: boolean;
}

export default function ActivityShare() {
  const { id } = useParams<{ id: string }>();
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [isStarting, setIsStarting] = useState(false);

  // Get public activity data
  const { data: activityData, isLoading, error } = useQuery<PublicActivityResponse>({
    queryKey: ['/api/activities', id, 'public'],
    enabled: !!id,
  });

  // Start activity mutation
  const startActivityMutation = useMutation({
    mutationFn: async () => {
      const userId = localStorage.getItem('user-id');
      if (!userId) {
        throw new Error('User not authenticated');
      }

      const response = await fetch(`/api/activities/${id}/start`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'user-id': userId,
        },
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error || 'Failed to start activity');
      }

      return response.json();
    },
    onSuccess: (data) => {
      toast({
        title: "Activity Started!",
        description: data.message,
      });
      
      // Invalidate relevant queries
      queryClient.invalidateQueries({ queryKey: ['/api/user-activities'] });
      queryClient.invalidateQueries({ queryKey: ['/api/dashboard'] });
      
      // Navigate to milestone tracker
      setLocation('/milestone-tracker');
    },
    onError: (error: Error) => {
      toast({
        title: "Failed to Start Activity",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  const handleStartActivity = async () => {
    setIsStarting(true);
    try {
      await startActivityMutation.mutateAsync();
    } finally {
      setIsStarting(false);
    }
  };

  const handleShare = async () => {
    if (!activityData) return;

    try {
      await navigator.share({
        title: activityData.activity.title,
        text: `Check out this amazing ${activityData.activity.activityType}: ${activityData.activity.title}`,
        url: activityData.shareableLink,
      });
    } catch (error) {
      // Fallback to clipboard copy
      navigator.clipboard.writeText(activityData.shareableLink);
      toast({
        title: "Link Copied!",
        description: "Activity link copied to clipboard",
      });
    }
  };

  const getActivityTypeColor = (type: string) => {
    switch (type) {
      case 'challenge': return 'bg-orange-100 text-orange-800';
      case 'journey': return 'bg-purple-100 text-purple-800';
      case 'task': return 'bg-blue-100 text-blue-800';
      case 'experience': return 'bg-green-100 text-green-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getDifficultyColor = (difficulty: string) => {
    switch (difficulty) {
      case 'beginner': return 'bg-green-100 text-green-800';
      case 'intermediate': return 'bg-yellow-100 text-yellow-800';
      case 'advanced': return 'bg-red-100 text-red-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-50 p-4">
        <div className="max-w-2xl mx-auto">
          <div className="animate-pulse space-y-4">
            <div className="h-8 bg-gray-200 rounded"></div>
            <div className="h-64 bg-gray-200 rounded"></div>
            <div className="h-32 bg-gray-200 rounded"></div>
          </div>
        </div>
      </div>
    );
  }

  if (error || !activityData) {
    return (
      <div className="min-h-screen bg-gray-50 p-4">
        <div className="max-w-2xl mx-auto">
          <Card className="bg-white">
            <CardContent className="p-6 text-center">
              <h2 className="text-xl font-semibold mb-2">Activity Not Found</h2>
              <p className="text-gray-600 mb-4">
                This activity doesn't exist or is no longer available.
              </p>
              <Button onClick={() => setLocation('/explore')}>
                Explore Activities
              </Button>
            </CardContent>
          </Card>
        </div>
      </div>
    );
  }

  const { activity, milestones } = activityData;
  const totalXP = milestones.reduce((sum, milestone) => sum + milestone.xpReward, 0);

  return (
    <div className="min-h-screen bg-gray-50 p-4">
      <div className="max-w-2xl mx-auto space-y-6">
        {/* Header Card */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3 }}
        >
          <Card className="bg-white">
            <CardHeader>
              <div className="flex items-start justify-between">
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-2">
                    <Badge className={getActivityTypeColor(activity.activityType)}>
                      {activity.activityType}
                    </Badge>
                    <Badge className={getDifficultyColor(activity.difficulty)}>
                      {activity.difficulty}
                    </Badge>
                  </div>
                  <CardTitle className="text-2xl mb-2">{activity.title}</CardTitle>
                  <p className="text-gray-600">{activity.description}</p>
                </div>
                <Button
                  variant="outline"
                  size="icon"
                  onClick={handleShare}
                  className="ml-4"
                >
                  <Share2 className="h-4 w-4" />
                </Button>
              </div>
            </CardHeader>
            <CardContent className="bg-white">
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                <div className="text-center">
                  <div className="flex items-center justify-center w-8 h-8 bg-blue-100 rounded-full mx-auto mb-2">
                    <Clock className="h-4 w-4 text-blue-600" />
                  </div>
                  <p className="text-sm font-medium">{activity.estimatedDuration} days</p>
                  <p className="text-xs text-gray-500">Duration</p>
                </div>
                <div className="text-center">
                  <div className="flex items-center justify-center w-8 h-8 bg-purple-100 rounded-full mx-auto mb-2">
                    <Target className="h-4 w-4 text-purple-600" />
                  </div>
                  <p className="text-sm font-medium">{activity.totalMilestones}</p>
                  <p className="text-xs text-gray-500">Milestones</p>
                </div>
                <div className="text-center">
                  <div className="flex items-center justify-center w-8 h-8 bg-yellow-100 rounded-full mx-auto mb-2">
                    <Trophy className="h-4 w-4 text-yellow-600" />
                  </div>
                  <p className="text-sm font-medium">{totalXP} XP</p>
                  <p className="text-xs text-gray-500">Total Reward</p>
                </div>
                <div className="text-center">
                  <div className="flex items-center justify-center w-8 h-8 bg-green-100 rounded-full mx-auto mb-2">
                    <Users className="h-4 w-4 text-green-600" />
                  </div>
                  <p className="text-sm font-medium">{activity.focusArea}</p>
                  <p className="text-xs text-gray-500">Focus Area</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </motion.div>

        {/* Milestones Preview */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3, delay: 0.1 }}
        >
          <Card className="bg-white">
            <CardHeader>
              <CardTitle className="text-xl">Milestone Preview</CardTitle>
              <p className="text-gray-600">Here's what you'll accomplish:</p>
            </CardHeader>
            <CardContent className="bg-white space-y-4">
              {milestones.map((milestone, index) => (
                <div key={milestone.id} className="flex items-center gap-4 p-3 bg-gray-50 rounded-lg">
                  <div className="flex items-center justify-center w-8 h-8 bg-[#f20789] text-white rounded-full text-sm font-medium">
                    {index + 1}
                  </div>
                  <div className="flex-1">
                    <h4 className="font-medium">{milestone.title}</h4>
                    <p className="text-sm text-gray-600">{milestone.description}</p>
                  </div>
                  <Badge variant="outline" className="bg-white">
                    {milestone.xpReward} XP
                  </Badge>
                </div>
              ))}
            </CardContent>
          </Card>
        </motion.div>

        {/* Start Activity */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3, delay: 0.2 }}
        >
          <Card className="bg-white">
            <CardContent className="bg-white p-6">
              <div className="text-center space-y-4">
                <h3 className="text-xl font-semibold">Ready to Start?</h3>
                <p className="text-gray-600">
                  Join thousands of others on this personal growth journey!
                </p>
                <div className="flex gap-3 justify-center">
                  <Button
                    onClick={() => setLocation('/explore')}
                    variant="outline"
                  >
                    Browse More Activities
                  </Button>
                  <Button
                    onClick={handleStartActivity}
                    disabled={isStarting || startActivityMutation.isPending}
                    className="bg-[#f20789] hover:bg-[#d1065f] text-white"
                  >
                    {isStarting || startActivityMutation.isPending ? (
                      <>
                        <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                        Starting...
                      </>
                    ) : (
                      <>
                        <Play className="h-4 w-4 mr-2" />
                        Start Activity
                      </>
                    )}
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>
        </motion.div>
      </div>
    </div>
  );
}