import { motion } from "framer-motion";
import { ArrowLeft } from "lucide-react";
import { useLocation } from "wouter";
import { triggerHapticFeedback } from "@/lib/telegram";

export default function AgeRange() {
  const [, setLocation] = useLocation();

  const handleBack = () => {
    triggerHapticFeedback('light');
    setLocation('/onboarding/user-type');
  };

  const selectAgeRange = (range: string) => {
    triggerHapticFeedback('selection');
    localStorage.setItem('nali_age_range', range);
    setLocation('/onboarding/location');
  };

  const ageRanges = [
    { id: '18-24', label: '18-24', description: 'Young adult' },
    { id: '25-34', label: '25-34', description: 'Early career' },
    { id: '35-44', label: '35-44', description: 'Mid career' },
    { id: '45-54', label: '45-54', description: 'Experienced' },
    { id: '55+', label: '55+', description: 'Senior' }
  ];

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
          <h1 className="text-2xl font-bold text-gray-900 ml-4">Age Range</h1>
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
            <div className="w-8 h-2 bg-primary rounded-full"></div>
            <div className="w-8 h-2 bg-gray-200 rounded-full"></div>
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
          <h2 className="text-xl font-semibold text-gray-900 mb-2">What's your age range?</h2>
          <p className="text-gray-600">This helps us recommend age-appropriate activities</p>
        </motion.div>

        {/* Options */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="space-y-3"
        >
          {ageRanges.map((range, index) => (
            <motion.button
              key={range.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 * (index + 3) }}
              onClick={() => selectAgeRange(range.id)}
              className="w-full p-4 rounded-xl border-2 border-gray-200 bg-white text-left transition-all duration-200 hover:scale-105 hover:border-primary"
            >
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="font-semibold text-gray-900">{range.label}</h3>
                  <p className="text-sm text-gray-600">{range.description}</p>
                </div>
              </div>
            </motion.button>
          ))}
        </motion.div>
      </div>
    </div>
  );
}