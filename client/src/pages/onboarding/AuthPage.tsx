import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Separator } from '@/components/ui/separator';
import { User, Mail, Lock, MessageCircle } from 'lucide-react';
import { useLocation } from 'wouter';
import { useTelegram } from '@/hooks/use-telegram';
import { triggerHapticFeedback } from '@/lib/telegram';
import { useMutation, useQuery } from '@tanstack/react-query';
import { apiRequest } from '@/lib/queryClient';

export default function AuthPage() {
  const [, setLocation] = useLocation();
  const [isSignUp, setIsSignUp] = useState(true);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const { user: telegramUser, isReady } = useTelegram();

  // Check if user already exists
  const { data: existingUser } = useQuery({
    queryKey: ['/api/auth/me'],
    enabled: isReady && !!telegramUser,
  });

  // Telegram authentication mutation
  const telegramAuthMutation = useMutation({
    mutationFn: async () => {
      if (!telegramUser) throw new Error('No Telegram user data');
      
      const response = await apiRequest('POST', '/api/auth/telegram', {
        user: telegramUser,
        auth_date: Math.floor(Date.now() / 1000),
        hash: 'telegram_hash'
      });
      return response.json();
    },
    onSuccess: (data) => {
      localStorage.setItem('nali_user_id', data.user.id);
      if (data.user.hasCompletedOnboarding) {
        setLocation('/dashboard');
      } else {
        setLocation('/onboarding/profile-setup');
      }
    },
  });

  // Email/password authentication mutation
  const emailAuthMutation = useMutation({
    mutationFn: async () => {
      const endpoint = isSignUp ? '/api/auth/signup' : '/api/auth/signin';
      const payload = isSignUp 
        ? { email, password, name, telegramId: telegramUser?.id?.toString() }
        : { email, password };
      
      const response = await apiRequest('POST', endpoint, payload);
      return response.json();
    },
    onSuccess: (data) => {
      localStorage.setItem('nali_user_id', data.user.id);
      if (data.user.hasCompletedOnboarding) {
        setLocation('/dashboard');
      } else {
        setLocation('/onboarding/profile-setup');
      }
    },
  });

  // Auto-authenticate with Telegram if user exists and redirect appropriately
  useEffect(() => {
    const user = (existingUser as any)?.user;
    if (user) {
      // Store user ID for authentication
      localStorage.setItem('nali_user_id', user.id);
      
      // Check onboarding status and redirect accordingly
      if (user.hasCompletedOnboarding) {
        setLocation('/dashboard');
      } else {
        setLocation('/onboarding/profile-setup');
      }
    }
  }, [existingUser, setLocation]);

  const handleTelegramAuth = () => {
    triggerHapticFeedback('light');
    telegramAuthMutation.mutate();
  };

  const handleEmailAuth = () => {
    triggerHapticFeedback('light');
    emailAuthMutation.mutate();
  };

  const toggleAuthMode = () => {
    triggerHapticFeedback('light');
    setIsSignUp(!isSignUp);
  };

  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center p-6">
      <motion.div
        initial={{ opacity: 0, y: 50 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6 }}
        className="max-w-md w-full"
      >
        <Card className="shadow-2xl border-0">
          <CardHeader className="text-center pb-6">
            <CardTitle className="text-2xl font-bold text-gray-900">
              {isSignUp ? 'Create Your Account' : 'Welcome Back'}
            </CardTitle>
            <p className="text-gray-600">
              {isSignUp 
                ? 'Join the NALI community and start your transformation' 
                : 'Sign in to continue your journey'
              }
            </p>
          </CardHeader>

          <CardContent className="space-y-6">
            {/* Telegram Authentication */}
            {telegramUser && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="space-y-4"
              >
                <Button 
                  onClick={handleTelegramAuth}
                  disabled={telegramAuthMutation.isPending}
                  className="w-full bg-blue-500 hover:bg-blue-600 text-white py-3"
                  size="lg"
                >
                  <MessageCircle className="mr-3" size={20} />
                  Continue with Telegram
                </Button>
                
                <div className="relative">
                  <Separator />
                  <div className="absolute inset-0 flex items-center justify-center">
                    <span className="bg-white px-3 text-sm text-gray-500">or</span>
                  </div>
                </div>
              </motion.div>
            )}

            {/* Email/Password Form */}
            <div className="space-y-4">
              {isSignUp && (
                <div className="space-y-2">
                  <Label htmlFor="name">Full Name</Label>
                  <div className="relative">
                    <User className="absolute left-3 top-3 text-gray-400" size={18} />
                    <Input
                      id="name"
                      type="text"
                      placeholder="Enter your full name"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      className="pl-10"
                    />
                  </div>
                </div>
              )}

              <div className="space-y-2">
                <Label htmlFor="email">Email</Label>
                <div className="relative">
                  <Mail className="absolute left-3 top-3 text-gray-400" size={18} />
                  <Input
                    id="email"
                    type="email"
                    placeholder="Enter your email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="pl-10"
                  />
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="password">Password</Label>
                <div className="relative">
                  <Lock className="absolute left-3 top-3 text-gray-400" size={18} />
                  <Input
                    id="password"
                    type="password"
                    placeholder="Enter your password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="pl-10"
                  />
                </div>
              </div>

              <Button 
                onClick={handleEmailAuth}
                disabled={emailAuthMutation.isPending || !email || !password || (isSignUp && !name)}
                className="w-full bg-nali-primary hover:bg-nali-primary/90 text-white py-3"
                size="lg"
              >
                {emailAuthMutation.isPending 
                  ? 'Please wait...' 
                  : isSignUp 
                    ? 'Create Account' 
                    : 'Sign In'
                }
              </Button>
            </div>

            {/* Toggle Auth Mode */}
            <div className="text-center">
              <button
                onClick={toggleAuthMode}
                className="text-sm text-nali-primary hover:underline"
              >
                {isSignUp 
                  ? 'Already have an account? Sign in' 
                  : "Don't have an account? Sign up"
                }
              </button>
            </div>

            {/* Error Display */}
            {(telegramAuthMutation.error || emailAuthMutation.error) && (
              <div className="bg-red-50 border border-red-200 rounded-lg p-3">
                <p className="text-sm text-red-600">
                  {telegramAuthMutation.error?.message || emailAuthMutation.error?.message || 'Authentication failed'}
                </p>
              </div>
            )}
          </CardContent>
        </Card>
      </motion.div>
    </div>
  );
}