import { motion } from "framer-motion";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { ArrowLeft, Star } from "lucide-react";
import { useLocation } from "wouter";
import { triggerHapticFeedback } from "@/lib/telegram";
import { useState } from "react";

export default function Experience() {
  const [, setLocation] = useLocation();
  const [experience, setExperience] = useState('');

  const handleBack = () => {
    triggerHapticFeedback('light');
    setLocation('/onboarding/available-time');
  };

  const handleNext = () => {
    triggerHapticFeedback('light');
    localStorage.setItem('nali_previous_experience', experience);
    setLocation('/onboarding/challenge-level');
  };

  const handleSkip = () => {
    triggerHapticFeedback('light');
    setLocation('/onboarding/challenge-level');
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-pink-50 to-purple-50 p-6">
      <div className="max-w-md mx-auto">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          className="flex items-center mb-8"
        >
          <button onClick={handleBack} className="p-2 -ml-2 rounded-lg">
            <ArrowLeft className="text-gray-600" size={24} />
          </button>
          <h1 className="text-2xl font-bold text-gray-900 ml-4">Your Experience</h1>
        </motion.div>

        {/* Progress indicator */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex justify-center mb-8"
        >
          <div className="flex space-x-2">
            <div className="w-3 h-2 bg-primary rounded-full"></div>
            <div className="w-3 h-2 bg-primary rounded-full"></div>
            <div className="w-3 h-2 bg-primary rounded-full"></div>
            <div className="w-3 h-2 bg-primary rounded-full"></div>
            <div className="w-3 h-2 bg-primary rounded-full"></div>
            <div className="w-3 h-2 bg-primary rounded-full"></div>
            <div className="w-3 h-2 bg-primary rounded-full"></div>
            <div className="w-3 h-2 bg-primary rounded-full"></div>
            <div className="w-3 h-2 bg-gray-200 rounded-full"></div>
          </div>
        </motion.div>

        {/* Question */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="text-center mb-8"
        >
          <div className="mb-4">
            <Star className="text-primary mx-auto" size={48} />
          </div>
          <h2 className="text-xl font-semibold text-gray-900 mb-2">Tell us about your experience</h2>
          <p className="text-gray-600">Share any relevant background that helps us understand your journey</p>
        </motion.div>

        {/* Input */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="mb-8"
        >
          <Textarea
            placeholder="e.g., I've tried fitness apps before but struggled with consistency. I work in tech and want to improve my work-life balance..."
            value={experience}
            onChange={(e) => setExperience(e.target.value)}
            className="w-full min-h-[120px] resize-none"
          />
          <p className="text-xs text-gray-500 mt-2">This helps us provide more personalized recommendations</p>
        </motion.div>

        {/* Buttons */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          className="space-y-3"
        >
          <Button 
            onClick={handleNext}
            className="w-full h-12 text-lg"
            style={{ backgroundColor: '#f20789' }}
          >
            Continue
          </Button>
          
          <button
            onClick={handleSkip}
            className="w-full text-gray-500 hover:text-gray-700 transition-colors"
          >
            Skip for now
          </button>
        </motion.div>
      </div>
    </div>
  );
}