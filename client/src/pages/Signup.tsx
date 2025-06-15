import { useState } from "react";
import { useLocation } from "wouter";
import { motion } from "framer-motion";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { useMutation } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { CheckCircle, AlertCircle, User, Sparkles, Heart, Phone, MessageCircle } from "lucide-react";
import { useTelegram } from "@/hooks/use-telegram";

const signupSchema = z.object({
  username: z.string().min(3, "Username must be at least 3 characters").max(30, "Username must be less than 30 characters"),
  fullName: z.string().min(2, "Full name must be at least 2 characters"),
  phoneNumber: z.string().min(10, "Please enter a valid phone number").regex(/^\+?[1-9]\d{1,14}$/, "Invalid phone number format"),
  telegramUsername: z.string().min(3, "Telegram username is required").regex(/^[a-zA-Z0-9_]+$/, "Invalid Telegram username"),
});

type SignupForm = z.infer<typeof signupSchema>;

export default function Signup() {
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const { user: telegramUser } = useTelegram();
  const [isCheckingUsername, setIsCheckingUsername] = useState(false);
  const [usernameAvailable, setUsernameAvailable] = useState<boolean | null>(null);

  const form = useForm<SignupForm>({
    resolver: zodResolver(signupSchema),
    defaultValues: {
      username: "",
      fullName: telegramUser?.first_name ? `${telegramUser.first_name} ${telegramUser.last_name || ''}`.trim() : "",
      phoneNumber: "",
      telegramUsername: telegramUser?.username || "",
    },
  });

  // Check username availability
  const checkUsername = async (username: string) => {
    if (username.length < 3) {
      setUsernameAvailable(null);
      return;
    }

    setIsCheckingUsername(true);
    try {
      const res = await apiRequest("GET", `/api/auth/check-username/${username}`);
      const data = await res.json();
      setUsernameAvailable(data.available);
    } catch (error) {
      setUsernameAvailable(null);
    } finally {
      setIsCheckingUsername(false);
    }
  };

  const signupMutation = useMutation({
    mutationFn: async (data: SignupForm) => {
      const telegramId = telegramUser?.id?.toString() || Date.now().toString();
      
      const userData = {
        id: telegramId,
        telegramId: telegramId,
        username: data.username,
        fullName: data.fullName,
        firstName: telegramUser?.first_name || data.fullName.split(' ')[0],
        lastName: telegramUser?.last_name || data.fullName.split(' ').slice(1).join(' ') || null,
        phoneNumber: data.phoneNumber,
        telegramUsername: data.telegramUsername,
        userType: 'student',
        hasCompletedOnboarding: false,
        consentToShare: false,
      };

      const res = await apiRequest("POST", "/api/auth/register", userData);
      return await res.json();
    },
    onSuccess: () => {
      toast({
        title: "🎉 Account created successfully!",
        description: "Welcome to NALI! Let's celebrate your new journey.",
      });
      setLocation("/congratulations");
    },
    onError: (error) => {
      toast({
        title: "❌ Registration failed",
        description: error.message || "Please try again",
        variant: "destructive",
      });
    },
  });

  const handleContinue = (data: SignupForm) => {
    if (usernameAvailable === false) {
      toast({
        title: "⚠️ Username unavailable",
        description: "Please choose a different username",
        variant: "destructive",
      });
      return;
    }
    
    signupMutation.mutate(data);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-pink-50 via-purple-50 to-indigo-50 flex items-center justify-center p-4 relative overflow-hidden">
      {/* Floating decorative elements */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <motion.div
          animate={{ y: [-20, 20, -20], rotate: [0, 180, 360] }}
          transition={{ duration: 6, repeat: Infinity }}
          className="absolute top-20 left-10 text-pink-300 opacity-60"
        >
          <Sparkles size={24} />
        </motion.div>
        <motion.div
          animate={{ y: [20, -20, 20], rotate: [360, 180, 0] }}
          transition={{ duration: 8, repeat: Infinity }}
          className="absolute top-32 right-16 text-purple-300 opacity-60"
        >
          <Heart size={20} />
        </motion.div>
        <motion.div
          animate={{ y: [-15, 15, -15], x: [-10, 10, -10] }}
          transition={{ duration: 7, repeat: Infinity }}
          className="absolute bottom-32 left-20 text-indigo-300 opacity-50"
        >
          <Sparkles size={18} />
        </motion.div>
      </div>

      <motion.div
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, ease: "easeOut" }}
        className="w-full max-w-md relative z-10"
      >
        <Card className="shadow-2xl border-0 bg-white/90 backdrop-blur-sm">
          <CardHeader className="text-center pb-6 relative">
            <motion.div
              initial={{ scale: 0, rotate: -180 }}
              animate={{ scale: 1, rotate: 0 }}
              transition={{ delay: 0.3, type: "spring", stiffness: 260, damping: 20 }}
              className="mx-auto mb-6 w-20 h-20 rounded-full flex items-center justify-center relative"
              style={{ background: 'linear-gradient(135deg, #f20789 0%, #ff4081 100%)' }}
            >
              <User className="w-10 h-10 text-white" />
              <motion.div
                animate={{ scale: [1, 1.2, 1] }}
                transition={{ duration: 2, repeat: Infinity }}
                className="absolute inset-0 rounded-full border-4 border-pink-200 opacity-60"
              />
            </motion.div>
            
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.5 }}
            >
              <CardTitle className="text-3xl font-bold bg-gradient-to-r from-gray-900 to-gray-700 bg-clip-text text-transparent mb-3">
                ✨ Join NALI ✨
              </CardTitle>
              <p className="text-gray-600 text-lg mb-4">
                🚀 Start your accountability journey today
              </p>
              <div className="flex justify-center space-x-4 text-2xl">
                <span>🎯</span>
                <span>🤝</span>
                <span>📈</span>
                <span>🏆</span>
              </div>
            </motion.div>
          </CardHeader>
          
          <CardContent className="px-8 pb-8">
            <Form {...form}>
              <form onSubmit={form.handleSubmit(handleContinue)} className="space-y-6">
                <motion.div
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.6 }}
                >
                  <FormField
                    control={form.control}
                    name="fullName"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel className="flex items-center gap-2 text-gray-700 font-semibold">
                          <span className="text-lg">👤</span>
                          Full Name
                        </FormLabel>
                        <FormControl>
                          <Input 
                            placeholder="Enter your amazing name ✨" 
                            {...field}
                            className="border-2 border-gray-200 focus:border-[#f20789] transition-colors duration-200 rounded-lg h-12"
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </motion.div>

                <motion.div
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.7 }}
                >
                  <FormField
                    control={form.control}
                    name="username"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel className="flex items-center gap-2 text-gray-700 font-semibold">
                          <span className="text-lg">🎯</span>
                          Username
                        </FormLabel>
                        <FormControl>
                          <div className="relative">
                            <div className="absolute left-3 top-4 text-gray-500 font-semibold">@</div>
                            <Input 
                              placeholder="your-awesome-username" 
                              {...field}
                              className="pl-8 border-2 border-gray-200 focus:border-[#f20789] transition-colors duration-200 rounded-lg h-12"
                              onChange={(e) => {
                                field.onChange(e);
                                checkUsername(e.target.value);
                              }}
                            />
                            {isCheckingUsername && (
                              <div className="absolute right-3 top-4">
                                <div className="w-5 h-5 border-2 border-gray-300 border-t-[#f20789] rounded-full animate-spin" />
                              </div>
                            )}
                            {!isCheckingUsername && usernameAvailable !== null && field.value.length >= 3 && (
                              <div className="absolute right-3 top-4">
                                {usernameAvailable ? (
                                  <CheckCircle className="w-5 h-5 text-green-500" />
                                ) : (
                                  <AlertCircle className="w-5 h-5 text-red-500" />
                                )}
                              </div>
                            )}
                          </div>
                        </FormControl>
                        {usernameAvailable === false && (
                          <p className="text-sm text-red-500 flex items-center gap-1">
                            <span>❌</span> Username is already taken
                          </p>
                        )}
                        {usernameAvailable === true && (
                          <p className="text-sm text-green-500 flex items-center gap-1">
                            <span>✅</span> Perfect! Username is available
                          </p>
                        )}
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </motion.div>

                <motion.div
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.8 }}
                >
                  <FormField
                    control={form.control}
                    name="phoneNumber"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel className="flex items-center gap-2 text-gray-700 font-semibold">
                          <span className="text-lg">📱</span>
                          Phone Number
                        </FormLabel>
                        <FormControl>
                          <Input 
                            placeholder="+1234567890" 
                            {...field}
                            className="border-2 border-gray-200 focus:border-[#f20789] transition-colors duration-200 rounded-lg h-12"
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </motion.div>

                <motion.div
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.9 }}
                >
                  <FormField
                    control={form.control}
                    name="telegramUsername"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel className="flex items-center gap-2 text-gray-700 font-semibold">
                          <span className="text-lg">💬</span>
                          Telegram Username
                        </FormLabel>
                        <FormControl>
                          <div className="relative">
                            <div className="absolute left-3 top-4 text-gray-500 font-semibold">@</div>
                            <Input 
                              placeholder="your_telegram_username" 
                              {...field}
                              className="pl-8 border-2 border-gray-200 focus:border-[#f20789] transition-colors duration-200 rounded-lg h-12"
                            />
                          </div>
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </motion.div>

                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 1.0 }}
                >
                  <Button 
                    type="submit" 
                    className="w-full h-14 text-lg font-semibold rounded-lg transition-all duration-300 transform hover:scale-105 shadow-lg"
                    style={{ 
                      backgroundColor: '#f20789',
                      background: 'linear-gradient(135deg, #f20789 0%, #ff4081 100%)'
                    }}
                    disabled={signupMutation.isPending || usernameAvailable === false}
                  >
                    {signupMutation.isPending ? (
                      <span className="flex items-center gap-3">
                        <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                        🚀 Creating your account...
                      </span>
                    ) : (
                      <span className="flex items-center gap-2">
                        🎉 Create My Account
                      </span>
                    )}
                  </Button>
                </motion.div>

                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ delay: 1 }}
                  className="text-center pt-4"
                >
                  <p className="text-sm text-gray-500">
                    🔒 Your data is secure • 🤝 Join thousands of achievers
                  </p>
                </motion.div>
              </form>
            </Form>
          </CardContent>
        </Card>
      </motion.div>
    </div>
  );
}