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
  Bot,
  ChevronLeft,
  Play,
  Zap,
  Heart,
  Trophy,
  Shield,
  Rocket
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { playSound } from "@/lib/sounds";
import { triggerHapticFeedback } from "@/lib/telegram";

interface WelcomeStep {
  id: number;
  title: string;
  subtitle: string;
  icon: React.ComponentType<any>;
  color: string;
  features: Array<{
    text: string;
    icon: React.ComponentType<any>;
    highlight?: boolean;
  }>;
  stats?: {
    label: string;
    value: string;
  }[];
  preview?: {
    type: "demo" | "benefit";
    content: string;
  };
}

const welcomeSteps: WelcomeStep[] = [
  {
    id: 1,
    title: "Welcome to NALI",
    subtitle: "Your AI-Powered Growth Companion",
    icon: Bot,
    color: "from-[#f20789] to-[#04adbf]",
    features: [
      { text: "AI coaching tailored to your goals", icon: Zap, highlight: true },
      { text: "XP rewards and achievement system", icon: Trophy },
      { text: "Real-time progress insights", icon: Target }
    ],
    stats: [
      { label: "Success Rate", value: "94%" },
      { label: "Daily Users", value: "10K+" }
    ],
    preview: {
      type: "benefit",
      content: "Join thousands achieving their goals faster with NALI's proven system"
    }
  },
  {
    id: 2,
    title: "Set Your Goals",
    subtitle: "Turn Dreams into Actionable Plans",
    icon: Target,
    color: "from-[#04adbf] to-[#f20789]",
    features: [
      { text: "SMART goal framework integration", icon: Star, highlight: true },
      { text: "AI-generated milestone breakdown", icon: Brain },
      { text: "Achievement celebration system", icon: Sparkles }
    ],
    stats: [
      { label: "Avg Goals Completed", value: "8.5" },
      { label: "XP Earned Per Goal", value: "750" }
    ],
    preview: {
      type: "demo",
      content: "Example: 'Morning Routine Mastery' → 5 milestones → 520 XP total"
    }
  },
  {
    id: 3,
    title: "Build Habits",
    subtitle: "Small Steps, Massive Results",
    icon: Brain,
    color: "from-[#f20789] to-[#04adbf]",
    features: [
      { text: "Daily habit tracking system", icon: Shield, highlight: true },
      { text: "Streak counters with rewards", icon: Trophy },
      { text: "Smart reminder notifications", icon: Heart }
    ],
    stats: [
      { label: "Avg Streak Length", value: "21 days" },
      { label: "Habit Success Rate", value: "89%" }
    ],
    preview: {
      type: "benefit",
      content: "Build habits that stick with our proven 21-day formation method"
    }
  },
  {
    id: 4,
    title: "Connect & Grow",
    subtitle: "Accountability That Actually Works",
    icon: Users,
    color: "from-[#04adbf] to-[#f20789]",
    features: [
      { text: "Multi-partner accountability system", icon: Users, highlight: true },
      { text: "Shared progress tracking", icon: Target },
      { text: "Real-time activity feed", icon: Rocket }
    ],
    stats: [
      { label: "Partner Success Boost", value: "+67%" },
      { label: "Active Partnerships", value: "5K+" }
    ],
    preview: {
      type: "benefit",
      content: "People with accountability partners are 67% more likely to achieve their goals"
    }
  }
];

