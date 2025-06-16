import { motion } from "framer-motion";
import { ArrowLeft, Target, TrendingUp, Heart, Users, BookOpen, Zap } from "lucide-react";
import { useLocation } from "wouter";
import { triggerHapticFeedback } from "@/lib/telegram";
import { useState } from "react";

export default function Goals() {
  const [, setLocation] = useLocation();
  const [selectedGoals, setSelectedGoals] = useState<string[]>([]);

  const handleBack = () => {
    triggerHapticFeedback('light');
    setLocation('/onboarding/location');
  };

  const toggleGoal = (goalId: string) => {
    triggerHapticFeedback('selection');
    setSelectedGoals(prev => 
      prev.includes(goalId) 
        ? prev.filter(id => id !== goalId)
        : [...prev, goalId]
    );
  };

  const handleNext = () => {
    if (selectedGoals.length > 0) {
      triggerHapticFeedback('light');
      localStorage.setItem('nali_primary_goals', JSON.stringify(selectedGoals));
      setLocation('/onboarding/motivation-style');
    }
  };

  const goals = [
    {
      id: 'productivity',
      title: 'Productivity',
      description: 'Get more done efficiently',
      icon: <Zap size={28} />,
      color: 'bg-yellow-50 border-yellow-200'
    },
    {
      id: 'career',
      title: 'Career Growth',
      description: 'Advance professionally',
      icon: <TrendingUp size={28} />,
      color: 'bg-green-50 border-green-200'
    },
    {
      id: 'health',
      title: 'Health & Wellness',
      description: 'Improve physical and mental health',
      icon: <Heart size={28} />,
      color: 'bg-red-50 border-red-200'
    },
    {
      id: 'learning',
      title: 'Learning',
      description: 'Develop new skills and knowledge',
      icon: <BookOpen size={28} />,
      color: 'bg-blue-50 border-blue-200'
    },
    {
      id: 'relationships',
      title: 'Relationships',
      description: 'Build meaningful connections',
      icon: <Users size={28} />,
      color: 'bg-purple-50 border-purple-200'
    },
    {
      id: 'personal',
      title: 'Personal Growth',
      description: 'Develop self-awareness and character',
      icon: <Target size={28} />,
      color: 'bg-indigo-50 border-indigo-200'
    }
  ];

  return (
    <div className="min-h-screen bg-nali-futurewater bg-cover bg-center p-6">
      <div className="max-w-md mx-auto">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          className="flex items-center mb-8"
        >
          <button onClick={handleBack} className="p-2 -ml-2 rounded-lg hover:bg-white/20">
            <ArrowLeft className="text-white" size={24} />
          </button>
          <h1 className="text-2xl font-bold text-white ml-4 drop-shadow-lg">Your Goals</h1>
        </motion.div>

        {/* Progress indicator */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex justify-center mb-8"
        >
          <div className="flex space-x-2">
            <div className="w-8 h-2 bg-white/30 rounded-full"></div>
            <div className="w-8 h-2 bg-white/30 rounded-full"></div>
            <div className="w-8 h-2 bg-white/30 rounded-full"></div>
            <div className="w-8 h-2 bg-white/30 rounded-full"></div>
            <div className="w-8 h-2 bg-nali-secondary-light rounded-full shadow-lg"></div>
          </div>
        </motion.div>

        {/* Question */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="text-center mb-8"
        >
          <h2 className="text-xl font-semibold text-white mb-2 drop-shadow-lg">What are your main goals?</h2>
          <p className="text-white/80">Select all that apply - we'll personalize your experience</p>
        </motion.div>

        {/* Options */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="space-y-3 mb-8"
        >
          {goals.map((goal, index) => (
            <motion.button
              key={goal.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 * (index + 3) }}
              onClick={() => toggleGoal(goal.id)}
              className={`w-full p-4 rounded-xl border-2 text-left transition-all duration-200 hover:scale-105 ${
                selectedGoals.includes(goal.id) 
                  ? 'border-nali-primary bg-nali-primary/20 backdrop-blur-sm' 
                  : 'border-white/30 bg-white/20 backdrop-blur-sm hover:border-nali-primary'
              }`}
            >
              <div className="flex items-center space-x-4">
                <div className={`${selectedGoals.includes(goal.id) ? 'text-nali-primary' : 'text-white'}`}>
                  {goal.icon}
                </div>
                <div>
                  <h3 className="font-semibold text-white">{goal.title}</h3>
                  <p className="text-sm text-white/80">{goal.description}</p>
                </div>
                {selectedGoals.includes(goal.id) && (
                  <div className="ml-auto">
                    <div className="w-6 h-6 bg-nali-primary rounded-full flex items-center justify-center shadow-lg">
                      <span className="text-white text-sm">✓</span>
                    </div>
                  </div>
                )}
              </div>
            </motion.button>
          ))}
        </motion.div>

        {/* Continue button */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.8 }}
        >
          <button
            onClick={handleNext}
            disabled={selectedGoals.length === 0}
            className={`w-full h-12 text-lg rounded-xl transition-all duration-200 ${
              selectedGoals.length > 0
                ? 'text-white hover:opacity-90'
                : 'bg-gray-200 text-gray-500 cursor-not-allowed'
            }`}
            style={{ backgroundColor: selectedGoals.length > 0 ? '#f20789' : undefined }}
          >
            Continue {selectedGoals.length > 0 && `(${selectedGoals.length} selected)`}
          </button>
        </motion.div>
      </div>
    </div>
  );
}