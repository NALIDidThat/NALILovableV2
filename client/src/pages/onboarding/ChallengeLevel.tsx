import { motion } from "framer-motion";
import { ArrowLeft, Target, TrendingUp, Award } from "lucide-react";
import { useLocation } from "wouter";
import { triggerHapticFeedback } from "@/lib/telegram";

export default function ChallengeLevel() {
  const [, setLocation] = useLocation();

  const handleBack = () => {
    triggerHapticFeedback('light');
    setLocation('/onboarding/experience');
  };

  const selectChallengeLevel = (level: string) => {
    triggerHapticFeedback('selection');
    localStorage.setItem('nali_challenge_level', level);
    setLocation('/onboarding/complete');
  };

  const challengeLevels = [
    {
      id: 'beginner',
      title: 'Beginner',
      description: 'New to goal setting and accountability',
      icon: <Target size={32} />,
      color: 'bg-green-50 border-green-200',
      features: ['Simple daily tasks', 'Gentle reminders', 'Basic tracking']
    },
    {
      id: 'intermediate',
      title: 'Intermediate',
      description: 'Some experience with personal development',
      icon: <TrendingUp size={32} />,
      color: 'bg-blue-50 border-blue-200',
      features: ['Weekly challenges', 'Progress analytics', 'Partner feedback']
    },
    {
      id: 'advanced',
      title: 'Advanced',
      description: 'Experienced with structured goal achievement',
      icon: <Award size={32} />,
      color: 'bg-purple-50 border-purple-200',
      features: ['Complex projects', 'Advanced metrics', 'Leadership roles']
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
          <h1 className="text-2xl font-bold text-gray-900 ml-4">Challenge Level</h1>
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
            <div className="w-3 h-2 bg-primary rounded-full"></div>
          </div>
        </motion.div>

        {/* Question */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="text-center mb-8"
        >
          <h2 className="text-xl font-semibold text-gray-900 mb-2">What's your experience level?</h2>
          <p className="text-gray-600">We'll tailor the difficulty to match your comfort zone</p>
        </motion.div>

        {/* Options */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="space-y-4"
        >
          {challengeLevels.map((level, index) => (
            <motion.button
              key={level.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 * (index + 3) }}
              onClick={() => selectChallengeLevel(level.id)}
              className={`w-full p-4 rounded-xl border-2 text-left transition-all duration-200 hover:scale-105 ${level.color}`}
            >
              <div className="flex items-start space-x-4">
                <div className="text-gray-700 mt-1">
                  {level.icon}
                </div>
                <div className="flex-1">
                  <h3 className="font-semibold text-gray-900 mb-1">{level.title}</h3>
                  <p className="text-sm text-gray-600 mb-3">{level.description}</p>
                  <div className="flex flex-wrap gap-2">
                    {level.features.map((feature, idx) => (
                      <span key={idx} className="text-xs bg-white/80 px-2 py-1 rounded-full text-gray-600">
                        {feature}
                      </span>
                    ))}
                  </div>
                </div>
              </div>
            </motion.button>
          ))}
        </motion.div>
      </div>
    </div>
  );
}