export default function WelcomeSequence() {
  const [currentStep, setCurrentStep] = useState(0);
  const [isComplete, setIsComplete] = useState(false);
  const [showDemo, setShowDemo] = useState(false);
  const [, setLocation] = useLocation();

  useEffect(() => {
    // Auto-show demo/preview after 2 seconds on each step
    const timer = setTimeout(() => {
      setShowDemo(true);
    }, 2000);
    return () => clearTimeout(timer);
  }, [currentStep]);

  const handleNext = () => {
    triggerHapticFeedback('light');
    playSound.onboardingProgress();
    setShowDemo(false);
    
    if (currentStep < welcomeSteps.length - 1) {
      setCurrentStep(currentStep + 1);
    } else {
      setIsComplete(true);
      playSound.welcomeComplete();
    }
  };

  const handlePrevious = () => {
    if (currentStep > 0) {
      triggerHapticFeedback('light');
      playSound.click();
      setShowDemo(false);
      setCurrentStep(currentStep - 1);
    }
  };

  const handleSkip = () => {
    triggerHapticFeedback('medium');
    playSound.click();
    setLocation('/auth');
  };

  const handleStepSelect = (stepIndex: number) => {
    if (stepIndex !== currentStep) {
      triggerHapticFeedback('light');
      playSound.click();
      setShowDemo(false);
      setCurrentStep(stepIndex);
    }
  };

  const currentWelcomeStep = welcomeSteps[currentStep];

  if (isComplete) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-[#f20789] via-[#04adbf] to-[#f20789] flex items-center justify-center p-4">
        <div className="max-w-md w-full">
          <motion.div
            initial={{ scale: 0.8, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            className="text-center space-y-8"
          >
            {/* Success Icon with Animation */}
            <motion.div
              initial={{ scale: 0, rotate: -180 }}
              animate={{ scale: 1, rotate: 0 }}
              transition={{ delay: 0.2, type: "spring", duration: 1.2 }}
              className="relative"
            >
              <div className="w-32 h-32 bg-white rounded-full flex items-center justify-center mx-auto relative">
                <CheckCircle className="w-16 h-16 text-[#f20789]" />
                <motion.div
                  initial={{ scale: 0, opacity: 0 }}
                  animate={{ scale: 1.5, opacity: 0 }}
                  transition={{ delay: 0.8, duration: 1.5, repeat: Infinity, repeatDelay: 2 }}
                  className="absolute inset-0 border-4 border-white rounded-full"
                />
              </div>
            </motion.div>

            {/* Welcome Message */}
            <motion.div
              initial={{ y: 30, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              transition={{ delay: 0.4 }}
              className="space-y-4"
            >
              <h1 className="text-4xl font-bold text-white">
                Welcome to NALI!
              </h1>
              <p className="text-white/90 text-lg leading-relaxed">
                You're all set to transform your goals into achievements with AI-powered coaching
              </p>
            </motion.div>

            {/* Key Benefits Preview */}
            <motion.div
              initial={{ y: 30, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              transition={{ delay: 0.6 }}
              className="space-y-4"
            >
              <Card className="bg-white/10 backdrop-blur-sm border-white/20">
                <CardContent className="p-6">
                  <div className="space-y-4">
                    <motion.div
                      initial={{ x: -20, opacity: 0 }}
                      animate={{ x: 0, opacity: 1 }}
                      transition={{ delay: 0.8 }}
                      className="flex items-center space-x-3 text-white"
                    >
                      <div className="w-8 h-8 bg-white/20 rounded-full flex items-center justify-center">
                        <Zap className="w-4 h-4" />
                      </div>
                      <span className="font-medium">AI coaching tailored to your goals</span>
                    </motion.div>
                    <motion.div
                      initial={{ x: -20, opacity: 0 }}
                      animate={{ x: 0, opacity: 1 }}
                      transition={{ delay: 0.9 }}
                      className="flex items-center space-x-3 text-white"
                    >
                      <div className="w-8 h-8 bg-white/20 rounded-full flex items-center justify-center">
                        <Trophy className="w-4 h-4" />
                      </div>
                      <span className="font-medium">XP rewards and achievements</span>
                    </motion.div>
                    <motion.div
                      initial={{ x: -20, opacity: 0 }}
                      animate={{ x: 0, opacity: 1 }}
                      transition={{ delay: 1.0 }}
                      className="flex items-center space-x-3 text-white"
                    >
                      <div className="w-8 h-8 bg-white/20 rounded-full flex items-center justify-center">
                        <Users className="w-4 h-4" />
                      </div>
                      <span className="font-medium">Accountability partnerships</span>
                    </motion.div>
                  </div>
                </CardContent>
              </Card>
            </motion.div>

            {/* Call to Action */}
            <motion.div
              initial={{ y: 30, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              transition={{ delay: 1.2 }}
              className="space-y-4"
            >
              <Button
                onClick={() => {
                  triggerHapticFeedback('medium');
                  playSound.click();
                  setLocation('/auth');
                }}
                className="w-full h-14 bg-white text-[#f20789] hover:bg-white/90 rounded-xl font-semibold text-lg shadow-xl hover:shadow-2xl transition-all duration-300 hover:scale-105"
              >
                <div className="flex items-center justify-center space-x-2">
                  <span>Start Your Journey</span>
                  <ArrowRight className="w-5 h-5" />
                </div>
              </Button>
              
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 1.4 }}
                className="text-white/70 text-sm"
              >
                Ready to achieve your goals in {new Date().getFullYear()}?
              </motion.div>
            </motion.div>

            {/* Progress Stats */}
            <motion.div
              initial={{ y: 20, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              transition={{ delay: 1.6 }}
              className="flex justify-center space-x-8 pt-4"
            >
              <div className="text-center">
                <div className="text-2xl font-bold text-white">4/4</div>
                <div className="text-xs text-white/70">Steps Complete</div>
              </div>
              <div className="text-center">
                <div className="text-2xl font-bold text-white">100%</div>
                <div className="text-xs text-white/70">Onboarding</div>
              </div>
              <div className="text-center">
                <div className="text-2xl font-bold text-white">Ready</div>
                <div className="text-xs text-white/70">To Begin</div>
              </div>
            </motion.div>
          </motion.div>
        </div>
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
                        <div className={`w-8 h-8 rounded-full bg-gradient-to-r ${currentWelcomeStep.color} flex items-center justify-center flex-shrink-0 ${feature.highlight ? 'ring-2 ring-white ring-offset-2' : ''}`}>
                          <feature.icon className="w-4 h-4 text-white" />
                        </div>
                        <span className={`font-medium ${feature.highlight ? 'text-gray-900 font-semibold' : 'text-gray-700'}`}>
                          {feature.text}
                          {feature.highlight && (
                            <Badge variant="secondary" className="ml-2 text-xs bg-gradient-to-r from-[#f20789] to-[#04adbf] text-white">
                              Featured
                            </Badge>
                          )}
                        </span>
                      </motion.div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            </motion.div>

            {/* Stats Section */}
            {currentWelcomeStep.stats && (
              <motion.div
                initial={{ y: 30, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                transition={{ delay: 0.6 }}
                className="flex justify-center space-x-8"
              >
                {currentWelcomeStep.stats.map((stat, index) => (
                  <motion.div
                    key={index}
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                    transition={{ delay: 0.7 + index * 0.1, type: "spring" }}
                    className="text-center"
                  >
                    <div className={`text-2xl font-bold bg-gradient-to-r ${currentWelcomeStep.color} bg-clip-text text-transparent`}>
                      {stat.value}
                    </div>
                    <div className="text-sm text-gray-500">{stat.label}</div>
                  </motion.div>
                ))}
              </motion.div>
            )}

            {/* Demo/Preview Section */}
            <AnimatePresence>
              {showDemo && currentWelcomeStep.preview && (
                <motion.div
                  initial={{ opacity: 0, y: 20, scale: 0.95 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: -20, scale: 0.95 }}
                  transition={{ duration: 0.3 }}
                  className="relative"
                >
                  <Card className="bg-gradient-to-r from-gray-50 to-white border-2 border-gray-200 shadow-lg">
                    <CardContent className="p-4">
                      <div className="flex items-start space-x-3">
                        <div className={`w-6 h-6 rounded-full bg-gradient-to-r ${currentWelcomeStep.color} flex items-center justify-center flex-shrink-0 mt-0.5`}>
                          {currentWelcomeStep.preview.type === 'demo' ? (
                            <Play className="w-3 h-3 text-white" />
                          ) : (
                            <Heart className="w-3 h-3 text-white" />
                          )}
                        </div>
                        <div className="flex-1">
                          <Badge variant="outline" className="text-xs mb-2">
                            {currentWelcomeStep.preview.type === 'demo' ? '🎯 Example' : '💡 Benefit'}
                          </Badge>
                          <p className="text-sm text-gray-700 font-medium leading-relaxed">
                            {currentWelcomeStep.preview.content}
                          </p>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                </motion.div>
              )}
            </AnimatePresence>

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
          <div className="flex items-center space-x-3">
            {/* Previous Button */}
            {currentStep > 0 && (
              <motion.div
                initial={{ x: -50, opacity: 0 }}
                animate={{ x: 0, opacity: 1 }}
                transition={{ delay: 0.6 }}
              >
                <Button
                  onClick={handlePrevious}
                  className="h-12 px-4 bg-white hover:bg-gray-50 border-2 border-white shadow-md hover:shadow-lg transition-all duration-300 text-gray-700 hover:text-gray-900"
                >
                  <ChevronLeft className="w-5 h-5" />
                </Button>
              </motion.div>
            )}

            {/* Main Continue Button */}
            <motion.div
              initial={{ y: 50, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              transition={{ delay: 0.7 }}
              className="flex-1"
            >
              <Button
                onClick={handleNext}
                className={`w-full h-14 rounded-xl bg-gradient-to-r ${currentWelcomeStep.color} hover:shadow-lg hover:scale-105 transition-all duration-300 text-white font-semibold text-lg relative overflow-hidden`}
              >
                <motion.div
                  className="absolute inset-0 bg-white/20 rounded-xl"
                  initial={{ x: '-100%' }}
                  animate={{ x: showDemo ? '100%' : '-100%' }}
                  transition={{ duration: 1.5, ease: "easeInOut" }}
                />
                {currentStep < welcomeSteps.length - 1 ? (
                  <div className="flex items-center justify-center space-x-2 relative z-10">
                    <span>Continue Journey</span>
                    <ArrowRight className="w-5 h-5" />
                  </div>
                ) : (
                  <div className="flex items-center justify-center space-x-2 relative z-10">
                    <span>Start Your Growth</span>
                    <Sparkles className="w-5 h-5" />
                  </div>
                )}
              </Button>
            </motion.div>
          </div>

          {/* Progress Text */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 1 }}
            className="text-center mt-3"
          >
            <p className="text-xs text-gray-500">
              {currentStep === welcomeSteps.length - 1 
                ? "Ready to transform your habits?" 
                : `${welcomeSteps.length - currentStep - 1} more steps to discover`
              }
            </p>
          </motion.div>

          {/* Interactive Step Indicators */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.8 }}
            className="flex justify-center space-x-3 mt-6"
          >
            {welcomeSteps.map((step, index) => (
              <motion.button
                key={index}
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                transition={{ delay: 0.8 + index * 0.1 }}
                onClick={() => handleStepSelect(index)}
                className={`relative transition-all duration-300 ${
                  index === currentStep
                    ? 'w-8 h-3 rounded-full'
                    : 'w-3 h-3 rounded-full hover:scale-125'
                } ${
                  index === currentStep
                    ? `bg-gradient-to-r ${currentWelcomeStep.color} shadow-lg`
                    : index < currentStep
                    ? 'bg-[#04adbf] hover:bg-[#039aab]'
                    : 'bg-gray-300 hover:bg-gray-400'
                }`}
              >
                {index < currentStep && (
                  <motion.div
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                    transition={{ delay: 0.2 }}
                    className="absolute inset-0 flex items-center justify-center"
                  >
                    <CheckCircle className="w-2 h-2 text-white" />
                  </motion.div>
                )}
              </motion.button>
            ))}
          </motion.div>

          {/* Step Info */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.9 }}
            className="text-center mt-2"
          >
            <Badge variant="outline" className="text-xs text-gray-500">
              {currentStep + 1} of {welcomeSteps.length} • {Math.round(((currentStep + 1) / welcomeSteps.length) * 100)}% Complete
            </Badge>
          </motion.div>
        </div>
      </div>
    </div>
  );
}