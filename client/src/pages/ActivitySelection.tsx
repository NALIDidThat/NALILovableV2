import { motion } from "framer-motion";
import { Button } from "@/components/ui/button";
import { ArrowLeft, Target, Users, BookOpen, Heart, Briefcase, Dumbbell } from "lucide-react";
import { useLocation } from "wouter";
import { triggerHapticFeedback } from "@/lib/telegram";
import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { apiRequest, queryClient } from "@/lib/queryClient";

interface Activity {
  id: number;
  title: string;
  description: string;
  focusArea: string;
  totalMilestones: number;
  estimatedDuration: number;
}

export default function ActivitySelection() {
  const [, setLocation] = useLocation();
  const [selectedActivity, setSelectedActivity] = useState<number | null>(null);

  const { data: activities, isLoading } = useQuery({
    queryKey: ['/api/activities'],
    queryFn: async () => {
      const res = await apiRequest('GET', '/api/activities');
      return res.json();
    },
  });

  const generatePersonalizedMutation = useMutation({
    mutationFn: async () => {
      const userId = localStorage.getItem('user_id') || 'demo_user_id';
      const res = await apiRequest('POST', `/api/users/${userId}/generate-activities`);
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/activities'] });
    },
  });

  const startActivityMutation = useMutation({
    mutationFn: async (activityId: number) => {
      const res = await apiRequest('POST', '/api/user-activity', { activityId });
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/user-activity'] });
      setLocation('/dashboard');
    },
  });

  const handleBack = () => {
    triggerHapticFeedback('light');
    setLocation('/onboarding/complete');
  };

  const handleSelectActivity = (activityId: number) => {
    triggerHapticFeedback('selection');
    setSelectedActivity(activityId);
  };

  const handleStartActivity = () => {
    if (selectedActivity) {
      triggerHapticFeedback('impact');
      startActivityMutation.mutate(selectedActivity);
    }
  };

  const handleGeneratePersonalized = () => {
    triggerHapticFeedback('medium');
    generatePersonalizedMutation.mutate();
  };

  const getActivityIcon = (focusArea: string) => {
    switch (focusArea) {
      case 'productivity': return <Target size={32} />;
      case 'fitness': return <Dumbbell size={32} />;
      case 'learning': return <BookOpen size={32} />;
      case 'wellness': return <Heart size={32} />;
      case 'career': return <Briefcase size={32} />;
      case 'relationships': return <Users size={32} />;
      default: return <Target size={32} />;
    }
  };

  const getActivityColor = (focusArea: string) => {
    switch (focusArea) {
      case 'productivity': return 'text-nali-primary';
      case 'fitness': return 'text-nali-secondary';
      case 'learning': return 'text-nali-tertiary';
      case 'wellness': return 'text-green-500';
      case 'career': return 'text-blue-500';
      case 'relationships': return 'text-purple-500';
      default: return 'text-nali-primary';
    }
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-white p-6 flex items-center justify-center">
        <div className="text-center">
          <div className="w-8 h-8 border-4 border-nali-primary border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-gray-600">Loading activities...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-white p-6">
      <div className="max-w-md mx-auto">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          className="flex items-center mb-8"
        >
          <button onClick={handleBack} className="p-2 -ml-2 rounded-lg hover:bg-gray-100">
            <ArrowLeft className="text-gray-600" size={24} />
          </button>
          <h1 className="text-2xl font-bold text-gray-900 ml-4">Choose Your First Activity</h1>
        </motion.div>

        {/* Instructions */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="text-center mb-6"
        >
          <h2 className="text-xl font-semibold text-gray-900 mb-2">Start Your Journey</h2>
          <p className="text-gray-600">Select an activity that aligns with your goals. You can always add more later!</p>
        </motion.div>

        {/* Personalized Activities Section */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.15 }}
          className="bg-gradient-to-r from-nali-primary/10 to-nali-secondary/10 rounded-xl p-4 mb-6"
        >
          <div className="flex items-center justify-between mb-3">
            <div>
              <h3 className="font-semibold text-gray-900 mb-1">Personalized for You</h3>
              <p className="text-sm text-gray-600">Custom activities based on your profile and goals</p>
            </div>
            <Target className="text-nali-primary" size={24} />
          </div>
          
          <Button
            onClick={handleGeneratePersonalized}
            disabled={generatePersonalizedMutation.isPending}
            className="w-full bg-nali-primary text-white hover:bg-nali-primary/90 rounded-lg py-2 font-medium transition-all duration-200"
          >
            {generatePersonalizedMutation.isPending ? 'Creating Your Journey...' : 'Generate My Personal Journey'}
          </Button>
        </motion.div>

        {/* Activities Grid */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="space-y-4 mb-8"
        >
{Array.isArray(activities) && activities.map((activity: Activity, index: number) => {
            const isPersonalized = activity.title.includes("Foundations") || 
                                  activity.title.includes("Mastery") || 
                                  activity.title.includes("Blueprint") ||
                                  activity.title.includes("Journey") ||
                                  activity.title.includes("Challenge");
            
            return (
              <motion.button
                key={activity.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.1 * (index + 3) }}
                onClick={() => handleSelectActivity(activity.id)}
                className={`w-full p-4 rounded-xl border-2 text-left transition-all duration-200 hover:scale-105 relative ${
                  selectedActivity === activity.id
                    ? 'border-nali-primary bg-nali-primary/10'
                    : 'border-gray-200 bg-gray-50 hover:border-nali-primary hover:bg-gray-100'
                }`}
              >
                {isPersonalized && (
                  <div className="absolute top-2 right-2">
                    <div className="bg-gradient-to-r from-nali-primary to-nali-secondary text-white text-xs px-2 py-1 rounded-full font-medium">
                      Personalized
                    </div>
                  </div>
                )}
                
                <div className="flex items-start space-x-4">
                  <div className={`${selectedActivity === activity.id ? 'text-nali-primary' : getActivityColor(activity.focusArea)} flex-shrink-0 mt-1`}>
                    {getActivityIcon(activity.focusArea)}
                  </div>
                  <div className="flex-1">
                    <h3 className="font-semibold text-gray-900 mb-1 pr-16">{activity.title}</h3>
                    <p className="text-sm text-gray-600 mb-2">{activity.description}</p>
                    <div className="flex items-center justify-between text-xs text-gray-500">
                      <span>{activity.totalMilestones} milestones</span>
                      <span>{activity.estimatedDuration} days</span>
                      <span className="capitalize bg-gray-100 px-2 py-1 rounded-full">{activity.focusArea}</span>
                    </div>
                    {isPersonalized && (
                      <div className="mt-2 text-xs text-nali-primary font-medium">
                        ✨ Tailored to your goals and preferences
                      </div>
                    )}
                  </div>
                  {selectedActivity === activity.id && (
                    <div className="flex-shrink-0">
                      <div className="w-6 h-6 bg-nali-primary rounded-full flex items-center justify-center">
                        <span className="text-white text-sm">✓</span>
                      </div>
                    </div>
                  )}
                </div>
              </motion.button>
            );
          })}
        </motion.div>

        {/* Start Activity Button */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.8 }}
        >
          <Button
            onClick={handleStartActivity}
            disabled={!selectedActivity || startActivityMutation.isPending}
            className={`w-full h-12 text-lg rounded-xl transition-all duration-200 font-bold shadow-lg ${
              selectedActivity && !startActivityMutation.isPending
                ? 'bg-nali-primary text-white hover:bg-nali-primary/90'
                : 'bg-gray-300 text-gray-500 cursor-not-allowed'
            }`}
          >
            {startActivityMutation.isPending ? 'Starting Activity...' : 'Start Activity'}
          </Button>
          
          <p className="text-xs text-gray-500 text-center mt-3">
            You can pause or change activities anytime in your dashboard
          </p>
        </motion.div>
      </div>
    </div>
  );
}