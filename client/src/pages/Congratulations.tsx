import { useState } from "react";
import { useLocation } from "wouter";
import { motion } from "framer-motion";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useToast } from "@/hooks/use-toast";
import { Trophy, Sparkles, Lock, Eye, EyeOff } from "lucide-react";

export default function Congratulations() {
  const [, setLocation] = useLocation();
  const [showPasswordInput, setShowPasswordInput] = useState(false);
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [isValidating, setIsValidating] = useState(false);
  const { toast } = useToast();

  const handleEnterDashboard = () => {
    if (!showPasswordInput) {
      setShowPasswordInput(true);
      return;
    }

    setIsValidating(true);
    
    // Simulate password validation
    setTimeout(() => {
      if (password === "NALI2025") {
        toast({
          title: "Access granted!",
          description: "Welcome to your dashboard!",
        });
        setLocation("/activity-assignment");
      } else {
        toast({
          title: "Incorrect password",
          description: "Please check your password and try again",
          variant: "destructive",
        });
      }
      setIsValidating(false);
    }, 1000);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-emerald-50 via-teal-50 to-cyan-50 flex items-center justify-center p-4 relative overflow-hidden">
      {/* Celebratory floating elements */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        {[...Array(12)].map((_, i) => (
          <motion.div
            key={i}
            initial={{ opacity: 0, y: 100, rotate: 0 }}
            animate={{ 
              opacity: [0, 1, 0],
              y: [-100, -300, -500],
              rotate: [0, 180, 360],
              x: [0, Math.random() * 200 - 100, 0]
            }}
            transition={{ 
              duration: 3 + Math.random() * 2,
              repeat: Infinity,
              delay: Math.random() * 2
            }}
            className="absolute text-yellow-400 opacity-80"
            style={{
              left: `${Math.random() * 100}%`,
              fontSize: `${20 + Math.random() * 10}px`
            }}
          >
            {i % 4 === 0 ? '🎉' : i % 4 === 1 ? '✨' : i % 4 === 2 ? '🏆' : '🎊'}
          </motion.div>
        ))}
      </div>

      <motion.div
        initial={{ opacity: 0, scale: 0.8 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.8, ease: "easeOut" }}
        className="w-full max-w-lg relative z-10"
      >
        <Card className="shadow-2xl border-0 bg-white/95 backdrop-blur-sm">
          <CardHeader className="text-center pb-6 relative">
            <motion.div
              initial={{ scale: 0, rotate: -180 }}
              animate={{ scale: 1, rotate: 0 }}
              transition={{ delay: 0.3, type: "spring", stiffness: 200, damping: 15 }}
              className="mx-auto mb-6 w-24 h-24 rounded-full flex items-center justify-center relative"
              style={{ background: 'linear-gradient(135deg, #10b981 0%, #059669 100%)' }}
            >
              <Trophy className="w-12 h-12 text-white" />
              <motion.div
                animate={{ scale: [1, 1.3, 1] }}
                transition={{ duration: 2, repeat: Infinity }}
                className="absolute inset-0 rounded-full border-4 border-emerald-200 opacity-60"
              />
            </motion.div>
            
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.5 }}
              className="space-y-4"
            >
              <motion.h1 
                className="text-4xl font-bold bg-gradient-to-r from-emerald-600 to-teal-600 bg-clip-text text-transparent"
                animate={{ 
                  backgroundPosition: ["0% 50%", "100% 50%", "0% 50%"],
                }}
                transition={{ duration: 3, repeat: Infinity }}
              >
                Congratulations!
              </motion.h1>
              
              <div className="text-6xl mb-4">🎉</div>
              
              <p className="text-xl text-gray-700 font-medium">
                You've successfully claimed your username!
              </p>
              
              <div className="bg-gradient-to-r from-emerald-100 to-teal-100 p-4 rounded-lg">
                <p className="text-emerald-800 font-semibold">
                  Welcome to the NALI community!
                </p>
                <p className="text-emerald-600 text-sm mt-1">
                  Your accountability journey starts here
                </p>
              </div>
            </motion.div>
          </CardHeader>
          
          <CardContent className="px-8 pb-8">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.8 }}
              className="space-y-6"
            >
              {/* Achievement highlights */}
              <div className="grid grid-cols-3 gap-4 text-center">
                <motion.div 
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  transition={{ delay: 1, type: "spring" }}
                  className="p-3 bg-gradient-to-b from-yellow-100 to-yellow-200 rounded-lg"
                >
                  <div className="text-2xl mb-1">🎯</div>
                  <div className="text-xs font-semibold text-yellow-800">Ready to Start</div>
                </motion.div>
                <motion.div 
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  transition={{ delay: 1.2, type: "spring" }}
                  className="p-3 bg-gradient-to-b from-pink-100 to-pink-200 rounded-lg"
                >
                  <div className="text-2xl mb-1">🤝</div>
                  <div className="text-xs font-semibold text-pink-800">Find Partners</div>
                </motion.div>
                <motion.div 
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  transition={{ delay: 1.4, type: "spring" }}
                  className="p-3 bg-gradient-to-b from-purple-100 to-purple-200 rounded-lg"
                >
                  <div className="text-2xl mb-1">📈</div>
                  <div className="text-xs font-semibold text-purple-800">Track Progress</div>
                </motion.div>
              </div>

              {/* Password input section */}
              {showPasswordInput && (
                <motion.div
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: "auto" }}
                  transition={{ duration: 0.5 }}
                  className="space-y-4"
                >
                  <div className="flex items-center justify-center gap-2 text-gray-600">
                    <Lock size={16} />
                    <span className="text-sm font-medium">Enter access password</span>
                  </div>
                  
                  <div className="relative">
                    <Input
                      type={showPassword ? "text" : "password"}
                      placeholder="Enter password..."
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      className="border-2 border-gray-200 focus:border-[#f20789] transition-colors duration-200 rounded-lg h-12 pr-12"
                      onKeyPress={(e) => e.key === 'Enter' && handleEnterDashboard()}
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute right-3 top-4 text-gray-500 hover:text-gray-700"
                    >
                      {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                    </button>
                  </div>
                </motion.div>
              )}

              {/* Enter Dashboard Button */}
              <Button
                onClick={handleEnterDashboard}
                disabled={isValidating || (showPasswordInput && !password.trim())}
                className="w-full h-14 text-lg font-semibold rounded-lg transition-all duration-300 transform hover:scale-105 shadow-lg"
                style={{ 
                  backgroundColor: '#f20789',
                  background: 'linear-gradient(135deg, #f20789 0%, #ff4081 100%)'
                }}
              >
                {isValidating ? (
                  <span className="flex items-center gap-3">
                    <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                    Validating access...
                  </span>
                ) : showPasswordInput ? (
                  <span className="flex items-center gap-2">
                    <Lock size={18} />
                    Access Dashboard
                  </span>
                ) : (
                  <span className="flex items-center gap-2">
                    <Sparkles size={18} />
                    Enter Dashboard
                  </span>
                )}
              </Button>

              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 1.6 }}
                className="text-center pt-4"
              >
                <p className="text-sm text-gray-500">
                  Ready to build lasting habits with accountability partners?
                </p>
              </motion.div>
            </motion.div>
          </CardContent>
        </Card>
      </motion.div>
    </div>
  );
}