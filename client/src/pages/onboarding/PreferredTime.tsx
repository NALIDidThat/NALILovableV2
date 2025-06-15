import { motion } from "framer-motion";
import { ArrowLeft, Sun, Sunset, Moon, Clock } from "lucide-react";
import { useLocation } from "wouter";
import { triggerHapticFeedback } from "@/lib/telegram";

export default function PreferredTime() {
  const [, setLocation] = useLocation();

  const handleBack = () => {
    triggerHapticFeedback('light');
    setLocation('/onboarding/motivation-style');
  };

  const selectPreferredTime = (time: string) => {
    triggerHapticFeedback('selection');
    localStorage.setItem('nali_preferred_time', time);
    setLocation('/onboarding/available-time');
  };

  const timePreferences = [
    {
      id: 'morning',
      title: 'Morning Person',
      description: 'I prefer to tackle goals early in the day',
      icon: <Sun size={32} />,
      color: 'bg-yellow-50 border-yellow-200',
      time: '6 AM - 12 PM'
    },
    {
      id: 'afternoon',
      title: 'Afternoon Focus',
      description: 'I work best during midday hours',
      icon: <Sunset size={32} />,
      color: 'bg-orange-50 border-orange-200',
      time: '12 PM - 6 PM'
    },
    {
      id: 'evening',
      title: 'Evening Achiever',
      description: 'I get things done in the evening',
      icon: <Moon size={32} />,
      color: 'bg-blue-50 border-blue-200',
      time: '6 PM - 12 AM'
    },
    {
      id: 'flexible',
      title: 'Flexible Schedule',
      description: 'My schedule varies day to day',
      icon: <Clock size={32} />,
      color: 'bg-green-50 border-green-200',
      time: 'Anytime'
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
          <h1 className="text-2xl font-bold text-gray-900 ml-4">Best Time</h1>
        </motion.div>

        {/* Progress indicator */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex justify-center mb-8"
        >
          <div className="flex space-x-2">
            <div className="w-5 h-2 bg-primary rounded-full"></div>
            <div className="w-5 h-2 bg-primary rounded-full"></div>
            <div className="w-5 h-2 bg-primary rounded-full"></div>
            <div className="w-5 h-2 bg-primary rounded-full"></div>
            <div className="w-5 h-2 bg-primary rounded-full"></div>
            <div className="w-5 h-2 bg-primary rounded-full"></div>
            <div className="w-5 h-2 bg-gray-200 rounded-full"></div>
          </div>
        </motion.div>

        {/* Question */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="text-center mb-8"
        >
          <h2 className="text-xl font-semibold text-gray-900 mb-2">When do you work best?</h2>
          <p className="text-gray-600">We'll schedule reminders during your most productive hours</p>
        </motion.div>

        {/* Options */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="space-y-4"
        >
          {timePreferences.map((preference, index) => (
            <motion.button
              key={preference.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 * (index + 3) }}
              onClick={() => selectPreferredTime(preference.id)}
              className={`w-full p-4 rounded-xl border-2 text-left transition-all duration-200 hover:scale-105 ${preference.color}`}
            >
              <div className="flex items-center space-x-4">
                <div className="text-gray-700">
                  {preference.icon}
                </div>
                <div className="flex-1">
                  <div className="flex items-center justify-between mb-1">
                    <h3 className="font-semibold text-gray-900">{preference.title}</h3>
                    <span className="text-xs text-gray-500 font-medium">{preference.time}</span>
                  </div>
                  <p className="text-sm text-gray-600">{preference.description}</p>
                </div>
              </div>
            </motion.button>
          ))}
        </motion.div>
      </div>
    </div>
  );
}