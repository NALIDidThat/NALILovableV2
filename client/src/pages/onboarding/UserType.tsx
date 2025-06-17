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
      id: 'student',
      title: 'Student',
      description: 'Learning and growing academically',
      icon: <GraduationCap size={32} />,
      color: 'bg-blue-50 border-blue-200'
    },
    {
      id: 'professional',
      title: 'Professional',
      description: 'Working and advancing my career',
      icon: <Briefcase size={32} />,
      color: 'bg-green-50 border-green-200'
    },
    {
      id: 'teacher',
      title: 'Educator',
      description: 'Teaching and mentoring others',
      icon: <BookOpen size={32} />,
      color: 'bg-purple-50 border-purple-200'
    },
    {
      id: 'parent',
      title: 'Parent/Guardian',
      description: 'Raising and supporting family',
      icon: <Users size={32} />,
      color: 'bg-orange-50 border-orange-200'
    }
  ];

  return (
    <div className="min-h-screen bg-white p-6">
      <div className="max-w-md mx-auto">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, x: -30 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ 
            duration: 0.6,
            type: "spring",
            stiffness: 120,
            damping: 20
          }}
          className="flex items-center mb-8"
        >
          <motion.button 
            onClick={handleBack} 
            className="p-2 -ml-2 rounded-lg hover:bg-gray-100 transition-colors duration-200"
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
          >
            <ArrowLeft className="text-gray-600" size={24} />
          </motion.button>
          <motion.h1 
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.2, duration: 0.5 }}
            className="text-2xl font-bold text-gray-900 ml-4"
          >
            About You
          </motion.h1>
        </motion.div>

        {/* Progress indicator */}
        <motion.div
          initial={{ opacity: 0, y: -30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ 
            delay: 0.1, 
            duration: 0.6,
            type: "spring",
            stiffness: 100,
            damping: 20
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
                  delay: 0.3 + index * 0.08, 
                  duration: 0.5,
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
          initial={{ opacity: 0, y: 30, scale: 0.95 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={{ 
            delay: 0.4, 
            duration: 0.6,
            type: "spring",
            stiffness: 120,
            damping: 25
          }}
          className="text-center mb-8"
        >
          <motion.h2 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.6, duration: 0.5 }}
            className="text-xl font-semibold text-gray-900 mb-2"
          >
            What best describes you?
          </motion.h2>
          <motion.p 
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.8, duration: 0.5 }}
            className="text-gray-600"
          >
            This helps us personalize your experience
          </motion.p>
        </motion.div>

        {/* Options */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 1, duration: 0.5 }}
          className="space-y-4"
        >
          {userTypes.map((type, index) => (
            <motion.button
              key={type.id}
              initial={{ opacity: 0, x: -50, scale: 0.9 }}
              animate={{ opacity: 1, x: 0, scale: 1 }}
              transition={{ 
                delay: 1.1 + index * 0.1, 
                duration: 0.6,
                type: "spring",
                stiffness: 120,
                damping: 20
              }}
              whileHover={{ 
                scale: 1.02, 
                y: -3,
                boxShadow: "0 10px 25px rgba(0,0,0,0.1)",
                transition: { duration: 0.2 }
              }}
              whileTap={{ 
                scale: 0.98,
                transition: { duration: 0.1 }
              }}
              onClick={() => selectUserType(type.id as any)}
              className="w-full p-4 rounded-xl border-2 border-gray-200 bg-white text-left transition-all duration-300 hover:bg-gray-50 hover:border-nali-primary shadow-sm"
            >
              <div className="flex items-center space-x-4">
                <motion.div 
                  className="text-nali-primary"
                  initial={{ scale: 0, rotate: -90 }}
                  animate={{ scale: 1, rotate: 0 }}
                  transition={{ 
                    delay: 1.2 + index * 0.1, 
                    duration: 0.5,
                    type: "spring",
                    stiffness: 150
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