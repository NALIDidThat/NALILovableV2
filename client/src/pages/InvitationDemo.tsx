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
          <p>When a user completes the accountability partner form and clicks "Send Invitation", the system:</p>
          <ul className="list-disc list-inside space-y-1 text-sm">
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
          <div className="bg-gray-100 p-4 rounded-lg border-l-4 border-blue-500">
            <div className="font-bold mb-2">🤝 Accountability Partner Invitation</div>
            <div className="mb-2">
              <strong>Sarah Johnson</strong> (@sarah_learns) wants you to be their accountability partner!
            </div>
            <div className="mb-2">
              <strong>Activity:</strong> Daily Learning
            </div>
            <div className="mb-3 text-sm">
              As accountability partners, you'll:<br/>
              • Receive updates on each other's progress<br/>
              • Celebrate milestones together<br/>
              • Support each other's journey
            </div>
            <div className="mb-2">What would you like to do?</div>
            <div className="flex gap-2">
              <span className="bg-green-500 text-white px-3 py-1 rounded cursor-pointer">✅ Accept</span>
              <span className="bg-red-500 text-white px-3 py-1 rounded cursor-pointer">❌ Decline</span>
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
          <p>When the partner clicks Accept or Decline:</p>
          <ul className="list-disc list-inside space-y-1 text-sm">
            <li>Both users receive instant notifications</li>
            <li>If accepted: They become accountability partners</li>
            <li>Future milestone updates are shared between them</li>
            <li>They can support each other's progress</li>
          </ul>
          <div className="bg-green-50 p-3 rounded-lg mt-3">
            <p className="text-green-700 font-medium">🎉 Partnership Created!</p>
            <p className="text-green-600 text-sm">You'll now receive updates about each other's progress.</p>
          </div>
        </div>
      )
    }
  ];

  return (
    <div className="p-6 min-h-screen">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="max-w-2xl mx-auto"
      >
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">Invitation Flow Demo</h1>
          <p className="text-gray-600">See how the Telegram invitation system works</p>
        </div>

        <div className="space-y-6">
          {steps.map((step, index) => (
            <Card 
              key={index} 
              className={`transition-all duration-300 ${
                currentStep === index ? 'ring-2 ring-blue-500 shadow-lg' : ''
              }`}
            >
              <CardHeader className="cursor-pointer" onClick={() => setCurrentStep(index)}>
                <CardTitle className="flex items-center gap-3">
                  {step.icon}
                  <span>Step {index + 1}: {step.title}</span>
                  {currentStep === index && <span className="text-blue-500">●</span>}
                </CardTitle>
              </CardHeader>
              {currentStep === index && (
                <CardContent>
                  <motion.div
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: 'auto' }}
                    transition={{ duration: 0.3 }}
                  >
                    {step.content}
                  </motion.div>
                </CardContent>
              )}
            </Card>
          ))}
        </div>

        <div className="flex justify-between mt-8">
          <Button 
            variant="outline" 
            onClick={() => setCurrentStep(Math.max(0, currentStep - 1))}
            disabled={currentStep === 0}
          >
            Previous
          </Button>
          <span className="text-sm text-gray-500 self-center">
            {currentStep + 1} of {steps.length}
          </span>
          <Button 
            onClick={() => setCurrentStep(Math.min(steps.length - 1, currentStep + 1))}
            disabled={currentStep === steps.length - 1}
          >
            Next
          </Button>
        </div>

        <div className="mt-8 space-y-4">
          <Button 
            onClick={() => setLocation('/test-invitation')}
            className="w-full bg-blue-500 hover:bg-blue-600"
          >
            Test Real Invitation Flow
          </Button>
          <Button 
            onClick={() => setLocation('/accountability-partner')}
            variant="outline"
            className="w-full"
          >
            Go to Accountability Partner Setup
          </Button>
        </div>
      </motion.div>
    </div>
  );
}