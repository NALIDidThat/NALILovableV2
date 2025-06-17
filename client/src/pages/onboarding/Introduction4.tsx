import { motion } from 'framer-motion';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Zap, ArrowRight, ArrowLeft } from 'lucide-react';
import { useLocation } from 'wouter';
import { triggerHapticFeedback } from '@/lib/telegram';

export default function Introduction4() {
  const [, setLocation] = useLocation();

  const handleNext = () => {
    triggerHapticFeedback('light');
    setLocation('/onboarding/introduction-5');
  };

  const handleBack = () => {
    triggerHapticFeedback('light');
    setLocation('/onboarding/introduction-3');
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-500 to-pink-500 flex items-center justify-center p-6">
      <motion.div
        initial={{ opacity: 0, x: 50 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ duration: 0.6 }}
        className="max-w-md w-full"
      >
        <Card className="bg-white/95 backdrop-blur-sm shadow-2xl border-0">
          <CardContent className="p-8 text-center">
            <motion.div
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              transition={{ delay: 0.3, type: "spring", stiffness: 200 }}
              className="w-20 h-20 bg-pink-100 rounded-full flex items-center justify-center mx-auto mb-6"
            >
              <Zap className="text-pink-600" size={40} />
            </motion.div>

            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.5 }}
            >
              <h1 className="text-2xl font-bold text-gray-900 mb-4">
                Telegram Integration & AI Coaching
              </h1>
              
              <p className="text-gray-600 mb-6 leading-relaxed">
                Get personalized AI coaching and instant notifications through Telegram. 
                Your AI coach adapts to your progress and provides tailored guidance.
              </p>

              <div className="bg-pink-50 rounded-lg p-4 mb-6">
                <p className="text-sm text-pink-700 font-medium">
                  24/7 support right in your pocket
                </p>
              </div>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.7 }}
              className="space-y-4"
            >
              <div className="flex gap-3">
                <Button 
                  onClick={handleBack}
                  variant="outline"
                  className="flex-1"
                >
                  <ArrowLeft className="mr-2" size={20} />
                  Back
                </Button>
                <Button 
                  onClick={handleNext}
                  className="flex-1 bg-pink-600 hover:bg-pink-700 text-white"
                >
                  Continue
                  <ArrowRight className="ml-2" size={20} />
                </Button>
              </div>

              <div className="flex justify-center space-x-2">
                <div className="w-3 h-3 bg-gray-200 rounded-full"></div>
                <div className="w-3 h-3 bg-gray-200 rounded-full"></div>
                <div className="w-3 h-3 bg-gray-200 rounded-full"></div>
                <div className="w-3 h-3 bg-pink-600 rounded-full"></div>
                <div className="w-3 h-3 bg-gray-200 rounded-full"></div>
              </div>
            </motion.div>
          </CardContent>
        </Card>
      </motion.div>
    </div>
  );
}