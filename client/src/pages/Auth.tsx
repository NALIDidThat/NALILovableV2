import { motion, AnimatePresence } from "framer-motion";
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
        
        // Redirect based on onboarding status
        if (userData.isNewUser || !userData.user?.hasCompletedOnboarding) {
          setLocation('/onboarding-flow');
        } else {
          setLocation('/dashboard');
        }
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
        
        // Redirect based on onboarding status for authenticated users
        if (userData.isNewUser || !userData.user?.hasCompletedOnboarding) {
          setLocation('/onboarding-flow');
        } else {
          setLocation('/dashboard');
        }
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
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, ease: "easeOut" }}
          className="space-y-8"
        >
          {/* Logo/Brand Area */}
          <motion.div 
            initial={{ scale: 0.8, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ delay: 0.2, duration: 0.5 }}
            className="text-center space-y-6"
          >
            <div className="relative">
              <motion.div 
                initial={{ rotate: -10, scale: 0.9 }}
                animate={{ rotate: 0, scale: 1 }}
                transition={{ delay: 0.3, duration: 0.8, type: "spring", stiffness: 100 }}
                className="w-24 h-24 mx-auto bg-gradient-to-br from-nali-primary via-purple-500 to-pink-600 rounded-3xl flex items-center justify-center shadow-2xl relative overflow-hidden"
              >
                <span className="text-white font-bold text-3xl z-10 relative">N</span>
                <motion.div
                  initial={{ scale: 0, opacity: 0 }}
                  animate={{ scale: 1, opacity: 0.3 }}
                  transition={{ delay: 0.8, duration: 1.5, repeat: Infinity, repeatDelay: 2 }}
                  className="absolute inset-0 bg-white rounded-3xl"
                />
              </motion.div>
              <motion.div
                initial={{ scale: 0, opacity: 0 }}
                animate={{ scale: 1.5, opacity: 0 }}
                transition={{ delay: 1, duration: 2, repeat: Infinity, repeatDelay: 3 }}
                className="absolute inset-0 w-24 h-24 mx-auto border-2 border-nali-primary/30 rounded-3xl"
              />
            </div>
            <motion.div
              initial={{ y: 10, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              transition={{ delay: 0.5, duration: 0.5 }}
            >
              <h2 className="text-3xl font-bold text-gray-900 mb-2">Welcome to NALI</h2>
              <p className="text-gray-600 text-base leading-relaxed">Choose your preferred way to join the growth community</p>
            </motion.div>
          </motion.div>

          <div className="space-y-6">
            {/* Authentication Method Selection */}
            {authMode === 'selection' && (
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.6, duration: 0.5 }}
                className="space-y-6"
              >
                {/* Primary Authentication Options */}
                <div className="space-y-4">
                  {/* Telegram Authentication - Primary */}
                  <motion.div
                    initial={{ x: -30, opacity: 0 }}
                    animate={{ x: 0, opacity: 1 }}
                    transition={{ delay: 0.7, duration: 0.5 }}
                  >
                    <Button
                      onClick={handleTelegramAuth}
                      disabled={!ready}
                      className="w-full h-16 bg-gradient-to-r from-[#0088cc] to-[#229ED9] hover:from-[#0077b3] hover:to-[#1e8bc3] text-white rounded-2xl font-semibold text-lg transition-all duration-300 shadow-xl hover:shadow-2xl transform hover:scale-[1.02] relative overflow-hidden group"
                    >
                      <motion.div
                        className="absolute inset-0 bg-white/10"
                        initial={{ x: '-100%' }}
                        whileHover={{ x: '100%' }}
                        transition={{ duration: 0.6 }}
                      />
                      <div className="flex items-center justify-center relative z-10">
                        <MessageSquare className="w-6 h-6 mr-3" />
                        Continue with Telegram
                      </div>
                    </Button>
                  </motion.div>

                  {/* Wallet Connection Buttons */}
                  <motion.div
                    initial={{ y: 20, opacity: 0 }}
                    animate={{ y: 0, opacity: 1 }}
                    transition={{ delay: 0.8, duration: 0.5 }}
                    className="grid grid-cols-2 gap-4"
                  >
                    <Button
                      onClick={() => login({ walletChainType: 'solana-only' })}
                      disabled={!ready}
                      className="h-14 bg-white border-2 border-gray-200 hover:bg-gray-50 hover:border-purple-300 text-gray-700 rounded-2xl font-medium text-base transition-all duration-300 shadow-md hover:shadow-lg group"
                    >
                      <div className="flex items-center justify-center">
                        <div className="w-6 h-6 mr-3 bg-gradient-to-br from-purple-600 to-purple-700 rounded-full flex items-center justify-center group-hover:scale-110 transition-transform duration-200">
                          <span className="text-white font-bold text-sm">P</span>
                        </div>
                        Phantom
                      </div>
                    </Button>
                    <Button
                      onClick={() => login({ walletChainType: 'solana-only' })}
                      disabled={!ready}
                      className="h-14 bg-white border-2 border-gray-200 hover:bg-gray-50 hover:border-orange-300 text-gray-700 rounded-2xl font-medium text-base transition-all duration-300 shadow-md hover:shadow-lg group"
                    >
                      <div className="flex items-center justify-center">
                        <div className="w-6 h-6 mr-3 bg-gradient-to-br from-orange-500 to-orange-600 rounded-full flex items-center justify-center group-hover:scale-110 transition-transform duration-200">
                          <span className="text-white font-bold text-sm">B</span>
                        </div>
                        Backpack
                      </div>
                    </Button>
                  </motion.div>
                </div>

                {/* Divider */}
                <motion.div
                  initial={{ opacity: 0, scale: 0.8 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ delay: 0.9, duration: 0.4 }}
                  className="relative my-8"
                >
                  <div className="absolute inset-0 flex items-center">
                    <span className="w-full border-t border-gray-200" />
                  </div>
                  <div className="relative flex justify-center text-sm">
                    <span className="px-6 bg-white text-gray-500 font-medium">or</span>
                  </div>
                </motion.div>

                {/* Manual Entry Options */}
                <motion.div
                  initial={{ y: 20, opacity: 0 }}
                  animate={{ y: 0, opacity: 1 }}
                  transition={{ delay: 1.0, duration: 0.5 }}
                  className="space-y-4"
                >
                  <Button
                    onClick={() => setAuthMode('credentials')}
                    variant="outline"
                    className="w-full h-14 border-2 border-gray-200 hover:bg-gray-50 hover:border-nali-primary/50 rounded-2xl font-medium bg-white text-gray-700 text-base transition-all duration-300 shadow-md hover:shadow-lg group"
                  >
                    <User className="w-5 h-5 mr-3 group-hover:text-nali-primary transition-colors duration-200" />
                    Create Account
                  </Button>

                  <Button
                    onClick={() => setAuthMode('password')}
                    variant="ghost"
                    className="w-full h-12 text-gray-600 hover:bg-gray-50 hover:text-gray-900 rounded-2xl font-medium text-base transition-all duration-300"
                  >
                    Already have an account? <span className="font-semibold ml-1">Sign In</span>
                  </Button>
                </motion.div>
              </motion.div>
            )}

              {/* Back button and Tab Navigation for Manual Entry */}
            {authMode !== 'selection' && (
              <motion.div
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.3 }}
                className="space-y-6"
              >
                <motion.div
                  initial={{ x: -20, opacity: 0 }}
                  animate={{ x: 0, opacity: 1 }}
                  transition={{ delay: 0.1, duration: 0.3 }}
                >
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => setAuthMode('selection')}
                    className="text-gray-600 hover:text-gray-900 hover:bg-gray-100 p-2 text-sm rounded-xl transition-all duration-200 group"
                  >
                    <ArrowLeft className="w-4 h-4 mr-2 group-hover:-translate-x-1 transition-transform duration-200" />
                    Back to sign in options
                  </Button>
                </motion.div>
                
                <motion.div
                  initial={{ scale: 0.95, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  transition={{ delay: 0.2, duration: 0.3 }}
                  className="flex bg-gray-50 rounded-2xl p-1.5 border border-gray-200"
                >
                  <button
                    onClick={() => setAuthMode('credentials')}
                    className={`flex-1 py-3 px-4 text-sm font-semibold rounded-xl transition-all duration-300 ${
                      authMode === 'credentials' 
                        ? 'bg-white text-gray-900 shadow-lg shadow-gray-200/50 scale-[1.02]' 
                        : 'text-gray-600 hover:text-gray-900 hover:bg-white/50'
                    }`}
                  >
                    Create Account
                  </button>
                  <button
                    onClick={() => setAuthMode('password')}
                    className={`flex-1 py-3 px-4 text-sm font-semibold rounded-xl transition-all duration-300 ${
                      authMode === 'password' 
                        ? 'bg-white text-gray-900 shadow-lg shadow-gray-200/50 scale-[1.02]' 
                        : 'text-gray-600 hover:text-gray-900 hover:bg-white/50'
                    }`}
                  >
                    Sign In
                  </button>
                </motion.div>
              </motion.div>
            )}

            {/* Credentials Tab */}
            {authMode === 'credentials' && (
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.4, ease: "easeOut" }}
                className="space-y-6"
              >
                {/* Login Method Selection */}
                <motion.div
                  initial={{ y: 10, opacity: 0 }}
                  animate={{ y: 0, opacity: 1 }}
                  transition={{ delay: 0.1, duration: 0.3 }}
                  className="space-y-3"
                >
                  <Label className="text-sm font-semibold text-gray-700">Choose your contact method</Label>
                  <div className="grid grid-cols-3 gap-3">
                    <Button
                      onClick={() => setLoginMethod('email')}
                      variant={loginMethod === 'email' ? 'default' : 'outline'}
                      className={`h-14 transition-all duration-300 relative group ${
                        loginMethod !== 'email' 
                          ? 'bg-white hover:bg-gray-50 border-2 border-gray-200 hover:border-gray-300' 
                          : 'bg-gradient-to-r from-nali-primary to-purple-500 hover:from-pink-600 hover:to-purple-600 text-white border-0 shadow-lg'
                      }`}
                    >
                      <Mail className={`w-5 h-5 transition-all duration-200 ${loginMethod === 'email' ? 'scale-110' : 'group-hover:scale-110'}`} />
                      {loginMethod === 'email' && (
                        <motion.div
                          initial={{ scale: 0 }}
                          animate={{ scale: 1 }}
                          className="absolute -top-1 -right-1 w-3 h-3 bg-white rounded-full"
                        />
                      )}
                    </Button>
                    <Button
                      onClick={() => setLoginMethod('phone')}
                      variant={loginMethod === 'phone' ? 'default' : 'outline'}
                      className={`h-14 transition-all duration-300 relative group ${
                        loginMethod !== 'phone' 
                          ? 'bg-white hover:bg-gray-50 border-2 border-gray-200 hover:border-gray-300' 
                          : 'bg-gradient-to-r from-nali-primary to-purple-500 hover:from-pink-600 hover:to-purple-600 text-white border-0 shadow-lg'
                      }`}
                    >
                      <Phone className={`w-5 h-5 transition-all duration-200 ${loginMethod === 'phone' ? 'scale-110' : 'group-hover:scale-110'}`} />
                      {loginMethod === 'phone' && (
                        <motion.div
                          initial={{ scale: 0 }}
                          animate={{ scale: 1 }}
                          className="absolute -top-1 -right-1 w-3 h-3 bg-white rounded-full"
                        />
                      )}
                    </Button>
                    <Button
                      onClick={() => setLoginMethod('username')}
                      variant={loginMethod === 'username' ? 'default' : 'outline'}
                      className={`h-14 transition-all duration-300 relative group ${
                        loginMethod !== 'username' 
                          ? 'bg-white hover:bg-gray-50 border-2 border-gray-200 hover:border-gray-300' 
                          : 'bg-gradient-to-r from-nali-primary to-purple-500 hover:from-pink-600 hover:to-purple-600 text-white border-0 shadow-lg'
                      }`}
                    >
                      <User className={`w-5 h-5 transition-all duration-200 ${loginMethod === 'username' ? 'scale-110' : 'group-hover:scale-110'}`} />
                      {loginMethod === 'username' && (
                        <motion.div
                          initial={{ scale: 0 }}
                          animate={{ scale: 1 }}
                          className="absolute -top-1 -right-1 w-3 h-3 bg-white rounded-full"
                        />
                      )}
                    </Button>
                  </div>
                </motion.div>

                {/* Full Name Field */}
                <motion.div
                  initial={{ y: 10, opacity: 0 }}
                  animate={{ y: 0, opacity: 1 }}
                  transition={{ delay: 0.2, duration: 0.3 }}
                  className="space-y-3"
                >
                  <Label htmlFor="fullName" className="text-sm font-semibold text-gray-700">
                    Full Name <span className="text-gray-500 font-normal">(optional)</span>
                  </Label>
                  <Input
                    id="fullName"
                    placeholder="Enter your full name"
                    value={formData.fullName}
                    onChange={(e) => handleInputChange('fullName', e.target.value)}
                    className="h-14 text-base border-2 border-gray-200 rounded-2xl bg-white focus:ring-2 focus:ring-purple-500 focus:border-purple-500 transition-all duration-200 hover:border-gray-300"
                  />
                </motion.div>

                {/* Dynamic Field Based on Login Method */}
                <AnimatePresence mode="wait">
                  {loginMethod === 'email' && (
                    <motion.div
                      key="email"
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -10 }}
                      transition={{ duration: 0.2 }}
                      className="space-y-3"
                    >
                      <Label htmlFor="email" className="text-sm font-semibold text-gray-700">
                        Email Address
                      </Label>
                      <div className="relative">
                        <Input
                          id="email"
                          type="email"
                          placeholder="Enter your email address"
                          value={formData.email}
                          onChange={(e) => handleInputChange('email', e.target.value)}
                          className="h-14 text-base border-2 border-gray-200 rounded-2xl bg-white focus:ring-2 focus:ring-purple-500 focus:border-purple-500 transition-all duration-200 hover:border-gray-300 pl-12"
                        />
                        <Mail className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                      </div>
                    </motion.div>
                  )}

                  {loginMethod === 'phone' && (
                    <motion.div
                      key="phone"
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -10 }}
                      transition={{ duration: 0.2 }}
                      className="space-y-3"
                    >
                      <Label htmlFor="phone" className="text-sm font-semibold text-gray-700">
                        Phone Number
                      </Label>
                      <div className="relative">
                        <Input
                          id="phone"
                          type="tel"
                          placeholder="Enter your phone number"
                          value={formData.phone}
                          onChange={(e) => handleInputChange('phone', e.target.value)}
                          className="h-14 text-base border-2 border-gray-200 rounded-2xl bg-white focus:ring-2 focus:ring-purple-500 focus:border-purple-500 transition-all duration-200 hover:border-gray-300 pl-12"
                        />
                        <Phone className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                      </div>
                    </motion.div>
                  )}

                  {loginMethod === 'username' && (
                    <motion.div
                      key="username"
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -10 }}
                      transition={{ duration: 0.2 }}
                      className="space-y-3"
                    >
                      <Label htmlFor="username" className="text-sm font-semibold text-gray-700">
                        Username
                      </Label>
                      <div className="relative">
                        <Input
                          id="username"
                          placeholder="Enter your username"
                          value={formData.username}
                          onChange={(e) => handleInputChange('username', e.target.value)}
                          className="h-14 text-base border-2 border-gray-200 rounded-2xl bg-white focus:ring-2 focus:ring-purple-500 focus:border-purple-500 transition-all duration-200 hover:border-gray-300 pl-12"
                        />
                        <User className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </motion.div>
            )}

            {/* Password Tab */}
            {authMode === 'password' && (
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.4, ease: "easeOut" }}
                className="space-y-6"
              >
                {/* Username/Email/Phone Field */}
                <motion.div
                  initial={{ y: 10, opacity: 0 }}
                  animate={{ y: 0, opacity: 1 }}
                  transition={{ delay: 0.1, duration: 0.3 }}
                  className="space-y-3"
                >
                  <Label htmlFor="identifier" className="text-sm font-semibold text-gray-700">
                    Username, Email, or Phone
                  </Label>
                  <div className="relative">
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
                      className="h-14 text-base border-2 border-gray-200 rounded-2xl bg-white focus:ring-2 focus:ring-purple-500 focus:border-purple-500 transition-all duration-200 hover:border-gray-300 pl-12"
                    />
                    <User className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                  </div>
                </motion.div>

                {/* Password Field */}
                <motion.div
                  initial={{ y: 10, opacity: 0 }}
                  animate={{ y: 0, opacity: 1 }}
                  transition={{ delay: 0.2, duration: 0.3 }}
                  className="space-y-3"
                >
                  <Label htmlFor="password" className="text-sm font-semibold text-gray-700">
                    Password
                  </Label>
                  <div className="relative">
                    <Input
                      id="password"
                      type="password"
                      placeholder="Enter your password"
                      value={formData.password}
                      onChange={(e) => handleInputChange('password', e.target.value)}
                      className="h-14 text-base border-2 border-gray-200 rounded-2xl bg-white focus:ring-2 focus:ring-purple-500 focus:border-purple-500 transition-all duration-200 hover:border-gray-300 pl-12"
                    />
                    <svg className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
                    </svg>
                  </div>
                </motion.div>
              </motion.div>
            )}

            {/* Submit Button */}
            {authMode !== 'selection' && (
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.3, duration: 0.4 }}
                className="pt-6"
              >
                <motion.div
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  transition={{ type: "spring", stiffness: 400, damping: 17 }}
                >
                  <Button
                    onClick={handleSubmit}
                    disabled={authMutation.isPending}
                    className="w-full h-16 bg-gradient-to-r from-nali-primary to-purple-500 hover:from-pink-600 hover:to-purple-600 text-white text-lg font-bold rounded-2xl shadow-xl hover:shadow-2xl transition-all duration-300 disabled:opacity-70 disabled:cursor-not-allowed relative overflow-hidden group"
                  >
                    <motion.div
                      className="absolute inset-0 bg-white/10"
                      initial={{ x: '-100%' }}
                      whileHover={{ x: '100%' }}
                      transition={{ duration: 0.6 }}
                    />
                    <div className="relative z-10 flex items-center justify-center">
                      {authMutation.isPending ? (
                        <div className="flex items-center space-x-2">
                          <motion.div
                            animate={{ rotate: 360 }}
                            transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
                            className="w-5 h-5 border-2 border-white border-t-transparent rounded-full"
                          />
                          <span>{authMode === 'credentials' ? 'Setting up your account...' : 'Signing you in...'}</span>
                        </div>
                      ) : (
                        <span>{authMode === 'credentials' ? 'Create Your Account' : 'Sign In to Continue'}</span>
                      )}
                    </div>
                  </Button>
                </motion.div>
              </motion.div>
            )}
          </div>
        </motion.div>
      </div>
    </div>
  );
}