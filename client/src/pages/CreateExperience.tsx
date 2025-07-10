import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { 
  ArrowRight, 
  ArrowLeft, 
  Plus, 
  Trash2, 
  Users, 
  Lock, 
  Rocket, 
  Edit3,
  Sparkles,
  Target,
  Trophy,
  Zap,
  CheckCircle2,
  Sprout,
  TreePine,
  Flame
} from 'lucide-react';
import { useLocation } from 'wouter';
import { useToast } from '@/hooks/use-toast';
import { triggerHapticFeedback } from '@/lib/telegram';

interface Milestone {
  id: string;
  title: string;
  description: string;
  xpReward: number;
}

interface ExperienceData {
  title: string;
  description: string;
  milestones: Milestone[];
  difficulty: 'easy' | 'medium' | 'growth' | 'heroic';
  totalXP: number;
  isPrivate: boolean;
  shareWith: string[];
}

const difficultyOptions = [
  { id: 'easy', label: 'Easy', icon: Sprout, xp: 25, color: 'bg-green-100 text-green-700', description: 'Light challenge, perfect for beginners' },
  { id: 'medium', label: 'Medium', icon: Target, xp: 50, color: 'bg-blue-100 text-blue-700', description: 'Moderate effort required' },
  { id: 'growth', label: 'Growth', icon: TreePine, xp: 100, color: 'bg-purple-100 text-purple-700', description: 'Significant development opportunity' },
  { id: 'heroic', label: 'Heroic', icon: Flame, xp: 150, color: 'bg-red-100 text-red-700', description: 'Maximum challenge for champions' }
];

