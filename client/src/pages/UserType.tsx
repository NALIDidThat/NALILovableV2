import { motion } from "framer-motion";
import { Button } from "@/components/ui/button";
import { ArrowLeft, GraduationCap, Briefcase, ArrowRight, Users, Target, MessageCircle, CheckCircle } from "lucide-react";
import { useLocation } from "wouter";
import { triggerHapticFeedback } from "@/lib/telegram";
import { useState, useEffect } from "react";

interface OnboardingStepProps {
  title: string;
  description: string;
  icon: React.ReactNode;
  features: string[];
  currentStep: number;
  totalSteps: number;
}

const OnboardingStep = ({ title, description, icon, features, currentStep, totalSteps }: OnboardingStepProps) => (
  <div className="text-center">
    <motion.div
      initial={{ scale: 0 }}
      animate={{ scale: 1 }}
      transition={{ delay: 0.2, type: "spring", stiffness: 200 }}
      className="w-24 h-24 bg-gradient-to-br from-primary/20 to-primary/10 rounded-3xl flex items-center justify-center mx-auto mb-6"
    >
      {icon}
    </motion.div>
    
    <motion.h1
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.3 }}
      className="text-3xl font-bold text-gray-900 mb-4"
    >
      {title}
    </motion.h1>
    
    <motion.p
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.4 }}
      className="text-lg text-gray-600 mb-8 leading-relaxed"
    >
      {description}
    </motion.p>
    
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.5 }}
      className="space-y-4"
    >
      {features.map((feature, index) => (
        <div key={index} className="flex items-center space-x-3 text-left">
          <CheckCircle className="text-green-500 flex-shrink-0" size={20} />
          <span className="text-gray-700">{feature}</span>
        </div>
      ))}
    </motion.div>
  </div>
);

