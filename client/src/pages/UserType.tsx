import { motion } from "framer-motion";
import { Button } from "@/components/ui/button";
import { ArrowLeft, GraduationCap, Briefcase } from "lucide-react";
import { useLocation } from "wouter";
import { triggerHapticFeedback } from "@/lib/telegram";

export default function UserType() {
  const [, setLocation] = useLocation();

  const handleBack = () => {
    triggerHapticFeedback('light');
    setLocation('/signup');
  };

  const selectUserType = (type: 'student' | 'professional') => {
    triggerHapticFeedback('selection');
    localStorage.setItem('nali_user_type', type);
    setTimeout(() => setLocation('/interest'), 300);
  };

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
                <p className="text-gray-600">Learning and growing through challenges</p>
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
