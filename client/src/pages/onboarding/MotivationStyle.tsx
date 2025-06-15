import { motion } from "framer-motion";
import { ArrowLeft, User, Users, Trophy, Gift } from "lucide-react";
import { useLocation } from "wouter";
import { triggerHapticFeedback } from "@/lib/telegram";

export default function MotivationStyle() {
  const [, setLocation] = useLocation();

  const handleBack = () => {
    triggerHapticFeedback('light');
    setLocation('/onboarding/goals');
  };

  const selectMotivationStyle = (style: string) => {
    triggerHapticFeedback('selection');
    localStorage.setItem('nali_motivation_style', style);
    setLocation('/onboarding/preferred-time');
  };

  const motivationStyles = [
    {
      id: 'self-driven',
      title: 'Self-Driven',
      description: 'I prefer to work independently and set my own pace',
      icon: <User size={32} />,
      color: 'bg-blue-50 border-blue-200'
    },
    {
      id: 'peer-support',
      title: 'Peer Support',
      description: 'I thrive with encouragement and check-ins from others',
      icon: <Users size={32} />,
      color: 'bg-green-50 border-green-200'
    },
    {
      id: 'competition',
      title: 'Friendly Competition',
      description: 'I get motivated by comparing progress with others',
      icon: <Trophy size={32} />,
      color: 'bg-yellow-50 border-yellow-200'
    },
    {
      id: 'rewards',
      title: 'Rewards & Recognition',
      description: 'I stay motivated with achievements and milestones',
      icon: <Gift size={32} />,
      color: 'bg-purple-50 border-purple-200'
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
          <h1 className="text-2xl font-bold text-gray-900 ml-4">Motivation</h1>
        </motion.div>

        {/* Progress indicator */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex justify-center mb-8"
        >
          <div className="flex space-x-2">
            <div className="w-6 h-2 bg-primary rounded-full"></div>
            <div className="w-6 h-2 bg-primary rounded-full"></div>
            <div className="w-6 h-2 bg-primary rounded-full"></div>
            <div className="w-6 h-2 bg-primary rounded-full"></div>
            <div className="w-6 h-2 bg-primary rounded-full"></div>
            <div className="w-6 h-2 bg-gray-200 rounded-full"></div>
          </div>
        </motion.div>

        {/* Question */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="text-center mb-8"
        >
          <h2 className="text-xl font-semibold text-gray-900 mb-2">What motivates you most?</h2>
          <p className="text-gray-600">Help us match you with the right accountability approach</p>
        </motion.div>

        {/* Options */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="space-y-4"
        >
          {motivationStyles.map((style, index) => (
            <motion.button
              key={style.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 * (index + 3) }}
              onClick={() => selectMotivationStyle(style.id)}
              className={`w-full p-4 rounded-xl border-2 text-left transition-all duration-200 hover:scale-105 ${style.color}`}
            >
              <div className="flex items-center space-x-4">
                <div className="text-gray-700">
                  {style.icon}
                </div>
                <div>
                  <h3 className="font-semibold text-gray-900">{style.title}</h3>
                  <p className="text-sm text-gray-600">{style.description}</p>
                </div>
              </div>
            </motion.button>
          ))}
        </motion.div>
      </div>
    </div>
  );
}