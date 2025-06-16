import { motion } from "framer-motion";
import { Button } from "@/components/ui/button";
import { ArrowLeft, Target, Users, BookOpen, Heart, Briefcase, Dumbbell, Sparkles } from "lucide-react";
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

  const { data: personalizedActivities, isLoading } = useQuery({
    queryKey: ['/api/personalized-activities'],
    queryFn: async () => {
      const userId = localStorage.getItem('user_id') || 'demo_user_id';
      const res = await apiRequest('POST', `/api/users/${userId}/generate-activities`);
      return res.json();
    },
  });

  const startActivityMutation = useMutation({
    mutationFn: async (activityId: number) => {
      const userId = localStorage.getItem('user_id') || 'demo_user_id';
      const res = await apiRequest('POST', '/api/user-activities', { 
        userId, 
        activityId 
      });
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/user-activities'] });
      setLocation('/journey-guide');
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

  const getActivityIcon = (focusArea: string) => {
    switch (focusArea) {
      case 'productivity': return <Target size={32} />;
      case 'fitness': return <Dumbbell size={32} />;
      case 'learning': return <BookOpen size={32} />;
      case 'wellness': return <Heart size={32} />;
      case 'career': return <Briefcase size={32} />;
      case 'relationships': return <Users size={32} />;
      case 'habits': return <Target size={32} />;
      case 'skills': return <BookOpen size={32} />;
      case 'goals': return <Target size={32} />;
      default: return <Target size={32} />;
    }
  };

  const getActivityColor = (focusArea: string) => {
    switch (focusArea) {
      case 'productivity': return 'from-blue-500 to-indigo-500';
      case 'fitness': return 'from-green-500 to-emerald-500';
      case 'learning': return 'from-purple-500 to-violet-500';
      case 'wellness': return 'from-pink-500 to-rose-500';
      case 'career': return 'from-orange-500 to-amber-500';
      case 'relationships': return 'from-cyan-500 to-teal-500';
      case 'habits': return 'from-indigo-500 to-purple-500';
      case 'skills': return 'from-violet-500 to-purple-500';
      case 'goals': return 'from-emerald-500 to-green-500';
      default: return 'from-gray-500 to-slate-500';
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-white flex flex-col">
      <div className="flex-1 p-6 pb-32">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex items-center justify-between mb-8"
        >
          <Button
            onClick={handleBack}
            variant="ghost"
            size="sm"
            className="text-gray-600 hover:text-gray-800"
          >
            <ArrowLeft size={20} className="mr-2" />
            Back
          </Button>
        </motion.div>

        {/* Page Title */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center mb-8"
        >
          <h1 className="text-3xl font-bold text-gray-900 mb-3">Choose Your Journey</h1>
          <p className="text-gray-600 text-lg">
            Select one of these personalized activities crafted just for you
          </p>
        </motion.div>

        {/* Personalized Activities */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="space-y-4 mb-8"
        >
          {isLoading ? (
            <div className="space-y-4">
              {[1, 2, 3].map((i) => (
                <div key={i} className="bg-gray-100 rounded-xl p-6 animate-pulse">
                  <div className="h-4 bg-gray-300 rounded w-3/4 mb-2"></div>
                  <div className="h-3 bg-gray-300 rounded w-full mb-2"></div>
                  <div className="h-3 bg-gray-300 rounded w-2/3"></div>
                </div>
              ))}
            </div>
          ) : (
            personalizedActivities?.activities?.map((activity: Activity, index: number) => {
              const isPersonalized = true; // All activities from this endpoint are personalized
              
              return (
                <motion.button
                  key={activity.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.1 * (index + 1) }}
                  onClick={() => handleSelectActivity(activity.id)}
                  className={`w-full text-left p-6 rounded-xl border-2 transition-all duration-200 ${
                    selectedActivity === activity.id
                      ? 'border-nali-primary bg-nali-primary/5 shadow-lg'
                      : 'border-gray-200 bg-white hover:border-gray-300 hover:shadow-md'
                  }`}
                >
                  <div className="flex items-start space-x-4">
                    <div className={`w-16 h-16 rounded-xl bg-gradient-to-br ${getActivityColor(activity.focusArea)} flex items-center justify-center text-white flex-shrink-0`}>
                      {getActivityIcon(activity.focusArea)}
                    </div>
                    
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-2">
                        <h3 className="text-lg font-bold text-gray-900 truncate">
                          {activity.title}
                        </h3>
                        {isPersonalized && (
                          <div className="flex items-center gap-1 bg-gradient-to-r from-pink-500 to-purple-500 text-white px-2 py-1 rounded-full text-xs font-medium">
                            <Sparkles size={12} />
                            <span>Personalized</span>
                          </div>
                        )}
                      </div>
                      
                      <p className="text-gray-600 text-sm mb-3 line-clamp-2">
                        {activity.description}
                      </p>
                      
                      <div className="flex items-center gap-4 text-xs text-gray-500">
                        <span className="flex items-center gap-1">
                          <span className="w-2 h-2 bg-blue-500 rounded-full"></span>
                          {activity.totalMilestones} milestones
                        </span>
                        <span className="flex items-center gap-1">
                          <span className="w-2 h-2 bg-green-500 rounded-full"></span>
                          {activity.estimatedDuration} days
                        </span>
                      </div>
                    </div>
                  </div>
                </motion.button>
              );
            })
          )}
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