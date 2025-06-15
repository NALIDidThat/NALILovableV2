import { motion } from "framer-motion";
import { Button } from "@/components/ui/button";
import { ArrowLeft, Heart, Rocket, HandHeart, Target, BookOpen, Users, TrendingUp } from "lucide-react";
import { useLocation } from "wouter";
import { triggerHapticFeedback } from "@/lib/telegram";

export default function Interest() {
  const [, setLocation] = useLocation();

  const handleBack = () => {
    triggerHapticFeedback('light');
    setLocation('/user-type');
  };

  const selectFocusArea = (focusArea: 'productivity' | 'habits' | 'learning' | 'community') => {
    triggerHapticFeedback('selection');
    localStorage.setItem('nali_focus_area', focusArea);
    setTimeout(() => setLocation('/challenge-assignment'), 300);
  };

  return (
    <div className="p-6 min-h-screen">
      <motion.div
        initial={{ opacity: 0, x: -20 }}
        animate={{ opacity: 1, x: 0 }}
        className="flex items-center mb-8"
      >
        <button onClick={handleBack} className="p-2 -ml-2 rounded-lg">
          <ArrowLeft className="text-gray-600" size={24} />
        </button>
        <h2 className="text-2xl font-bold text-gray-900 ml-4">Choose Your Focus</h2>
      </motion.div>

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
        className="flex justify-center mb-8"
      >
        <div className="flex space-x-2">
          <div className="w-8 h-2 bg-primary rounded-full"></div>
          <div className="w-8 h-2 bg-primary rounded-full"></div>
          <div className="w-8 h-2 bg-primary rounded-full"></div>
          <div className="w-8 h-2 bg-gray-200 rounded-full"></div>
        </div>
      </motion.div>

      <motion.p
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2 }}
        className="text-gray-600 mb-6"
      >
        Select your focus area. We'll assign you a curated activity to help you build momentum and accountability.
      </motion.p>

      <div className="space-y-4">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
        >
          <Button
            onClick={() => selectFocusArea('productivity')}
            variant="outline"
            className="w-full p-6 h-auto border-2 border-gray-200 rounded-2xl text-left transition-all duration-200 hover:border-primary hover:bg-primary/5"
          >
            <div className="flex items-center space-x-4">
              <div className="w-16 h-16 bg-blue-100 rounded-2xl flex items-center justify-center">
                <TrendingUp className="text-blue-600" size={32} />
              </div>
              <div className="flex-1">
                <h3 className="text-xl font-semibold text-gray-900">Improve Productivity</h3>
                <p className="text-gray-600">Build systems and routines for better focus</p>
              </div>
            </div>
          </Button>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
        >
          <Button
            onClick={() => selectFocusArea('habits')}
            variant="outline"
            className="w-full p-6 h-auto border-2 border-gray-200 rounded-2xl text-left transition-all duration-200 hover:border-primary hover:bg-primary/5"
          >
            <div className="flex items-center space-x-4">
              <div className="w-16 h-16 bg-green-100 rounded-2xl flex items-center justify-center">
                <Target className="text-green-600" size={32} />
              </div>
              <div className="flex-1">
                <h3 className="text-xl font-semibold text-gray-900">Build a Habit</h3>
                <p className="text-gray-600">Form consistent positive daily practices</p>
              </div>
            </div>
          </Button>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.5 }}
        >
          <Button
            onClick={() => selectFocusArea('learning')}
            variant="outline"
            className="w-full p-6 h-auto border-2 border-gray-200 rounded-2xl text-left transition-all duration-200 hover:border-primary hover:bg-primary/5"
          >
            <div className="flex items-center space-x-4">
              <div className="w-16 h-16 bg-purple-100 rounded-2xl flex items-center justify-center">
                <BookOpen className="text-purple-600" size={32} />
              </div>
              <div className="flex-1">
                <h3 className="text-xl font-semibold text-gray-900">Help Others Learn</h3>
                <p className="text-gray-600">Share knowledge and support others' growth</p>
              </div>
            </div>
          </Button>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.6 }}
        >
          <Button
            onClick={() => selectFocusArea('community')}
            variant="outline"
            className="w-full p-6 h-auto border-2 border-gray-200 rounded-2xl text-left transition-all duration-200 hover:border-primary hover:bg-primary/5"
          >
            <div className="flex items-center space-x-4">
              <div className="w-16 h-16 bg-orange-100 rounded-2xl flex items-center justify-center">
                <Users className="text-orange-600" size={32} />
              </div>
              <div className="flex-1">
                <h3 className="text-xl font-semibold text-gray-900">Community Impact</h3>
                <p className="text-gray-600">Make a difference in your local community</p>
              </div>
            </div>
          </Button>
        </motion.div>
      </div>
    </div>
  );
}
