import { motion } from "framer-motion";
import { Button } from "@/components/ui/button";
import { ArrowLeft, GraduationCap, Briefcase, Users, BookOpen } from "lucide-react";
import { useLocation } from "wouter";
import { triggerHapticFeedback } from "@/lib/telegram";

export default function OnboardingUserType() {
  const [, setLocation] = useLocation();

  const handleBack = () => {
    triggerHapticFeedback('light');
    setLocation('/onboarding/welcome');
  };

  const selectUserType = (type: 'student' | 'teacher' | 'professional' | 'parent') => {
    triggerHapticFeedback('selection');
    localStorage.setItem('nali_user_type', type);
    setLocation('/onboarding/age-range');
  };

  const userTypes = [
    {
      id: 'teacher',
      title: 'Teacher/Educator',
      description: 'Engaging students and tracking class progress with AI insights',
      icon: <BookOpen size={32} />,
      color: 'bg-purple-50 border-purple-200'
    },
    {
      id: 'parent',
      title: 'Parent/Guardian',
      description: 'Setting family goals and celebrating milestones together',
      icon: <Users size={32} />,
      color: 'bg-orange-50 border-orange-200'
    },
    {
      id: 'professional',
      title: 'Professional',
      description: 'Career growth and accountability with local networking',
      icon: <Briefcase size={32} />,
      color: 'bg-green-50 border-green-200'
    },
    {
      id: 'student',
      title: 'Student',
      description: 'Learning and earning XP through educational challenges',
      icon: <GraduationCap size={32} />,
      color: 'bg-blue-50 border-blue-200'
    }
  ];

  return (
    <div className="min-h-screen bg-white p-6">
      <div className="max-w-md mx-auto">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ 
            duration: 0.3,
            ease: "easeOut"
          }}
          className="flex items-center mb-8"
        >
          <motion.button 
            onClick={handleBack} 
            className="p-2 -ml-2 rounded-lg hover:bg-gray-100 transition-colors duration-150"
            whileHover={{ scale: 1.03 }}
            whileTap={{ scale: 0.97 }}
          >
            <ArrowLeft className="text-gray-600" size={24} />
          </motion.button>
          <motion.h1 
            initial={{ opacity: 0, x: 15 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.1, duration: 0.25 }}
            className="text-2xl font-bold text-gray-900 ml-4"
          >
            About You
          </motion.h1>
        </motion.div>

        {/* Progress indicator */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ 
            delay: 0.05, 
            duration: 0.3,
            ease: "easeOut"
          }}
          className="flex justify-center mb-8"
        >
          <div className="flex space-x-2">
            {[0, 1, 2, 3, 4].map((index) => (
              <motion.div
                key={index}
                initial={{ scaleX: 0 }}
                animate={{ scaleX: 1 }}
                transition={{ 
                  delay: 0.15 + index * 0.04, 
                  duration: 0.25,
                  ease: "easeOut"
                }}
                className={`w-8 h-2 rounded-full ${
                  index === 1 ? 'bg-nali-tertiary shadow-lg' : 'bg-gray-200'
                }`}
              />
            ))}
          </div>
        </motion.div>

        {/* Question */}
        <motion.div
          initial={{ opacity: 0, y: 20, scale: 0.98 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={{ 
            delay: 0.2, 
            duration: 0.3,
            ease: "easeOut"
          }}
          className="text-center mb-8"
        >
          <motion.h2 
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.25, duration: 0.25 }}
            className="text-xl font-semibold text-gray-900 mb-2"
          >
            What best describes you?
          </motion.h2>
          <motion.p 
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3, duration: 0.25 }}
            className="text-gray-600"
          >
            This helps us personalize your experience
          </motion.p>
        </motion.div>

        {/* Options */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.35, duration: 0.25 }}
          className="space-y-4"
        >
          {userTypes.map((type, index) => (
            <motion.button
              key={type.id}
              initial={{ opacity: 0, x: -30, scale: 0.98 }}
              animate={{ opacity: 1, x: 0, scale: 1 }}
              transition={{ 
                delay: 0.4 + index * 0.06, 
                duration: 0.3,
                ease: "easeOut"
              }}
              whileHover={{ 
                scale: 1.01, 
                y: -2,
                boxShadow: "0 8px 20px rgba(0,0,0,0.08)",
                transition: { duration: 0.15 }
              }}
              whileTap={{ 
                scale: 0.99,
                transition: { duration: 0.05 }
              }}
              onClick={() => selectUserType(type.id as any)}
              className="w-full p-4 rounded-xl border-2 border-gray-200 bg-white text-left transition-all duration-200 hover:bg-gray-50 hover:border-nali-primary shadow-sm"
            >
              <div className="flex items-center space-x-4">
                <motion.div 
                  className="text-nali-primary"
                  initial={{ scale: 0, rotate: -45 }}
                  animate={{ scale: 1, rotate: 0 }}
                  transition={{ 
                    delay: 0.42 + index * 0.06, 
                    duration: 0.25,
                    ease: "easeOut"
                  }}
                >
                  {type.icon}
                </motion.div>
                <div>
                  <h3 className="font-semibold text-gray-900">{type.title}</h3>
                  <p className="text-sm text-gray-600">{type.description}</p>
                </div>
              </div>
            </motion.button>
          ))}
        </motion.div>
      </div>
    </div>
  );
}