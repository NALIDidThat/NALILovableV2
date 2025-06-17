import { motion } from "framer-motion";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Target, Users, Clock, Trophy, ArrowRight, Sparkles } from "lucide-react";
import { useLocation } from "wouter";
import { triggerHapticFeedback } from "@/lib/telegram";
import { useState } from "react";
import { useMutation } from "@tanstack/react-query";
import { apiRequest, queryClient } from "@/lib/queryClient";

export default function QuickStart() {
  const [, setLocation] = useLocation();
  const [selectedGoals, setSelectedGoals] = useState<string[]>([]);
  const [selectedStyle, setSelectedStyle] = useState<string>('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const goalOptions = [
    { id: 'fitness', label: 'Fitness & Health', icon: Target, color: 'bg-green-100 text-green-700' },
    { id: 'learning', label: 'Learning & Skills', icon: Sparkles, color: 'bg-blue-100 text-blue-700' },
    { id: 'productivity', label: 'Productivity', icon: Clock, color: 'bg-purple-100 text-purple-700' },
    { id: 'career', label: 'Career Growth', icon: Trophy, color: 'bg-orange-100 text-orange-700' },
    { id: 'creativity', label: 'Creative Projects', icon: Sparkles, color: 'bg-pink-100 text-pink-700' },
    { id: 'habits', label: 'Daily Habits', icon: Target, color: 'bg-indigo-100 text-indigo-700' }
  ];

  const motivationStyles = [
    { id: 'supportive', label: 'Gentle Support', desc: 'Encouraging nudges and positive reinforcement' },
    { id: 'competitive', label: 'Friendly Competition', desc: 'Challenges and leaderboards to drive progress' },
    { id: 'structured', label: 'Clear Structure', desc: 'Detailed plans and milestone tracking' }
  ];

  const updateProfileMutation = useMutation({
    mutationFn: async (data: any) => {
      const response = await fetch('/api/auth/update-profile', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      });
      if (!response.ok) throw new Error('Failed to update profile');
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/auth/me'] });
      triggerHapticFeedback('selection');
      setLocation('/dashboard');
    },
    onError: (error) => {
      console.error('Profile update failed:', error);
      setIsSubmitting(false);
    }
  });

  const handleGoalToggle = (goalId: string) => {
    triggerHapticFeedback('light');
    setSelectedGoals(prev => 
      prev.includes(goalId) 
        ? prev.filter(id => id !== goalId)
        : [...prev, goalId]
    );
  };

  const handleStyleSelect = (styleId: string) => {
    triggerHapticFeedback('light');
    setSelectedStyle(styleId);
  };

  const handleComplete = () => {
    if (selectedGoals.length === 0 || !selectedStyle) return;
    
    setIsSubmitting(true);
    updateProfileMutation.mutate({
      primaryGoals: selectedGoals,
      motivationStyle: selectedStyle,
      hasCompletedOnboarding: true,
      onboardingStep: 9,
      userType: 'individual',
      ageRange: '25-34',
      preferredTime: 'morning',
      availableTimePerDay: 30,
      previousExperience: 'beginner',
      challengeLevel: 'moderate'
    });
  };

  const canProceed = selectedGoals.length > 0 && selectedStyle;

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50/30 via-purple-50/20 to-pink-50/30 p-6">
      <div className="max-w-md mx-auto">
        {/* Progress indicator */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex justify-center mb-6 mt-6"
        >
          <div className="flex space-x-2">
            <div className="w-8 h-2 rounded-full bg-nali-primary shadow-lg" />
            <div className="w-8 h-2 rounded-full bg-nali-primary shadow-lg" />
            <div className="w-8 h-2 rounded-full bg-gray-200" />
          </div>
        </motion.div>

        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center mb-8"
        >
          <h1 className="text-2xl font-bold text-gray-900 mb-2">
            Let's Personalize Your Journey
          </h1>
          <p className="text-gray-600">
            Quick setup to get you started with personalized recommendations
          </p>
        </motion.div>

        {/* Goal Selection */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="mb-8"
        >
          <h2 className="text-lg font-semibold text-gray-900 mb-4">
            What areas do you want to focus on? (Select 1-3)
          </h2>
          <div className="grid grid-cols-2 gap-3">
            {goalOptions.map((goal) => (
              <motion.div
                key={goal.id}
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
              >
                <Card 
                  className={`cursor-pointer transition-all duration-200 ${
                    selectedGoals.includes(goal.id) 
                      ? 'ring-2 ring-nali-primary bg-nali-primary/5' 
                      : 'hover:shadow-md'
                  }`}
                  onClick={() => handleGoalToggle(goal.id)}
                >
                  <CardContent className="p-4 text-center">
                    <goal.icon className="mx-auto mb-2 text-gray-700" size={24} />
                    <p className="text-sm font-medium text-gray-900">{goal.label}</p>
                  </CardContent>
                </Card>
              </motion.div>
            ))}
          </div>
        </motion.div>

        {/* Motivation Style */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="mb-8"
        >
          <h2 className="text-lg font-semibold text-gray-900 mb-4">
            How do you stay motivated?
          </h2>
          <div className="space-y-3">
            {motivationStyles.map((style) => (
              <motion.div
                key={style.id}
                whileHover={{ scale: 1.01 }}
                whileTap={{ scale: 0.99 }}
              >
                <Card 
                  className={`cursor-pointer transition-all duration-200 ${
                    selectedStyle === style.id 
                      ? 'ring-2 ring-nali-primary bg-nali-primary/5' 
                      : 'hover:shadow-md'
                  }`}
                  onClick={() => handleStyleSelect(style.id)}
                >
                  <CardContent className="p-4">
                    <div className="flex items-center justify-between">
                      <div>
                        <h3 className="font-medium text-gray-900">{style.label}</h3>
                        <p className="text-sm text-gray-600">{style.desc}</p>
                      </div>
                      {selectedStyle === style.id && (
                        <motion.div
                          initial={{ scale: 0 }}
                          animate={{ scale: 1 }}
                          className="w-6 h-6 bg-nali-primary rounded-full flex items-center justify-center"
                        >
                          <ArrowRight className="text-white" size={14} />
                        </motion.div>
                      )}
                    </div>
                  </CardContent>
                </Card>
              </motion.div>
            ))}
          </div>
        </motion.div>

        {/* Preview Section */}
        {canProceed && (
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 0.3 }}
            className="mb-8"
          >
            <Card className="bg-gradient-to-r from-nali-primary/10 to-nali-secondary/10 border-nali-primary/20">
              <CardHeader className="pb-3">
                <CardTitle className="text-lg flex items-center">
                  <Sparkles className="mr-2 text-nali-primary" size={20} />
                  Your Personalized Experience
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-gray-600">Focus Areas:</span>
                    <div className="flex gap-1">
                      {selectedGoals.slice(0, 2).map(goal => (
                        <Badge key={goal} variant="secondary" className="text-xs">
                          {goalOptions.find(g => g.id === goal)?.label}
                        </Badge>
                      ))}
                      {selectedGoals.length > 2 && (
                        <Badge variant="secondary" className="text-xs">
                          +{selectedGoals.length - 2} more
                        </Badge>
                      )}
                    </div>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-gray-600">Style:</span>
                    <Badge variant="outline" className="text-xs">
                      {motivationStyles.find(s => s.id === selectedStyle)?.label}
                    </Badge>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-gray-600">First Achievement:</span>
                    <Badge className="text-xs bg-nali-tertiary text-white">
                      +50 XP Ready to Claim!
                    </Badge>
                  </div>
                </div>
              </CardContent>
            </Card>
          </motion.div>
        )}

        {/* Action Buttons */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
          className="space-y-3"
        >
          <Button 
            onClick={handleComplete}
            disabled={!canProceed || isSubmitting}
            className="w-full h-12 text-lg bg-nali-primary text-white hover:bg-nali-primary/90 font-bold shadow-lg transition-all duration-200"
          >
            {isSubmitting ? 'Creating Your Experience...' : 'Start My Journey'}
          </Button>
          
          <Button 
            variant="ghost"
            onClick={() => setLocation('/onboarding/welcome')}
            className="w-full text-gray-600 hover:text-gray-900"
          >
            Need more detailed setup instead?
          </Button>
          
          <p className="text-xs text-gray-500 text-center">
            Don't worry - you can always customize these settings later in your profile
          </p>
        </motion.div>
      </div>
    </div>
  );
}