export default function UserType() {
  const [, setLocation] = useLocation();
  const [currentOnboardingStep, setCurrentOnboardingStep] = useState(0);
  const [showUserTypeSelection, setShowUserTypeSelection] = useState(false);

  // Check if user has already seen onboarding
  useEffect(() => {
    const hasSeenOnboarding = localStorage.getItem('nali_onboarding_completed');
    if (hasSeenOnboarding) {
      setShowUserTypeSelection(true);
    }
  }, []);

  const onboardingSteps = [
    {
      title: "Welcome to NALI",
      description: "Your personal accountability platform that helps you achieve goals through community support and local impact.",
      icon: <Target className="text-primary" size={40} />,
      features: [
        "Set meaningful personal and professional goals",
        "Track progress with milestone-based challenges",
        "Support local businesses and communities",
        "Build lasting accountability partnerships"
      ]
    },
    {
      title: "Find Your Partner",
      description: "Connect with like-minded individuals who will support your journey and celebrate your achievements.",
      icon: <Users className="text-primary" size={40} />,
      features: [
        "Match with accountability partners via Telegram",
        "Share progress and receive encouragement",
        "Approve each other's tasks and activities",
        "Build meaningful connections in your community"
      ]
    },
    {
      title: "Stay Connected",
      description: "Receive real-time notifications and updates to keep you motivated and on track with your goals.",
      icon: <MessageCircle className="text-primary" size={40} />,
      features: [
        "Get congratulatory messages for completed milestones",
        "Receive partner notifications and updates",
        "Join challenges and activities together",
        "Access a personalized feed of progress and achievements"
      ]
    }
  ];

  const handleBack = () => {
    triggerHapticFeedback('light');
    if (showUserTypeSelection) {
      setShowUserTypeSelection(false);
      setCurrentOnboardingStep(2);
    } else if (currentOnboardingStep > 0) {
      setCurrentOnboardingStep(currentOnboardingStep - 1);
    } else {
      setLocation('/signup');
    }
  };

  const handleNext = () => {
    triggerHapticFeedback('light');
    if (currentOnboardingStep < onboardingSteps.length - 1) {
      setCurrentOnboardingStep(currentOnboardingStep + 1);
    } else {
      localStorage.setItem('nali_onboarding_completed', 'true');
      setShowUserTypeSelection(true);
    }
  };

  const selectUserType = (type: 'student' | 'teacher' | 'professional' | 'parent') => {
    triggerHapticFeedback('selection');
    localStorage.setItem('nali_user_type', type);
    setTimeout(() => setLocation('/interest'), 300);
  };

  if (showUserTypeSelection) {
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
          <h2 className="text-2xl font-bold text-gray-900 ml-4">I am a...</h2>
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

        <div className="space-y-4">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
          >
            <Button
              onClick={() => selectUserType('student')}
              variant="outline"
              className="w-full p-6 h-auto border-2 border-gray-200 rounded-2xl text-left transition-all duration-200 hover:border-primary hover:bg-primary/5"
            >
              <div className="flex items-center space-x-4">
                <div className="w-16 h-16 bg-blue-100 rounded-2xl flex items-center justify-center">
                  <GraduationCap className="text-blue-600" size={32} />
                </div>
                <div className="flex-1">
                  <h3 className="text-xl font-semibold text-gray-900">Student</h3>
                  <p className="text-gray-600">Learning and building habits for success</p>
                </div>
              </div>
            </Button>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
          >
            <Button
              onClick={() => selectUserType('teacher')}
              variant="outline"
              className="w-full p-6 h-auto border-2 border-gray-200 rounded-2xl text-left transition-all duration-200 hover:border-primary hover:bg-primary/5"
            >
              <div className="flex items-center space-x-4">
                <div className="w-16 h-16 bg-purple-100 rounded-2xl flex items-center justify-center">
                  <Users className="text-purple-600" size={32} />
                </div>
                <div className="flex-1">
                  <h3 className="text-xl font-semibold text-gray-900">Teacher</h3>
                  <p className="text-gray-600">Helping others learn and grow</p>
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
              onClick={() => selectUserType('professional')}
              variant="outline"
              className="w-full p-6 h-auto border-2 border-gray-200 rounded-2xl text-left transition-all duration-200 hover:border-primary hover:bg-primary/5"
            >
              <div className="flex items-center space-x-4">
                <div className="w-16 h-16 bg-green-100 rounded-2xl flex items-center justify-center">
                  <Briefcase className="text-green-600" size={32} />
                </div>
                <div className="flex-1">
                  <h3 className="text-xl font-semibold text-gray-900">Professional</h3>
                  <p className="text-gray-600">Developing skills and making impact at work</p>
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
              onClick={() => selectUserType('parent')}
              variant="outline"
              className="w-full p-6 h-auto border-2 border-gray-200 rounded-2xl text-left transition-all duration-200 hover:border-primary hover:bg-primary/5"
            >
              <div className="flex items-center space-x-4">
                <div className="w-16 h-16 bg-orange-100 rounded-2xl flex items-center justify-center">
                  <Target className="text-orange-600" size={32} />
                </div>
                <div className="flex-1">
                  <h3 className="text-xl font-semibold text-gray-900">Parent</h3>
                  <p className="text-gray-600">Supporting family growth and development</p>
                </div>
              </div>
            </Button>
          </motion.div>
        </div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
          className="mt-12 p-6 bg-blue-50 rounded-2xl"
        >
          <h4 className="font-semibold text-gray-900 mb-2">Why we ask this?</h4>
          <p className="text-sm text-gray-600">
            We customize your experience and challenges based on your current life stage to provide the most relevant growth opportunities.
          </p>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="p-6 min-h-screen flex flex-col">
      <motion.div
        initial={{ opacity: 0, x: -20 }}
        animate={{ opacity: 1, x: 0 }}
        className="flex items-center justify-between mb-8"
      >
        <button onClick={handleBack} className="p-2 -ml-2 rounded-lg">
          <ArrowLeft className="text-gray-600" size={24} />
        </button>
        <span className="text-sm text-gray-500">
          {currentOnboardingStep + 1} of {onboardingSteps.length}
        </span>
      </motion.div>

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
        className="flex justify-center mb-8"
      >
        <div className="flex space-x-2">
          {onboardingSteps.map((_, index) => (
            <div
              key={index}
              className={`w-8 h-2 rounded-full transition-colors duration-300 ${
                index <= currentOnboardingStep ? 'bg-primary' : 'bg-gray-200'
              }`}
            />
          ))}
        </div>
      </motion.div>

      <div className="flex-1 flex items-center justify-center">
        <div className="max-w-md w-full">
          <OnboardingStep
            {...onboardingSteps[currentOnboardingStep]}
            currentStep={currentOnboardingStep + 1}
            totalSteps={onboardingSteps.length}
          />
        </div>
      </div>

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.6 }}
        className="mt-8"
      >
        <Button
          onClick={handleNext}
          className="w-full py-4 text-lg font-semibold rounded-2xl"
        >
          {currentOnboardingStep < onboardingSteps.length - 1 ? (
            <>
              Next
              <ArrowRight className="ml-2" size={20} />
            </>
          ) : (
            "Get Started"
          )}
        </Button>
      </motion.div>
    </div>
  );
}
