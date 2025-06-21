import { motion } from "framer-motion";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { ArrowLeft, Phone, Mail, User, MessageSquare } from "lucide-react";
import { useLocation } from "wouter";
import { triggerHapticFeedback } from "@/lib/telegram";
import { useState } from "react";
import { useMutation } from "@tanstack/react-query";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { usePrivy } from "@privy-io/react-auth";
import { useTelegram } from "@/hooks/use-telegram";

export default function Auth() {
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const { login, ready, authenticated } = usePrivy();
  const { user: telegramUser } = useTelegram();
  const [authMode, setAuthMode] = useState<'selection' | 'credentials' | 'password'>('selection');
  const [loginMethod, setLoginMethod] = useState<'email' | 'phone' | 'username'>('email');
  const [formData, setFormData] = useState({
    username: '',
    email: '',
    phone: '',
    password: '',
    fullName: ''
  });

  const authMutation = useMutation({
    mutationFn: async (data: any) => {
      if (authMode === 'credentials') {
        // For credentials mode, try to create account or verify credentials
        const res = await apiRequest('POST', '/api/auth/signup', data);
        return res.json();
      } else {
        // For password mode, login with existing credentials
        const res = await apiRequest('POST', '/api/auth/login', data);
        return res.json();
      }
    },
    onSuccess: (data) => {
      if (data.user) {
        localStorage.setItem('nali_user_id', data.user.id);
        queryClient.invalidateQueries({ queryKey: ['/api/users'] });
        
        // Check if this is a new user (first login)
        const isNewUser = data.isNewUser || authMode === 'credentials';
        
        if (isNewUser) {
          toast({
            title: "Welcome to NALI!",
            description: "Account created successfully.",
          });
          setLocation('/profile');
        } else {
          toast({
            title: "Welcome back!",
            description: "Successfully logged in.",
          });
          setLocation('/dashboard');
        }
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

  const handleTelegramAuth = async () => {
    if (!ready) return;
    
    try {
      await login();
      
      // Create or authenticate user through our backend
      const response = await fetch('/api/auth/telegram', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          telegramUser: telegramUser,
          privyAuthenticated: true
        }),
      });

      if (response.ok) {
        const userData = await response.json();
        localStorage.setItem('nali_user_id', userData.user.id);
        
        toast({
          title: "Welcome!",
          description: "Successfully authenticated with Telegram.",
        });
        
        // Route based on whether user is new or returning
        if (userData.isNewUser) {
          setLocation('/profile');
        } else {
          setLocation('/dashboard');
        }
      } else {
        throw new Error('Failed to authenticate with backend');
      }
    } catch (error) {
      toast({
        title: "Authentication failed",
        description: "Unable to authenticate with Telegram. Please try again.",
        variant: "destructive",
      });
    }
  };

  const handleInputChange = (field: string, value: string) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const handleSubmit = () => {
    triggerHapticFeedback('light');
    
    if (authMode === 'credentials') {
      // Handle credentials-based signup/login
      const credentialData: any = {
        fullName: formData.fullName || 'User'
      };
      
      if (loginMethod === 'email') credentialData.email = formData.email;
      if (loginMethod === 'phone') credentialData.phone = formData.phone;
      if (loginMethod === 'username') credentialData.username = formData.username;
      
      authMutation.mutate(credentialData);
    } else {
      // Handle password-based login
      const loginData: any = {
        password: formData.password
      };
      
      if (formData.username) loginData.username = formData.username;
      if (formData.email) loginData.email = formData.email;
      if (formData.phone) loginData.phone = formData.phone;
      
      authMutation.mutate(loginData);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 flex flex-col">
      {/* Mobile-first responsive container */}
      <div className="flex-1 flex items-center justify-center p-4 sm:p-6 lg:p-8">
        <div className="w-full max-w-sm sm:max-w-md lg:max-w-lg xl:max-w-xl">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="space-y-6 sm:space-y-8"
          >
            {/* Header */}
            <div className="flex items-center space-x-4 mb-2 sm:mb-4">
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setLocation('/')}
              className="text-gray-600 hover:text-gray-900"
            >
              <ArrowLeft className="w-5 h-5" />
            </Button>
            <div>
              <h1 className="text-2xl sm:text-3xl font-bold text-gray-900">Sign In</h1>
              <p className="text-gray-600 text-sm sm:text-base">Welcome to NALI</p>
            </div>
          </div>

          <Card className="bg-white border border-gray-200 shadow-xl rounded-2xl">
            <CardContent className="p-6 sm:p-8 space-y-6 sm:space-y-8">
              {/* Authentication Method Selection */}
              {authMode === 'selection' && (
                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="space-y-4"
                >
                  <div className="text-center space-y-2">
                    <h2 className="text-xl font-semibold text-gray-900">Choose Sign In Method</h2>
                    <p className="text-gray-600">Select how you'd like to access your account</p>
                  </div>

                  {/* Telegram/Privy Authentication */}
                  <Button
                    onClick={handleTelegramAuth}
                    disabled={!ready}
                    className="w-full h-14 bg-[#000000] hover:bg-[#0077b3] text-white rounded-xl font-medium"
                  >
                    <MessageSquare className="w-5 h-5 mr-3" />
                    Continue with Telegram
                  </Button>

                  <div className="relative">
                    <div className="absolute inset-0 flex items-center">
                      <span className="w-full border-t border-gray-300" />
                    </div>
                    <div className="relative flex justify-center text-sm">
                      <span className="px-2 bg-white text-gray-500">or</span>
                    </div>
                  </div>

                  {/* Manual Entry */}
                  <Button
                    onClick={() => setAuthMode('credentials')}
                    variant="outline"
                    className="w-full h-14 border-gray-300 hover:bg-gray-50 rounded-xl font-medium bg-[#000000] text-[#ffffff]"
                  >
                    <User className="w-5 h-5 mr-3" />
                    Sign in with Email/Phone
                  </Button>
                </motion.div>
              )}

              {/* Back button and Tab Navigation for Manual Entry */}
              {authMode !== 'selection' && (
                <div className="space-y-4">
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => setAuthMode('selection')}
                    className="text-gray-600 hover:text-gray-900 p-0"
                  >
                    <ArrowLeft className="w-4 h-4 mr-2" />
                    Back to sign in options
                  </Button>
                  
                  <div className="flex bg-gray-100 rounded-lg p-1">
                    <button
                      onClick={() => setAuthMode('credentials')}
                      className={`flex-1 py-2 px-4 text-sm font-medium rounded-md transition-all ${
                        authMode === 'credentials' 
                          ? 'bg-white text-gray-900 shadow-sm' 
                          : 'text-gray-600 hover:text-gray-900'
                      }`}
                    >
                      Quick Access
                    </button>
                    <button
                      onClick={() => setAuthMode('password')}
                      className={`flex-1 py-2 px-4 text-sm font-medium rounded-md transition-all ${
                        authMode === 'password' 
                          ? 'bg-white text-gray-900 shadow-sm' 
                          : 'text-gray-600 hover:text-gray-900'
                      }`}
                    >
                      Password Login
                    </button>
                  </div>
                </div>
              )}

              {/* Credentials Tab */}
              {authMode === 'credentials' && (
                <motion.div
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="space-y-4"
                >
                  {/* Login Method Selection */}
                  <div className="grid grid-cols-3 gap-2 mb-4">
                    <Button
                      onClick={() => setLoginMethod('email')}
                      variant={loginMethod === 'email' ? 'default' : 'outline'}
                      size="sm"
                      className={loginMethod !== 'email' ? 'bg-[#ffffff]' : ''}
                    >
                      <Mail className="w-4 h-4" />
                    </Button>
                    <Button
                      onClick={() => setLoginMethod('phone')}
                      variant={loginMethod === 'phone' ? 'default' : 'outline'}
                      size="sm"
                      className={loginMethod !== 'phone' ? 'bg-[#ffffff]' : ''}
                    >
                      <Phone className="w-4 h-4" />
                    </Button>
                    <Button
                      onClick={() => setLoginMethod('username')}
                      variant={loginMethod === 'username' ? 'default' : 'outline'}
                      size="sm"
                      className={loginMethod !== 'username' ? 'bg-[#ffffff]' : ''}
                    >
                      <User className="w-4 h-4" />
                    </Button>
                  </div>

                  {/* Full Name Field */}
                  <div className="space-y-2">
                    <Label htmlFor="fullName">Full Name (optional)</Label>
                    <Input
                      id="fullName"
                      placeholder="Enter your full name"
                      value={formData.fullName}
                      onChange={(e) => handleInputChange('fullName', e.target.value)}
                    />
                  </div>

                  {/* Dynamic Field Based on Login Method */}
                  {loginMethod === 'email' && (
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

                  {loginMethod === 'phone' && (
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

                  {loginMethod === 'username' && (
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
                </motion.div>
              )}

              {/* Password Tab */}
              {authMode === 'password' && (
                <motion.div
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="space-y-4"
                >
                  {/* Username/Email/Phone Field */}
                  <div className="space-y-2">
                    <Label htmlFor="identifier">Username, Email, or Phone</Label>
                    <Input
                      id="identifier"
                      placeholder="Enter your username, email, or phone"
                      value={formData.username || formData.email || formData.phone}
                      onChange={(e) => {
                        const value = e.target.value;
                        if (value.includes('@')) {
                          handleInputChange('email', value);
                          handleInputChange('username', '');
                          handleInputChange('phone', '');
                        } else if (/^\d+$/.test(value)) {
                          handleInputChange('phone', value);
                          handleInputChange('username', '');
                          handleInputChange('email', '');
                        } else {
                          handleInputChange('username', value);
                          handleInputChange('email', '');
                          handleInputChange('phone', '');
                        }
                      }}
                    />
                  </div>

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
                </motion.div>
              )}

              {/* Submit Button */}
              <Button
                onClick={handleSubmit}
                disabled={authMutation.isPending}
                className="w-full h-12 bg-gradient-to-r from-pink-500 to-purple-500 hover:from-pink-600 hover:to-purple-600 text-white"
              >
                {authMutation.isPending 
                  ? (authMode === 'credentials' ? 'Setting up...' : 'Signing in...')
                  : (authMode === 'credentials' ? 'Get Started' : 'Sign In')
                }
              </Button>
            </CardContent>
          </Card>
          </motion.div>
        </div>
      </div>
    </div>
  );
}