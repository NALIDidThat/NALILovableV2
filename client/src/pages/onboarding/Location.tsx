import { motion } from "framer-motion";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ArrowLeft, MapPin } from "lucide-react";
import { useLocation } from "wouter";
import { triggerHapticFeedback } from "@/lib/telegram";
import { useState } from "react";

export default function Location() {
  const [, setLocation] = useLocation();
  const [locationInput, setLocationInput] = useState('');

  const handleBack = () => {
    triggerHapticFeedback('light');
    setLocation('/onboarding/age-range');
  };

  const handleNext = () => {
    if (locationInput.trim()) {
      triggerHapticFeedback('selection');
      localStorage.setItem('nali_location', locationInput.trim());
      setLocation('/onboarding/goals');
    }
  };

  const handleSkip = () => {
    triggerHapticFeedback('light');
    setLocation('/onboarding/goals');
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
          <h1 className="text-2xl font-bold text-gray-900 ml-4">Location</h1>
        </motion.div>

        {/* Progress indicator */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex justify-center mb-8"
        >
          <div className="flex space-x-2">
            <div className="w-8 h-2 bg-gray-200 rounded-full"></div>
            <div className="w-8 h-2 bg-gray-200 rounded-full"></div>
            <div className="w-8 h-2 bg-gray-200 rounded-full"></div>
            <div className="w-8 h-2 bg-primary rounded-full"></div>
            <div className="w-8 h-2 bg-gray-200 rounded-full"></div>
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
            <MapPin className="text-primary mx-auto" size={48} />
          </div>
          <h2 className="text-xl font-semibold text-gray-900 mb-2">Where are you located?</h2>
          <p className="text-gray-600">This helps us connect you with local accountability partners</p>
        </motion.div>

        {/* Input */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="mb-8"
        >
          <Input
            type="text"
            placeholder="e.g., New York, NY or London, UK"
            value={locationInput}
            onChange={(e) => setLocationInput(e.target.value)}
            className="w-full h-12 text-lg"
          />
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
            disabled={!locationInput.trim()}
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