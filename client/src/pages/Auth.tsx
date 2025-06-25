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
import { solanaWalletManager } from "@/lib/solanaWallet";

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

  const handlePhantomConnect = async () => {
    try {
      triggerHapticFeedback('light');
      
      if (!window.phantom?.solana) {
        toast({
          title: "Phantom Not Found",
          description: "Please install the Phantom wallet to continue.",
          variant: "destructive",
        });
        return;
      }

      const wallet = await solanaWalletManager.connectPhantom();
      
      const response = await fetch('/api/auth/wallet', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          walletAddress: wallet.publicKey?.toString(),
          walletType: 'phantom',
          privyUserId: user?.id || null
        }),
      });

      if (!response.ok) {
        throw new Error('Wallet authentication failed');
      }

      const result = await response.json();
      localStorage.setItem('nali_user_id', result.user.id);
      
      toast({
        title: "Connected!",
        description: "Successfully connected with Phantom wallet.",
      });

      triggerHapticFeedback('success');
      setLocation('/dashboard');
    } catch (error) {
      console.error('Phantom connection error:', error);
      toast({
        title: "Connection Error",
        description: error instanceof Error ? error.message : "Failed to connect to Phantom wallet.",
        variant: "destructive",
      });
      triggerHapticFeedback('error');
    }
  };

  const handleBackpackConnect = async () => {
    try {
      triggerHapticFeedback('light');
      
      if (!window.backpack) {
        toast({
          title: "Backpack Not Found",
          description: "Please install the Backpack wallet to continue.",
          variant: "destructive",
        });
        return;
      }

      const wallet = await solanaWalletManager.connectBackpack();
      
      const response = await fetch('/api/auth/wallet', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          walletAddress: wallet.publicKey?.toString(),
          walletType: 'backpack',
          privyUserId: user?.id || null
        }),
      });

      if (!response.ok) {
        throw new Error('Wallet authentication failed');
      }

      const result = await response.json();
      localStorage.setItem('nali_user_id', result.user.id);
      
      toast({
        title: "Connected!",
        description: "Successfully connected with Backpack wallet.",
      });

      triggerHapticFeedback('success');
      setLocation('/dashboard');
    } catch (error) {
      console.error('Backpack connection error:', error);
      toast({
        title: "Connection Error",
        description: error instanceof Error ? error.message : "Failed to connect to Backpack wallet.",
        variant: "destructive",
      });
      triggerHapticFeedback('error');
    }
  };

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
    <div className="min-h-screen bg-white flex flex-col">
      {/* Header with back button */}
      <div className="flex items-center justify-between p-4 sm:p-6">
        <Button
          variant="ghost"
          size="sm"
          onClick={() => setLocation('/')}
          className="text-gray-600 hover:text-gray-900 p-2"
        >
          <ArrowLeft className="w-5 h-5" />
        </Button>
        <div className="text-center flex-1">
          <h1 className="text-xl font-semibold text-gray-900">Welcome to NALI</h1>
        </div>
        <div className="w-9"></div>
      </div>

      {/* Main Content */}
      <div className="flex-1 flex flex-col justify-center px-4 sm:px-6 max-w-md mx-auto w-full">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="space-y-8"
        >
          {/* Logo/Brand Area */}
          <div className="text-center space-y-4">
            <div className="w-20 h-20 mx-auto bg-gradient-to-br from-nali-primary to-purple-500 rounded-2xl flex items-center justify-center shadow-lg">
              <span className="text-white font-bold text-2xl">N</span>
            </div>
            <div>
              <h2 className="text-2xl font-bold text-gray-900">Get Started</h2>
              <p className="text-gray-600 text-sm mt-1">Choose your preferred sign-in method</p>
            </div>
          </div>

          <div className="space-y-6">
            {/* Authentication Method Selection */}
            {authMode === 'selection' && (
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="space-y-4"
              >
                {/* Telegram Authentication - Primary */}
                <Button
                  onClick={handleTelegramAuth}
                  disabled={!ready}
                  className="w-full h-14 bg-gradient-to-r from-[#0088cc] to-[#229ED9] hover:from-[#0077b3] hover:to-[#1e8bc3] text-white rounded-2xl font-medium text-base transition-all duration-300 shadow-lg hover:shadow-xl"
                >
                  <MessageSquare className="w-5 h-5 mr-3" />
                  Continue with Telegram
                </Button>

                {/* Wallet Connection Buttons */}
                <div className="grid grid-cols-2 gap-3">
                  <Button
                    onClick={handlePhantomConnect}
                    className="h-12 bg-white border-2 border-gray-200 hover:bg-gray-50 text-gray-700 rounded-xl font-medium text-sm transition-all duration-300"
                  >
                    <div className="w-5 h-5 mr-2 bg-purple-600 rounded-full flex items-center justify-center">
                      <span className="text-white font-bold text-xs">P</span>
                    </div>
                    Phantom
                  </Button>
                  <Button
                    onClick={handleBackpackConnect}
                    className="h-12 bg-white border-2 border-gray-200 hover:bg-gray-50 text-gray-700 rounded-xl font-medium text-sm transition-all duration-300"
                  >
                    <div className="w-5 h-5 mr-2 bg-orange-500 rounded-full flex items-center justify-center">
                      <span className="text-white font-bold text-xs">B</span>
                    </div>
                    Backpack
                  </Button>
                </div>

                <div className="relative my-6">
                  <div className="absolute inset-0 flex items-center">
                    <span className="w-full border-t border-gray-200" />
                  </div>
                  <div className="relative flex justify-center text-sm">
                    <span className="px-4 bg-white text-gray-500">or</span>
                  </div>
                </div>

                {/* Manual Entry Options */}
                <div className="space-y-3">
                  <Button
                    onClick={() => setAuthMode('credentials')}
                    variant="outline"
                    className="w-full h-12 border-2 border-gray-200 hover:bg-gray-50 rounded-xl font-medium bg-white text-gray-700 text-base transition-all duration-300"
                  >
                    <User className="w-4 h-4 mr-2" />
                    Create Account
                  </Button>

                  <Button
                    onClick={() => setAuthMode('password')}
                    variant="ghost"
                    className="w-full h-12 text-gray-600 hover:bg-gray-50 rounded-xl font-medium text-base transition-all duration-300"
                  >
                    Already have an account? Sign In
                  </Button>
                </div>
              </motion.div>
            )}

              {/* Back button and Tab Navigation for Manual Entry */}
            {authMode !== 'selection' && (
              <div className="space-y-6">
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => setAuthMode('selection')}
                  className="text-gray-600 hover:text-gray-900 p-0 text-sm"
                >
                  <ArrowLeft className="w-4 h-4 mr-2" />
                  Back to sign in options
                </Button>
                
                <div className="flex bg-gray-100 rounded-xl p-1">
                  <button
                    onClick={() => setAuthMode('credentials')}
                    className={`flex-1 py-2 px-3 text-sm font-medium rounded-lg transition-all duration-200 ${
                      authMode === 'credentials' 
                        ? 'bg-white text-gray-900 shadow-sm' 
                        : 'text-gray-600 hover:text-gray-900 hover:bg-white/50'
                    }`}
                  >
                    Create Account
                  </button>
                  <button
                    onClick={() => setAuthMode('password')}
                    className={`flex-1 py-2 px-3 text-sm font-medium rounded-lg transition-all duration-200 ${
                      authMode === 'password' 
                        ? 'bg-white text-gray-900 shadow-sm' 
                        : 'text-gray-600 hover:text-gray-900 hover:bg-white/50'
                    }`}
                  >
                    Sign In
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
                <div className="grid grid-cols-3 gap-3 mb-4">
                  <Button
                    onClick={() => setLoginMethod('email')}
                    variant={loginMethod === 'email' ? 'default' : 'outline'}
                    className={`h-12 transition-all duration-200 ${
                      loginMethod !== 'email' 
                        ? 'bg-white hover:bg-gray-50 border-2' 
                        : 'bg-gradient-to-r from-nali-primary to-purple-500 hover:from-pink-600 hover:to-purple-600 text-white border-0'
                    }`}
                  >
                    <Mail className="w-4 h-4" />
                  </Button>
                  <Button
                    onClick={() => setLoginMethod('phone')}
                    variant={loginMethod === 'phone' ? 'default' : 'outline'}
                    className={`h-12 transition-all duration-200 ${
                      loginMethod !== 'phone' 
                        ? 'bg-white hover:bg-gray-50 border-2' 
                        : 'bg-gradient-to-r from-nali-primary to-purple-500 hover:from-pink-600 hover:to-purple-600 text-white border-0'
                    }`}
                  >
                    <Phone className="w-4 h-4" />
                  </Button>
                  <Button
                    onClick={() => setLoginMethod('username')}
                    variant={loginMethod === 'username' ? 'default' : 'outline'}
                    className={`h-12 transition-all duration-200 ${
                      loginMethod !== 'username' 
                        ? 'bg-white hover:bg-gray-50 border-2' 
                        : 'bg-gradient-to-r from-nali-primary to-purple-500 hover:from-pink-600 hover:to-purple-600 text-white border-0'
                    }`}
                  >
                    <User className="w-4 h-4" />
                  </Button>
                </div>

                {/* Full Name Field */}
                <div className="space-y-2">
                  <Label htmlFor="fullName" className="text-sm font-medium text-gray-700">
                    Full Name (optional)
                  </Label>
                  <Input
                    id="fullName"
                    placeholder="Enter your full name"
                    value={formData.fullName}
                    onChange={(e) => handleInputChange('fullName', e.target.value)}
                    className="h-12 text-base border-2 rounded-xl focus:ring-2 focus:ring-purple-500 focus:border-purple-500 transition-all duration-200"
                  />
                </div>

                {/* Dynamic Field Based on Login Method */}
                {loginMethod === 'email' && (
                  <div className="space-y-2">
                    <Label htmlFor="email" className="text-sm font-medium text-gray-700">
                      Email Address
                    </Label>
                    <Input
                      id="email"
                      type="email"
                      placeholder="Enter your email address"
                      value={formData.email}
                      onChange={(e) => handleInputChange('email', e.target.value)}
                      className="h-12 text-base border-2 rounded-xl focus:ring-2 focus:ring-purple-500 focus:border-purple-500 transition-all duration-200"
                    />
                  </div>
                )}

                {loginMethod === 'phone' && (
                  <div className="space-y-2">
                    <Label htmlFor="phone" className="text-sm font-medium text-gray-700">
                      Phone Number
                    </Label>
                    <Input
                      id="phone"
                      type="tel"
                      placeholder="Enter your phone number"
                      value={formData.phone}
                      onChange={(e) => handleInputChange('phone', e.target.value)}
                      className="h-12 text-base border-2 rounded-xl focus:ring-2 focus:ring-purple-500 focus:border-purple-500 transition-all duration-200"
                    />
                  </div>
                )}

                {loginMethod === 'username' && (
                  <div className="space-y-2">
                    <Label htmlFor="username" className="text-sm font-medium text-gray-700">
                      Username
                    </Label>
                    <Input
                      id="username"
                      placeholder="Enter your username"
                      value={formData.username}
                      onChange={(e) => handleInputChange('username', e.target.value)}
                      className="h-12 text-base border-2 rounded-xl focus:ring-2 focus:ring-purple-500 focus:border-purple-500 transition-all duration-200"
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
                  <Label htmlFor="identifier" className="text-sm font-medium text-gray-700">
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
                    className="h-12 text-base border-2 rounded-xl focus:ring-2 focus:ring-purple-500 focus:border-purple-500 transition-all duration-200"
                  />
                </div>

                {/* Password Field */}
                <div className="space-y-2">
                  <Label htmlFor="password" className="text-sm font-medium text-gray-700">
                    Password
                  </Label>
                  <Input
                    id="password"
                    type="password"
                    placeholder="Enter your password"
                    value={formData.password}
                    onChange={(e) => handleInputChange('password', e.target.value)}
                    className="h-12 text-base border-2 rounded-xl focus:ring-2 focus:ring-purple-500 focus:border-purple-500 transition-all duration-200"
                  />
                </div>
              </motion.div>
            )}

            {/* Submit Button */}
            {authMode !== 'selection' && (
              <div className="pt-4">
                <Button
                  onClick={handleSubmit}
                  disabled={authMutation.isPending}
                  className="w-full h-14 bg-gradient-to-r from-nali-primary to-purple-500 hover:from-pink-600 hover:to-purple-600 text-white text-base font-semibold rounded-xl shadow-lg hover:shadow-xl transform hover:scale-[1.02] transition-all duration-300 disabled:opacity-70 disabled:cursor-not-allowed disabled:transform-none"
                >
                  {authMutation.isPending 
                    ? (authMode === 'credentials' ? 'Setting up...' : 'Signing in...')
                    : (authMode === 'credentials' ? 'Get Started' : 'Sign In')
                  }
                </Button>
              </div>
            )}
          </div>
        </motion.div>
      </div>
    </div>
  );
}