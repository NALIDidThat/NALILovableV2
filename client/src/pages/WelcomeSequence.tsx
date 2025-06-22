import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useLocation } from "wouter";
import { 
  Brain, 
  Target, 
  Users, 
  Sparkles, 
  ArrowRight,
  Star,
  CheckCircle,
  Bot
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { playSound } from "@/lib/sounds";

interface WelcomeStep {
  id: number;
  title: string;
  subtitle: string;
  description: string;
  icon: React.ComponentType<any>;
  color: string;
  features: string[];
}

const welcomeSteps: WelcomeStep[] = [
  {
    id: 1,
    title: "Welcome to NALI",
    subtitle: "Your Personal Growth Companion",
    description: "Transform your daily habits into meaningful achievements with AI-powered guidance and accountability.",
    icon: Bot,
    color: "from-[#f20789] to-[#04adbf]",
    features: [
      "Personalized development plans",
      "AI coaching with NALI assistant", 
      "Real-time progress tracking"
    ]
  },
  {
    id: 2,
    title: "Set Your Goals",
    subtitle: "Define Your Success",
    description: "Create SMART goals that align with your values and aspirations. Our AI helps break them into actionable steps.",
    icon: Target,
    color: "from-[#04adbf] to-[#f20789]",
    features: [
      "SMART goal framework",
      "Milestone tracking",
      "Achievement celebrations"
    ]
  },
  {
    id: 3,
    title: "Build Habits",
    subtitle: "Small Steps, Big Changes",
    description: "Develop sustainable habits through structured routines and consistent practice with gentle reminders.",
    icon: Brain,
    color: "from-[#f20789] to-[#04adbf]",
    features: [
      "Daily habit tracking",
      "Streak counters",
      "Smart reminders"
    ]
  },
  {
    id: 4,
    title: "Connect & Grow",
    subtitle: "Accountability Partners",
    description: "Join forces with like-minded individuals for mutual support, motivation, and shared growth experiences.",
    icon: Users,
    color: "from-[#04adbf] to-[#f20789]",
    features: [
      "Partner matching",
      "Shared challenges",
      "Community support"
    ]
  }
];

export default function WelcomeSequence() {
  const [currentStep, setCurrentStep] = useState(0);
  const [isComplete, setIsComplete] = useState(false);
  const [, setLocation] = useLocation();

  const handleNext = () => {
    playSound.click();
    if (currentStep < welcomeSteps.length - 1) {
      playSound.pageTransition();
      setCurrentStep(currentStep + 1);
    } else {
      playSound.success();
      setIsComplete(true);
      setTimeout(() => {
        setLocation('/auth');
      }, 1500);
    }
  };

  const handleSkip = () => {
    playSound.click();
    setLocation('/auth');
  };

  const currentWelcomeStep = welcomeSteps[currentStep];

  if (isComplete) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-[#f20789] via-[#04adbf] to-[#f20789] flex items-center justify-center p-4">
        <motion.div
          initial={{ scale: 0.8, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          className="text-center"
        >
          <motion.div
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ delay: 0.2, type: "spring", duration: 0.8 }}
            className="w-24 h-24 bg-white rounded-full flex items-center justify-center mx-auto mb-6"
          >
            <CheckCircle className="w-12 h-12 text-[#f20789]" />
          </motion.div>
          <motion.h1
            initial={{ y: 20, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ delay: 0.4 }}
            className="text-3xl font-bold text-white mb-4"
          >
            Welcome Aboard!
          </motion.h1>
          <motion.p
            initial={{ y: 20, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ delay: 0.6 }}
            className="text-white/90 text-lg"
          >
            Let's start your growth journey
          </motion.p>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 overflow-hidden">
      {/* Progress Bar */}
      <div className="fixed top-0 left-0 right-0 z-50 bg-white/95 backdrop-blur-sm border-b border-gray-200">
        <div className="h-1 bg-gray-200">
          <motion.div
            className="h-full bg-gradient-to-r from-[#f20789] to-[#04adbf]"
            initial={{ width: "0%" }}
            animate={{ width: `${((currentStep + 1) / welcomeSteps.length) * 100}%` }}
            transition={{ duration: 0.5, ease: "easeInOut" }}
          />
        </div>
        <div className="flex justify-between items-center px-6 py-4">
          <div className="text-sm text-gray-600">
            Step {currentStep + 1} of {welcomeSteps.length}
          </div>
          <Button
            variant="ghost"
            size="sm"
            onClick={handleSkip}
            className="text-gray-600 hover:text-gray-800"
          >
            Skip
          </Button>
        </div>
      </div>

      {/* Main Content */}
      <div className="pt-20 px-6 pb-32 max-w-md mx-auto">
        <AnimatePresence mode="wait">
          <motion.div
            key={currentStep}
            initial={{ opacity: 0, x: 300 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -300 }}
            transition={{ duration: 0.4, ease: "easeInOut" }}
            className="space-y-8"
          >
            {/* Icon */}
            <motion.div
              initial={{ scale: 0, rotate: -180 }}
              animate={{ scale: 1, rotate: 0 }}
              transition={{ delay: 0.2, type: "spring", duration: 0.8 }}
              className="text-center"
            >
              <div className={`w-24 h-24 rounded-full bg-gradient-to-r ${currentWelcomeStep.color} flex items-center justify-center mx-auto mb-6 shadow-lg`}>
                <currentWelcomeStep.icon className="w-12 h-12 text-white" />
              </div>
            </motion.div>

            {/* Title */}
            <motion.div
              initial={{ y: 30, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              transition={{ delay: 0.3 }}
              className="text-center space-y-3"
            >
              <h1 className="text-3xl font-bold text-gray-900">
                {currentWelcomeStep.title}
              </h1>
              <p className="text-lg text-gray-600 font-medium">
                {currentWelcomeStep.subtitle}
              </p>
              <p className="text-gray-500 leading-relaxed">
                {currentWelcomeStep.description}
              </p>
            </motion.div>

            {/* Features */}
            <motion.div
              initial={{ y: 30, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              transition={{ delay: 0.4 }}
            >
              <Card className="bg-white/80 backdrop-blur-sm border-0 shadow-xl">
                <CardContent className="p-6">
                  <div className="space-y-4">
                    {currentWelcomeStep.features.map((feature, index) => (
                      <motion.div
                        key={index}
                        initial={{ x: -20, opacity: 0 }}
                        animate={{ x: 0, opacity: 1 }}
                        transition={{ delay: 0.5 + index * 0.1 }}
                        className="flex items-center space-x-3"
                      >
                        <div className={`w-8 h-8 rounded-full bg-gradient-to-r ${currentWelcomeStep.color} flex items-center justify-center flex-shrink-0`}>
                          <Star className="w-4 h-4 text-white" />
                        </div>
                        <span className="text-gray-700 font-medium">{feature}</span>
                      </motion.div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            </motion.div>

            {/* Decorative Elements */}
            <motion.div
              initial={{ scale: 0, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ delay: 0.6 }}
              className="flex justify-center space-x-2"
            >
              {Array.from({ length: 5 }).map((_, i) => (
                <motion.div
                  key={i}
                  initial={{ y: 0 }}
                  animate={{ y: [-2, 2, -2] }}
                  transition={{
                    duration: 2,
                    repeat: Infinity,
                    delay: i * 0.2,
                    ease: "easeInOut"
                  }}
                  className="w-2 h-2 bg-gradient-to-r from-[#f20789] to-[#04adbf] rounded-full"
                />
              ))}
            </motion.div>
          </motion.div>
        </AnimatePresence>
      </div>

      {/* Navigation */}
      <div className="fixed bottom-0 left-0 right-0 bg-white/95 backdrop-blur-sm border-t border-gray-200 p-6">
        <div className="max-w-md mx-auto">
          <motion.div
            initial={{ y: 50, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ delay: 0.7 }}
          >
            <Button
              onClick={handleNext}
              className={`w-full h-14 rounded-xl bg-gradient-to-r ${currentWelcomeStep.color} hover:shadow-lg transition-all duration-300 text-white font-semibold text-lg`}
            >
              {currentStep < welcomeSteps.length - 1 ? (
                <div className="flex items-center justify-center space-x-2">
                  <span>Continue</span>
                  <ArrowRight className="w-5 h-5" />
                </div>
              ) : (
                <div className="flex items-center justify-center space-x-2">
                  <span>Get Started</span>
                  <Sparkles className="w-5 h-5" />
                </div>
              )}
            </Button>
          </motion.div>

          {/* Step Indicators */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.8 }}
            className="flex justify-center space-x-2 mt-4"
          >
            {welcomeSteps.map((_, index) => (
              <motion.div
                key={index}
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                transition={{ delay: 0.8 + index * 0.1 }}
                className={`w-2 h-2 rounded-full transition-all duration-300 ${
                  index === currentStep
                    ? `bg-gradient-to-r ${currentWelcomeStep.color}`
                    : index < currentStep
                    ? 'bg-[#04adbf]'
                    : 'bg-gray-300'
                }`}
              />
            ))}
          </motion.div>
        </div>
      </div>
    </div>
  );
}