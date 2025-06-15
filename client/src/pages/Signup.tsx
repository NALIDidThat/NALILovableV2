import { useState } from "react";
import { motion } from "framer-motion";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { ArrowLeft } from "lucide-react";
import { useLocation } from "wouter";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { triggerHapticFeedback } from "@/lib/telegram";
import { useMutation } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";

const signupSchema = z.object({
  fullName: z.string().min(2, "Full name must be at least 2 characters"),
  username: z.string().min(3, "Username must be at least 3 characters").regex(/^[a-zA-Z0-9_]+$/, "Username can only contain letters, numbers, and underscores"),
  solanaWallet: z.string().min(32, "Please enter a valid Solana wallet address"),
  city: z.string().min(2, "City is required"),
  country: z.string().min(2, "Country is required"),
  telegramUsername: z.string().min(3, "Telegram username is required"),
});

type SignupForm = z.infer<typeof signupSchema>;

export default function Signup() {
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  
  const form = useForm<SignupForm>({
    resolver: zodResolver(signupSchema),
    defaultValues: {
      fullName: "",
      username: "",
      solanaWallet: "",
      city: "",
      country: "",
      telegramUsername: "",
    },
  });

  const checkUsernameMutation = useMutation({
    mutationFn: async (username: string) => {
      const res = await apiRequest("GET", `/api/auth/check-username/${username}`);
      return await res.json();
    },
  });

  const handleBack = () => {
    triggerHapticFeedback('light');
    setLocation('/');
  };

  const handleContinue = (data: SignupForm) => {
    triggerHapticFeedback('light');
    // Store form data in localStorage for next steps
    localStorage.setItem('nali_signup_data', JSON.stringify(data));
    setLocation('/user-type');
  };

  const handleUsernameBlur = async (username: string) => {
    if (username.length >= 3) {
      try {
        const result = await checkUsernameMutation.mutateAsync(username);
        if (!result.available) {
          form.setError('username', { message: 'Username is already taken' });
        }
      } catch (error) {
        console.error('Username check failed:', error);
      }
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
        <h2 className="text-2xl font-bold text-gray-900 ml-4">Create Account</h2>
      </motion.div>

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
        className="flex justify-center mb-8"
      >
        <div className="flex space-x-2">
          <div className="w-8 h-2 bg-primary rounded-full"></div>
          <div className="w-8 h-2 bg-gray-200 rounded-full"></div>
          <div className="w-8 h-2 bg-gray-200 rounded-full"></div>
        </div>
      </motion.div>

      <Form {...form}>
        <form onSubmit={form.handleSubmit(handleContinue)} className="space-y-6">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
          >
            <FormField
              control={form.control}
              name="fullName"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Full Name</FormLabel>
                  <FormControl>
                    <Input 
                      placeholder="Enter your full name"
                      className="h-12 rounded-xl"
                      {...field}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
          >
            <FormField
              control={form.control}
              name="username"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Username</FormLabel>
                  <FormControl>
                    <div className="relative">
                      <span className="absolute left-4 top-3 text-gray-500">@</span>
                      <Input 
                        placeholder="naliwarrior"
                        className="h-12 pl-8 rounded-xl"
                        {...field}
                        onBlur={(e) => handleUsernameBlur(e.target.value)}
                      />
                    </div>
                  </FormControl>
                  <p className="text-xs text-gray-500 mt-1">Choose a unique handle for your NALI profile</p>
                  <FormMessage />
                </FormItem>
              )}
            />
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4 }}
          >
            <FormField
              control={form.control}
              name="solanaWallet"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Solana Wallet Address</FormLabel>
                  <FormControl>
                    <Input 
                      placeholder="Enter your Solana wallet address"
                      className="h-12 rounded-xl font-mono text-sm"
                      {...field}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.5 }}
            className="grid grid-cols-2 gap-4"
          >
            <FormField
              control={form.control}
              name="city"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>City</FormLabel>
                  <FormControl>
                    <Input 
                      placeholder="London"
                      className="h-12 rounded-xl"
                      {...field}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="country"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Country</FormLabel>
                  <FormControl>
                    <Input 
                      placeholder="UK"
                      className="h-12 rounded-xl"
                      {...field}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.6 }}
          >
            <FormField
              control={form.control}
              name="telegramUsername"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Telegram Username</FormLabel>
                  <FormControl>
                    <div className="relative">
                      <span className="absolute left-4 top-3 text-gray-500">@</span>
                      <Input 
                        placeholder="your_telegram"
                        className="h-12 pl-8 rounded-xl"
                        {...field}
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
            transition={{ delay: 0.7 }}
            className="pt-4"
          >
            <Button 
              type="submit"
              className="w-full bg-primary text-white py-4 rounded-2xl font-semibold text-lg transition-all duration-200 hover:bg-primary/90 active:scale-95 h-14"
              disabled={form.formState.isSubmitting}
            >
              Continue
            </Button>
          </motion.div>
        </form>
      </Form>
    </div>
  );
}
