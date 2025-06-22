import { motion } from "framer-motion";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { ArrowLeft, Phone, Mail, User, MessageSquare } from "lucide-react";
import { useLocation } from "wouter";
import { triggerHapticFeedback } from "@/lib/telegram";
import { useState, useEffect } from "react";
import { useMutation } from "@tanstack/react-query";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { usePrivy } from "@privy-io/react-auth";
import { useTelegram } from "@/hooks/use-telegram";

export default function Auth() {
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const { login, ready, authenticated, user } = usePrivy();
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

  const handleWalletAuth = async () => {
    try {
      // Get wallet address from Privy user object
      const walletAccount = user?.linkedAccounts?.find(account => account.type === 'wallet') as any;
      const walletAddress = walletAccount?.address || user?.wallet?.address;
      const walletType = user?.wallet?.walletClientType || 'unknown';
      
      if (!walletAddress) {
        throw new Error('No wallet address found');
      }

      const response = await fetch('/api/auth/wallet', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          walletAddress,
          walletType,
          privyUserId: user?.id
        }),
      });

      if (response.ok) {
        const userData = await response.json();
        localStorage.setItem('nali_user_id', userData.user.id);
        queryClient.invalidateQueries({ queryKey: ['/api/users'] });
        
        toast({
          title: userData.isNewUser ? "Welcome to NALI!" : "Welcome back!",
          description: userData.isNewUser ? "Account created successfully." : "Successfully logged in.",
        });
        
        setLocation(userData.isNewUser ? '/profile' : '/dashboard');
      } else {
        const errorData = await response.json();
        throw new Error(errorData.message || 'Failed to authenticate with wallet');
      }
    } catch (error) {
      console.error('Wallet auth error:', error);
      toast({
        title: "Authentication failed",
        description: error instanceof Error ? error.message : "Unable to authenticate with wallet. Please try again.",
        variant: "destructive",
      });
    }
  };

  // Handle successful wallet authentication
  useEffect(() => {
    if (authenticated && user && ready) {
      handleWalletAuth();
    }
  }, [authenticated, user, ready]);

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
      // Get Telegram WebApp data directly
      const telegramWebApp = window.Telegram?.WebApp;
      let telegramUserData = null;
      
      if (telegramWebApp && telegramWebApp.initDataUnsafe?.user) {
        telegramUserData = telegramWebApp.initDataUnsafe.user;
        console.log('Using Telegram WebApp user data:', telegramUserData);
      } else if (telegramUser) {
        telegramUserData = telegramUser;
        console.log('Using hook user data:', telegramUserData);
      }
      
      if (!telegramUserData) {
        throw new Error('No Telegram user data available. Please access this app through Telegram.');
      }
      
      // Authenticate with backend using Telegram data
      const response = await fetch('/api/auth/telegram', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          telegramUser: telegramUserData,
          privyAuthenticated: true
        }),
      });

      if (response.ok) {
        const userData = await response.json();
        localStorage.setItem('nali_user_id', userData.user.id);
        queryClient.invalidateQueries({ queryKey: ['/api/users'] });
        
        toast({
          title: userData.isNewUser ? "Welcome to NALI!" : "Welcome back!",
          description: userData.isNewUser ? "Account created successfully." : "Successfully logged in.",
        });
        
        // Always redirect to dashboard for Telegram users
        setLocation('/dashboard');
      } else {
        const errorData = await response.json();
        throw new Error(errorData.message || 'Failed to authenticate with backend');
      }
    } catch (error) {
      console.error('Telegram auth error:', error);
      toast({
        title: "Authentication failed",
        description: error instanceof Error ? error.message : "Unable to authenticate with Telegram. Please try again.",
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
                  className="space-y-6"
                >
                  <div className="text-center space-y-3">
                    <h2 className="text-xl sm:text-2xl font-semibold text-gray-900">Welcome to NALI</h2>
                    <p className="text-gray-600 text-sm sm:text-base leading-relaxed">Sign up for a new account or sign in to continue</p>
                  </div>

                  {/* Telegram Authentication */}
                  <Button
                    onClick={handleTelegramAuth}
                    disabled={!ready}
                    className="w-full h-14 sm:h-16 bg-[#000000] hover:bg-[#0077b3] text-white rounded-xl font-medium text-base sm:text-lg transition-all duration-300 shadow-lg hover:shadow-xl"
                  >
                    <MessageSquare className="w-5 h-5 sm:w-6 sm:h-6 mr-3" />
                    Continue with Telegram
                  </Button>

                  {/* Wallet Connection Buttons */}
                  <div className="grid grid-cols-2 gap-3">
                    <Button
                      onClick={() => login()}
                      disabled={!ready}
                      className="h-14 sm:h-16 bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-700 hover:to-indigo-700 text-white rounded-xl font-medium text-sm sm:text-base transition-all duration-300 shadow-lg hover:shadow-xl"
                    >
                      <div className="w-6 h-6 mr-2 bg-white rounded-full flex items-center justify-center">
                        <span className="text-purple-600 font-bold text-xs">P</span>
                      </div>
                      Phantom
                    </Button>
                    <Button
                      onClick={() => login()}
                      disabled={!ready}
                      className="h-14 sm:h-16 bg-gradient-to-r from-orange-500 to-red-500 hover:from-orange-600 hover:to-red-600 text-white rounded-xl font-medium text-sm sm:text-base transition-all duration-300 shadow-lg hover:shadow-xl"
                    >
                      <div className="w-6 h-6 mr-2 bg-white rounded-full flex items-center justify-center">
                        <span className="text-orange-500 font-bold text-xs">B</span>
                      </div>
                      Backpack
                    </Button>
                  </div>

                  <div className="relative my-6 sm:my-8">
                    <div className="absolute inset-0 flex items-center">
                      <span className="w-full border-t border-gray-300" />
                    </div>
                    <div className="relative flex justify-center text-sm sm:text-base">
                      <span className="px-4 bg-white text-gray-500 font-medium">or</span>
                    </div>
                  </div>

                  {/* Sign Up Button */}
                  <Button
                    onClick={() => setAuthMode('credentials')}
                    className="w-full h-14 sm:h-16 bg-gradient-to-r from-[#f20789] to-purple-500 hover:from-[#d1066f] hover:to-purple-600 text-white rounded-xl font-medium text-base sm:text-lg transition-all duration-300 shadow-lg hover:shadow-xl"
                  >
                    <User className="w-5 h-5 sm:w-6 sm:h-6 mr-3" />
                    Sign Up
                  </Button>

                  {/* Sign In Link */}
                  <Button
                    onClick={() => setAuthMode('password')}
                    variant="outline"
                    className="w-full h-14 sm:h-16 border-2 border-gray-300 hover:bg-gray-50 rounded-xl font-medium bg-white text-gray-700 text-base sm:text-lg transition-all duration-300 shadow-lg hover:shadow-xl"
                  >
                    <User className="w-5 h-5 sm:w-6 sm:h-6 mr-3" />
                    Sign In with Email/Phone
                  </Button>
                </motion.div>
              )}

              {/* Back button and Tab Navigation for Manual Entry */}
              {authMode !== 'selection' && (
                <div className="space-y-6">
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => setAuthMode('selection')}
                    className="text-gray-600 hover:text-gray-900 p-0 text-sm sm:text-base"
                  >
                    <ArrowLeft className="w-4 h-4 sm:w-5 sm:h-5 mr-2" />
                    Back to sign in options
                  </Button>
                  
                  <div className="flex bg-gray-100 rounded-xl p-1.5 shadow-inner">
                    <button
                      onClick={() => setAuthMode('credentials')}
                      className={`flex-1 py-3 px-4 text-sm sm:text-base font-medium rounded-lg transition-all duration-200 ${
                        authMode === 'credentials' 
                          ? 'bg-white text-gray-900 shadow-sm transform scale-[0.98]' 
                          : 'text-gray-600 hover:text-gray-900 hover:bg-white/50'
                      }`}
                    >
                      Quick Access
                    </button>
                    <button
                      onClick={() => setAuthMode('password')}
                      className={`flex-1 py-3 px-4 text-sm sm:text-base font-medium rounded-lg transition-all duration-200 ${
                        authMode === 'password' 
                          ? 'bg-white text-gray-900 shadow-sm transform scale-[0.98]' 
                          : 'text-gray-600 hover:text-gray-900 hover:bg-white/50'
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
                  <div className="grid grid-cols-3 gap-3 mb-6">
                    <Button
                      onClick={() => setLoginMethod('email')}
                      variant={loginMethod === 'email' ? 'default' : 'outline'}
                      size="lg"
                      className={`h-12 sm:h-14 transition-all duration-200 ${
                        loginMethod !== 'email' 
                          ? 'bg-[#ffffff] hover:bg-gray-50 border-2' 
                          : 'bg-gradient-to-r from-pink-500 to-purple-500 hover:from-pink-600 hover:to-purple-600 text-white border-0 shadow-lg'
                      }`}
                    >
                      <Mail className="w-4 h-4 sm:w-5 sm:h-5" />
                    </Button>
                    <Button
                      onClick={() => setLoginMethod('phone')}
                      variant={loginMethod === 'phone' ? 'default' : 'outline'}
                      size="lg"
                      className={`h-12 sm:h-14 transition-all duration-200 ${
                        loginMethod !== 'phone' 
                          ? 'bg-[#ffffff] hover:bg-gray-50 border-2' 
                          : 'bg-gradient-to-r from-pink-500 to-purple-500 hover:from-pink-600 hover:to-purple-600 text-white border-0 shadow-lg'
                      }`}
                    >
                      <Phone className="w-4 h-4 sm:w-5 sm:h-5" />
                    </Button>
                    <Button
                      onClick={() => setLoginMethod('username')}
                      variant={loginMethod === 'username' ? 'default' : 'outline'}
                      size="lg"
                      className={`h-12 sm:h-14 transition-all duration-200 ${
                        loginMethod !== 'username' 
                          ? 'bg-[#ffffff] hover:bg-gray-50 border-2' 
                          : 'bg-gradient-to-r from-pink-500 to-purple-500 hover:from-pink-600 hover:to-purple-600 text-white border-0 shadow-lg'
                      }`}
                    >
                      <User className="w-4 h-4 sm:w-5 sm:h-5" />
                    </Button>
                  </div>

                  {/* Full Name Field */}
                  <div className="space-y-3">
                    <Label htmlFor="fullName" className="text-sm sm:text-base font-medium text-gray-700">
                      Full Name (optional)
                    </Label>
                    <Input
                      id="fullName"
                      placeholder="Enter your full name"
                      value={formData.fullName}
                      onChange={(e) => handleInputChange('fullName', e.target.value)}
                      className="h-12 sm:h-14 text-base border-2 rounded-xl focus:ring-2 focus:ring-purple-500 focus:border-purple-500 transition-all duration-200 bg-white"
                    />
                  </div>

                  {/* Dynamic Field Based on Login Method */}
                  {loginMethod === 'email' && (
                    <div className="space-y-3">
                      <Label htmlFor="email" className="text-sm sm:text-base font-medium text-gray-700">
                        Email Address
                      </Label>
                      <Input
                        id="email"
                        type="email"
                        placeholder="Enter your email address"
                        value={formData.email}
                        onChange={(e) => handleInputChange('email', e.target.value)}
                        className="h-12 sm:h-14 text-base border-2 rounded-xl focus:ring-2 focus:ring-purple-500 focus:border-purple-500 transition-all duration-200 bg-white"
                      />
                    </div>
                  )}

                  {loginMethod === 'phone' && (
                    <div className="space-y-3">
                      <Label htmlFor="phone" className="text-sm sm:text-base font-medium text-gray-700">
                        Phone Number
                      </Label>
                      <Input
                        id="phone"
                        type="tel"
                        placeholder="Enter your phone number"
                        value={formData.phone}
                        onChange={(e) => handleInputChange('phone', e.target.value)}
                        className="h-12 sm:h-14 text-base border-2 rounded-xl focus:ring-2 focus:ring-purple-500 focus:border-purple-500 transition-all duration-200 bg-white"
                      />
                    </div>
                  )}

                  {loginMethod === 'username' && (
                    <div className="space-y-3">
                      <Label htmlFor="username" className="text-sm sm:text-base font-medium text-gray-700">
                        Username
                      </Label>
                      <Input
                        id="username"
                        placeholder="Enter your username"
                        value={formData.username}
                        onChange={(e) => handleInputChange('username', e.target.value)}
                        className="h-12 sm:h-14 text-base border-2 rounded-xl focus:ring-2 focus:ring-purple-500 focus:border-purple-500 transition-all duration-200 bg-white"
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
                  className="space-y-6"
                >
                  {/* Username/Email/Phone Field */}
                  <div className="space-y-3">
                    <Label htmlFor="identifier" className="text-sm sm:text-base font-medium text-gray-700">
                      Username, Email, or Phone
                    </Label>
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
                      className="h-12 sm:h-14 text-base border-2 rounded-xl focus:ring-2 focus:ring-purple-500 focus:border-purple-500 transition-all duration-200 bg-white"
                    />
                  </div>

                  {/* Password Field */}
                  <div className="space-y-3">
                    <Label htmlFor="password" className="text-sm sm:text-base font-medium text-gray-700">
                      Password
                    </Label>
                    <Input
                      id="password"
                      type="password"
                      placeholder="Enter your password"
                      value={formData.password}
                      onChange={(e) => handleInputChange('password', e.target.value)}
                      className="h-12 sm:h-14 text-base border-2 rounded-xl focus:ring-2 focus:ring-purple-500 focus:border-purple-500 transition-all duration-200 bg-white"
                    />
                  </div>
                </motion.div>
              )}

              {/* Submit Button */}
              {authMode !== 'selection' && (
                <div className="pt-4 sm:pt-6">
                  <Button
                    onClick={handleSubmit}
                    disabled={authMutation.isPending}
                    className="w-full h-14 sm:h-16 bg-gradient-to-r from-pink-500 to-purple-500 hover:from-pink-600 hover:to-purple-600 text-white text-base sm:text-lg font-semibold rounded-xl shadow-lg hover:shadow-xl transform hover:scale-[1.02] transition-all duration-300 disabled:opacity-70 disabled:cursor-not-allowed disabled:transform-none"
                  >
                    {authMutation.isPending 
                      ? (authMode === 'credentials' ? 'Setting up...' : 'Signing in...')
                      : (authMode === 'credentials' ? 'Get Started' : 'Sign In')
                    }
                  </Button>
                  
                  {/* Additional spacing for mobile */}
                  <div className="h-4 sm:h-6"></div>
                </div>
              )}
            </CardContent>
          </Card>
          </motion.div>
        </div>
      </div>
    </div>
  );
}