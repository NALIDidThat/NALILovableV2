import { motion } from 'framer-motion';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Target, ArrowRight } from 'lucide-react';
import { useLocation } from 'wouter';
import { triggerHapticFeedback } from '@/lib/telegram';

export default function Introduction1() {
  const [, setLocation] = useLocation();

  const handleNext = () => {
    triggerHapticFeedback('light');
    setLocation('/onboarding/introduction-2');
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-nali-primary to-nali-secondary flex items-center justify-center p-6">
      <motion.div
        initial={{ opacity: 0, y: 50 }}
        animate={{ opacity: 1, y: 0 }}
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
              <Target className="text-nali-primary" size={40} />
            </motion.div>

            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.5 }}
            >
              <h1 className="text-2xl font-bold text-gray-900 mb-4">
                Transform Your Goals Into Reality
              </h1>
              
              <p className="text-gray-600 mb-6 leading-relaxed">
                NALI helps you build lasting habits and achieve your personal goals through 
                structured challenges, milestone tracking, and accountability partnerships.
              </p>

              <div className="bg-nali-primary/5 rounded-lg p-4 mb-6">
                <p className="text-sm text-nali-primary font-medium">
                  Join thousands of users who've transformed their lives with NALI
                </p>
              </div>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.7 }}
              className="space-y-4"
            >
              <Button 
                onClick={handleNext}
                className="w-full bg-nali-primary hover:bg-nali-primary/90 text-white py-3"
                size="lg"
              >
                Continue
                <ArrowRight className="ml-2" size={20} />
              </Button>

              <div className="flex justify-center space-x-2">
                <div className="w-3 h-3 bg-nali-primary rounded-full"></div>
                <div className="w-3 h-3 bg-gray-200 rounded-full"></div>
                <div className="w-3 h-3 bg-gray-200 rounded-full"></div>
                <div className="w-3 h-3 bg-gray-200 rounded-full"></div>
                <div className="w-3 h-3 bg-gray-200 rounded-full"></div>
              </div>
            </motion.div>
          </CardContent>
        </Card>
      </motion.div>
    </div>
  );
}