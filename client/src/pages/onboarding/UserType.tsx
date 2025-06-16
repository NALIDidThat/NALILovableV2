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
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          className="flex items-center mb-8"
        >
          <button onClick={handleBack} className="p-2 -ml-2 rounded-lg hover:bg-gray-100">
            <ArrowLeft className="text-gray-600" size={24} />
          </button>
          <h1 className="text-2xl font-bold text-gray-900 ml-4">About You</h1>
        </motion.div>

        {/* Progress indicator */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex justify-center mb-8"
        >
          <div className="flex space-x-2">
            <div className="w-8 h-2 bg-gray-200 rounded-full"></div>
            <div className="w-8 h-2 bg-nali-tertiary rounded-full shadow-lg"></div>
            <div className="w-8 h-2 bg-gray-200 rounded-full"></div>
            <div className="w-8 h-2 bg-gray-200 rounded-full"></div>
            <div className="w-8 h-2 bg-gray-200 rounded-full"></div>
          </div>
        </motion.div>

        {/* Question */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="text-center mb-8"
        >
          <h2 className="text-xl font-semibold text-gray-900 mb-2">What best describes you?</h2>
          <p className="text-gray-600">This helps us personalize your experience</p>
        </motion.div>

        {/* Options */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="space-y-4"
        >
          {userTypes.map((type, index) => (
            <motion.button
              key={type.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 * (index + 3) }}
              onClick={() => selectUserType(type.id as any)}
              className="w-full p-4 rounded-xl border-2 border-gray-200 bg-gray-50 text-left transition-all duration-200 hover:scale-105 hover:bg-gray-100 hover:border-nali-primary"
            >
              <div className="flex items-center space-x-4">
                <div className="text-nali-primary">
                  {type.icon}
                </div>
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