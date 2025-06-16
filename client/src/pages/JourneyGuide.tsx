import { motion } from "framer-motion";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { ArrowRight, CheckCircle, Target, Users, BookOpen, Heart, Briefcase, Dumbbell, Sparkles, Navigation } from "lucide-react";
import { useLocation } from "wouter";
import { triggerHapticFeedback } from "@/lib/telegram";
import { useState, useEffect } from "react";
import { useQuery } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";

interface Activity {
  id: number;
  title: string;
  description: string;
  focusArea: string;
  totalMilestones: number;
  estimatedDuration: number;
}

interface UserActivity {
  id: number;
  userId: string;
  activityId: number;
  status: string;
  milestoneCount: number;
  startDate: string;
  activity: Activity;
  milestones: Milestone[];
}

interface Milestone {
  id: number;
  userActivityId: number;
  dayNumber: number;
  title: string;
  description: string;
  status: string;
  completedAt: string | null;
}

export default function JourneyGuide() {
  const [, setLocation] = useLocation();
  const [currentStep, setCurrentStep] = useState(1);

  const { data: userActivityData } = useQuery({
    queryKey: ['/api/user-activities/user/demo_user_id'],
    queryFn: async () => {
      const res = await apiRequest('GET', '/api/user-activities/user/demo_user_id');
      return res.json();
    },
  });

  const activity = userActivityData?.activity;
  const milestones = userActivityData?.milestones || [];

  const getActivityIcon = (focusArea: string) => {
    switch (focusArea) {
      case 'productivity': return <Target size={24} />;
      case 'fitness': return <Dumbbell size={24} />;
      case 'learning': return <BookOpen size={24} />;
      case 'wellness': return <Heart size={24} />;
      case 'career': return <Briefcase size={24} />;
      case 'relationships': return <Users size={24} />;
      case 'habits': return <Target size={24} />;
      case 'skills': return <BookOpen size={24} />;
      case 'goals': return <Target size={24} />;
      default: return <Target size={24} />;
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

  const handleNextStep = () => {
    triggerHapticFeedback('light');
    if (currentStep < 3) {
      setCurrentStep(currentStep + 1);
    } else {
      setLocation('/profile');
    }
  };

  const handleStartJourney = () => {
    triggerHapticFeedback('medium');
    setLocation('/dashboard');
  };

  const guideSteps = [
    {
      title: "Welcome to Your AI Co-Pilot",
      subtitle: "Your personal guide to success",
      content: "I'm here to help you navigate your journey step by step. Together, we'll break down your goals into manageable milestones and celebrate every achievement along the way.",
      icon: <Navigation className="w-12 h-12 text-blue-500" />
    },
    {
      title: "Smart Milestone Tracking",
      subtitle: "Progress made simple",
      content: "Your journey is divided into carefully crafted milestones. Each one is designed to build momentum and keep you motivated. I'll guide you through each step and adapt based on your progress.",
      icon: <Target className="w-12 h-12 text-purple-500" />
    },
    {
      title: "Your Journey Dashboard",
      subtitle: "Everything in one place",
      content: "Access your active journeys, track your progress, and see your achievements in your profile. I'll be there to provide insights, encouragement, and next steps whenever you need them.",
      icon: <Sparkles className="w-12 h-12 text-pink-500" />
    }
  ];

  const currentGuideStep = guideSteps[currentStep - 1];

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-purple-50 flex flex-col">
      <div className="flex-1 p-6">
        {/* Progress Indicators */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex justify-center space-x-2 mb-8"
        >
          {[1, 2, 3].map((step) => (
            <div
              key={step}
              className={`w-3 h-3 rounded-full transition-all duration-300 ${
                step === currentStep 
                  ? 'bg-blue-500 scale-125' 
                  : step < currentStep 
                    ? 'bg-green-500' 
                    : 'bg-gray-300'
              }`}
            />
          ))}
        </motion.div>

        {/* Activity Header */}
        {activity && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-center mb-8"
          >
            <div className={`w-20 h-20 mx-auto rounded-2xl bg-gradient-to-br ${getActivityColor(activity.focusArea)} flex items-center justify-center text-white mb-4`}>
              {getActivityIcon(activity.focusArea)}
            </div>
            <h1 className="text-2xl font-bold text-gray-900 mb-2">{activity.title}</h1>
            <p className="text-gray-600 text-sm">
              {activity.totalMilestones} milestones • {activity.estimatedDuration} days
            </p>
          </motion.div>
        )}

        {/* Guide Step Content */}
        <motion.div
          key={currentStep}
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.5 }}
          className="max-w-md mx-auto"
        >
          <Card className="border-2 border-gray-100 bg-white/80 backdrop-blur-sm shadow-lg">
            <CardHeader className="text-center pb-4">
              <div className="flex justify-center mb-4">
                {currentGuideStep.icon}
              </div>
              <CardTitle className="text-xl text-gray-900">{currentGuideStep.title}</CardTitle>
              <CardDescription className="text-blue-600 font-medium">
                {currentGuideStep.subtitle}
              </CardDescription>
            </CardHeader>
            <CardContent>
              <p className="text-gray-700 leading-relaxed text-center">
                {currentGuideStep.content}
              </p>
            </CardContent>
          </Card>
        </motion.div>

        {/* Milestone Preview */}
        {currentStep === 2 && milestones.length > 0 && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
            className="mt-6 max-w-md mx-auto"
          >
            <h3 className="text-lg font-semibold text-gray-900 mb-3 text-center">Your First Milestones</h3>
            <div className="space-y-2">
              {milestones.slice(0, 3).map((milestone: Milestone, index: number) => (
                <div key={milestone.id} className="flex items-center space-x-3 bg-white/50 rounded-lg p-3">
                  <div className="w-6 h-6 rounded-full bg-blue-100 flex items-center justify-center flex-shrink-0">
                    <span className="text-xs font-semibold text-blue-600">{index + 1}</span>
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-gray-900 truncate">{milestone.title}</p>
                    <p className="text-xs text-gray-500">Day {milestone.dayNumber}</p>
                  </div>
                </div>
              ))}
            </div>
          </motion.div>
        )}

        {/* Navigation Buttons */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.5 }}
          className="mt-8 max-w-md mx-auto space-y-4"
        >
          {currentStep === 3 ? (
            <>
              <Button
                onClick={handleStartJourney}
                className="w-full h-12 text-lg bg-gradient-to-r from-blue-500 to-purple-500 hover:from-blue-600 hover:to-purple-600 text-white rounded-xl shadow-lg transition-all duration-300 hover:shadow-xl font-semibold"
              >
                Start My Journey
              </Button>
              <Button
                onClick={() => setLocation('/profile')}
                variant="outline"
                className="w-full h-10 text-gray-600 border-gray-300 hover:bg-gray-50 rounded-xl"
              >
                View My Profile First
              </Button>
            </>
          ) : (
            <Button
              onClick={handleNextStep}
              className="w-full h-12 text-lg bg-gradient-to-r from-blue-500 to-purple-500 hover:from-blue-600 hover:to-purple-600 text-white rounded-xl shadow-lg transition-all duration-300 hover:shadow-xl font-semibold"
            >
              <span className="flex items-center justify-center">
                Continue <ArrowRight className="ml-2 w-5 h-5" />
              </span>
            </Button>
          )}
        </motion.div>
      </div>
    </div>
  );
}