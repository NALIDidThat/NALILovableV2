import { motion } from "framer-motion";
import { useState, useEffect } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { useLocation } from "wouter";
import { ChevronRight, Clock, Target, Users } from "lucide-react";
import { Button } from "@/components/ui/button";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";

interface Activity {
  id: number;
  title: string;
  description: string;
  focusArea: string;
  totalMilestones: number;
  estimatedDuration: number;
}

export default function ActivityAssignment() {
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const [selectedActivity, setSelectedActivity] = useState<Activity | null>(null);
  
  const userId = localStorage.getItem('nali_user_id');

  const { data: userData } = useQuery({
    queryKey: [`/api/users/${userId}`],
    enabled: !!userId,
  });

  const { data: activitiesData, isLoading } = useQuery({
    queryKey: ['/api/activities'],
  });

  const { data: userActivity } = useQuery({
    queryKey: [`/api/user-activity/user/${userId}`],
    enabled: !!userId,
  });

  const assignActivityMutation = useMutation({
    mutationFn: async (activityId: number) => {
      return await apiRequest('POST', `/api/user-activity`, {
        userId,
        activityId,
        status: 'active'
      });
    },
    onSuccess: () => {
      toast({
        title: "Activity Assigned! 🎯",
        description: "Your new activity is ready. Let's get started!",
      });
      queryClient.invalidateQueries({ queryKey: [`/api/user-activity/user/${userId}`] });
      queryClient.invalidateQueries({ queryKey: [`/api/users/${userId}`] });
      setLocation('/');
    },
    onError: () => {
      toast({
        title: "Assignment Failed",
        description: "Please try again or contact support.",
        variant: "destructive",
      });
    },
  });

  const user = (userData as any)?.user || {};
  const activities = (activitiesData as any)?.activities || [];

  // If user already has an active activity, redirect to dashboard
  useEffect(() => {
    if (userActivity) {
      setLocation('/dashboard');
    }
  }, [userActivity, setLocation]);

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2" style={{ borderColor: '#f20789' }}></div>
      </div>
    );
  }

  const handleActivitySelect = (activity: Activity) => {
    setSelectedActivity(activity);
  };

  const handleConfirmAssignment = () => {
    if (selectedActivity) {
      assignActivityMutation.mutate(selectedActivity.id);
    }
  };

  const getFocusAreaEmoji = (focusArea: string) => {
    switch (focusArea) {
      case 'productivity': return '⚡';
      case 'learning': return '📚';
      case 'habits': return '🎯';
      case 'community': return '🤝';
      case 'health': return '💪';
      case 'creativity': return '🎨';
      default: return '🌟';
    }
  };

  if (selectedActivity) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-pink-50 to-purple-50">
        <div className="p-6">
          {/* Header */}
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-center mb-8"
          >
            <h1 className="text-2xl font-bold text-gray-900 mb-2">Confirm Your Activity</h1>
            <p className="text-gray-600">Ready to start your accountability journey?</p>
          </motion.div>

          {/* Activity Details */}
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="bg-white rounded-2xl p-6 shadow-lg mb-8"
          >
            <div className="text-center mb-6">
              <div className="text-4xl mb-3">{getFocusAreaEmoji(selectedActivity.focusArea)}</div>
              <h2 className="text-xl font-bold text-gray-900 mb-2">{selectedActivity.title}</h2>
              <p className="text-gray-600 leading-relaxed">{selectedActivity.description}</p>
            </div>

            <div className="grid grid-cols-2 gap-4 mb-6">
              <div className="text-center p-4 bg-gray-50 rounded-xl">
                <Target className="w-6 h-6 mx-auto mb-2" style={{ color: '#f20789' }} />
                <div className="font-semibold text-gray-900">{selectedActivity.totalMilestones}</div>
                <div className="text-sm text-gray-600">Milestones</div>
              </div>
              <div className="text-center p-4 bg-gray-50 rounded-xl">
                <Clock className="w-6 h-6 mx-auto mb-2" style={{ color: '#f20789' }} />
                <div className="font-semibold text-gray-900">{selectedActivity.estimatedDuration}</div>
                <div className="text-sm text-gray-600">Days</div>
              </div>
            </div>

            <div className="bg-pink-50 border border-pink-200 rounded-xl p-4 mb-6">
              <div className="flex items-center space-x-3">
                <Users style={{ color: '#f20789' }} size={20} />
                <div>
                  <h4 className="font-semibold text-gray-900">Accountability Partner</h4>
                  <p className="text-sm text-gray-600">You can invite a partner after starting your activity</p>
                </div>
              </div>
            </div>
          </motion.div>

          {/* Action Buttons */}
          <div className="space-y-3">
            <Button
              onClick={handleConfirmAssignment}
              disabled={assignActivityMutation.isPending}
              className="w-full py-4 text-lg font-semibold"
              style={{ backgroundColor: '#f20789' }}
            >
              {assignActivityMutation.isPending ? (
                <div className="flex items-center space-x-2">
                  <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                  <span>Starting Activity...</span>
                </div>
              ) : (
                "Start My Activity Journey 🚀"
              )}
            </Button>
            
            <Button
              variant="outline"
              onClick={() => setSelectedActivity(null)}
              className="w-full py-4"
            >
              Choose Different Activity
            </Button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-pink-50 to-purple-50">
      <div className="p-6">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center mb-8"
        >
          <h1 className="text-2xl font-bold text-gray-900 mb-2">Choose Your Activity</h1>
          <p className="text-gray-600">Hello {user?.fullName?.split(' ')[0] || 'there'}! Let's find the perfect activity for your focus area.</p>
        </motion.div>

        {/* User Focus Area */}
        {user?.focusArea && (
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="bg-white rounded-xl p-4 mb-6 border-2"
            style={{ borderColor: '#f20789' }}
          >
            <div className="flex items-center space-x-3">
              <div className="text-2xl">{getFocusAreaEmoji(user.focusArea)}</div>
              <div>
                <h3 className="font-semibold text-gray-900">Your Focus Area</h3>
                <p className="text-sm text-gray-600 capitalize">{user.focusArea}</p>
              </div>
            </div>
          </motion.div>
        )}

        {/* Activities List */}
        <div className="space-y-4">
          {activities.map((activity: Activity, index: number) => (
            <motion.div
              key={activity.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.1 }}
              onClick={() => handleActivitySelect(activity)}
              className="bg-white rounded-xl p-5 shadow-sm hover:shadow-lg transition-all duration-200 cursor-pointer border-2 border-transparent hover:border-pink-200"
            >
              <div className="flex items-center justify-between">
                <div className="flex-1">
                  <div className="flex items-center space-x-3 mb-2">
                    <div className="text-2xl">{getFocusAreaEmoji(activity.focusArea)}</div>
                    <div>
                      <h3 className="font-semibold text-gray-900">{activity.title}</h3>
                      <p className="text-sm text-gray-500 capitalize">{activity.focusArea}</p>
                    </div>
                  </div>
                  <p className="text-gray-600 text-sm leading-relaxed mb-3">{activity.description}</p>
                  
                  <div className="flex items-center space-x-4 text-xs text-gray-500">
                    <div className="flex items-center space-x-1">
                      <Target size={12} />
                      <span>{activity.totalMilestones} milestones</span>
                    </div>
                    <div className="flex items-center space-x-1">
                      <Clock size={12} />
                      <span>{activity.estimatedDuration} days</span>
                    </div>
                  </div>
                </div>
                
                <ChevronRight className="w-5 h-5 text-gray-400" />
              </div>
            </motion.div>
          ))}
        </div>

        {/* Footer */}
        <div className="mt-8 text-center">
          <p className="text-sm text-gray-500">
            🎯 Each activity includes milestone tracking and partner notifications
          </p>
        </div>
      </div>
    </div>
  );
}