export default function CreateExperience() {
  const [currentStep, setCurrentStep] = useState(1);
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  
  const [experienceData, setExperienceData] = useState<ExperienceData>({
    title: '',
    description: '',
    milestones: [],
    difficulty: 'medium',
    totalXP: 50,
    isPrivate: true,
    shareWith: []
  });

  const totalSteps = 6;

  const nextStep = () => {
    if (currentStep < totalSteps) {
      triggerHapticFeedback('light');
      setCurrentStep(currentStep + 1);
    }
  };

  const prevStep = () => {
    if (currentStep > 1) {
      triggerHapticFeedback('light');
      setCurrentStep(currentStep - 1);
    }
  };

  const addMilestone = () => {
    const newMilestone: Milestone = {
      id: Date.now().toString(),
      title: '',
      description: '',
      xpReward: 10
    };
    setExperienceData(prev => ({
      ...prev,
      milestones: [...prev.milestones, newMilestone]
    }));
    triggerHapticFeedback('medium');
  };

  const updateMilestone = (id: string, field: keyof Milestone, value: string | number) => {
    setExperienceData(prev => ({
      ...prev,
      milestones: prev.milestones.map(milestone => 
        milestone.id === id ? { ...milestone, [field]: value } : milestone
      )
    }));
  };

  const removeMilestone = (id: string) => {
    setExperienceData(prev => ({
      ...prev,
      milestones: prev.milestones.filter(milestone => milestone.id !== id)
    }));
    triggerHapticFeedback('medium');
  };

  const handleLaunch = async () => {
    try {
      const userId = localStorage.getItem('currentUserId') || localStorage.getItem('nali_user_id');
      if (!userId) {
        toast({
          title: "Authentication Required",
          description: "Please log in to create experiences.",
          variant: "destructive"
        });
        return;
      }

      const response = await fetch('/api/activity-hub/create', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          title: experienceData.title,
          description: experienceData.description,
          activityType: 'experience',
          focusArea: 'personal',
          difficulty: experienceData.difficulty,
          estimatedDuration: 7,
          milestones: experienceData.milestones.map(m => m.title).filter(Boolean),
          userId,
          totalXP: experienceData.totalXP,
          isPrivate: experienceData.isPrivate
        })
      });

      const result = await response.json();

      if (result.success) {
        triggerHapticFeedback('heavy');
        setCurrentStep(totalSteps + 1); // Success screen
      } else {
        throw new Error(result.error || 'Failed to create experience');
      }
    } catch (error) {
      console.error('Create experience error:', error);
      toast({
        title: "Creation Failed",
        description: "Unable to create experience. Please try again.",
        variant: "destructive"
      });
    }
  };

  const canProceed = () => {
    switch (currentStep) {
      case 1: return experienceData.title.trim().length > 0;
      case 2: return experienceData.description.trim().length > 0;
      case 3: return experienceData.milestones.length > 0 && experienceData.milestones.every(m => m.title.trim().length > 0);
      case 4: return true;
      case 5: return true;
      case 6: return true;
      default: return false;
    }
  };

  const renderStep = () => {
    switch (currentStep) {
      case 1:
        return (
          <motion.div
            initial={{ opacity: 0, x: 50 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -50 }}
            className="space-y-6"
          >
            <div className="text-center space-y-3">
              <div className="w-16 h-16 mx-auto rounded-full bg-gradient-to-r from-[#f20789] to-pink-600 flex items-center justify-center">
                <Sparkles className="w-8 h-8 text-white" />
              </div>
              <h2 className="text-2xl font-bold text-gray-900">Name Your Experience</h2>
              <p className="text-gray-600">What's the title of your new journey, task, or activity?</p>
            </div>
            
            <div className="space-y-4">
              <Input
                placeholder="Enter your experience title"
                value={experienceData.title}
                onChange={(e) => setExperienceData(prev => ({ ...prev, title: e.target.value }))}
                maxLength={60}
                className="bg-white text-center text-lg font-medium"
                autoFocus
              />
              <div className="text-center text-sm text-gray-500">
                {experienceData.title.length}/60 characters
              </div>
            </div>
          </motion.div>
        );

      case 2:
        return (
          <motion.div
            initial={{ opacity: 0, x: 50 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -50 }}
            className="space-y-6"
          >
            <div className="text-center space-y-3">
              <div className="w-16 h-16 mx-auto rounded-full bg-gradient-to-r from-blue-500 to-blue-600 flex items-center justify-center">
                <Edit3 className="w-8 h-8 text-white" />
              </div>
              <h2 className="text-2xl font-bold text-gray-900">Describe It</h2>
              <p className="text-gray-600">Tell us more. What's it about? What's your intention?</p>
            </div>
            
            <div className="space-y-4">
              <Textarea
                placeholder="Describe your experience in 1-3 sentences..."
                value={experienceData.description}
                onChange={(e) => setExperienceData(prev => ({ ...prev, description: e.target.value }))}
                className="bg-white min-h-[120px] text-center"
                autoFocus
              />
              <div className="text-center text-sm text-gray-500">
                💡 Tip: Keep it clear and inspiring - this helps others understand your journey
              </div>
            </div>
          </motion.div>
        );

      case 3:
        return (
          <motion.div
            initial={{ opacity: 0, x: 50 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -50 }}
            className="space-y-6"
          >
            <div className="text-center space-y-3">
              <div className="w-16 h-16 mx-auto rounded-full bg-gradient-to-r from-purple-500 to-purple-600 flex items-center justify-center">
                <Target className="w-8 h-8 text-white" />
              </div>
              <h2 className="text-2xl font-bold text-gray-900">Add Milestones</h2>
              <p className="text-gray-600">Break it down. Add up to 5 milestones.</p>
            </div>
            
            <div className="space-y-4">
              {experienceData.milestones.map((milestone, index) => (
                <motion.div
                  key={milestone.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="bg-gray-50 rounded-xl p-4 space-y-3"
                >
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-medium text-gray-700">Milestone {index + 1}</span>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => removeMilestone(milestone.id)}
                      className="text-red-500 hover:text-red-700 p-1"
                    >
                      <Trash2 className="w-4 h-4" />
                    </Button>
                  </div>
                  
                  <Input
                    placeholder="Milestone title"
                    value={milestone.title}
                    onChange={(e) => updateMilestone(milestone.id, 'title', e.target.value)}
                    className="bg-white"
                  />
                  
                  <Textarea
                    placeholder="Optional description"
                    value={milestone.description}
                    onChange={(e) => updateMilestone(milestone.id, 'description', e.target.value)}
                    className="bg-white min-h-[60px]"
                  />
                  
                  <div className="flex items-center space-x-3">
                    <label className="text-sm font-medium text-gray-700">XP Reward:</label>
                    <Input
                      type="number"
                      min="5"
                      max="50"
                      value={milestone.xpReward}
                      onChange={(e) => updateMilestone(milestone.id, 'xpReward', parseInt(e.target.value) || 10)}
                      className="bg-white w-20"
                    />
                    <span className="text-sm text-gray-500">XP</span>
                  </div>
                </motion.div>
              ))}
              
              {experienceData.milestones.length < 5 && (
                <Button
                  onClick={addMilestone}
                  variant="outline"
                  className="w-full border-dashed border-2 py-8 hover:bg-gray-50"
                >
                  <Plus className="w-5 h-5 mr-2" />
                  Add Another Milestone
                </Button>
              )}
            </div>
          </motion.div>
        );

      case 4:
        return (
          <motion.div
            initial={{ opacity: 0, x: 50 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -50 }}
            className="space-y-6"
          >
            <div className="text-center space-y-3">
              <div className="w-16 h-16 mx-auto rounded-full bg-gradient-to-r from-orange-500 to-red-500 flex items-center justify-center">
                <Flame className="w-8 h-8 text-white" />
              </div>
              <h2 className="text-2xl font-bold text-gray-900">Set Difficulty & Total XP</h2>
              <p className="text-gray-600">How challenging is this for you?</p>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {difficultyOptions.map((option) => (
                <motion.div
                  key={option.id}
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  className={`p-4 rounded-xl border-2 cursor-pointer transition-all ${
                    experienceData.difficulty === option.id
                      ? 'border-[#f20789] bg-pink-50'
                      : 'border-gray-200 hover:border-gray-300'
                  }`}
                  onClick={() => setExperienceData(prev => ({ ...prev, difficulty: option.id as any, totalXP: option.xp }))}
                >
                  <div className="text-center space-y-3">
                    <div className={`w-12 h-12 mx-auto rounded-full ${option.color} flex items-center justify-center`}>
                      <option.icon className="w-6 h-6" />
                    </div>
                    <div>
                      <h3 className="font-semibold text-gray-900">{option.label}</h3>
                      <p className="text-sm text-gray-600">{option.description}</p>
                      <Badge variant="secondary" className="mt-2">
                        {option.xp} XP
                      </Badge>
                    </div>
                  </div>
                </motion.div>
              ))}
            </div>
          </motion.div>
        );

      case 5:
        return (
          <motion.div
            initial={{ opacity: 0, x: 50 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -50 }}
            className="space-y-6"
          >
            <div className="text-center space-y-3">
              <div className="w-16 h-16 mx-auto rounded-full bg-gradient-to-r from-green-500 to-emerald-500 flex items-center justify-center">
                <Users className="w-8 h-8 text-white" />
              </div>
              <h2 className="text-2xl font-bold text-gray-900">Share or Stay Private</h2>
              <p className="text-gray-600">Want to share this with someone?</p>
            </div>
            
            <div className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <motion.div
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  className={`p-4 rounded-xl border-2 cursor-pointer transition-all ${
                    experienceData.isPrivate
                      ? 'border-[#f20789] bg-pink-50'
                      : 'border-gray-200 hover:border-gray-300'
                  }`}
                  onClick={() => setExperienceData(prev => ({ ...prev, isPrivate: true }))}
                >
                  <div className="text-center space-y-3">
                    <div className="w-12 h-12 mx-auto rounded-full bg-gray-100 text-gray-600 flex items-center justify-center">
                      <Lock className="w-6 h-6" />
                    </div>
                    <div>
                      <h3 className="font-semibold text-gray-900">Keep Private</h3>
                      <p className="text-sm text-gray-600">Only you can see this experience</p>
                    </div>
                  </div>
                </motion.div>

                <motion.div
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  className={`p-4 rounded-xl border-2 cursor-pointer transition-all ${
                    !experienceData.isPrivate
                      ? 'border-[#f20789] bg-pink-50'
                      : 'border-gray-200 hover:border-gray-300'
                  }`}
                  onClick={() => setExperienceData(prev => ({ ...prev, isPrivate: false }))}
                >
                  <div className="text-center space-y-3">
                    <div className="w-12 h-12 mx-auto rounded-full bg-blue-100 text-blue-600 flex items-center justify-center">
                      <Users className="w-6 h-6" />
                    </div>
                    <div>
                      <h3 className="font-semibold text-gray-900">Share With Community</h3>
                      <p className="text-sm text-gray-600">Let others join your journey</p>
                    </div>
                  </div>
                </motion.div>
              </div>
            </div>
          </motion.div>
        );

      case 6:
        const selectedDifficulty = difficultyOptions.find(d => d.id === experienceData.difficulty);
        return (
          <motion.div
            initial={{ opacity: 0, x: 50 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -50 }}
            className="space-y-6"
          >
            <div className="text-center space-y-3">
              <div className="w-16 h-16 mx-auto rounded-full bg-gradient-to-r from-yellow-500 to-orange-500 flex items-center justify-center">
                <CheckCircle2 className="w-8 h-8 text-white" />
              </div>
              <h2 className="text-2xl font-bold text-gray-900">Final Preview</h2>
              <p className="text-gray-600">Review your experience before launching</p>
            </div>
            
            <Card className="border-2 border-[#f20789] bg-gradient-to-br from-pink-50 to-purple-50">
              <CardContent className="p-6 space-y-4">
                <div>
                  <h3 className="text-xl font-bold text-gray-900">{experienceData.title}</h3>
                  <p className="text-gray-600 mt-2">{experienceData.description}</p>
                </div>
                
                <div className="space-y-3">
                  <h4 className="font-semibold text-gray-900">Milestones ({experienceData.milestones.length})</h4>
                  {experienceData.milestones.map((milestone, index) => (
                    <div key={milestone.id} className="flex items-center justify-between bg-white rounded-lg p-3">
                      <div>
                        <span className="font-medium">{index + 1}. {milestone.title}</span>
                        {milestone.description && (
                          <p className="text-sm text-gray-600">{milestone.description}</p>
                        )}
                      </div>
                      <Badge variant="secondary">{milestone.xpReward} XP</Badge>
                    </div>
                  ))}
                </div>
                
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-2">
                    {selectedDifficulty && <selectedDifficulty.icon className="w-5 h-5" />}
                    <span className="font-medium">{selectedDifficulty?.label} Difficulty</span>
                  </div>
                  <Badge className="bg-[#f20789] text-white">
                    <Trophy className="w-4 h-4 mr-1" />
                    {experienceData.totalXP} Total XP
                  </Badge>
                </div>
                
                <div className="flex items-center space-x-2">
                  {experienceData.isPrivate ? <Lock className="w-4 h-4" /> : <Users className="w-4 h-4" />}
                  <span className="text-sm text-gray-600">
                    {experienceData.isPrivate ? 'Private Experience' : 'Shared with Community'}
                  </span>
                </div>
              </CardContent>
            </Card>
          </motion.div>
        );

      default:
        return null;
    }
  };

  // Success screen
  if (currentStep > totalSteps) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-pink-50 to-purple-50 p-4 flex items-center justify-center">
        <motion.div
          initial={{ opacity: 0, scale: 0.8 }}
          animate={{ opacity: 1, scale: 1 }}
          className="max-w-md mx-auto text-center space-y-6"
        >
          <motion.div
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ delay: 0.2, type: "spring" }}
            className="w-24 h-24 mx-auto rounded-full bg-gradient-to-r from-[#f20789] to-pink-600 flex items-center justify-center"
          >
            <Rocket className="w-12 h-12 text-white" />
          </motion.div>
          
          <div className="space-y-2">
            <h1 className="text-3xl font-bold text-gray-900">Experience Created! 🎉</h1>
            <p className="text-gray-600">Your journey has started! You've earned 5XP just for creating it.</p>
          </div>
          
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4 }}
            className="space-y-3"
          >
            <Button
              onClick={() => setLocation('/dashboard')}
              className="w-full bg-[#f20789] hover:bg-pink-700 text-white"
            >
              View on My Dashboard
            </Button>
            <Button
              onClick={() => setLocation('/milestone-tracker')}
              variant="outline"
              className="w-full"
            >
              Start Now
            </Button>
            <Button
              onClick={() => setLocation('/partnership-chat')}
              variant="ghost"
              className="w-full"
            >
              Invite Someone
            </Button>
          </motion.div>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-blue-50 p-4">
      <div className="max-w-2xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <div className="flex items-center justify-between mb-4">
            <Button
              variant="ghost"
              onClick={() => setLocation('/dashboard')}
              className="text-gray-600"
            >
              <ArrowLeft className="w-4 h-4 mr-2" />
              Cancel
            </Button>
            <span className="text-sm font-medium text-gray-500">
              Step {currentStep} of {totalSteps}
            </span>
          </div>
          
          <Progress value={(currentStep / totalSteps) * 100} className="h-2" />
        </div>

        {/* Content */}
        <Card className="border-0 shadow-xl bg-white">
          <CardContent className="p-8">
            <AnimatePresence mode="wait">
              {renderStep()}
            </AnimatePresence>
          </CardContent>
        </Card>

        {/* Navigation */}
        <div className="flex justify-between mt-6">
          <Button
            variant="outline"
            onClick={prevStep}
            disabled={currentStep === 1}
            className="flex items-center space-x-2"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Back</span>
          </Button>

          {currentStep < totalSteps ? (
            <Button
              onClick={nextStep}
              disabled={!canProceed()}
              className="flex items-center space-x-2 bg-[#f20789] hover:bg-pink-700 text-white"
            >
              <span>Next</span>
              <ArrowRight className="w-4 h-4" />
            </Button>
          ) : (
            <div className="space-x-3">
              <Button
                variant="outline"
                onClick={() => setCurrentStep(1)}
                className="flex items-center space-x-2"
              >
                <Edit3 className="w-4 h-4" />
                <span>Edit Details</span>
              </Button>
              <Button
                onClick={handleLaunch}
                className="flex items-center space-x-2 bg-[#f20789] hover:bg-pink-700 text-white"
              >
                <Rocket className="w-4 h-4" />
                <span>Launch 🚀</span>
              </Button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}