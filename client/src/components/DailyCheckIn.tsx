import { useState } from 'react';
import { motion } from 'framer-motion';
import { CheckCircle, Calendar, Zap, Gift } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { useToast } from '@/hooks/use-toast';
import { triggerHapticFeedback } from '@/lib/telegram';
import { useMutation, useQueryClient } from '@tanstack/react-query';

interface CheckInResponse {
  success: boolean;
  xpEarned: number;
  totalXP: number;
  currentStreak: number;
  message: string;
}

interface DailyCheckInProps {
  user: any;
  onCheckInSuccess?: (data: CheckInResponse) => void;
}

export default function DailyCheckIn({ user, onCheckInSuccess }: DailyCheckInProps) {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [hasCheckedIn, setHasCheckedIn] = useState(false);

  // Check if user has already checked in today
  const isCheckedInToday = () => {
    if (!user?.lastCheckInDate) return false;
    const lastCheckIn = new Date(user.lastCheckInDate);
    const today = new Date();
    return lastCheckIn.toDateString() === today.toDateString();
  };

  const checkInMutation = useMutation({
    mutationFn: async (): Promise<CheckInResponse> => {
      const userId = localStorage.getItem('nali_user_id') || user?.id;
      const response = await fetch('/api/check-in', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'user-id': userId || ''
        }
      });
      
      if (!response.ok) {
        const error = await response.json();
        throw error;
      }
      
      return response.json();
    },
    onSuccess: (data: CheckInResponse) => {
      setHasCheckedIn(true);
      triggerHapticFeedback('impact');
      
      toast({
        title: "Check-in Complete!",
        description: data.message,
        duration: 3000,
      });

      // Invalidate user data to refresh XP and streak
      queryClient.invalidateQueries({ queryKey: ['/api/users'] });
      
      if (onCheckInSuccess) {
        onCheckInSuccess(data);
      }
    },
    onError: (error: any) => {
      if (error.alreadyCheckedIn) {
        setHasCheckedIn(true);
        toast({
          title: "Already checked in",
          description: "You've already checked in today. Come back tomorrow!",
          variant: "default",
        });
      } else {
        toast({
          title: "Check-in failed",
          description: error.message || "Please try again later",
          variant: "destructive",
        });
      }
    }
  });

  const handleCheckIn = () => {
    triggerHapticFeedback('light');
    checkInMutation.mutate();
  };

  const alreadyCheckedIn = isCheckedInToday() || hasCheckedIn;

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.15, duration: 0.5 }}
    >
      <Card className={`rounded-2xl border-0 shadow-lg transition-all duration-300 ${
        alreadyCheckedIn 
          ? 'bg-green-500' 
          : 'bg-gradient-to-r from-[#f20789] to-[#ff1493]'
      }`}>
        <CardContent className="p-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <div className={`w-12 h-12 rounded-full flex items-center justify-center ${
                alreadyCheckedIn ? 'bg-white/20' : 'bg-white/20'
              }`}>
                {alreadyCheckedIn ? (
                  <CheckCircle className="text-white" size={24} />
                ) : (
                  <Calendar className="text-white" size={24} />
                )}
              </div>
              <div>
                <h3 className="text-lg font-semibold text-white">
                  {alreadyCheckedIn ? 'Checked In!' : 'Daily Check-In'}
                </h3>
                <p className="text-white/80 text-sm">
                  {alreadyCheckedIn 
                    ? 'Great job! Come back tomorrow' 
                    : 'Earn 5 NALI XP for checking in today'
                  }
                </p>
              </div>
            </div>

            <div className="flex flex-col items-center space-y-2">
              {!alreadyCheckedIn ? (
                <Button
                  onClick={handleCheckIn}
                  disabled={checkInMutation.isPending}
                  className="bg-gradient-to-r from-pink-500 to-purple-500 hover:from-pink-600 hover:to-purple-600 text-white border-0 min-w-[100px]"
                >
                  {checkInMutation.isPending ? (
                    <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                  ) : (
                    <>
                      <Gift size={16} className="mr-2" />
                      Check In
                    </>
                  )}
                </Button>
              ) : (
                <div className="text-center">
                  <div className="flex items-center justify-center space-x-1">
                    <Zap className="text-yellow-300" size={16} />
                    <span className="text-white font-semibold">+5 XP</span>
                  </div>
                </div>
              )}
              
              {user?.currentStreak > 0 && (
                <div className="text-center">
                  <p className="text-xs text-white/80">
                    {user.currentStreak} day streak 🔥
                  </p>
                </div>
              )}
            </div>
          </div>
        </CardContent>
      </Card>
    </motion.div>
  );
}