import { useState } from "react";
import { motion } from "framer-motion";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { MessageSquare, Users, CheckCircle } from "lucide-react";
import { useLocation } from "wouter";

export default function InvitationDemo() {
  const [, setLocation] = useLocation();
  const [currentStep, setCurrentStep] = useState(0);

  const steps = [
    {
      title: "User Sends Invitation",
      icon: <Users className="text-blue-500" size={24} />,
      content: (
        <div className="space-y-3">
          <p className="text-sm sm:text-base text-gray-700">When a user completes the accountability partner form and clicks "Send Invitation", the system:</p>
          <ul className="list-disc list-inside space-y-2 text-xs sm:text-sm text-gray-600 ml-2">
            <li>Creates their account and activity</li>
            <li>Sends a real Telegram message to their partner</li>
            <li>Includes interactive Accept/Decline buttons</li>
          </ul>
        </div>
      )
    },
    {
      title: "Partner Receives Message",
      icon: <MessageSquare className="text-green-500" size={24} />,
      content: (
        <div className="space-y-3">
          <div className="bg-white p-3 sm:p-4 rounded-lg border border-gray-200 shadow-sm">
            <div className="font-bold mb-2 text-sm sm:text-base">🤝 Accountability Partner Invitation</div>
            <div className="mb-2 text-sm sm:text-base">
              <strong>Sarah Johnson</strong> (@sarah_learns) wants you to be their accountability partner!
            </div>
            <div className="mb-3 text-sm">
              <strong>Activity:</strong> Daily Learning
            </div>
            <div className="mb-3 text-xs sm:text-sm text-gray-700 leading-relaxed">
              As accountability partners, you'll:<br/>
              • Receive updates on each other's progress<br/>
              • Celebrate milestones together<br/>
              • Support each other's journey
            </div>
            <div className="mb-3 text-sm font-medium">What would you like to do?</div>
            <div className="flex flex-col sm:flex-row gap-2">
              <span className="bg-green-500 text-white px-3 py-2 rounded text-center text-sm font-medium cursor-pointer">✅ Accept</span>
              <span className="bg-red-500 text-white px-3 py-2 rounded text-center text-sm font-medium cursor-pointer">❌ Decline</span>
            </div>
          </div>
        </div>
      )
    },
    {
      title: "Partner Responds",
      icon: <CheckCircle className="text-purple-500" size={24} />,
      content: (
        <div className="space-y-3">
          <p className="text-sm sm:text-base text-gray-700">When the partner clicks Accept or Decline:</p>
          <ul className="list-disc list-inside space-y-2 text-xs sm:text-sm text-gray-600 ml-2">
            <li>Both users receive instant notifications</li>
            <li>If accepted: They become accountability partners</li>
            <li>Future milestone updates are shared between them</li>
            <li>They can support each other's progress</li>
          </ul>
          <div className="bg-green-50 p-3 rounded-lg mt-3 border border-green-200">
            <p className="text-green-700 font-medium text-sm">🎉 Partnership Created!</p>
            <p className="text-green-600 text-xs sm:text-sm mt-1">You'll now receive updates about each other's progress.</p>
          </div>
        </div>
      )
    }
  ];

  return (
    <div className="p-3 sm:p-6 min-h-screen bg-gray-50">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="max-w-lg mx-auto"
      >
        <div className="text-center mb-6">
          <h1 className="text-2xl sm:text-3xl font-bold text-gray-900 mb-2">Invitation Flow Demo</h1>
          <p className="text-sm sm:text-base text-gray-600">See how the Telegram invitation system works</p>
        </div>

        <div className="space-y-4">
          {steps.map((step, index) => (
            <Card 
              key={index} 
              className={`transition-all duration-300 ${
                currentStep === index ? 'ring-2 ring-blue-500 shadow-lg' : ''
              }`}
            >
              <CardHeader className="cursor-pointer pb-3" onClick={() => setCurrentStep(index)}>
                <CardTitle className="flex items-center gap-2 sm:gap-3 text-base sm:text-lg">
                  {step.icon}
                  <span className="text-sm sm:text-base">Step {index + 1}: {step.title}</span>
                  {currentStep === index && <span className="text-blue-500 ml-auto">●</span>}
                </CardTitle>
              </CardHeader>
              {currentStep === index && (
                <CardContent className="pt-0">
                  <motion.div
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: 'auto' }}
                    transition={{ duration: 0.3 }}
                    className="text-sm sm:text-base"
                  >
                    {step.content}
                  </motion.div>
                </CardContent>
              )}
            </Card>
          ))}
        </div>

        <div className="flex justify-between items-center mt-6 gap-3">
          <Button 
            variant="outline" 
            onClick={() => setCurrentStep(Math.max(0, currentStep - 1))}
            disabled={currentStep === 0}
            size="sm"
            className="px-3 py-2"
          >
            Previous
          </Button>
          <span className="text-xs sm:text-sm text-gray-500 font-medium">
            {currentStep + 1} of {steps.length}
          </span>
          <Button 
            onClick={() => setCurrentStep(Math.min(steps.length - 1, currentStep + 1))}
            disabled={currentStep === steps.length - 1}
            size="sm"
            className="px-3 py-2"
          >
            Next
          </Button>
        </div>

        <div className="mt-6 space-y-3">
          <Button 
            onClick={() => setLocation('/test-invitation')}
            className="w-full bg-blue-500 hover:bg-blue-600 text-sm sm:text-base py-3"
          >
            Test Real Invitation Flow
          </Button>
          <Button 
            onClick={() => setLocation('/accountability-partner')}
            variant="outline"
            className="w-full text-sm sm:text-base py-3"
          >
            Go to Accountability Partner Setup
          </Button>
        </div>
      </motion.div>
    </div>
  );
}