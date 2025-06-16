import { motion } from "framer-motion";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import { ArrowLeft, Phone, Mail, User, MessageCircle } from "lucide-react";
import { useLocation } from "wouter";
import { triggerHapticFeedback } from "@/lib/telegram";
import { useState } from "react";
import { useMutation } from "@tanstack/react-query";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { useTelegram } from "@/hooks/use-telegram";

export default function Auth() {
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const { webApp, user: telegramUser } = useTelegram();
  const [authMode, setAuthMode] = useState<'login' | 'signup'>('login');
  const [signupMethod, setSignupMethod] = useState<'telegram' | 'email' | 'phone' | 'username'>('telegram');
  const [showTelegramOptions, setShowTelegramOptions] = useState(false);
  const [useTelegramUsername, setUseTelegramUsername] = useState(true);
  const [formData, setFormData] = useState({
    username: '',
    email: '',
    phone: '',
    password: '',
    fullName: ''
  });

  const authMutation = useMutation({
    mutationFn: async (data: any) => {
      const endpoint = authMode === 'login' ? '/api/auth/login' : '/api/auth/signup';
      const res = await apiRequest('POST', endpoint, data);
      return res.json();
    },
    onSuccess: (data) => {
      if (data.user) {
        localStorage.setItem('nali_user_id', data.user.id);
        queryClient.invalidateQueries({ queryKey: ['/api/users'] });
        toast({
          title: authMode === 'login' ? "Welcome back!" : "Account created!",
          description: authMode === 'login' ? "You have been successfully logged in." : "Your account has been created successfully.",
        });
        setLocation('/dashboard');
      }
    },
    onError: (error: any) => {
      toast({
        title: "Authentication failed",
        description: error.message || "Please check your credentials and try again.",
        variant: "destructive",
      });
    },
  });

  const handleBack = () => {
    triggerHapticFeedback('light');
    setLocation('/profile');
  };

  const handleInputChange = (field: string, value: string) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const handleSubmit = () => {
    triggerHapticFeedback('medium');
    
    if (!formData.username && !formData.email && !formData.phone) {
      toast({
        title: "Missing information",
        description: "Please fill in at least one contact method.",
        variant: "destructive",
      });
      return;
    }

    const authData = {
      ...formData,
      method: signupMethod,
      mode: authMode
    };

    authMutation.mutate(authData);
  };

  const telegramAuthMutation = useMutation({
    mutationFn: async (telegramData: any) => {
      const res = await apiRequest('POST', '/api/auth/telegram', telegramData);
      return res.json();
    },
    onSuccess: (data) => {
      if (data.user) {
        localStorage.setItem('nali_user_id', data.user.id);
        queryClient.invalidateQueries({ queryKey: ['/api/users'] });
        toast({
          title: "Welcome!",
          description: "Successfully authenticated with Telegram.",
        });
        setLocation('/dashboard');
      }
    },
    onError: (error: any) => {
      toast({
        title: "Authentication failed",
        description: error.message || "Failed to authenticate with Telegram.",
        variant: "destructive",
      });
    },
  });

  const handleTelegramAuth = () => {
    triggerHapticFeedback('selection');
    
    if (!telegramUser || !webApp) {
      toast({
        title: "Telegram Required",
        description: "Please open this app through Telegram to use Telegram authentication.",
        variant: "destructive",
      });
      return;
    }

    // Show username selection options for Telegram users
    setShowTelegramOptions(true);
  };

  const handleTelegramSignup = () => {
    if (!telegramUser) return;

    const telegramData = {
      initData: webApp?.initData,
      user: {
        id: telegramUser.id,
        first_name: telegramUser.first_name,
        last_name: telegramUser.last_name,
        username: telegramUser.username,
        photo_url: telegramUser.photo_url
      },
      selectedUsername: useTelegramUsername ? telegramUser.username : formData.username,
      fullName: `${telegramUser.first_name} ${telegramUser.last_name || ''}`.trim()
    };

    telegramAuthMutation.mutate(telegramData);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-purple-50 flex flex-col">
      <div className="flex-1 p-6">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex items-center mb-8"
        >
          <Button
            onClick={handleBack}
            variant="ghost"
            size="sm"
            className="text-gray-600 hover:text-gray-800"
          >
            <ArrowLeft size={20} className="mr-2" />
            Back
          </Button>
        </motion.div>

        {/* Auth Mode Toggle */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center mb-8"
        >
          <div className="flex justify-center mb-6">
            <div className="bg-gray-100 rounded-xl p-1 flex">
              <Button
                onClick={() => setAuthMode('login')}
                variant={authMode === 'login' ? 'default' : 'ghost'}
                className="rounded-lg px-6"
              >
                Login
              </Button>
              <Button
                onClick={() => setAuthMode('signup')}
                variant={authMode === 'signup' ? 'default' : 'ghost'}
                className="rounded-lg px-6"
              >
                Sign Up
              </Button>
            </div>
          </div>
          <h1 className="text-3xl font-bold text-gray-900 mb-2">
            {authMode === 'login' ? 'Welcome Back' : 'Create Account'}
          </h1>
          <p className="text-gray-600">
            {authMode === 'login' 
              ? 'Sign in to continue your journey' 
              : 'Join NALI and start your accountability journey'
            }
          </p>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="max-w-md mx-auto"
        >
          <Card>
            <CardHeader>
              <CardTitle>
                {authMode === 'login' ? 'Sign In' : 'Create Your Account'}
              </CardTitle>
              <CardDescription>
                {authMode === 'login' 
                  ? 'Enter your credentials to access your account'
                  : 'Choose your preferred signup method'
                }
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              {/* Telegram Authentication */}
              {!showTelegramOptions ? (
                <Button
                  onClick={handleTelegramAuth}
                  className="w-full h-12 bg-blue-500 hover:bg-blue-600 text-white"
                  disabled={telegramAuthMutation.isPending}
                >
                  <MessageCircle className="w-5 h-5 mr-2" />
                  {telegramAuthMutation.isPending ? 'Connecting...' : 'Continue with Telegram'}
                </Button>
              ) : (
                <div className="space-y-4 p-4 bg-blue-50 rounded-lg border border-blue-200">
                  <div className="flex items-center space-x-3">
                    <div className="w-12 h-12 rounded-full bg-blue-500 flex items-center justify-center">
                      <MessageCircle className="w-6 h-6 text-white" />
                    </div>
                    <div>
                      <h3 className="font-semibold text-gray-900">
                        Welcome, {telegramUser?.first_name}!
                      </h3>
                      <p className="text-sm text-gray-600">
                        Connect your Telegram account
                      </p>
                    </div>
                  </div>

                  {/* Username Selection */}
                  <div className="space-y-3">
                    <Label className="text-sm font-medium text-gray-700">Choose your username:</Label>
                    
                    {telegramUser?.username && (
                      <div className="flex items-center space-x-2">
                        <input
                          type="radio"
                          id="use-telegram-username"
                          checked={useTelegramUsername}
                          onChange={() => setUseTelegramUsername(true)}
                          className="text-blue-600"
                        />
                        <Label htmlFor="use-telegram-username" className="flex-1 cursor-pointer">
                          Use Telegram username: <span className="font-mono">@{telegramUser.username}</span>
                        </Label>
                      </div>
                    )}
                    
                    <div className="flex items-center space-x-2">
                      <input
                        type="radio"
                        id="use-custom-username"
                        checked={!useTelegramUsername}
                        onChange={() => setUseTelegramUsername(false)}
                        className="text-blue-600"
                      />
                      <Label htmlFor="use-custom-username" className="cursor-pointer">
                        Create custom username
                      </Label>
                    </div>

                    {!useTelegramUsername && (
                      <Input
                        placeholder="Enter your desired username"
                        value={formData.username}
                        onChange={(e) => handleInputChange('username', e.target.value)}
                        className="ml-6"
                      />
                    )}
                  </div>

                  <div className="flex space-x-3">
                    <Button
                      onClick={handleTelegramSignup}
                      disabled={telegramAuthMutation.isPending || (!useTelegramUsername && !formData.username)}
                      className="flex-1 bg-blue-500 hover:bg-blue-600"
                    >
                      {telegramAuthMutation.isPending ? 'Connecting...' : 'Connect Account'}
                    </Button>
                    <Button
                      onClick={() => setShowTelegramOptions(false)}
                      variant="outline"
                      className="px-4"
                    >
                      Back
                    </Button>
                  </div>
                </div>
              )}

              <div className="relative">
                <div className="absolute inset-0 flex items-center">
                  <Separator className="w-full" />
                </div>
                <div className="relative flex justify-center text-xs uppercase">
                  <span className="bg-white px-2 text-gray-500">Or continue with</span>
                </div>
              </div>

              {/* Signup Method Selection */}
              {authMode === 'signup' && (
                <div className="grid grid-cols-3 gap-2 mb-4">
                  <Button
                    onClick={() => setSignupMethod('email')}
                    variant={signupMethod === 'email' ? 'default' : 'outline'}
                    size="sm"
                  >
                    <Mail className="w-4 h-4" />
                  </Button>
                  <Button
                    onClick={() => setSignupMethod('phone')}
                    variant={signupMethod === 'phone' ? 'default' : 'outline'}
                    size="sm"
                  >
                    <Phone className="w-4 h-4" />
                  </Button>
                  <Button
                    onClick={() => setSignupMethod('username')}
                    variant={signupMethod === 'username' ? 'default' : 'outline'}
                    size="sm"
                  >
                    <User className="w-4 h-4" />
                  </Button>
                </div>
              )}

              {/* Form Fields */}
              <div className="space-y-4">
                {/* Username Field */}
                {(authMode === 'login' || signupMethod === 'username') && (
                  <div className="space-y-2">
                    <Label htmlFor="username">Username</Label>
                    <Input
                      id="username"
                      placeholder="Enter your username"
                      value={formData.username}
                      onChange={(e) => handleInputChange('username', e.target.value)}
                    />
                  </div>
                )}

                {/* Email Field */}
                {(authMode === 'login' || signupMethod === 'email') && (
                  <div className="space-y-2">
                    <Label htmlFor="email">Email</Label>
                    <Input
                      id="email"
                      type="email"
                      placeholder="Enter your email"
                      value={formData.email}
                      onChange={(e) => handleInputChange('email', e.target.value)}
                    />
                  </div>
                )}

                {/* Phone Field */}
                {(authMode === 'login' || signupMethod === 'phone') && (
                  <div className="space-y-2">
                    <Label htmlFor="phone">Phone Number</Label>
                    <Input
                      id="phone"
                      type="tel"
                      placeholder="Enter your phone number"
                      value={formData.phone}
                      onChange={(e) => handleInputChange('phone', e.target.value)}
                    />
                  </div>
                )}

                {/* Full Name for Signup */}
                {authMode === 'signup' && (
                  <div className="space-y-2">
                    <Label htmlFor="fullName">Full Name</Label>
                    <Input
                      id="fullName"
                      placeholder="Enter your full name"
                      value={formData.fullName}
                      onChange={(e) => handleInputChange('fullName', e.target.value)}
                    />
                  </div>
                )}

                {/* Password Field */}
                <div className="space-y-2">
                  <Label htmlFor="password">Password</Label>
                  <Input
                    id="password"
                    type="password"
                    placeholder="Enter your password"
                    value={formData.password}
                    onChange={(e) => handleInputChange('password', e.target.value)}
                  />
                </div>
              </div>

              {/* Submit Button */}
              <Button
                onClick={handleSubmit}
                disabled={authMutation.isPending}
                className="w-full h-12 bg-gradient-to-r from-pink-500 to-purple-500 hover:from-pink-600 hover:to-purple-600 text-white"
              >
                {authMutation.isPending 
                  ? (authMode === 'login' ? 'Signing in...' : 'Creating account...')
                  : (authMode === 'login' ? 'Sign In' : 'Create Account')
                }
              </Button>

              {/* Switch Mode */}
              <div className="text-center text-sm text-gray-600">
                {authMode === 'login' ? "Don't have an account? " : "Already have an account? "}
                <Button
                  variant="link"
                  onClick={() => setAuthMode(authMode === 'login' ? 'signup' : 'login')}
                  className="p-0 h-auto text-blue-600 hover:text-blue-700"
                >
                  {authMode === 'login' ? 'Sign up' : 'Sign in'}
                </Button>
              </div>
            </CardContent>
          </Card>
        </motion.div>
      </div>
    </div>
  );
}