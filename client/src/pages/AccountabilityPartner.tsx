import { useState } from "react";
import { motion } from "framer-motion";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ArrowLeft, UserPlus } from "lucide-react";
import { useLocation } from "wouter";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { triggerHapticFeedback } from "@/lib/telegram";
import { useMutation } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";

const partnerSchema = z.object({
  partnerTelegramUsername: z.string().min(3, "Partner's telegram username is required"),
});

type PartnerForm = z.infer<typeof partnerSchema>;

export default function AccountabilityPartner() {
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  
  const form = useForm<PartnerForm>({
    resolver: zodResolver(partnerSchema),
    defaultValues: {
      partnerTelegramUsername: "",
    },
  });

  const createUserMutation = useMutation({
    mutationFn: async (userData: any) => {
      const res = await apiRequest("POST", "/api/auth/register", userData);
      return await res.json();
    },
  });

  const createUserChallengeMutation = useMutation({
    mutationFn: async (challengeData: any) => {
      const res = await apiRequest("POST", "/api/user-challenges", challengeData);
      return await res.json();
    },
  });

  const invitePartnerMutation = useMutation({
    mutationFn: async (inviteData: any) => {
      const res = await apiRequest("POST", "/api/accountability-partner/invite", inviteData);
      return await res.json();
    },
  });

  const handleBack = () => {
    triggerHapticFeedback('light');
    setLocation('/challenge-assignment');
  };

  const handleSkip = async () => {
    triggerHapticFeedback('light');
    await setupUserAndChallenge();
  };

  const handleSubmit = async (data: PartnerForm) => {
    triggerHapticFeedback('impact');
    await setupUserAndChallenge(data.partnerTelegramUsername);
  };

  const setupUserAndChallenge = async (partnerUsername?: string) => {
    try {
      // Get stored data
      const signupData = JSON.parse(localStorage.getItem('nali_signup_data') || '{}');
      const userType = localStorage.getItem('nali_user_type');
      const focusArea = localStorage.getItem('nali_focus_area');

      if (!signupData.fullName || !userType || !focusArea) {
        toast({
          title: "Error",
          description: "Missing registration data. Please start over.",
          variant: "destructive",
        });
        setLocation('/');
        return;
      }

      // Create user with Telegram ID
      const userData = {
        ...signupData,
        userType,
        focusArea,
        id: Date.now().toString(), // Generate unique ID
        telegramId: Date.now().toString(),
      };

      const userResult = await createUserMutation.mutateAsync(userData);
      const user = userResult.user;

      // Get activities for the user's focus area
      const activitiesRes = await apiRequest("GET", `/api/activities?focusArea=${focusArea}`);
      const activitiesData = await activitiesRes.json();
      const activity = activitiesData.activities[0];

      if (!activity) {
        toast({
          title: "Error",
          description: "No activity found for your focus area.",
          variant: "destructive",
        });
        return;
      }

      // Create user activity
      const activityData = {
        userId: user.id,
        activityId: activity.id,
      };

      const userActivityResult = await apiRequest("POST", "/api/user-activities", activityData);
      const userActivityData = await userActivityResult.json();

      // Store user and activity IDs for dashboard
      localStorage.setItem('nali_user_id', user.id.toString());
      localStorage.setItem('nali_activity_id', activity.id.toString());

      // Send Telegram invitation if partner username provided
      if (partnerUsername) {
        try {
          const inviteResult = await invitePartnerMutation.mutateAsync({
            userId: user.id,
            partnerUsername: partnerUsername,
            activityId: activity.id,
          });

          if (inviteResult.success) {
            toast({
              title: "Invitation Sent!",
              description: "Your accountability partner will receive a Telegram message.",
            });
          } else {
            toast({
              title: "Unable to Send Invitation",
              description: inviteResult.error || "Partner might not have the NALI bot yet.",
              variant: "destructive",
            });
          }
        } catch (error) {
          console.error('Invite error:', error);
          toast({
            title: "Warning",
            description: "Account created but invitation failed to send.",
            variant: "destructive",
          });
        }
      }
      
      // Clear temporary data
      localStorage.removeItem('nali_signup_data');
      localStorage.removeItem('nali_user_type');
      localStorage.removeItem('nali_focus_area');

      toast({
        title: "Success!",
        description: "Your account has been created and activity started.",
      });

      setLocation('/dashboard');
    } catch (error) {
      console.error('Setup error:', error);
      toast({
        title: "Error",
        description: "Failed to set up your account. Please try again.",
        variant: "destructive",
      });
    }
  };

  return (
    <div className="p-6 min-h-screen">
      <motion.div
        initial={{ opacity: 0, x: -20 }}
        animate={{ opacity: 1, x: 0 }}
        className="flex items-center mb-8"
      >
        <button onClick={handleBack} className="p-2 -ml-2 rounded-lg">
          <ArrowLeft className="text-gray-600" size={24} />
        </button>
        <h2 className="text-2xl font-bold text-gray-900 ml-4">Accountability Partner</h2>
      </motion.div>

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
        className="text-center mb-8"
      >
        <div className="w-20 h-20 bg-gradient-to-br from-secondary to-primary rounded-full flex items-center justify-center mx-auto mb-4">
          <UserPlus className="text-white" size={32} />
        </div>
        <h3 className="text-xl font-semibold text-gray-900 mb-2">Choose Your Support System</h3>
        <p className="text-gray-600">
          Having someone to share your journey with increases your success rate by 65%
        </p>
      </motion.div>

      <Form {...form}>
        <form onSubmit={form.handleSubmit(handleSubmit)} className="space-y-4 mb-8">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
          >
            <FormField
              control={form.control}
              name="partnerTelegramUsername"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Partner's Telegram Username</FormLabel>
                  <FormControl>
                    <div className="relative">
                      <span className="absolute left-4 top-3 text-gray-500">@</span>
                      <Input 
                        placeholder="friend_telegram"
                        className="h-12 pl-8 rounded-xl"
                        {...field}
                      />
                    </div>
                  </FormControl>
                  <p className="text-xs text-gray-500 mt-1">They'll receive updates when you hit milestones</p>
                  <FormMessage />
                </FormItem>
              )}
            />
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
            className="p-4 bg-blue-50 rounded-xl"
          >
            <h4 className="font-semibold text-gray-900 mb-2">They'll receive this invitation:</h4>
            <div className="bg-white p-3 rounded-lg text-sm text-gray-700 border-l-4 border-primary">
              <div className="font-medium mb-1">🤝 Accountability Partner Invitation</div>
              <div className="mb-2">Your friend wants you to be their accountability partner!</div>
              <div className="text-xs text-gray-500 mb-2">• They need to start the NALI bot first (/start)</div>
              <div className="text-xs text-gray-500">• They can accept or decline with buttons in Telegram</div>
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4 }}
            className="space-y-3 pt-4"
          >
            <Button 
              type="submit"
              className="w-full bg-primary text-white py-4 rounded-2xl font-semibold text-lg transition-all duration-200 hover:bg-primary/90 active:scale-95 h-14"
              disabled={createUserMutation.isPending || createUserChallengeMutation.isPending}
            >
              {createUserMutation.isPending || createUserChallengeMutation.isPending 
                ? "Setting up..." 
                : "Send Invitation & Start Challenge"
              }
            </Button>
            
            <Button 
              type="button"
              onClick={handleSkip}
              variant="outline"
              className="w-full bg-gray-100 text-gray-700 py-4 rounded-2xl font-semibold text-lg transition-all duration-200 hover:bg-gray-200 h-14"
              disabled={createUserMutation.isPending || createUserChallengeMutation.isPending}
            >
              Skip for Now
            </Button>
          </motion.div>
        </form>
      </Form>
    </div>
  );
}
