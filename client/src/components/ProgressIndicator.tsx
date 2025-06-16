import { motion } from "framer-motion";

interface ProgressIndicatorProps {
  currentStep: number;
  totalSteps: number;
  className?: string;
}

export default function ProgressIndicator({ 
  currentStep, 
  totalSteps, 
  className = "" 
}: ProgressIndicatorProps) {
  return (
    <div className={`flex justify-center space-x-2 ${className}`}>
      {Array.from({ length: totalSteps }, (_, index) => {
        const stepNumber = index + 1;
        const isActive = stepNumber <= currentStep;
        const isCurrent = stepNumber === currentStep;
        
        return (
          <motion.div
            key={stepNumber}
            initial={{ scale: 0.8, opacity: 0.5 }}
            animate={{ 
              scale: isCurrent ? 1.2 : 1,
              opacity: isActive ? 1 : 0.3
            }}
            transition={{ 
              type: "spring", 
              stiffness: 400, 
              damping: 25,
              delay: index * 0.1 
            }}
            className={`relative ${
              isCurrent ? 'w-8 h-3' : 'w-3 h-3'
            } transition-all duration-300`}
          >
            <div
              className={`w-full h-full rounded-full transition-all duration-300 ${
                isActive 
                  ? isCurrent
                    ? 'bg-gradient-to-r from-purple-500 to-pink-500 shadow-lg'
                    : 'bg-gradient-to-r from-purple-400 to-pink-400'
                  : 'bg-gray-200'
              }`}
            />
            {isCurrent && (
              <motion.div
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                className="absolute inset-0 bg-gradient-to-r from-purple-500 to-pink-500 rounded-full opacity-30 animate-pulse"
              />
            )}
          </motion.div>
        );
      })}
    </div>
  );
}