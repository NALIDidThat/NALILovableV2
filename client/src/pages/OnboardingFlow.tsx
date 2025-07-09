import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useLocation } from 'wouter';
import { useMutation } from '@tanstack/react-query';
import { queryClient } from '@/lib/queryClient';
import { 
  ChevronRight, 
  ChevronLeft,
  Sparkles,
  Target,
  Heart,
  Brain,
  Users,
  Zap,
  Flame,
  Star,
  Trophy,
  Clock,
  Book,
  Dumbbell,
  Paintbrush,
  Building,
  Music,
  Coffee,
  Globe,
  Camera,
  Code
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { Textarea } from '@/components/ui/textarea';
import { Input } from '@/components/ui/input';
import { apiRequest } from '@/lib/queryClient';
import { triggerHapticFeedback } from '@/lib/telegram';

interface OnboardingData {
  personality: string[];
  interests: string[];
  goals: string[];
  timeCommitment: string;
  experience: string;
  motivation: string;
  preferredChallenges: string[];
  customGoal?: string;
}

const PERSONALITY_TRAITS = [
  { id: 'analytical', label: 'Analytical', icon: Brain, color: 'bg-blue-500' },
  { id: 'creative', label: 'Creative', icon: Paintbrush, color: 'bg-purple-500' },
  { id: 'social', label: 'Social', icon: Users, color: 'bg-green-500' },
  { id: 'competitive', label: 'Competitive', icon: Trophy, color: 'bg-red-500' },
  { id: 'adventurous', label: 'Adventurous', icon: Globe, color: 'bg-orange-500' },
  { id: 'methodical', label: 'Methodical', icon: Target, color: 'bg-indigo-500' },
  { id: 'empathetic', label: 'Empathetic', icon: Heart, color: 'bg-pink-500' },
  { id: 'driven', label: 'Driven', icon: Flame, color: 'bg-yellow-500' }
];

const INTEREST_CATEGORIES = [
  { id: 'fitness', label: 'Fitness & Health', icon: Dumbbell, color: 'bg-green-500' },
  { id: 'learning', label: 'Learning & Skills', icon: Book, color: 'bg-blue-500' },
  { id: 'creativity', label: 'Art & Creativity', icon: Paintbrush, color: 'bg-purple-500' },
  { id: 'technology', label: 'Technology', icon: Code, color: 'bg-gray-600' },
  { id: 'business', label: 'Business & Career', icon: Building, color: 'bg-indigo-500' },
  { id: 'music', label: 'Music & Audio', icon: Music, color: 'bg-pink-500' },
  { id: 'lifestyle', label: 'Lifestyle & Habits', icon: Coffee, color: 'bg-orange-500' },
  { id: 'photography', label: 'Photography', icon: Camera, color: 'bg-red-500' }
];

const GOAL_TYPES = [
  { id: 'habit_building', label: 'Build Better Habits', description: 'Daily routines and consistency' },
  { id: 'skill_development', label: 'Learn New Skills', description: 'Acquire knowledge and abilities' },
  { id: 'health_fitness', label: 'Health & Fitness', description: 'Physical and mental wellbeing' },
  { id: 'productivity', label: 'Boost Productivity', description: 'Get more done effectively' },
  { id: 'creativity', label: 'Creative Expression', description: 'Artistic and creative pursuits' },
  { id: 'relationships', label: 'Social Connections', description: 'Build meaningful relationships' }
];

const TIME_COMMITMENTS = [
  { id: '5-15', label: '5-15 minutes', subtitle: 'Quick daily wins' },
  { id: '15-30', label: '15-30 minutes', subtitle: 'Focused sessions' },
  { id: '30-60', label: '30-60 minutes', subtitle: 'Deep work time' },
  { id: '60+', label: '60+ minutes', subtitle: 'Extended practice' }
];

const EXPERIENCE_LEVELS = [
  { id: 'beginner', label: 'Complete Beginner', subtitle: 'New to personal growth' },
  { id: 'some_experience', label: 'Some Experience', subtitle: 'Tried a few things before' },
  { id: 'experienced', label: 'Experienced', subtitle: 'Regular personal development' },
  { id: 'expert', label: 'Expert/Coach', subtitle: 'Help others with growth' }
];

export default function OnboardingFlow() {
  const [, setLocation] = useLocation();
  const [currentStep, setCurrentStep] = useState(0);
  const [data, setData] = useState<OnboardingData>({
    personality: [],
    interests: [],
    goals: [],
    timeCommitment: '',
    experience: '',
    motivation: '',
    preferredChallenges: []
  });

  const userId = localStorage.getItem('nali_user_id');
  const totalSteps = 7;

  const updateOnboardingMutation = useMutation({
    mutationFn: async (onboardingData: OnboardingData) => {
      return await apiRequest('POST', '/api/users/onboarding', {
        userId,
        ...onboardingData
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [`/api/users/${userId}`] });
      setLocation('/dashboard');
    }
  });

  const handleNext = () => {
    triggerHapticFeedback('light');
    if (currentStep < totalSteps - 1) {
      setCurrentStep(currentStep + 1);
    } else {
      handleComplete();
    }
  };

  const handleBack = () => {
    triggerHapticFeedback('light');
    if (currentStep > 0) {
      setCurrentStep(currentStep - 1);
    }
  };

  const handleComplete = () => {
    triggerHapticFeedback('success');
    updateOnboardingMutation.mutate(data);
  };

  const toggleSelection = (category: keyof OnboardingData, value: string) => {
    triggerHapticFeedback('light');
    setData(prev => {
      const currentArray = prev[category] as string[];
      const isSelected = currentArray.includes(value);
      
      return {
        ...prev,
        [category]: isSelected 
          ? currentArray.filter(item => item !== value)
          : [...currentArray, value]
      };
    });
  };

  const setSingleValue = (category: keyof OnboardingData, value: string) => {
    triggerHapticFeedback('light');
    setData(prev => ({ ...prev, [category]: value }));
  };

  const renderStep = () => {
    switch (currentStep) {
      case 0:
        return (
          <div className="space-y-6">
            <div className="text-center mb-8">
              <div className="w-16 h-16 bg-gradient-to-r from-[#f20789] to-pink-600 rounded-full flex items-center justify-center mx-auto mb-4">
                <Sparkles className="w-8 h-8 text-white" />
              </div>
              <h2 className="text-2xl font-bold text-gray-900 mb-2">Welcome to NALI!</h2>
              <p className="text-gray-600">Let's personalize your growth journey in just a few steps</p>
            </div>
            
            <div className="grid grid-cols-1 gap-4">
              <div className="p-4 bg-gradient-to-r from-[#f20789]/10 to-pink-100 rounded-xl">
                <div className="flex items-center space-x-3">
                  <Target className="w-6 h-6 text-[#f20789]" />
                  <div>
                    <h3 className="font-semibold text-gray-900">Personalized Challenges</h3>
                    <p className="text-sm text-gray-600">Get activities tailored to your interests</p>
                  </div>
                </div>
              </div>
              
              <div className="p-4 bg-gradient-to-r from-blue-50 to-blue-100 rounded-xl">
                <div className="flex items-center space-x-3">
                  <Users className="w-6 h-6 text-blue-600" />
                  <div>
                    <h3 className="font-semibold text-gray-900">Smart Partnerships</h3>
                    <p className="text-sm text-gray-600">Connect with compatible accountability partners</p>
                  </div>
                </div>
              </div>
              
              <div className="p-4 bg-gradient-to-r from-green-50 to-green-100 rounded-xl">
                <div className="flex items-center space-x-3">
                  <Zap className="w-6 h-6 text-green-600" />
                  <div>
                    <h3 className="font-semibold text-gray-900">XP & Progress</h3>
                    <p className="text-sm text-gray-600">Earn rewards that match your goals</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        );

      case 1:
        return (
          <div className="space-y-6">
            <div className="text-center mb-6">
              <h2 className="text-2xl font-bold text-gray-900 mb-2">What's Your Personality?</h2>
              <p className="text-gray-600">Select traits that describe you (choose 2-4)</p>
            </div>
            
            <div className="grid grid-cols-2 gap-3">
              {PERSONALITY_TRAITS.map((trait) => {
                const Icon = trait.icon;
                const isSelected = data.personality.includes(trait.id);
                
                return (
                  <motion.div
                    key={trait.id}
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                    className={`p-4 rounded-xl cursor-pointer transition-all ${
                      isSelected 
                        ? 'bg-[#f20789] text-white shadow-lg' 
                        : 'bg-gray-50 hover:bg-gray-100'
                    }`}
                    onClick={() => toggleSelection('personality', trait.id)}
                  >
                    <div className="text-center">
                      <div className={`w-8 h-8 rounded-full flex items-center justify-center mx-auto mb-2 ${
                        isSelected ? 'bg-white/20' : trait.color
                      }`}>
                        <Icon className={`w-4 h-4 ${isSelected ? 'text-white' : 'text-white'}`} />
                      </div>
                      <div className="font-medium text-sm">{trait.label}</div>
                    </div>
                  </motion.div>
                );
              })}
            </div>
          </div>
        );

      case 2:
        return (
          <div className="space-y-6">
            <div className="text-center mb-6">
              <h2 className="text-2xl font-bold text-gray-900 mb-2">Your Interests</h2>
              <p className="text-gray-600">What areas excite you most? (select any)</p>
            </div>
            
            <div className="grid grid-cols-2 gap-3">
              {INTEREST_CATEGORIES.map((interest) => {
                const Icon = interest.icon;
                const isSelected = data.interests.includes(interest.id);
                
                return (
                  <motion.div
                    key={interest.id}
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                    className={`p-4 rounded-xl cursor-pointer transition-all ${
                      isSelected 
                        ? 'bg-[#f20789] text-white shadow-lg' 
                        : 'bg-gray-50 hover:bg-gray-100'
                    }`}
                    onClick={() => toggleSelection('interests', interest.id)}
                  >
                    <div className="text-center">
                      <div className={`w-8 h-8 rounded-full flex items-center justify-center mx-auto mb-2 ${
                        isSelected ? 'bg-white/20' : interest.color
                      }`}>
                        <Icon className={`w-4 h-4 text-white`} />
                      </div>
                      <div className="font-medium text-sm">{interest.label}</div>
                    </div>
                  </motion.div>
                );
              })}
            </div>
          </div>
        );

      case 3:
        return (
          <div className="space-y-6">
            <div className="text-center mb-6">
              <h2 className="text-2xl font-bold text-gray-900 mb-2">Growth Goals</h2>
              <p className="text-gray-600">What do you want to achieve?</p>
            </div>
            
            <div className="space-y-3">
              {GOAL_TYPES.map((goal) => {
                const isSelected = data.goals.includes(goal.id);
                
                return (
                  <motion.div
                    key={goal.id}
                    whileHover={{ scale: 1.01 }}
                    whileTap={{ scale: 0.99 }}
                    className={`p-4 rounded-xl cursor-pointer transition-all ${
                      isSelected 
                        ? 'bg-[#f20789] text-white shadow-lg' 
                        : 'bg-gray-50 hover:bg-gray-100'
                    }`}
                    onClick={() => toggleSelection('goals', goal.id)}
                  >
                    <div className="flex items-center space-x-3">
                      <div className={`w-3 h-3 rounded-full ${
                        isSelected ? 'bg-white' : 'bg-[#f20789]'
                      }`} />
                      <div>
                        <div className="font-medium">{goal.label}</div>
                        <div className={`text-sm ${isSelected ? 'text-white/80' : 'text-gray-500'}`}>
                          {goal.description}
                        </div>
                      </div>
                    </div>
                  </motion.div>
                );
              })}
            </div>

            <div className="mt-6">
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Custom Goal (Optional)
              </label>
              <Textarea
                placeholder="Describe any specific goal you have in mind..."
                value={data.customGoal || ''}
                onChange={(e) => setData(prev => ({ ...prev, customGoal: e.target.value }))}
                className="bg-white"
              />
            </div>
          </div>
        );

      case 4:
        return (
          <div className="space-y-6">
            <div className="text-center mb-6">
              <h2 className="text-2xl font-bold text-gray-900 mb-2">Time Commitment</h2>
              <p className="text-gray-600">How much time can you dedicate daily?</p>
            </div>
            
            <div className="space-y-3">
              {TIME_COMMITMENTS.map((time) => {
                const isSelected = data.timeCommitment === time.id;
                
                return (
                  <motion.div
                    key={time.id}
                    whileHover={{ scale: 1.01 }}
                    whileTap={{ scale: 0.99 }}
                    className={`p-4 rounded-xl cursor-pointer transition-all ${
                      isSelected 
                        ? 'bg-[#f20789] text-white shadow-lg' 
                        : 'bg-gray-50 hover:bg-gray-100'
                    }`}
                    onClick={() => setSingleValue('timeCommitment', time.id)}
                  >
                    <div className="flex items-center justify-between">
                      <div>
                        <div className="font-medium">{time.label}</div>
                        <div className={`text-sm ${isSelected ? 'text-white/80' : 'text-gray-500'}`}>
                          {time.subtitle}
                        </div>
                      </div>
                      <Clock className={`w-5 h-5 ${isSelected ? 'text-white' : 'text-gray-400'}`} />
                    </div>
                  </motion.div>
                );
              })}
            </div>
          </div>
        );

      case 5:
        return (
          <div className="space-y-6">
            <div className="text-center mb-6">
              <h2 className="text-2xl font-bold text-gray-900 mb-2">Experience Level</h2>
              <p className="text-gray-600">How familiar are you with personal development?</p>
            </div>
            
            <div className="space-y-3">
              {EXPERIENCE_LEVELS.map((level) => {
                const isSelected = data.experience === level.id;
                
                return (
                  <motion.div
                    key={level.id}
                    whileHover={{ scale: 1.01 }}
                    whileTap={{ scale: 0.99 }}
                    className={`p-4 rounded-xl cursor-pointer transition-all ${
                      isSelected 
                        ? 'bg-[#f20789] text-white shadow-lg' 
                        : 'bg-gray-50 hover:bg-gray-100'
                    }`}
                    onClick={() => setSingleValue('experience', level.id)}
                  >
                    <div className="flex items-center justify-between">
                      <div>
                        <div className="font-medium">{level.label}</div>
                        <div className={`text-sm ${isSelected ? 'text-white/80' : 'text-gray-500'}`}>
                          {level.subtitle}
                        </div>
                      </div>
                      <Star className={`w-5 h-5 ${isSelected ? 'text-white' : 'text-gray-400'}`} />
                    </div>
                  </motion.div>
                );
              })}
            </div>
          </div>
        );

      case 6:
        return (
          <div className="space-y-6">
            <div className="text-center mb-6">
              <h2 className="text-2xl font-bold text-gray-900 mb-2">What Motivates You?</h2>
              <p className="text-gray-600">Tell us what drives you to grow</p>
            </div>
            
            <Textarea
              placeholder="Share what motivates you to pursue personal growth..."
              value={data.motivation}
              onChange={(e) => setSingleValue('motivation', e.target.value)}
              className="bg-white min-h-[120px]"
            />

            <div className="bg-gradient-to-r from-[#f20789]/10 to-pink-100 rounded-xl p-4">
              <h3 className="font-semibold text-gray-900 mb-2">Almost Done! 🎉</h3>
              <p className="text-sm text-gray-600">
                We're creating your personalized experience based on your preferences. 
                You'll get tailored challenges that match your personality and goals.
              </p>
            </div>
          </div>
        );

      default:
        return null;
    }
  };

  const canProceed = () => {
    switch (currentStep) {
      case 0: return true;
      case 1: return data.personality.length >= 2;
      case 2: return data.interests.length >= 1;
      case 3: return data.goals.length >= 1;
      case 4: return data.timeCommitment !== '';
      case 5: return data.experience !== '';
      case 6: return data.motivation.trim().length > 0;
      default: return false;
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center p-4">
      <Card className="w-full max-w-md shadow-xl">
        <CardHeader className="text-center">
          <div className="flex items-center justify-between mb-4">
            <Button
              variant="ghost"
              size="sm"
              onClick={handleBack}
              disabled={currentStep === 0}
              className="p-2"
            >
              <ChevronLeft className="w-4 h-4" />
            </Button>
            
            <div className="text-sm text-gray-500">
              {currentStep + 1} of {totalSteps}
            </div>
            
            <div className="w-8 h-8" /> {/* Spacer */}
          </div>
          
          <Progress 
            value={((currentStep + 1) / totalSteps) * 100} 
            className="h-2 mb-4" 
          />
        </CardHeader>
        
        <CardContent className="px-6 pb-6">
          <AnimatePresence mode="wait">
            <motion.div
              key={currentStep}
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              transition={{ duration: 0.3 }}
            >
              {renderStep()}
            </motion.div>
          </AnimatePresence>
          
          <div className="mt-8 flex gap-3">
            <Button
              onClick={currentStep === totalSteps - 1 ? handleComplete : handleNext}
              disabled={!canProceed() || updateOnboardingMutation.isPending}
              className="w-full bg-[#f20789] hover:bg-[#f20789]/90 text-white py-3 rounded-xl"
            >
              {updateOnboardingMutation.isPending ? (
                <div className="flex items-center space-x-2">
                  <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                  <span>Setting up...</span>
                </div>
              ) : currentStep === totalSteps - 1 ? (
                "Complete Setup"
              ) : (
                <div className="flex items-center space-x-2">
                  <span>Continue</span>
                  <ChevronRight className="w-4 h-4" />
                </div>
              )}
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}