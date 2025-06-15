import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useLocation } from "wouter";
import { useMutation } from "@tanstack/react-query";
import { 
  ArrowRight, ArrowLeft, User, MapPin, Calendar, Clock, Target, 
  Brain, Heart, Users, Zap, BookOpen, Briefcase, Home, Gamepad2,
  Music, Camera, Dumbbell, Coffee, Smartphone, Car
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";

interface OnboardingData {
  // Personal Info
  fullName: string;
  age: string;
  location: string;
  occupation: string;
  
  // Learning Preferences
  learningStyle: string;
  preferredTime: string;
  motivationFactors: string[];
  
  // Interests & Goals
  interests: string[];
  primaryGoal: string;
  timeCommitment: string;
  
  // Behavioral Traits
  personalityType: string;
  socialPreference: string;
  challengeLevel: string;
  reminderFrequency: string;
}

const interestOptions = [
  { id: 'technology', label: 'Technology', icon: <Smartphone size={20} />, color: 'bg-blue-100 text-blue-700' },
  { id: 'business', label: 'Business', icon: <Briefcase size={20} />, color: 'bg-green-100 text-green-700' },
  { id: 'health', label: 'Health & Fitness', icon: <Dumbbell size={20} />, color: 'bg-red-100 text-red-700' },
  { id: 'creativity', label: 'Arts & Creativity', icon: <Camera size={20} />, color: 'bg-purple-100 text-purple-700' },
  { id: 'music', label: 'Music', icon: <Music size={20} />, color: 'bg-pink-100 text-pink-700' },
  { id: 'education', label: 'Education', icon: <BookOpen size={20} />, color: 'bg-indigo-100 text-indigo-700' },
  { id: 'community', label: 'Community Service', icon: <Users size={20} />, color: 'bg-orange-100 text-orange-700' },
  { id: 'lifestyle', label: 'Lifestyle', icon: <Coffee size={20} />, color: 'bg-amber-100 text-amber-700' },
  { id: 'gaming', label: 'Gaming', icon: <Gamepad2 size={20} />, color: 'bg-cyan-100 text-cyan-700' },
  { id: 'travel', label: 'Travel', icon: <Car size={20} />, color: 'bg-emerald-100 text-emerald-700' },
];

const motivationOptions = [
  { id: 'achievement', label: 'Personal Achievement', icon: <Target size={20} /> },
  { id: 'community', label: 'Community Impact', icon: <Users size={20} /> },
  { id: 'growth', label: 'Skill Development', icon: <Brain size={20} /> },
  { id: 'recognition', label: 'Recognition & Rewards', icon: <Zap size={20} /> },
  { id: 'wellness', label: 'Personal Wellbeing', icon: <Heart size={20} /> },
];

export default function OnboardingFlow() {
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const [currentStep, setCurrentStep] = useState(1);
  const [data, setData] = useState<OnboardingData>({
    fullName: '',
    age: '',
    location: '',
    occupation: '',
    learningStyle: '',
    preferredTime: '',
    motivationFactors: [],
    interests: [],
    primaryGoal: '',
    timeCommitment: '',
    personalityType: '',
    socialPreference: '',
    challengeLevel: '',
    reminderFrequency: '',
  });

  const totalSteps = 5;
  const userId = localStorage.getItem('nali_user_id');

  const completeOnboardingMutation = useMutation({
    mutationFn: async (onboardingData: OnboardingData) => {
      return await apiRequest('PUT', `/api/users/${userId}`, {
        fullName: onboardingData.fullName,
        age: parseInt(onboardingData.age),
        location: onboardingData.location,
        occupation: onboardingData.occupation,
        interests: JSON.stringify(onboardingData.interests),
        learningStyle: onboardingData.learningStyle,
        preferredTime: onboardingData.preferredTime,
        motivationFactors: JSON.stringify(onboardingData.motivationFactors),
        primaryGoal: onboardingData.primaryGoal,
        timeCommitment: onboardingData.timeCommitment,
        personalityType: onboardingData.personalityType,
        socialPreference: onboardingData.socialPreference,
        challengeLevel: onboardingData.challengeLevel,
        reminderFrequency: onboardingData.reminderFrequency,
        onboardingComplete: true,
      });
    },
    onSuccess: () => {
      toast({
        title: "Welcome to NALI!",
        description: "Your personalized profile is ready. Let's start your journey!",
      });
      setLocation('/');
    },
    onError: () => {
      toast({
        title: "Setup Failed",
        description: "Please try again or contact support.",
        variant: "destructive",
      });
    },
  });

  const updateData = (updates: Partial<OnboardingData>) => {
    setData(prev => ({ ...prev, ...updates }));
  };

  const toggleInterest = (interestId: string) => {
    updateData({
      interests: data.interests.includes(interestId)
        ? data.interests.filter(id => id !== interestId)
        : [...data.interests, interestId]
    });
  };

  const toggleMotivation = (motivationId: string) => {
    updateData({
      motivationFactors: data.motivationFactors.includes(motivationId)
        ? data.motivationFactors.filter(id => id !== motivationId)
        : [...data.motivationFactors, motivationId]
    });
  };

  const nextStep = () => {
    if (currentStep < totalSteps) {
      setCurrentStep(prev => prev + 1);
    } else {
      completeOnboardingMutation.mutate(data);
    }
  };

  const prevStep = () => {
    if (currentStep > 1) {
      setCurrentStep(prev => prev - 1);
    }
  };

  const canProceed = () => {
    switch (currentStep) {
      case 1:
        return data.fullName && data.age && data.location;
      case 2:
        return data.interests.length >= 3;
      case 3:
        return data.learningStyle && data.preferredTime && data.motivationFactors.length >= 2;
      case 4:
        return data.primaryGoal && data.timeCommitment;
      case 5:
        return data.personalityType && data.socialPreference && data.challengeLevel;
      default:
        return false;
    }
  };

  const renderStep = () => {
    switch (currentStep) {
      case 1:
        return (
          <div className="space-y-6">
            <div className="text-center mb-8">
              <div className="w-20 h-20 bg-[#FF0099] rounded-full flex items-center justify-center mx-auto mb-4">
                <User className="h-10 w-10 text-white" />
              </div>
              <h2 className="text-2xl font-bold text-gray-900 mb-2">Tell us about yourself</h2>
              <p className="text-gray-600">Help us personalize your NALI experience</p>
            </div>

            <div className="space-y-4">
              <div>
                <Label htmlFor="fullName">Full Name</Label>
                <Input
                  id="fullName"
                  value={data.fullName}
                  onChange={(e) => updateData({ fullName: e.target.value })}
                  placeholder="Enter your full name"
                  className="mt-1"
                />
              </div>

              <div>
                <Label htmlFor="age">Age</Label>
                <Input
                  id="age"
                  type="number"
                  value={data.age}
                  onChange={(e) => updateData({ age: e.target.value })}
                  placeholder="Enter your age"
                  className="mt-1"
                />
              </div>

              <div>
                <Label htmlFor="location">Location</Label>
                <Input
                  id="location"
                  value={data.location}
                  onChange={(e) => updateData({ location: e.target.value })}
                  placeholder="City, Country"
                  className="mt-1"
                />
              </div>

              <div>
                <Label htmlFor="occupation">Occupation (Optional)</Label>
                <Input
                  id="occupation"
                  value={data.occupation}
                  onChange={(e) => updateData({ occupation: e.target.value })}
                  placeholder="What do you do for work?"
                  className="mt-1"
                />
              </div>
            </div>
          </div>
        );

      case 2:
        return (
          <div className="space-y-6">
            <div className="text-center mb-8">
              <div className="w-20 h-20 bg-[#FF0099] rounded-full flex items-center justify-center mx-auto mb-4">
                <Heart className="h-10 w-10 text-white" />
              </div>
              <h2 className="text-2xl font-bold text-gray-900 mb-2">What interests you?</h2>
              <p className="text-gray-600">Select at least 3 areas you'd like to focus on</p>
            </div>

            <div className="grid grid-cols-2 gap-3">
              {interestOptions.map((interest) => (
                <Card
                  key={interest.id}
                  className={`cursor-pointer transition-all duration-200 ${
                    data.interests.includes(interest.id)
                      ? 'ring-2 ring-[#FF0099] shadow-md'
                      : 'hover:shadow-md'
                  }`}
                  onClick={() => toggleInterest(interest.id)}
                >
                  <CardContent className="p-4 text-center">
                    <div className={`w-12 h-12 rounded-full flex items-center justify-center mx-auto mb-2 ${interest.color}`}>
                      {interest.icon}
                    </div>
                    <p className="text-sm font-medium text-gray-900">{interest.label}</p>
                    {data.interests.includes(interest.id) && (
                      <Badge className="mt-2 bg-[#FF0099]">Selected</Badge>
                    )}
                  </CardContent>
                </Card>
              ))}
            </div>

            <div className="text-center">
              <p className="text-sm text-gray-500">
                Selected: {data.interests.length}/3+ interests
              </p>
            </div>
          </div>
        );

      case 3:
        return (
          <div className="space-y-6">
            <div className="text-center mb-8">
              <div className="w-20 h-20 bg-[#FF0099] rounded-full flex items-center justify-center mx-auto mb-4">
                <Brain className="h-10 w-10 text-white" />
              </div>
              <h2 className="text-2xl font-bold text-gray-900 mb-2">Learning Preferences</h2>
              <p className="text-gray-600">Help us understand how you learn best</p>
            </div>

            <div className="space-y-6">
              <div>
                <Label className="text-base font-medium">How do you prefer to learn?</Label>
                <div className="grid grid-cols-1 gap-2 mt-3">
                  {[
                    { id: 'visual', label: 'Visual (videos, diagrams, images)' },
                    { id: 'auditory', label: 'Auditory (podcasts, discussions)' },
                    { id: 'kinesthetic', label: 'Hands-on (practice, experiments)' },
                    { id: 'reading', label: 'Reading & Writing' },
                  ].map((style) => (
                    <Card
                      key={style.id}
                      className={`cursor-pointer transition-all ${
                        data.learningStyle === style.id ? 'ring-2 ring-[#FF0099]' : ''
                      }`}
                      onClick={() => updateData({ learningStyle: style.id })}
                    >
                      <CardContent className="p-3">
                        <p className="text-sm">{style.label}</p>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              </div>

              <div>
                <Label className="text-base font-medium">Best time for activities?</Label>
                <div className="grid grid-cols-2 gap-2 mt-3">
                  {[
                    { id: 'morning', label: 'Morning (6-12 PM)' },
                    { id: 'afternoon', label: 'Afternoon (12-6 PM)' },
                    { id: 'evening', label: 'Evening (6-10 PM)' },
                    { id: 'flexible', label: 'Flexible' },
                  ].map((time) => (
                    <Card
                      key={time.id}
                      className={`cursor-pointer transition-all ${
                        data.preferredTime === time.id ? 'ring-2 ring-[#FF0099]' : ''
                      }`}
                      onClick={() => updateData({ preferredTime: time.id })}
                    >
                      <CardContent className="p-3 text-center">
                        <p className="text-sm">{time.label}</p>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              </div>

              <div>
                <Label className="text-base font-medium">What motivates you? (Select 2+)</Label>
                <div className="grid grid-cols-1 gap-2 mt-3">
                  {motivationOptions.map((motivation) => (
                    <Card
                      key={motivation.id}
                      className={`cursor-pointer transition-all ${
                        data.motivationFactors.includes(motivation.id) ? 'ring-2 ring-[#FF0099]' : ''
                      }`}
                      onClick={() => toggleMotivation(motivation.id)}
                    >
                      <CardContent className="p-3">
                        <div className="flex items-center space-x-3">
                          {motivation.icon}
                          <p className="text-sm">{motivation.label}</p>
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              </div>
            </div>
          </div>
        );

      case 4:
        return (
          <div className="space-y-6">
            <div className="text-center mb-8">
              <div className="w-20 h-20 bg-[#FF0099] rounded-full flex items-center justify-center mx-auto mb-4">
                <Target className="h-10 w-10 text-white" />
              </div>
              <h2 className="text-2xl font-bold text-gray-900 mb-2">Goals & Commitment</h2>
              <p className="text-gray-600">What are you hoping to achieve?</p>
            </div>

            <div className="space-y-6">
              <div>
                <Label className="text-base font-medium">Primary Goal</Label>
                <div className="grid grid-cols-1 gap-2 mt-3">
                  {[
                    { id: 'skill', label: 'Learn new skills for career growth' },
                    { id: 'habit', label: 'Build better daily habits' },
                    { id: 'health', label: 'Improve physical or mental health' },
                    { id: 'creative', label: 'Explore creative pursuits' },
                    { id: 'social', label: 'Connect with like-minded people' },
                    { id: 'personal', label: 'Personal development & growth' },
                  ].map((goal) => (
                    <Card
                      key={goal.id}
                      className={`cursor-pointer transition-all ${
                        data.primaryGoal === goal.id ? 'ring-2 ring-[#FF0099]' : ''
                      }`}
                      onClick={() => updateData({ primaryGoal: goal.id })}
                    >
                      <CardContent className="p-3">
                        <p className="text-sm">{goal.label}</p>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              </div>

              <div>
                <Label className="text-base font-medium">Time Commitment</Label>
                <div className="grid grid-cols-2 gap-2 mt-3">
                  {[
                    { id: '15min', label: '15 min/day' },
                    { id: '30min', label: '30 min/day' },
                    { id: '1hour', label: '1 hour/day' },
                    { id: 'flexible', label: 'Flexible schedule' },
                  ].map((time) => (
                    <Card
                      key={time.id}
                      className={`cursor-pointer transition-all ${
                        data.timeCommitment === time.id ? 'ring-2 ring-[#FF0099]' : ''
                      }`}
                      onClick={() => updateData({ timeCommitment: time.id })}
                    >
                      <CardContent className="p-3 text-center">
                        <Clock className="h-4 w-4 mx-auto mb-1" />
                        <p className="text-sm">{time.label}</p>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              </div>
            </div>
          </div>
        );

      case 5:
        return (
          <div className="space-y-6">
            <div className="text-center mb-8">
              <div className="w-20 h-20 bg-[#FF0099] rounded-full flex items-center justify-center mx-auto mb-4">
                <Zap className="h-10 w-10 text-white" />
              </div>
              <h2 className="text-2xl font-bold text-gray-900 mb-2">Final Touches</h2>
              <p className="text-gray-600">Help us personalize your experience</p>
            </div>

            <div className="space-y-6">
              <div>
                <Label className="text-base font-medium">How would you describe yourself?</Label>
                <div className="grid grid-cols-2 gap-2 mt-3">
                  {[
                    { id: 'introverted', label: 'Introverted' },
                    { id: 'extroverted', label: 'Extroverted' },
                    { id: 'analytical', label: 'Analytical' },
                    { id: 'creative', label: 'Creative' },
                  ].map((type) => (
                    <Card
                      key={type.id}
                      className={`cursor-pointer transition-all ${
                        data.personalityType === type.id ? 'ring-2 ring-[#FF0099]' : ''
                      }`}
                      onClick={() => updateData({ personalityType: type.id })}
                    >
                      <CardContent className="p-3 text-center">
                        <p className="text-sm">{type.label}</p>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              </div>

              <div>
                <Label className="text-base font-medium">Social Preference</Label>
                <div className="grid grid-cols-1 gap-2 mt-3">
                  {[
                    { id: 'solo', label: 'I prefer working alone' },
                    { id: 'partner', label: 'I like having an accountability partner' },
                    { id: 'group', label: 'I thrive in group settings' },
                    { id: 'mixed', label: 'I enjoy a mix of solo and social activities' },
                  ].map((pref) => (
                    <Card
                      key={pref.id}
                      className={`cursor-pointer transition-all ${
                        data.socialPreference === pref.id ? 'ring-2 ring-[#FF0099]' : ''
                      }`}
                      onClick={() => updateData({ socialPreference: pref.id })}
                    >
                      <CardContent className="p-3">
                        <p className="text-sm">{pref.label}</p>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              </div>

              <div>
                <Label className="text-base font-medium">Challenge Level</Label>
                <div className="grid grid-cols-3 gap-2 mt-3">
                  {[
                    { id: 'easy', label: 'Gentle & Easy' },
                    { id: 'moderate', label: 'Moderately Challenging' },
                    { id: 'intense', label: 'Push My Limits' },
                  ].map((level) => (
                    <Card
                      key={level.id}
                      className={`cursor-pointer transition-all ${
                        data.challengeLevel === level.id ? 'ring-2 ring-[#FF0099]' : ''
                      }`}
                      onClick={() => updateData({ challengeLevel: level.id })}
                    >
                      <CardContent className="p-3 text-center">
                        <p className="text-xs">{level.label}</p>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              </div>
            </div>
          </div>
        );

      default:
        return null;
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-pink-50 to-purple-50">
      <div className="max-w-md mx-auto p-6">
        {/* Progress Bar */}
        <div className="mb-8">
          <div className="flex justify-between text-sm text-gray-600 mb-2">
            <span>Step {currentStep} of {totalSteps}</span>
            <span>{Math.round((currentStep / totalSteps) * 100)}%</span>
          </div>
          <div className="w-full bg-gray-200 rounded-full h-2">
            <div
              className="bg-[#FF0099] h-2 rounded-full transition-all duration-300"
              style={{ width: `${(currentStep / totalSteps) * 100}%` }}
            />
          </div>
        </div>

        {/* Step Content */}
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

        {/* Navigation Buttons */}
        <div className="flex justify-between mt-8">
          <Button
            variant="outline"
            onClick={prevStep}
            disabled={currentStep === 1}
            className="flex items-center space-x-2"
          >
            <ArrowLeft size={16} />
            <span>Back</span>
          </Button>

          <Button
            onClick={nextStep}
            disabled={!canProceed() || completeOnboardingMutation.isPending}
            className="bg-[#FF0099] hover:bg-[#FF0099]/90 flex items-center space-x-2"
          >
            {completeOnboardingMutation.isPending ? (
              <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white" />
            ) : (
              <>
                <span>{currentStep === totalSteps ? 'Complete Setup' : 'Next'}</span>
                <ArrowRight size={16} />
              </>
            )}
          </Button>
        </div>
      </div>
    </div>
  );
}