import { motion } from "framer-motion";
import { Button } from "@/components/ui/button";
import { CheckCircle, Sparkles } from "lucide-react";
import { useLocation } from "wouter";
import { triggerHapticFeedback } from "@/lib/telegram";
import { useQuery, useMutation } from "@tanstack/react-query";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useState, useEffect } from "react";

export default function OnboardingComplete() {
  const [, setLocation] = useLocation();
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Collect all onboarding data from localStorage
  const collectOnboardingData = () => {
    return {
      userType: localStorage.getItem('nali_user_type'),
      ageRange: localStorage.getItem('nali_age_range'),
      location: localStorage.getItem('nali_location'),
      primaryGoals: JSON.parse(localStorage.getItem('nali_primary_goals') || '[]'),
      motivationStyle: localStorage.getItem('nali_motivation_style'),
      preferredTime: localStorage.getItem('nali_preferred_time'),
      availableTimePerDay: parseInt(localStorage.getItem('nali_available_time') || '30'),
      previousExperience: localStorage.getItem('nali_previous_experience'),
      challengeLevel: localStorage.getItem('nali_challenge_level'),
    };
  };

  const updateProfileMutation = useMutation({
    mutationFn: async (data: any) => {
      const response = await fetch('/api/auth/update-profile', {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(data),
      });
      if (!response.ok) throw new Error('Failed to update profile');
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/auth/me'] });
      // Clear onboarding data from localStorage
      const keysToRemove = [
        'nali_user_type', 'nali_age_range', 'nali_location', 
        'nali_primary_goals', 'nali_motivation_style', 'nali_preferred_time',
        'nali_available_time', 'nali_previous_experience', 'nali_challenge_level'
      ];
      keysToRemove.forEach(key => localStorage.removeItem(key));
      
      triggerHapticFeedback('selection');
      setLocation('/activity-assignment');
    },
    onError: (error) => {
      console.error('Profile update failed:', error);
      setIsSubmitting(false);
    }
  });

  const handleComplete = () => {
    setIsSubmitting(true);
    const onboardingData = collectOnboardingData();
    updateProfileMutation.mutate({
      ...onboardingData,
      hasCompletedOnboarding: true,
      onboardingStep: 9
    });
  };

  const selectedGoals = JSON.parse(localStorage.getItem('nali_primary_goals') || '[]');
  const userType = localStorage.getItem('nali_user_type');
  const motivationStyle = localStorage.getItem('nali_motivation_style');

  return (
    <div className="min-h-screen bg-white p-6">
      <div className="max-w-md mx-auto">
        {/* Success animation */}
        <motion.div
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          transition={{ delay: 0.2, type: "spring", stiffness: 200 }}
          className="text-center mb-8 mt-12"
        >
          <CheckCircle className="text-nali-tertiary mx-auto mb-4" size={80} />
          <div className="flex items-center justify-center space-x-2 mb-4">
            <Sparkles className="text-nali-primary" size={24} />
            <h1 className="text-2xl font-bold text-gray-900">All Set!</h1>
            <Sparkles className="text-nali-primary" size={24} />
          </div>
        </motion.div>

        {/* Personalized summary */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
          className="bg-gray-50 rounded-xl p-6 mb-8 border border-gray-200"
        >
          <h2 className="text-lg font-semibold text-gray-900 mb-4">Your Personalized Profile</h2>
          
          <div className="space-y-3">
            {userType && (
              <div className="flex justify-between">
                <span className="text-gray-600">Role:</span>
                <span className="font-medium capitalize text-gray-900">{userType}</span>
              </div>
            )}
            
            {selectedGoals.length > 0 && (
              <div className="flex justify-between">
                <span className="text-gray-600">Focus Areas:</span>
                <span className="font-medium text-gray-900">{selectedGoals.length} selected</span>
              </div>
            )}
            
            {motivationStyle && (
              <div className="flex justify-between">
                <span className="text-gray-600">Motivation Style:</span>
                <span className="font-medium capitalize text-gray-900">{motivationStyle.replace('-', ' ')}</span>
              </div>
            )}
          </div>
        </motion.div>

        {/* What's next */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.6 }}
          className="text-center mb-8"
        >
          <h2 className="text-xl font-semibold text-gray-900 mb-2">What's Next?</h2>
          <p className="text-gray-600">
            We'll use your preferences to recommend the perfect activities and connect you with compatible accountability partners.
          </p>
        </motion.div>

        {/* Action button */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.8 }}
        >
          <Button 
            onClick={handleComplete}
            disabled={isSubmitting}
            className="w-full h-12 text-lg bg-nali-primary text-white hover:bg-nali-primary/90 font-bold shadow-lg"
          >
            {isSubmitting ? 'Setting up your profile...' : 'Choose My First Activity'}
          </Button>
          
          <p className="text-xs text-gray-500 text-center mt-3">
            Your information helps us create the best experience for you
          </p>
        </motion.div>
      </div>
    </div>
  );
}