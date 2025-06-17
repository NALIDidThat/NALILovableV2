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
    <div className="min-h-screen bg-white p-6">
      <div className="max-w-md mx-auto">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, x: -30 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ 
            duration: 0.6,
            type: "spring",
            stiffness: 120,
            damping: 20
          }}
          className="flex items-center mb-8"
        >
          <motion.button 
            onClick={handleBack} 
            className="p-2 -ml-2 rounded-lg hover:bg-gray-100 transition-colors duration-200"
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
          >
            <ArrowLeft className="text-gray-600" size={24} />
          </motion.button>
          <motion.h1 
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.2, duration: 0.5 }}
            className="text-2xl font-bold text-gray-900 ml-4"
          >
            Your Goals
          </motion.h1>
        </motion.div>

        {/* Progress indicator */}
        <motion.div
          initial={{ opacity: 0, y: -30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ 
            delay: 0.1, 
            duration: 0.6,
            type: "spring",
            stiffness: 100,
            damping: 20
          }}
          className="flex justify-center mb-8"
        >
          <div className="flex space-x-2">
            {[0, 1, 2, 3, 4].map((index) => (
              <motion.div
                key={index}
                initial={{ scaleX: 0 }}
                animate={{ scaleX: 1 }}
                transition={{ 
                  delay: 0.3 + index * 0.08, 
                  duration: 0.5,
                  ease: "easeOut"
                }}
                className={`w-8 h-2 rounded-full ${
                  index === 4 ? 'bg-nali-secondary shadow-lg' : 'bg-gray-200'
                }`}
              />
            ))}
          </div>
        </motion.div>

        {/* Question */}
        <motion.div
          initial={{ opacity: 0, y: 30, scale: 0.95 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={{ 
            delay: 0.4, 
            duration: 0.6,
            type: "spring",
            stiffness: 120,
            damping: 25
          }}
          className="text-center mb-8"
        >
          <motion.h2 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.6, duration: 0.5 }}
            className="text-xl font-semibold text-gray-900 mb-2"
          >
            What are your main goals?
          </motion.h2>
          <motion.p 
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.8, duration: 0.5 }}
            className="text-gray-600"
          >
            Select all that apply - we'll personalize your experience
          </motion.p>
        </motion.div>

        {/* Options */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 1, duration: 0.5 }}
          className="space-y-3 mb-8"
        >
          {goals.map((goal, index) => (
            <motion.button
              key={goal.id}
              initial={{ opacity: 0, x: -50, scale: 0.9 }}
              animate={{ opacity: 1, x: 0, scale: 1 }}
              transition={{ 
                delay: 1.1 + index * 0.1, 
                duration: 0.6,
                type: "spring",
                stiffness: 120,
                damping: 20
              }}
              whileHover={{ 
                scale: 1.02, 
                y: -3,
                boxShadow: "0 10px 25px rgba(0,0,0,0.1)",
                transition: { duration: 0.2 }
              }}
              whileTap={{ 
                scale: 0.98,
                transition: { duration: 0.1 }
              }}
              onClick={() => toggleGoal(goal.id)}
              className={`w-full p-4 rounded-xl border-2 text-left transition-all duration-300 ${
                selectedGoals.includes(goal.id) 
                  ? 'border-nali-primary bg-nali-primary/10 shadow-lg' 
                  : 'border-gray-200 bg-white hover:border-nali-primary hover:bg-gray-50 shadow-sm'
              }`}
            >
              <div className="flex items-center space-x-4">
                <motion.div 
                  className={`${selectedGoals.includes(goal.id) ? 'text-nali-primary' : 'text-nali-secondary'}`}
                  initial={{ scale: 0, rotate: -90 }}
                  animate={{ scale: 1, rotate: 0 }}
                  transition={{ 
                    delay: 1.2 + index * 0.1, 
                    duration: 0.5,
                    type: "spring",
                    stiffness: 150
                  }}
                >
                  {goal.icon}
                </motion.div>
                <div className="flex-1">
                  <h3 className="font-semibold text-gray-900">{goal.title}</h3>
                  <p className="text-sm text-gray-600">{goal.description}</p>
                </div>
                {selectedGoals.includes(goal.id) && (
                  <motion.div 
                    className="ml-auto"
                    initial={{ scale: 0, rotate: -180 }}
                    animate={{ scale: 1, rotate: 0 }}
                    transition={{ 
                      duration: 0.4,
                      type: "spring",
                      stiffness: 200
                    }}
                  >
                    <div className="w-6 h-6 bg-nali-primary rounded-full flex items-center justify-center shadow-lg">
                      <span className="text-white text-sm">✓</span>
                    </div>
                  </motion.div>
                )}
              </div>
            </motion.button>
          ))}
        </motion.div>

        {/* Continue button */}
        <motion.div
          initial={{ opacity: 0, y: 30, scale: 0.9 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={{ 
            delay: 1.8, 
            duration: 0.7,
            type: "spring",
            stiffness: 100,
            damping: 20
          }}
        >
          <motion.button
            onClick={handleNext}
            disabled={selectedGoals.length === 0}
            whileHover={selectedGoals.length > 0 ? { 
              scale: 1.02,
              transition: { duration: 0.2 }
            } : {}}
            whileTap={selectedGoals.length > 0 ? { 
              scale: 0.98,
              transition: { duration: 0.1 }
            } : {}}
            className={`w-full h-12 text-lg rounded-xl transition-all duration-300 font-bold shadow-lg ${
              selectedGoals.length > 0
                ? 'bg-nali-primary text-white hover:bg-nali-primary/90 hover:shadow-xl'
                : 'bg-gray-300 text-gray-500 cursor-not-allowed'
            }`}
          >
            Continue {selectedGoals.length > 0 && `(${selectedGoals.length} selected)`}
          </motion.button>
        </motion.div>
      </div>
    </div>
  );
}