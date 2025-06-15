import { motion } from "framer-motion";
import { ArrowLeft, Clock } from "lucide-react";
import { useLocation } from "wouter";
import { triggerHapticFeedback } from "@/lib/telegram";

export default function AvailableTime() {
  const [, setLocation] = useLocation();

  const handleBack = () => {
    triggerHapticFeedback('light');
    setLocation('/onboarding/preferred-time');
  };

  const selectTimeCommitment = (minutes: number) => {
    triggerHapticFeedback('selection');
    localStorage.setItem('nali_available_time', minutes.toString());
    setLocation('/onboarding/experience');
  };

  const timeOptions = [
    {
      minutes: 15,
      title: '15 minutes',
      description: 'Quick daily check-ins',
      color: 'bg-green-50 border-green-200'
    },
    {
      minutes: 30,
      title: '30 minutes',
      description: 'Focused daily practice',
      color: 'bg-blue-50 border-blue-200'
    },
    {
      minutes: 60,
      title: '1 hour',
      description: 'Deep work sessions',
      color: 'bg-purple-50 border-purple-200'
    },
    {
      minutes: 120,
      title: '2+ hours',
      description: 'Extended goal pursuit',
      color: 'bg-orange-50 border-orange-200'
    }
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
          <h1 className="text-2xl font-bold text-gray-900 ml-4">Time Available</h1>
        </motion.div>

        {/* Progress indicator */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex justify-center mb-8"
        >
          <div className="flex space-x-2">
            <div className="w-4 h-2 bg-primary rounded-full"></div>
            <div className="w-4 h-2 bg-primary rounded-full"></div>
            <div className="w-4 h-2 bg-primary rounded-full"></div>
            <div className="w-4 h-2 bg-primary rounded-full"></div>
            <div className="w-4 h-2 bg-primary rounded-full"></div>
            <div className="w-4 h-2 bg-primary rounded-full"></div>
            <div className="w-4 h-2 bg-primary rounded-full"></div>
            <div className="w-4 h-2 bg-gray-200 rounded-full"></div>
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
            <Clock className="text-primary mx-auto" size={48} />
          </div>
          <h2 className="text-xl font-semibold text-gray-900 mb-2">How much time can you dedicate daily?</h2>
          <p className="text-gray-600">We'll suggest activities that fit your schedule</p>
        </motion.div>

        {/* Options */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="space-y-4"
        >
          {timeOptions.map((option, index) => (
            <motion.button
              key={option.minutes}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 * (index + 3) }}
              onClick={() => selectTimeCommitment(option.minutes)}
              className={`w-full p-4 rounded-xl border-2 text-left transition-all duration-200 hover:scale-105 ${option.color}`}
            >
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="font-semibold text-gray-900">{option.title}</h3>
                  <p className="text-sm text-gray-600">{option.description}</p>
                </div>
                <div className="text-2xl">⏱️</div>
              </div>
            </motion.button>
          ))}
        </motion.div>
      </div>
    </div>
  );
}