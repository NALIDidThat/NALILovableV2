import { motion } from 'framer-motion';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Sparkles, ArrowRight, ArrowLeft } from 'lucide-react';
import { useLocation } from 'wouter';
import { triggerHapticFeedback } from '@/lib/telegram';

export default function Introduction5() {
  const [, setLocation] = useLocation();

  const handleNext = () => {
    triggerHapticFeedback('light');
    setLocation('/onboarding/auth');
  };

  const handleBack = () => {
    triggerHapticFeedback('light');
    setLocation('/onboarding/introduction-4');
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-pink-500 to-nali-primary flex items-center justify-center p-6">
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
              className="w-20 h-20 bg-nali-primary/10 rounded-full flex items-center justify-center mx-auto mb-6"
            >
              <Sparkles className="text-nali-primary" size={40} />
            </motion.div>

            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.5 }}
            >
              <h1 className="text-2xl font-bold text-gray-900 mb-4">
                Ready to Start Your Journey?
              </h1>
              
              <p className="text-gray-600 mb-6 leading-relaxed">
                You're about to join a community of achievers who are transforming their lives 
                one milestone at a time. Let's create your personalized NALI experience.
              </p>

              <div className="bg-gradient-to-r from-nali-primary/10 to-pink-100 rounded-lg p-4 mb-6">
                <p className="text-sm text-nali-primary font-medium">
                  Your transformation begins today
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
                  className="flex-1 bg-gradient-to-r from-nali-primary to-pink-600 hover:from-nali-primary/90 hover:to-pink-700 text-white"
                  size="lg"
                >
                  Get Started
                  <ArrowRight className="ml-2" size={20} />
                </Button>
              </div>

              <div className="flex justify-center space-x-2">
                <div className="w-3 h-3 bg-gray-200 rounded-full"></div>
                <div className="w-3 h-3 bg-gray-200 rounded-full"></div>
                <div className="w-3 h-3 bg-gray-200 rounded-full"></div>
                <div className="w-3 h-3 bg-gray-200 rounded-full"></div>
                <div className="w-3 h-3 bg-nali-primary rounded-full"></div>
              </div>
            </motion.div>
          </CardContent>
        </Card>
      </motion.div>
    </div>
  );
}