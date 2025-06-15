import { motion } from "framer-motion";
import { Button } from "@/components/ui/button";
import { Target, Users, MessageCircle } from "lucide-react";
import { useLocation } from "wouter";
import { triggerHapticFeedback } from "@/lib/telegram";

export default function Welcome() {
  const [, setLocation] = useLocation();

  const handleStart = () => {
    triggerHapticFeedback('light');
    setLocation('/onboarding/user-type');
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-pink-50 to-purple-50 p-6">
      <div className="max-w-md mx-auto">
        {/* Progress indicator */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex justify-center mb-8 mt-8"
        >
          <div className="flex space-x-2">
            <div className="w-8 h-2 bg-primary rounded-full"></div>
            <div className="w-8 h-2 bg-gray-200 rounded-full"></div>
            <div className="w-8 h-2 bg-gray-200 rounded-full"></div>
            <div className="w-8 h-2 bg-gray-200 rounded-full"></div>
            <div className="w-8 h-2 bg-gray-200 rounded-full"></div>
          </div>
        </motion.div>

        {/* Welcome content */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="text-center mb-8"
        >
          <div className="mb-6">
            <Target className="text-primary mx-auto mb-4" size={60} />
          </div>
          <h1 className="text-3xl font-bold text-gray-900 mb-4">Welcome to NALI</h1>
          <p className="text-gray-600 text-lg leading-relaxed">
            Your personal accountability platform that helps you achieve goals through community support and meaningful connections.
          </p>
        </motion.div>

        {/* Features preview */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
          className="space-y-4 mb-8"
        >
          <div className="flex items-center space-x-4 bg-white/80 rounded-lg p-4">
            <Target className="text-primary flex-shrink-0" size={24} />
            <div>
              <h3 className="font-semibold text-gray-900">Personalized Goals</h3>
              <p className="text-sm text-gray-600">Set and track meaningful objectives tailored to you</p>
            </div>
          </div>
          
          <div className="flex items-center space-x-4 bg-white/80 rounded-lg p-4">
            <Users className="text-primary flex-shrink-0" size={24} />
            <div>
              <h3 className="font-semibold text-gray-900">Accountability Partners</h3>
              <p className="text-sm text-gray-600">Connect with like-minded people for mutual support</p>
            </div>
          </div>
          
          <div className="flex items-center space-x-4 bg-white/80 rounded-lg p-4">
            <MessageCircle className="text-primary flex-shrink-0" size={24} />
            <div>
              <h3 className="font-semibold text-gray-900">Real-time Updates</h3>
              <p className="text-sm text-gray-600">Stay motivated with progress notifications</p>
            </div>
          </div>
        </motion.div>

        {/* CTA */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.6 }}
        >
          <Button 
            onClick={handleStart}
            className="w-full h-12 text-lg"
            style={{ backgroundColor: '#f20789' }}
          >
            Let's Get Started
          </Button>
          <p className="text-xs text-gray-500 text-center mt-3">
            Takes 2-3 minutes to personalize your experience
          </p>
        </motion.div>
      </div>
    </div>
  );
}