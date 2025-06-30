import { useMutation, useQueryClient } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { useLocation } from "wouter";
import { triggerHapticFeedback } from "@/lib/telegram";
import { playSound } from "@/lib/sounds";

interface ActivityLifecycleData {
  activityId: number;
  activityType: 'journey' | 'challenge' | 'task' | 'experience';
  userId: string;
  source?: string;
  metadata?: any;
}

interface ActivityCompletionData {
  userActivityId: number;
  activityTitle: string;
  totalXP: number;
  completedMilestones: number;
  focusArea: string;
}

export const useActivityLifecycle = () => {
  const { toast } = useToast();
  const [, setLocation] = useLocation();
  const queryClient = useQueryClient();

  // Start any activity (journey, challenge, task, experience)
  const startActivity = useMutation({
    mutationFn: async (data: ActivityLifecycleData) => {
      const userId = localStorage.getItem('nali_user_id');
      if (!userId) throw new Error('User not authenticated');

      // Create user activity record
      const userActivityResponse = await apiRequest('POST', '/api/user-activities', {
        activityId: data.activityId,
        userId: userId,
        status: 'active'
      });
      const userActivityData = await userActivityResponse.json();

      // Get activity details for logging
      const activityResponse = await apiRequest('GET', `/api/activities/${data.activityId}`);
      const activity = await activityResponse.json();

      // Log activity start in history
      await apiRequest('POST', '/api/activity-history', {
        actionType: 'activity_started',
        actionDescription: `Started ${data.activityType}: ${activity.title}`,
        activityId: data.activityId,
        userActivityId: userActivityData.id,
        metadata: {
          source: data.source || 'activity_lifecycle_manager',
          activityType: data.activityType,
          focusArea: activity.focusArea,
          estimatedDuration: activity.estimatedDuration,
          totalMilestones: activity.totalMilestones,
          ...data.metadata
        }
      });

      return { userActivity: userActivityData, activity };
    },
    onSuccess: (data) => {
      // Invalidate relevant queries
      queryClient.invalidateQueries({ queryKey: ['/api/user-activities'] });
      queryClient.invalidateQueries({ queryKey: ['/api/activity-history'] });
      queryClient.invalidateQueries({ queryKey: ['/api/goals'] });
      
      // Provide user feedback
      triggerHapticFeedback('light');
      playSound.welcomeStepForward();
      
      toast({
        title: "Activity Started!",
        description: `${data.activity.title} is now active in your dashboard.`,
      });

      // Navigate to appropriate tracking page
      setLocation('/milestone-tracker');
    },
    onError: (error) => {
      console.error('Failed to start activity:', error);
      toast({
        title: "Failed to Start Activity",
        description: "Please try again or contact support.",
        variant: "destructive",
      });
    }
  });

  // Complete milestone with progress tracking
  const completeMilestone = useMutation({
    mutationFn: async ({ milestoneId, userActivityId }: { milestoneId: number; userActivityId: number }) => {
      const userId = localStorage.getItem('nali_user_id');
      if (!userId) throw new Error('User not authenticated');

      // Mark milestone as completed
      const milestoneResponse = await apiRequest('PATCH', `/api/milestones/${milestoneId}/complete`, {
        userActivityId,
        completedAt: new Date().toISOString()
      });
      const milestone = await milestoneResponse.json();

      // Check if this was the final milestone
      const userActivityResponse = await apiRequest('GET', `/api/user-activities/user/${userId}`);
      const userActivityData = await userActivityResponse.json();
      
      if (userActivityData && userActivityData.milestones) {
        const totalMilestones = userActivityData.milestones.length;
        const completedCount = userActivityData.milestones.filter((m: any) => m.status === 'completed').length;
        
        // If all milestones completed, mark activity as complete
        if (completedCount === totalMilestones) {
          await apiRequest('PATCH', `/api/user-activities/${userActivityId}`, {
            status: 'completed',
            completedAt: new Date().toISOString()
          });

          // Log activity completion
          await apiRequest('POST', '/api/activity-history', {
            actionType: 'activity_completed',
            actionDescription: `Completed activity: ${userActivityData.activity?.title || 'Activity'}`,
            activityId: userActivityData.activityId,
            userActivityId: userActivityId,
            metadata: {
              source: 'milestone_completion',
              totalMilestones: totalMilestones,
              totalXP: userActivityData.milestones.reduce((sum: number, m: any) => sum + (m.xpReward || 0), 0),
              completedAt: new Date().toISOString()
            }
          });

          return { milestone, activityCompleted: true, userActivity: userActivityData };
        }
      }

      return { milestone, activityCompleted: false };
    },
    onSuccess: (data) => {
      // Invalidate relevant queries
      queryClient.invalidateQueries({ queryKey: ['/api/user-activities'] });
      queryClient.invalidateQueries({ queryKey: ['/api/activity-history'] });
      queryClient.invalidateQueries({ queryKey: ['/api/milestones'] });
      queryClient.invalidateQueries({ queryKey: ['/api/user-activities/completed'] });

      // Provide milestone completion feedback
      triggerHapticFeedback('impact');
      playSound.milestoneComplete();

      if (data.activityCompleted) {
        // Activity completion celebration
        playSound.welcomeComplete();
        toast({
          title: "🎉 Activity Complete!",
          description: `Congratulations! You've finished your journey and earned ${data.milestone.xpReward || 0} XP.`,
        });

        // Navigate to activity assignment after completion
        setTimeout(() => {
          setLocation('/activity-assignment');
        }, 3000);
      } else {
        // Milestone completion feedback
        toast({
          title: "Milestone Complete!",
          description: `Great progress! You earned ${data.milestone.xpReward || 0} XP.`,
        });
      }
    }
  });

  // Pause/Resume activity
  const toggleActivityStatus = useMutation({
    mutationFn: async ({ userActivityId, newStatus }: { userActivityId: number; newStatus: 'active' | 'paused' }) => {
      return await apiRequest('PATCH', `/api/user-activities/${userActivityId}`, {
        status: newStatus,
        pausedAt: newStatus === 'paused' ? new Date().toISOString() : null,
        resumedAt: newStatus === 'active' ? new Date().toISOString() : null
      });
    },
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ['/api/user-activities'] });
      
      toast({
        title: variables.newStatus === 'active' ? "Activity Resumed" : "Activity Paused",
        description: variables.newStatus === 'active' 
          ? "Your activity is now active again." 
          : "Your activity has been paused. Resume anytime.",
      });
    }
  });

  // Abandon activity with confirmation
  const abandonActivity = useMutation({
    mutationFn: async ({ userActivityId, reason }: { userActivityId: number; reason?: string }) => {
      const userId = localStorage.getItem('nali_user_id');
      
      // Mark as abandoned
      await apiRequest('PATCH', `/api/user-activities/${userActivityId}`, {
        status: 'abandoned',
        abandonedAt: new Date().toISOString(),
        abandonReason: reason || 'User initiated'
      });

      // Log abandonment
      await apiRequest('POST', '/api/activity-history', {
        actionType: 'activity_abandoned',
        actionDescription: `Abandoned activity`,
        userActivityId: userActivityId,
        metadata: {
          source: 'activity_lifecycle_manager',
          reason: reason || 'User initiated',
          abandonedAt: new Date().toISOString()
        }
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/user-activities'] });
      queryClient.invalidateQueries({ queryKey: ['/api/activity-history'] });
      
      toast({
        title: "Activity Ended",
        description: "No worries! You can start a new activity anytime.",
      });
      
      setLocation('/explore');
    }
  });

  return {
    startActivity,
    completeMilestone,
    toggleActivityStatus,
    abandonActivity,
    isStarting: startActivity.isPending,
    isCompletingMilestone: completeMilestone.isPending,
    isTogglingStatus: toggleActivityStatus.isPending,
    isAbandoning: abandonActivity.isPending
  };
};

// Hook for activity completion celebration and auto-progression
export const useActivityCompletion = () => {
  const { toast } = useToast();
  const [, setLocation] = useLocation();
  const queryClient = useQueryClient();

  const handleActivityCompletion = useMutation({
    mutationFn: async (data: ActivityCompletionData) => {
      const userId = localStorage.getItem('nali_user_id');
      
      // Check for achievements unlocked
      const achievementsResponse = await apiRequest('GET', `/api/achievements/user/${userId}`);
      const achievements = await achievementsResponse.json();
      
      // Check for next recommended activities
      const recommendationsResponse = await apiRequest('GET', `/api/recommendations`);
      const recommendations = await recommendationsResponse.json();
      
      return {
        newAchievements: achievements.filter((a: any) => a.unlocked && !a.claimed),
        nextRecommendations: recommendations.slice(0, 3),
        completionData: data
      };
    },
    onSuccess: (result) => {
      // Trigger celebration animation
      triggerHapticFeedback('heavy');
      playSound.welcomeComplete();
      
      // Show completion celebration
      toast({
        title: "🎉 Journey Complete!",
        description: `Amazing work! You earned ${result.completionData.totalXP} XP and completed ${result.completionData.completedMilestones} milestones.`,
      });

      // Navigate to activity assignment for next journey
      setTimeout(() => {
        setLocation('/activity-assignment');
      }, 2000);
    }
  });

  return {
    handleActivityCompletion,
    isProcessing: handleActivityCompletion.isPending
  };
};