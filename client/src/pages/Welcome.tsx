import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { useMutation, useQuery } from "@tanstack/react-query";
import { useLocation, useParams } from "wouter";
import { 
  Users, 
  CheckCircle, 
  ArrowRight,
  Heart,
  Target,
  Trophy,
  Sparkles
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { useToast } from "@/hooks/use-toast";
import { useTelegram } from "@/hooks/use-telegram";

export default function Welcome() {
  const [, setLocation] = useLocation();
  const { inviteCode } = useParams();
  const [isAccepting, setIsAccepting] = useState(false);
  const { toast } = useToast();
  const { user: telegramUser } = useTelegram();

  // Get invitation details
  const { data: inviteData, isLoading } = useQuery({
    queryKey: ['/api/partnership/invite', inviteCode],
    queryFn: () => fetch(`/api/partnership/invite/${inviteCode}`).then(res => res.json()),
    enabled: !!inviteCode
  });

  // Accept invitation mutation
  const acceptInvite = useMutation({
    mutationFn: async () => {
      setIsAccepting(true);
      
      // First register the user if they're from Telegram
      if (telegramUser) {
        const registerResponse = await fetch('/api/auth/telegram-register', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            telegramId: telegramUser.id.toString(),
            firstName: telegramUser.first_name,
            lastName: telegramUser.last_name,
            username: telegramUser.username,
            photoUrl: telegramUser.photo_url,
            languageCode: telegramUser.language_code
          })
        });
        
        if (!registerResponse.ok) {
          throw new Error('Registration failed');
        }
      }

      // Accept the partnership invitation
      const response = await fetch(`/api/partnership/accept/${inviteCode}`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        }
      });
      
      if (!response.ok) {
        throw new Error('Failed to accept invitation');
      }
      
      return response.json();
    },
    onSuccess: () => {
      setIsAccepting(false);
      toast({
        title: "Welcome to NALI!",
        description: "You're now accountability partners!"
      });
      setLocation('/dashboard');
    },
    onError: () => {
      setIsAccepting(false);
      toast({
        title: "Error",
        description: "Failed to accept invitation",
        variant: "destructive"
      });
    }
  });

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="w-8 h-8 border-4 border-nali-primary border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-gray-600">Loading invitation...</p>
        </div>
      </div>
    );
  }

  if (!inviteData || inviteData.error) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center max-w-md mx-auto p-6">
          <div className="w-16 h-16 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <CheckCircle className="w-8 h-8 text-red-600" />
          </div>
          <h2 className="text-xl font-semibold text-gray-900 mb-2">Invalid Invitation</h2>
          <p className="text-gray-600 mb-4">
            This invitation link is no longer valid or has already been used.
          </p>
          <Button
            onClick={() => setLocation('/dashboard')}
            className="text-white"
            style={{ backgroundColor: '#f20789' }}
          >
            Go to Dashboard
          </Button>
        </div>
      </div>
    );
  }

  const inviter = inviteData.inviter;

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-50 to-pink-50">
      <div className="p-6 max-w-md mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="pt-12"
        >
          {/* Header with Sparkles */}
          <div className="text-center mb-8">
            <div className="relative">
              <Sparkles className="w-8 h-8 text-yellow-400 absolute -top-2 -left-2 animate-pulse" />
              <div className="w-20 h-20 bg-gradient-to-r from-purple-500 to-pink-500 rounded-full flex items-center justify-center mx-auto mb-4">
                <Users className="w-10 h-10 text-white" />
              </div>
              <Sparkles className="w-6 h-6 text-yellow-400 absolute -bottom-1 -right-1 animate-pulse" />
            </div>
            <h1 className="text-2xl font-bold text-gray-900 mb-2">Welcome to NALI!</h1>
            <p className="text-gray-600">You've been invited to join the accountability revolution</p>
          </div>

          {/* Inviter Card */}
          <Card className="mb-6 bg-white shadow-lg border-0">
            <CardHeader className="text-center pb-4">
              <div className="flex items-center justify-center space-x-3 mb-4">
                <Avatar className="w-16 h-16">
                  <AvatarImage src={inviter.profileImageUrl} />
                  <AvatarFallback className="bg-purple-100 text-purple-700 font-semibold">
                    {inviter.firstName?.charAt(0)}{inviter.lastName?.charAt(0)}
                  </AvatarFallback>
                </Avatar>
                <Heart className="w-6 h-6 text-red-500" />
              </div>
              <CardTitle className="text-lg">
                <span className="text-gray-600">Invited by</span>
                <br />
                <span className="text-xl font-bold" style={{ color: '#f20789' }}>
                  {inviter.firstName} {inviter.lastName}
                </span>
              </CardTitle>
              <p className="text-gray-500 text-sm">
                @{inviter.telegramUsername || inviter.username}
              </p>
            </CardHeader>
          </Card>

          {/* Benefits Section */}
          <Card className="mb-6 bg-white shadow-lg border-0">
            <CardContent className="p-6">
              <h3 className="font-semibold text-gray-900 mb-4 text-center">
                What you'll achieve together:
              </h3>
              <div className="space-y-4">
                <div className="flex items-center space-x-3">
                  <div className="w-10 h-10 bg-green-100 rounded-full flex items-center justify-center">
                    <Target className="w-5 h-5 text-green-600" />
                  </div>
                  <div>
                    <p className="font-medium text-gray-900">65% Higher Success Rate</p>
                    <p className="text-sm text-gray-600">Stay motivated with mutual accountability</p>
                  </div>
                </div>
                
                <div className="flex items-center space-x-3">
                  <div className="w-10 h-10 bg-purple-100 rounded-full flex items-center justify-center">
                    <CheckCircle className="w-5 h-5 text-purple-600" />
                  </div>
                  <div>
                    <p className="font-medium text-gray-900">Track Progress Together</p>
                    <p className="text-sm text-gray-600">Share milestones and celebrate wins</p>
                  </div>
                </div>
                
                <div className="flex items-center space-x-3">
                  <div className="w-10 h-10 bg-yellow-100 rounded-full flex items-center justify-center">
                    <Trophy className="w-5 h-5 text-yellow-600" />
                  </div>
                  <div>
                    <p className="font-medium text-gray-900">Earn Rewards</p>
                    <p className="text-sm text-gray-600">Unlock achievements and NALI points</p>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Action Button */}
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 0.3, duration: 0.4 }}
          >
            <Button
              onClick={() => acceptInvite.mutate()}
              disabled={isAccepting}
              className="w-full text-white py-4 text-lg font-semibold rounded-xl shadow-lg"
              style={{ backgroundColor: '#f20789' }}
            >
              {isAccepting ? (
                'Joining...'
              ) : (
                <>
                  Accept Invitation
                  <ArrowRight className="w-5 h-5 ml-2" />
                </>
              )}
            </Button>
          </motion.div>

          {/* Footer Note */}
          <div className="text-center mt-6">
            <p className="text-sm text-gray-500">
              By accepting, you'll become accountability partners and start your growth journey together.
            </p>
          </div>
        </motion.div>
      </div>
    </div>
  );
}