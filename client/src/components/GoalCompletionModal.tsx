import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Trophy, 
  Star, 
  Target, 
  ArrowRight, 
  Sparkles,
  PartyPopper
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { useLocation } from 'wouter';

interface GoalCompletionModalProps {
  isOpen: boolean;
  onClose: () => void;
  completedGoal: {
    title: string;
    focusArea: string;
    totalMilestones: number;
    totalXP: number;
  };
  nextGoalInfo?: {
    activity?: {
      title: string;
      description: string;
      focusArea: string;
    };
    suggestNewGoal?: boolean;
    message?: string;
  };
}

export default function GoalCompletionModal({
  isOpen,
  onClose,
  completedGoal,
  nextGoalInfo
}: GoalCompletionModalProps) {
  const [, setLocation] = useLocation();
  const [showConfetti, setShowConfetti] = useState(false);

  useEffect(() => {
    if (isOpen) {
      setShowConfetti(true);
      const timer = setTimeout(() => setShowConfetti(false), 3000);
      return () => clearTimeout(timer);
    }
  }, [isOpen]);

  const handleContinue = () => {
    onClose();
    if (nextGoalInfo?.suggestNewGoal) {
      setLocation('/activity-assignment');
    } else {
      setLocation('/profile');
    }
  };

  const handleViewNewGoal = () => {
    onClose();
    setLocation('/profile');
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4"
            onClick={onClose}
          />

          {/* Modal */}
          <motion.div
            initial={{ opacity: 0, scale: 0.8, y: 50 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.8, y: 50 }}
            transition={{ type: "spring", damping: 25, stiffness: 300 }}
            className="fixed inset-0 z-50 flex items-center justify-center p-4 pointer-events-none"
          >
            <Card className="w-full max-w-md bg-white shadow-2xl pointer-events-auto overflow-hidden">
              <CardContent className="p-0">
                {/* Header Section */}
                <div className="bg-gradient-to-br from-pink-500 to-purple-600 text-white p-6 text-center relative overflow-hidden">
                  {/* Confetti Animation */}
                  {showConfetti && (
                    <div className="absolute inset-0">
                      {[...Array(20)].map((_, i) => (
                        <motion.div
                          key={i}
                          className="absolute w-2 h-2 bg-yellow-300 rounded-full"
                          initial={{
                            x: "50%",
                            y: "50%",
                            scale: 0,
                          }}
                          animate={{
                            x: `${Math.random() * 100}%`,
                            y: `${Math.random() * 100}%`,
                            scale: [0, 1, 0],
                            rotate: Math.random() * 360,
                          }}
                          transition={{
                            duration: 2 + Math.random(),
                            ease: "easeOut",
                          }}
                        />
                      ))}
                    </div>
                  )}

                  <motion.div
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                    transition={{ delay: 0.2, type: "spring", damping: 15 }}
                    className="relative z-10"
                  >
                    <div className="w-20 h-20 bg-white/20 rounded-full flex items-center justify-center mx-auto mb-4">
                      <Trophy className="w-12 h-12 text-yellow-300" />
                    </div>
                    <h2 className="text-2xl font-bold mb-2">Goal Completed!</h2>
                    <p className="text-pink-100">Congratulations on completing</p>
                    <p className="text-lg font-semibold">{completedGoal.title}</p>
                  </motion.div>
                </div>

                {/* Stats Section */}
                <div className="p-6 bg-gray-50">
                  <div className="grid grid-cols-3 gap-4 mb-6">
                    <div className="text-center">
                      <div className="w-12 h-12 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-2">
                        <Target className="w-6 h-6 text-green-600" />
                      </div>
                      <p className="text-sm text-gray-600">Milestones</p>
                      <p className="text-xl font-bold text-gray-900">{completedGoal.totalMilestones}</p>
                    </div>
                    <div className="text-center">
                      <div className="w-12 h-12 bg-purple-100 rounded-full flex items-center justify-center mx-auto mb-2">
                        <Sparkles className="w-6 h-6 text-purple-600" />
                      </div>
                      <p className="text-sm text-gray-600">Focus Area</p>
                      <p className="text-sm font-semibold text-gray-900 capitalize">{completedGoal.focusArea}</p>
                    </div>
                    <div className="text-center">
                      <div className="w-12 h-12 bg-yellow-100 rounded-full flex items-center justify-center mx-auto mb-2">
                        <Star className="w-6 h-6 text-yellow-600" />
                      </div>
                      <p className="text-sm text-gray-600">Total XP</p>
                      <p className="text-xl font-bold text-gray-900">{completedGoal.totalXP}</p>
                    </div>
                  </div>

                  {/* Next Steps */}
                  {nextGoalInfo?.activity ? (
                    <motion.div
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: 0.5 }}
                      className="bg-white rounded-xl p-4 mb-6 border border-gray-200"
                    >
                      <div className="flex items-center gap-3 mb-3">
                        <div className="w-8 h-8 bg-blue-100 rounded-full flex items-center justify-center">
                          <ArrowRight className="w-4 h-4 text-blue-600" />
                        </div>
                        <div>
                          <h3 className="font-semibold text-gray-900">Next Goal Ready</h3>
                          <p className="text-sm text-gray-600">{nextGoalInfo.message}</p>
                        </div>
                      </div>
                      <div className="bg-gradient-to-r from-blue-50 to-indigo-50 rounded-lg p-3">
                        <h4 className="font-medium text-gray-900 mb-1">{nextGoalInfo.activity.title}</h4>
                        <p className="text-sm text-gray-600">{nextGoalInfo.activity.description}</p>
                      </div>
                    </motion.div>
                  ) : nextGoalInfo?.suggestNewGoal ? (
                    <motion.div
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: 0.5 }}
                      className="bg-white rounded-xl p-4 mb-6 border border-gray-200"
                    >
                      <div className="flex items-center gap-3 mb-3">
                        <div className="w-8 h-8 bg-purple-100 rounded-full flex items-center justify-center">
                          <PartyPopper className="w-4 h-4 text-purple-600" />
                        </div>
                        <div>
                          <h3 className="font-semibold text-gray-900">All Goals Complete!</h3>
                          <p className="text-sm text-gray-600">Time to explore new challenges</p>
                        </div>
                      </div>
                      <div className="bg-gradient-to-r from-purple-50 to-pink-50 rounded-lg p-3">
                        <p className="text-sm text-gray-700">
                          You've mastered this focus area. Ready to tackle new personal development goals?
                        </p>
                      </div>
                    </motion.div>
                  ) : null}

                  {/* Action Buttons */}
                  <div className="space-y-3">
                    {nextGoalInfo?.activity ? (
                      <Button
                        onClick={handleViewNewGoal}
                        className="w-full bg-gradient-to-r from-blue-500 to-indigo-500 hover:from-blue-600 hover:to-indigo-600"
                      >
                        <ArrowRight className="w-4 h-4 mr-2" />
                        Continue with Next Goal
                      </Button>
                    ) : nextGoalInfo?.suggestNewGoal ? (
                      <Button
                        onClick={handleContinue}
                        className="w-full bg-gradient-to-r from-purple-500 to-pink-500 hover:from-purple-600 hover:to-pink-600"
                      >
                        <Target className="w-4 h-4 mr-2" />
                        Explore New Goals
                      </Button>
                    ) : (
                      <Button
                        onClick={handleContinue}
                        className="w-full bg-gradient-to-r from-pink-500 to-purple-500 hover:from-pink-600 hover:to-purple-600"
                      >
                        Continue
                      </Button>
                    )}
                    
                    <Button
                      variant="outline"
                      onClick={onClose}
                      className="w-full"
                    >
                      Close
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}