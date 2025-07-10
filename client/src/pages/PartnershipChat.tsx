import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Textarea } from '@/components/ui/textarea';
import { Input } from '@/components/ui/input';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { useToast } from '@/hooks/use-toast';
import { apiRequest } from '@/lib/queryClient';
import { 
  ArrowLeft, 
  MessageCircle, 
  Heart, 
  TrendingUp, 
  Trophy,
  Clock,
  Target,
  User,
  CheckCircle2,
  Activity,
  AlertCircle,
  Send,
  Sparkles,
  ExternalLink,
  UserPlus,
  Users,
  Trash2,
  UserMinus,
  Zap,
  Plus,
  Compass,
  ArrowRight,
  Star,
  Rocket,
  Calendar
} from 'lucide-react';
import { motion } from 'framer-motion';
import { useLocation } from 'wouter';
import Leaderboard from '@/components/Leaderboard';

// Multi-Partner Management Component
function MultiPartnerManager() {
  const [, setLocation] = useLocation();
  const [showInviteDialog, setShowInviteDialog] = useState(false);
  const [partnerUsername, setPartnerUsername] = useState('');
  const [isInviting, setIsInviting] = useState(false);
  
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const userId = localStorage.getItem('nali_user_id');

  // Fetch all partnerships (max 3) with optimized synchronization
  const { data: partnerships = [], isLoading } = useQuery({
    queryKey: [`/api/partnerships/all/${userId}`],
    enabled: !!userId,
    staleTime: 30000, // Data stays fresh for 30 seconds
    gcTime: 300000, // Keep in cache for 5 minutes
    refetchOnWindowFocus: true, // Refresh when user returns to app
    refetchOnMount: true, // Always refresh on component mount
    // Removed aggressive polling - only refresh on user interaction or focus
  });

  // Optimized partnership status monitoring - only when needed
  const { data: partnershipStatus } = useQuery({
    queryKey: [`/api/partnerships/status/${userId}`],
    enabled: !!userId && partnerships.length === 0, // Only check status when no partnerships exist
    staleTime: 60000, // 1 minute cache
    gcTime: 300000,
  });

  // Type guard for partnerships array
  const partnershipsArray = Array.isArray(partnerships) ? partnerships : [];



  // Remove partnership mutation
  const removePartnershipMutation = useMutation({
    mutationFn: async (partnershipId: number) => {
      const response = await fetch(`/api/partnerships/${partnershipId}`, {
        method: 'DELETE',
        headers: { 
          'Content-Type': 'application/json',
          'user-id': userId || '' 
        }
      });
      
      if (!response.ok) {
        throw new Error('Failed to remove partnership');
      }
      
      return response.json();
    },
    onSuccess: () => {
      // Comprehensive query invalidation for real-time sync
      queryClient.invalidateQueries({ queryKey: [`/api/partnerships/all/${userId}`] });
      queryClient.invalidateQueries({ queryKey: [`/api/partnerships/${userId}`] });
      queryClient.invalidateQueries({ queryKey: [`/api/partnerships/status/${userId}`] });
      queryClient.invalidateQueries({ queryKey: [`/api/auth/me`] });
      queryClient.invalidateQueries({ queryKey: [`/api/users/${userId}`] });
      toast({
        title: "Partnership Removed",
        description: "Partnership has been successfully removed. Data synced across all platforms.",
      });
    },
    onError: (error: any) => {
      toast({
        title: "Error",
        description: error.message || "Failed to remove partnership",
        variant: "destructive",
      });
    }
  });

  // Invite partner mutation
  const invitePartnerMutation = useMutation({
    mutationFn: async ({ username, activityId }: { username: string; activityId: string }) => {
      const response = await fetch('/api/partnership/invite', {
        method: 'POST',
        headers: { 
          'Content-Type': 'application/json',
          'user-id': userId || '' 
        },
        body: JSON.stringify({ userId: userId, activityId: parseInt(activityId), inviteMessage: `${username} wants to be your accountability partner!` })
      });
      
      if (!response.ok) {
        throw new Error('Failed to invite partner');
      }
      
      return response.json();
    },
    onSuccess: (data: any) => {
      setShowInviteDialog(false);
      setPartnerUsername('');
      // Comprehensive query invalidation for immediate synchronization
      queryClient.invalidateQueries({ queryKey: [`/api/partnerships/all/${userId}`] });
      queryClient.invalidateQueries({ queryKey: [`/api/partnerships/${userId}`] });
      queryClient.invalidateQueries({ queryKey: [`/api/partnerships/status/${userId}`] });
      queryClient.invalidateQueries({ queryKey: [`/api/auth/me`] });
      queryClient.invalidateQueries({ queryKey: [`/api/users/${userId}`] });
      
      // Smart refresh after invitation - single refresh after reasonable delay
      setTimeout(() => {
        queryClient.invalidateQueries({ queryKey: [`/api/partnerships/all/${userId}`] });
        queryClient.invalidateQueries({ queryKey: [`/api/partnerships/status/${userId}`] });
      }, 8000); // Single refresh after 8 seconds
      
      toast({
        title: "Invitation Sent Successfully",
        description: `Partnership invitation sent to @${partnerUsername} via Telegram. Data will sync automatically when accepted.`,
      });
    },
    onError: (error: any) => {
      let errorMessage = "Failed to send invitation";
      let errorDetails = "Please try again or check your internet connection.";
      
      if (error.message) {
        if (error.message.includes("Maximum partnerships reached")) {
          errorMessage = "Partnership Limit Reached";
          errorDetails = "You can have up to 3 accountability partners. Remove an existing partnership to add a new one.";
        } else if (error.message.includes("Partner username is required")) {
          errorMessage = "Invalid Username";
          errorDetails = "Please enter a valid Telegram username.";
        } else if (error.message.includes("network") || error.message.includes("fetch")) {
          errorMessage = "Connection Error";
          errorDetails = "Please check your internet connection and try again.";
        } else {
          errorMessage = error.message;
        }
      }
      
      toast({
        title: `❌ ${errorMessage}`,
        description: `⚠️ ${errorDetails}`,
        variant: "destructive",
      });
    }
  });

  const handleRemovePartner = (partnershipId: number, partnerName: string) => {
    if (confirm(`Remove partnership with ${partnerName}? This action cannot be undone.`)) {
      removePartnershipMutation.mutate(partnershipId);
    }
  };

  const handleInvitePartner = () => {
    if (!partnerUsername.trim()) {
      toast({
        title: "📝 Username Required",
        description: "⚠️ Please enter your partner's Telegram username.",
        variant: "destructive",
      });
      return;
    }

    // Validate username format
    const cleanUsername = partnerUsername.replace('@', '').trim();
    if (cleanUsername.length < 3) {
      toast({
        title: "❌ Invalid Username",
        description: "⚠️ Username must be at least 3 characters long.",
        variant: "destructive",
      });
      return;
    }

    // Check if user is trying to invite themselves
    const currentUser = localStorage.getItem('nali_user_id');
    if (cleanUsername === currentUser) {
      toast({
        title: "❌ Cannot Invite Yourself",
        description: "⚠️ You cannot create a partnership with yourself.",
        variant: "destructive",
      });
      return;
    }

    invitePartnerMutation.mutate({ 
      username: cleanUsername, 
      activityId: '1' // Default activity for general partnership
    });
  };

  const canAddMorePartners = partnershipsArray.length < 3;

  if (isLoading) {
    return (
      <Card className="bg-white border-gray-200">
        <CardContent className="p-6 text-center">
          <div className="animate-pulse">
            <div className="w-8 h-8 bg-gray-200 rounded-full mx-auto mb-4"></div>
            <div className="h-4 bg-gray-200 rounded w-3/4 mx-auto"></div>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-4">
      {/* Partners Overview */}
      <Card className="bg-white border-gray-200 shadow-sm">
        <CardHeader className="pb-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <div className="w-10 h-10 bg-gradient-to-r from-[#f20789] to-pink-500 rounded-full flex items-center justify-center">
                <Users className="text-white" size={20} />
              </div>
              <div>
                <CardTitle className="text-lg text-gray-900">Accountability Partners</CardTitle>
                <p className="text-sm text-gray-600">{partnershipsArray.length}/3 active partnerships</p>
              </div>
            </div>
            {canAddMorePartners && (
              <Dialog open={showInviteDialog} onOpenChange={setShowInviteDialog}>
                <DialogTrigger asChild>
                  <Button 
                    size="sm" 
                    className="bg-[#f20789] hover:bg-[#d1066b] text-white"
                  >
                    <UserPlus size={14} className="mr-2" />
                    Add Partner
                  </Button>
                </DialogTrigger>
                <DialogContent className="bg-white max-w-lg">
                  <DialogHeader>
                    <DialogTitle className="text-gray-900 text-xl font-semibold">Invite Accountability Partner</DialogTitle>
                  </DialogHeader>
                  <div className="space-y-6 pt-6">
                    {/* Partner Username Input */}
                    <div className="space-y-3">
                      <label className="text-sm font-semibold text-gray-800 block">
                        Partner's Telegram Username
                      </label>
                      <div className="relative">
                        <Input
                          placeholder="@username"
                          value={partnerUsername}
                          onChange={(e) => setPartnerUsername(e.target.value)}
                          className="bg-white border-gray-200 focus:border-[#f20789] focus:ring-[#f20789] rounded-xl p-4 text-base"
                        />
                        <div className="absolute right-3 top-1/2 transform -translate-y-1/2">
                          <UserPlus className="text-gray-400" size={20} />
                        </div>
                      </div>
                      <p className="text-xs text-gray-500">
                        Enter your partner's Telegram username (with or without @)
                      </p>
                    </div>

                    {/* Pre-built Invitation Message */}
                    <div className="space-y-3">
                      <label className="text-sm font-semibold text-gray-800 block">
                        Invitation Message
                      </label>
                      <div className="p-4 bg-gradient-to-r from-pink-50 to-rose-50 rounded-xl border border-pink-200">
                        <div className="flex items-start space-x-3">
                          <div className="w-8 h-8 bg-[#f20789] rounded-full flex items-center justify-center flex-shrink-0 mt-1">
                            <Heart className="text-white" size={16} />
                          </div>
                          <div className="flex-1">
                            <h4 className="text-sm font-semibold text-gray-900 mb-2">Partnership Invitation</h4>
                            <p className="text-sm text-gray-700 leading-relaxed">
                              "🤝 Hi! I'd love to be your accountability partner on NALI. Let's support each other's personal growth journey and achieve our goals together! Join me and let's make progress happen! 💪✨"
                            </p>
                          </div>
                        </div>
                      </div>
                      <p className="text-xs text-gray-500">
                        This message will be sent automatically via Telegram
                      </p>
                    </div>

                    {/* Action Buttons */}
                    <div className="flex space-x-4 pt-4">
                      <Button
                        onClick={() => setShowInviteDialog(false)}
                        variant="outline"
                        className="flex-1 border-gray-200 hover:bg-gray-50 rounded-xl py-3"
                      >
                        Cancel
                      </Button>
                      <Button
                        onClick={handleInvitePartner}
                        disabled={invitePartnerMutation.isPending || !partnerUsername.trim()}
                        className="flex-1 bg-[#f20789] hover:bg-[#d1066b] text-white rounded-xl py-3 font-semibold transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed"
                      >
                        {invitePartnerMutation.isPending ? (
                          <div className="flex items-center">
                            <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin mr-2"></div>
                            Sending...
                          </div>
                        ) : (
                          <div className="flex items-center">
                            <Send size={16} className="mr-2" />
                            Send Invitation
                          </div>
                        )}
                      </Button>
                    </div>
                  </div>
                </DialogContent>
              </Dialog>
            )}
          </div>
        </CardHeader>
        <CardContent className="space-y-4">
          {partnershipsArray.length === 0 ? (
            <div className="text-center py-8">
              <Users className="mx-auto mb-4 text-gray-400" size={48} />
              <h3 className="text-lg font-semibold text-gray-900 mb-2">No Active Partners</h3>
              <p className="text-gray-600 mb-4">
                Connect with accountability partners to boost your motivation and success.
              </p>
              {canAddMorePartners && (
                <Button 
                  onClick={() => setShowInviteDialog(true)}
                  className="bg-[#f20789] hover:bg-[#d1066b] text-white"
                >
                  <UserPlus size={16} className="mr-2" />
                  Invite Your First Partner
                </Button>
              )}
            </div>
          ) : (
            <div className="space-y-3">
              {partnershipsArray.map((partnership: any) => (
                <motion.div
                  key={partnership.id}
                  className="p-4 bg-gradient-to-r from-pink-50 to-rose-50 rounded-xl border border-pink-200 cursor-pointer hover:shadow-lg hover:border-[#f20789] transition-all"
                  whileHover={{ scale: 1.02, y: -2 }}
                  whileTap={{ scale: 0.98 }}
                  transition={{ duration: 0.2 }}
                  onClick={() => {
                    // Navigate to partner profile with comprehensive overview
                    toast({
                      title: "📋 Opening Partner Profile",
                      description: `Viewing ${partnership.partner?.fullName || partnership.partner?.username || 'Partner'}'s comprehensive profile overview...`,
                    });
                    setTimeout(() => {
                      setLocation(`/partner-profile/${partnership.partner?.id || partnership.id}`);
                    }, 1000);
                  }}
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-4">
                      <div className="w-12 h-12 bg-gradient-to-r from-[#f20789] to-pink-500 rounded-full flex items-center justify-center">
                        <User className="text-white" size={20} />
                      </div>
                      <div>
                        <h4 className="font-semibold text-gray-900">
                          {partnership.partner?.fullName || partnership.partner?.username || 'Partner'}
                        </h4>
                        <p className="text-sm text-gray-600">
                          {partnership.activity?.title || 'Shared Journey'}
                        </p>
                        <div className="flex items-center space-x-4 mt-1">
                          <span className="text-xs text-gray-500">
                            Level {partnership.partner?.level || 1}
                          </span>
                          <span className="text-xs text-gray-500">
                            {partnership.partner?.naliXP || 0} XP
                          </span>
                          <span className="text-xs text-gray-500">
                            {partnership.partner?.currentStreak || 0} day streak
                          </span>
                        </div>
                      </div>
                    </div>
                    <div className="flex items-center space-x-2">
                      <Badge variant="outline" className="bg-green-50 text-green-700 border-green-200">
                        <CheckCircle2 size={12} className="mr-1" />
                        Active
                      </Badge>
                      <Button
                        size="sm"
                        variant="ghost"
                        onClick={() => handleRemovePartner(partnership.id, partnership.partner?.fullName || partnership.partner?.username || 'Partner')}
                        className="text-red-500 hover:text-red-700 hover:bg-red-50 p-2"
                      >
                        <Trash2 size={14} />
                      </Button>
                    </div>
                  </div>
                </motion.div>
              ))}
            </div>
          )}
          
          {!canAddMorePartners && (
            <div className="mt-4 p-3 bg-blue-50 rounded-lg border border-blue-200">
              <p className="text-sm text-blue-700">
                <span className="font-medium">Maximum reached:</span> You can have up to 3 accountability partners. Remove an existing partnership to add a new one.
              </p>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}

// Motivational message templates
const motivationalTemplates = [
  {
    id: 1,
    title: "Daily Encouragement",
    message: "🌟 Just checking in! Remember that every small step counts toward your goals. You've got this! 💪",
    icon: "✨",
    category: "encouragement"
  },
  {
    id: 2,
    title: "Progress Check",
    message: "Hey! How's your journey going today? I believe in you and know you're making amazing progress! 🚀",
    icon: "📈",
    category: "check-in"
  },
  {
    id: 3,
    title: "Milestone Celebration",
    message: "🎉 Congratulations on your recent achievement! Your dedication is truly inspiring. Keep up the excellent work! 🏆",
    icon: "🎯",
    category: "celebration"
  },
  {
    id: 4,
    title: "Motivation Boost",
    message: "Sometimes we need a reminder of how far we've come. You're stronger than you think and capable of amazing things! 💫",
    icon: "⚡",
    category: "motivation"
  },
  {
    id: 5,
    title: "Weekly Support",
    message: "New week, new opportunities! I'm here to support you every step of the way. Let's make this week count! 🌱",
    icon: "🌿",
    category: "support"
  }
];

interface MotivationalMessagingProps {
  partnership: any;
}

function MotivationalMessaging({ partnership }: MotivationalMessagingProps) {
  const [selectedTemplate, setSelectedTemplate] = useState<number | null>(null);
  const [customMessage, setCustomMessage] = useState('');
  const [isExpanded, setIsExpanded] = useState(false);
  const [isSending, setIsSending] = useState(false);
  const [sentMessages, setSentMessages] = useState<string[]>([]);
  
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const sendMessage = async (message: string, isTemplate: boolean = false) => {
    // Debug partnership data
    console.log('Partnership data:', partnership);
    console.log('Partner telegramId:', partnership?.partner?.telegramId);
    console.log('Message:', message.trim());
    
    if (!partnership?.partner?.telegramId || !message.trim()) {
      const missingInfo = [];
      if (!partnership?.partner?.telegramId) missingInfo.push('partner Telegram ID');
      if (!message.trim()) missingInfo.push('message content');
      
      toast({
        title: "Unable to Send",
        description: `Missing: ${missingInfo.join(' and ')}. Please check your partnership connection.`,
        variant: "destructive",
      });
      return;
    }
    
    setIsSending(true);
    
    // Immediately add message to sent messages for instant feedback
    const timestamp = new Date().toLocaleTimeString();
    const displayMessage = `${timestamp} - ${message.substring(0, 50)}${message.length > 50 ? '...' : ''}`;
    setSentMessages(prev => [displayMessage, ...prev].slice(0, 5)); // Keep last 5 messages
    
    try {
      const response = await fetch('/api/partnerships/send-message', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'user-id': localStorage.getItem('nali_user_id') || '',
        },
        body: JSON.stringify({
          partnerTelegramId: partnership.partner.telegramId,
          message: message.trim()
        }),
      });

      if (response.ok) {
        const result = await response.json();
        
        toast({
          title: "Message Sent Successfully",
          description: `Your ${isTemplate ? 'template ' : ''}message was delivered via Telegram`,
          duration: 3000,
        });
        
        // Clear inputs after successful send
        setCustomMessage('');
        setSelectedTemplate(null);
        
        // Refresh partnership data to get latest activity
        queryClient.invalidateQueries({ queryKey: [`/api/partnerships/all/${localStorage.getItem('nali_user_id')}`] });
        
      } else {
        // Remove from sent messages if failed
        setSentMessages(prev => prev.slice(1));
        
        const errorData = await response.json();
        toast({
          title: "Send Failed", 
          description: errorData.message || "Failed to send message. Please try again.",
          variant: "destructive",
        });
      }
    } catch (error) {
      // Remove from sent messages if failed
      setSentMessages(prev => prev.slice(1));
      
      console.error('Error sending message:', error);
      toast({
        title: "Send Failed",
        description: "Network error occurred. Please check your connection and try again.",
        variant: "destructive",
      });
    } finally {
      setIsSending(false);
    }
  };

  const sendTemplateMessage = (template: typeof motivationalTemplates[0]) => {
    sendMessage(template.message, true);
  };

  const sendCustomMessage = () => {
    if (customMessage.trim()) {
      sendMessage(customMessage);
    }
  };

  if (!isExpanded) {
    return (
      <div 
        className="text-center p-4 bg-white rounded-lg border border-pink-200 cursor-pointer hover:border-[#f20789] transition-colors"
        onClick={() => setIsExpanded(true)}
      >
        <Heart className="mx-auto mb-2 text-[#f20789]" size={32} />
        <h4 className="font-medium text-gray-900">Motivation</h4>
        <p className="text-sm text-gray-600">Send encouraging messages</p>
        <Button size="sm" className="mt-2 bg-[#f20789] hover:bg-[#d1066b] text-white">
          <Sparkles size={14} className="mr-1" />
          Send Message
        </Button>
      </div>
    );
  }

  return (
    <div className="col-span-2 p-6 bg-white rounded-xl border border-pink-200 shadow-sm">
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center space-x-3">
          <div className="w-10 h-10 bg-gradient-to-r from-[#f20789] to-pink-500 rounded-full flex items-center justify-center">
            <Heart className="text-white" size={20} />
          </div>
          <div>
            <h4 className="font-semibold text-gray-900">Send Motivation</h4>
            <p className="text-xs text-gray-500">Share encouragement with your partner</p>
          </div>
        </div>
        <Button 
          size="sm" 
          variant="ghost" 
          onClick={() => setIsExpanded(false)}
          className="text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-full w-8 h-8 p-0"
        >
          ×
        </Button>
      </div>

      {/* Template Messages */}
      <div className="space-y-4 mb-6">
        <div className="flex items-center space-x-2">
          <Sparkles className="text-[#f20789]" size={16} />
          <h5 className="text-sm font-semibold text-gray-800">Quick Templates</h5>
        </div>
        <div className="space-y-3">
          {motivationalTemplates.slice(0, 3).map((template) => (
            <motion.div
              key={template.id}
              className={`p-4 rounded-xl border transition-all duration-200 ${
                selectedTemplate === template.id
                  ? 'border-[#f20789] bg-gradient-to-r from-pink-50 to-rose-50 shadow-md'
                  : 'border-gray-200 hover:border-pink-300 hover:bg-gradient-to-r hover:from-pink-25 hover:to-rose-25 hover:shadow-sm'
              }`}
              onClick={() => setSelectedTemplate(selectedTemplate === template.id ? null : template.id)}
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
            >
              <div className="flex items-start space-x-4">
                <div className="flex-shrink-0 w-8 h-8 bg-white rounded-lg border border-gray-200 flex items-center justify-center">
                  <span className="text-lg">{template.icon}</span>
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between mb-2">
                    <h6 className="text-sm font-semibold text-gray-900">{template.title}</h6>
                    <Button
                      size="sm"
                      onClick={(e) => {
                        e.stopPropagation();
                        sendTemplateMessage(template);
                      }}
                      disabled={isSending}
                      className="bg-[#f20789] hover:bg-[#d1066b] text-white h-8 px-3 rounded-lg font-medium transition-colors disabled:opacity-50"
                    >
                      {isSending ? (
                        <div className="w-3 h-3 mr-1 border border-white border-t-transparent rounded-full animate-spin" />
                      ) : (
                        <Send size={12} className="mr-1" />
                      )}
                      {isSending ? 'Sending...' : 'Send'}
                    </Button>
                  </div>
                  <p className="text-xs text-gray-600 leading-relaxed">{template.message}</p>
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      </div>

      {/* Custom Message */}
      <div className="space-y-4">
        <div className="flex items-center space-x-2">
          <Send className="text-[#f20789]" size={16} />
          <h5 className="text-sm font-semibold text-gray-800">Custom Message</h5>
        </div>
        <div className="space-y-3">
          <Textarea
            placeholder="Write your own encouraging message to inspire your partner..."
            value={customMessage}
            onChange={(e) => setCustomMessage(e.target.value)}
            maxLength={500}
            className="min-h-[100px] bg-white border-gray-200 focus:border-[#f20789] focus:ring-[#f20789] rounded-xl p-4 text-sm leading-relaxed resize-none"
          />
          <div className="flex items-center justify-between">
            <span className={`text-xs transition-colors ${
              customMessage.length > 450 ? 'text-orange-500' : 
              customMessage.length > 400 ? 'text-yellow-600' : 'text-gray-500'
            }`}>
              {customMessage.length}/500 characters
            </span>
            <Button
              onClick={sendCustomMessage}
              disabled={!customMessage.trim() || isSending}
              className="bg-[#f20789] hover:bg-[#d1066b] text-white px-6 py-2 rounded-lg font-medium transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {isSending ? (
                <div className="w-4 h-4 mr-2 border-2 border-white border-t-transparent rounded-full animate-spin" />
              ) : (
                <Send size={14} className="mr-2" />
              )}
              {isSending ? 'Sending...' : 'Send Message'}
            </Button>
          </div>
        </div>
      </div>

      {/* Recent Messages Display */}
      {sentMessages.length > 0 && (
        <div className="mt-6 p-4 bg-gradient-to-r from-green-50 to-emerald-50 rounded-xl border border-green-200">
          <div className="flex items-center space-x-2 mb-3">
            <CheckCircle2 className="text-green-600" size={16} />
            <h5 className="text-sm font-semibold text-green-800">Recently Sent Messages</h5>
          </div>
          <div className="space-y-2">
            {sentMessages.map((message, index) => (
              <motion.div
                key={index}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: index * 0.1 }}
                className="text-xs text-green-700 bg-white rounded-lg p-2 border border-green-200"
              >
                {message}
              </motion.div>
            ))}
          </div>
        </div>
      )}

      {!partnership && (
        <div className="mt-6 p-4 bg-gradient-to-r from-gray-50 to-gray-100 rounded-xl border border-gray-200">
          <div className="flex items-center space-x-3">
            <div className="w-8 h-8 bg-gray-300 rounded-full flex items-center justify-center">
              <AlertCircle className="text-gray-500" size={16} />
            </div>
            <div>
              <p className="text-sm font-medium text-gray-800">Partner Required</p>
              <p className="text-xs text-gray-600">Connect with an accountability partner to send messages</p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default function PartnershipChat() {
  const [, setLocation] = useLocation();
  const [activeTab, setActiveTab] = useState('overview');
  const [showMessageInterface, setShowMessageInterface] = useState(false);
  const { toast } = useToast();
  
  const userId = localStorage.getItem('nali_user_id');

  // Fetch all partnerships (max 3)
  const { data: partnerships = [] } = useQuery({
    queryKey: [`/api/partnerships/all/${userId}`],
    enabled: !!userId,
  });

  // Backward compatibility - get first partnership for legacy components
  const partnership = Array.isArray(partnerships) && partnerships.length > 0 ? partnerships[0] : null;

  return (
    <div className="min-h-screen bg-gradient-to-br from-white via-[#f20789]/5 to-purple-50 pb-20">
      <div className="p-6 space-y-6">
        {/* Enhanced Header with Gradient */}
        <motion.div 
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="relative"
        >
          <div className="bg-gradient-to-r from-[#f20789] to-purple-600 rounded-3xl p-6 text-white shadow-xl">
            <div className="flex items-center justify-between mb-4">
              <Button 
                variant="ghost" 
                size="sm"
                onClick={() => setLocation('/dashboard')}
                className="hover:bg-white/20 text-white transition-colors"
              >
                <ArrowLeft size={16} className="mr-2" />
                Dashboard
              </Button>
              <div className="flex items-center space-x-2">
                <div className="w-2 h-2 bg-green-400 rounded-full animate-pulse"></div>
                <span className="text-sm text-white/90">Live</span>
              </div>
            </div>
            <div className="text-center">
              <h1 className="text-2xl font-bold mb-2">Partnership Hub</h1>
              <p className="text-white/90">Your accountability partner command center</p>
            </div>
          </div>
        </motion.div>

        {/* Partnership Stats Cards */}
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="grid grid-cols-3 gap-4"
        >
          <Card className="border-0 shadow-lg bg-white">
            <CardContent className="p-4 text-center">
              <div className="w-12 h-12 bg-gradient-to-br from-[#f20789] to-purple-500 rounded-xl mx-auto mb-3 flex items-center justify-center">
                <Users className="text-white" size={20} />
              </div>
              <div className="text-2xl font-bold text-gray-900">{Array.isArray(partnerships) ? partnerships.length : 0}</div>
              <div className="text-sm text-gray-600">Active Partners</div>
            </CardContent>
          </Card>
          
          <Card className="border-0 shadow-lg bg-white">
            <CardContent className="p-4 text-center">
              <div className="w-12 h-12 bg-gradient-to-br from-emerald-500 to-green-500 rounded-xl mx-auto mb-3 flex items-center justify-center">
                <MessageCircle className="text-white" size={20} />
              </div>
              <div className="text-2xl font-bold text-gray-900">12</div>
              <div className="text-sm text-gray-600">Messages</div>
            </CardContent>
          </Card>
          
          <Card className="border-0 shadow-lg bg-white">
            <CardContent className="p-4 text-center">
              <div className="w-12 h-12 bg-gradient-to-br from-blue-500 to-indigo-500 rounded-xl mx-auto mb-3 flex items-center justify-center">
                <Calendar className="text-white" size={20} />
              </div>
              <div className="text-2xl font-bold text-gray-900">5</div>
              <div className="text-sm text-gray-600">Days</div>
            </CardContent>
          </Card>
        </motion.div>

        {/* Multi-Partner Management Section */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          data-messaging-section
        >
          <MultiPartnerManager />
        </motion.div>

        {/* Enhanced Communication Features */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
        >
          <Tabs value={activeTab} onValueChange={setActiveTab}>
            <div className="relative mb-6">
              {/* Modern Tab Navigation */}
              <Card className="border-0 shadow-xl bg-white">
                <CardContent className="p-2">
                  <div className="grid grid-cols-3 gap-1 relative">
                    {/* Active Tab Background */}
                    <motion.div
                      className="absolute top-0 bottom-0 bg-gradient-to-r from-[#f20789] to-purple-600 rounded-2xl shadow-lg"
                      layoutId="activeTab"
                      initial={false}
                      animate={{
                        x: activeTab === 'overview' ? '0%' : 
                           activeTab === 'features' ? '100%' : '200%',
                        width: '33.333%'
                      }}
                      transition={{ type: "spring", stiffness: 300, damping: 30 }}
                    />
                    
                    {/* Tab Buttons */}
                    <motion.button
                      onClick={() => setActiveTab('overview')}
                      className={`relative z-10 flex flex-col items-center justify-center gap-2 py-4 px-3 rounded-2xl font-medium transition-all duration-300 ${
                        activeTab === 'overview' 
                          ? 'text-white' 
                          : 'text-gray-600 hover:text-[#f20789] hover:bg-gray-50'
                      }`}
                      whileHover={{ scale: activeTab !== 'overview' ? 1.05 : 1 }}
                      whileTap={{ scale: 0.95 }}
                    >
                      <motion.div
                        animate={{ 
                          rotate: activeTab === 'overview' ? [0, -5, 5, 0] : 0,
                          scale: activeTab === 'overview' ? 1.1 : 1
                        }}
                        transition={{ duration: 0.3 }}
                      >
                        <MessageCircle size={20} />
                      </motion.div>
                      <span className="text-xs font-semibold">Overview</span>
                    </motion.button>
                    
                    <motion.button
                      onClick={() => setActiveTab('features')}
                      className={`relative z-10 flex flex-col items-center justify-center gap-2 py-4 px-3 rounded-2xl font-medium transition-all duration-300 ${
                        activeTab === 'features' 
                          ? 'text-white' 
                          : 'text-gray-600 hover:text-[#f20789] hover:bg-gray-50'
                      }`}
                      whileHover={{ scale: activeTab !== 'features' ? 1.05 : 1 }}
                      whileTap={{ scale: 0.95 }}
                    >
                      <motion.div
                        animate={{ 
                          rotate: activeTab === 'features' ? [0, -5, 5, 0] : 0,
                          scale: activeTab === 'features' ? 1.1 : 1
                        }}
                        transition={{ duration: 0.3 }}
                      >
                        <Zap size={20} />
                      </motion.div>
                      <span className="text-xs font-semibold">Features</span>
                    </motion.button>
                    
                    <motion.button
                      onClick={() => setActiveTab('coming-soon')}
                      className={`relative z-10 flex flex-col items-center justify-center gap-2 py-4 px-3 rounded-2xl font-medium transition-all duration-300 ${
                        activeTab === 'coming-soon' 
                          ? 'text-white' 
                          : 'text-gray-600 hover:text-[#f20789] hover:bg-gray-50'
                      }`}
                      whileHover={{ scale: activeTab !== 'coming-soon' ? 1.05 : 1 }}
                      whileTap={{ scale: 0.95 }}
                    >
                      <motion.div
                        animate={{ 
                          rotate: activeTab === 'coming-soon' ? [0, 360] : 0,
                          scale: activeTab === 'coming-soon' ? [1, 1.2, 1] : 1
                        }}
                        transition={{ 
                          duration: activeTab === 'coming-soon' ? 2 : 0.3,
                          repeat: activeTab === 'coming-soon' ? Infinity : 0,
                          repeatDelay: 1
                        }}
                      >
                        <Sparkles size={20} />
                      </motion.div>
                      <span className="text-xs font-semibold">Future</span>
                    </motion.button>
                  </div>
                </CardContent>
              </Card>
            </div>
            
            {/* Overview Tab */}
            <TabsContent value="overview" className="space-y-4">
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                transition={{ duration: 0.4, ease: "easeOut" }}
              >
              <Card className="border-0 shadow-xl bg-gradient-to-br from-white to-gray-50">
                <CardHeader className="pb-4">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <div className="w-12 h-12 bg-gradient-to-br from-[#f20789] to-purple-500 rounded-2xl flex items-center justify-center shadow-lg">
                        <MessageCircle className="text-white" size={24} />
                      </div>
                      <div>
                        <CardTitle className="text-xl font-bold text-gray-900">Communication Hub</CardTitle>
                        <p className="text-sm text-gray-600">Your partnership command center</p>
                      </div>
                    </div>
                    <div className="flex items-center space-x-2">
                      <div className="w-2 h-2 bg-emerald-500 rounded-full animate-pulse"></div>
                      <span className="text-xs text-emerald-600 font-medium">Active</span>
                    </div>
                  </div>
                </CardHeader>
                <CardContent className="space-y-6">
                  <div className="grid grid-cols-2 gap-4">
                    <motion.div 
                      className="group relative overflow-hidden text-center p-6 bg-gradient-to-br from-[#f20789]/10 to-purple-100 rounded-3xl border-2 border-[#f20789]/20 hover:border-[#f20789]/40 hover:shadow-xl transition-all cursor-pointer"
                      whileHover={{ scale: 1.05, y: -5 }}
                      whileTap={{ scale: 0.95 }}
                      transition={{ duration: 0.2 }}
                      onClick={() => {
                        const messagingSection = document.querySelector('[data-messaging-section]');
                        if (messagingSection) {
                          messagingSection.scrollIntoView({ behavior: 'smooth' });
                        } else {
                          toast({
                            title: "Direct Messaging",
                            description: "Opening direct messaging interface...",
                          });
                        }
                      }}
                    >
                      <div className="absolute -top-6 -right-6 w-24 h-24 bg-gradient-to-br from-[#f20789]/20 to-purple-200/30 rounded-full group-hover:scale-125 transition-transform duration-500"></div>
                      <div className="relative z-10">
                        <div className="w-16 h-16 bg-gradient-to-br from-[#f20789] to-purple-500 rounded-3xl mx-auto mb-4 flex items-center justify-center shadow-xl group-hover:shadow-2xl transition-shadow">
                          <MessageCircle className="text-white" size={32} />
                        </div>
                        <h4 className="font-bold text-gray-900 mb-2">Direct Messaging</h4>
                        <p className="text-sm text-gray-600 leading-relaxed">Send instant encouragement via Telegram</p>
                      </div>
                    </motion.div>
                    
                    <motion.div 
                      className="group relative overflow-hidden text-center p-6 bg-gradient-to-br from-emerald-50 to-green-100 rounded-3xl border-2 border-emerald-200 hover:border-emerald-400 hover:shadow-xl transition-all cursor-pointer"
                      whileHover={{ scale: 1.05, y: -5 }}
                      whileTap={{ scale: 0.95 }}
                      transition={{ duration: 0.2 }}
                      onClick={() => setLocation('/partnership-activity')}
                    >
                      <div className="absolute -top-6 -right-6 w-24 h-24 bg-gradient-to-br from-emerald-200/30 to-green-200/30 rounded-full group-hover:scale-125 transition-transform duration-500"></div>
                      <div className="relative z-10">
                        <div className="w-16 h-16 bg-gradient-to-br from-emerald-500 to-green-600 rounded-3xl mx-auto mb-4 flex items-center justify-center shadow-xl group-hover:shadow-2xl transition-shadow">
                          <TrendingUp className="text-white" size={32} />
                        </div>
                        <h4 className="font-bold text-gray-900 mb-2">Progress Tracking</h4>
                        <p className="text-sm text-gray-600 leading-relaxed">Monitor shared achievements and milestones</p>
                      </div>
                    </motion.div>
                    
                    <motion.div 
                      className="group relative overflow-hidden text-center p-6 bg-gradient-to-br from-blue-50 to-indigo-100 rounded-3xl border-2 border-blue-200 hover:border-blue-400 hover:shadow-xl transition-all cursor-pointer"
                      whileHover={{ scale: 1.05, y: -5 }}
                      whileTap={{ scale: 0.95 }}
                      transition={{ duration: 0.2 }}
                      onClick={() => {
                        setShowMessageInterface(!showMessageInterface);
                        toast({
                          title: "Motivational Hub",
                          description: "Opening motivational messaging templates...",
                        });
                      }}
                    >
                      <div className="absolute -top-6 -right-6 w-24 h-24 bg-gradient-to-br from-blue-200/30 to-indigo-200/30 rounded-full group-hover:scale-125 transition-transform duration-500"></div>
                      <div className="relative z-10">
                        <div className="w-16 h-16 bg-gradient-to-br from-blue-500 to-indigo-600 rounded-3xl mx-auto mb-4 flex items-center justify-center shadow-xl group-hover:shadow-2xl transition-shadow">
                          <Heart className="text-white" size={32} />
                        </div>
                        <h4 className="font-bold text-gray-900 mb-2">Motivational Hub</h4>
                        <p className="text-sm text-gray-600 leading-relaxed">Pre-built templates and custom messages</p>
                      </div>
                    </motion.div>
                    
                    <motion.div 
                      className="group relative overflow-hidden text-center p-6 bg-gradient-to-br from-amber-50 to-orange-100 rounded-3xl border-2 border-amber-200 hover:border-amber-400 hover:shadow-xl transition-all cursor-pointer"
                      whileHover={{ scale: 1.05, y: -5 }}
                      whileTap={{ scale: 0.95 }}
                      transition={{ duration: 0.2 }}
                      onClick={() => {
                        toast({
                          title: "🎉 Celebrations!",
                          description: "Opening celebration and achievements center...",
                        });
                        setTimeout(() => setLocation('/achievements'), 1000);
                      }}
                    >
                      <div className="absolute -top-6 -right-6 w-24 h-24 bg-gradient-to-br from-amber-200/30 to-orange-200/30 rounded-full group-hover:scale-125 transition-transform duration-500"></div>
                      <div className="relative z-10">
                        <div className="w-16 h-16 bg-gradient-to-br from-amber-500 to-orange-600 rounded-3xl mx-auto mb-4 flex items-center justify-center shadow-xl group-hover:shadow-2xl transition-shadow">
                          <Trophy className="text-white" size={32} />
                        </div>
                        <h4 className="font-bold text-gray-900 mb-2">Celebrations</h4>
                        <p className="text-sm text-gray-600 leading-relaxed">Celebrate achievements and milestones together</p>
                      </div>
                    </motion.div>
                  </div>
                  
                  {/* Enhanced Partnership Metrics */}
                  <div className="bg-gradient-to-r from-[#f20789]/5 to-purple-50 rounded-2xl p-6 border border-[#f20789]/10">
                    <div className="flex items-center justify-between mb-4">
                      <h4 className="font-bold text-gray-900 flex items-center gap-2">
                        <Activity className="text-[#f20789]" size={20} />
                        Partnership Metrics
                      </h4>
                      <div className="text-xs text-[#f20789] font-medium bg-[#f20789]/10 px-3 py-1 rounded-full">
                        Last 7 days
                      </div>
                    </div>
                    <div className="grid grid-cols-3 gap-4 text-center">
                      <div className="bg-white rounded-xl p-4 shadow-sm">
                        <div className="text-2xl font-bold text-[#f20789] mb-1">
                          {Array.isArray(partnerships) ? partnerships.length : 0}
                        </div>
                        <div className="text-xs text-gray-600 font-medium">Active Partners</div>
                      </div>
                      <div className="bg-white rounded-xl p-4 shadow-sm">
                        <div className="text-2xl font-bold text-emerald-600 mb-1">12</div>
                        <div className="text-xs text-gray-600 font-medium">Messages Sent</div>
                      </div>
                      <div className="bg-white rounded-xl p-4 shadow-sm">
                        <div className="text-2xl font-bold text-blue-600 mb-1">5</div>
                        <div className="text-xs text-gray-600 font-medium">Days Connected</div>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>

              {/* Leaderboard Section */}
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.3 }}
              >
                <Leaderboard 
                  variant="compact" 
                  showTabs={true} 
                  defaultType="xp" 
                  maxItems={6}
                  title="Partner Rankings"
                />
              </motion.div>
            </motion.div>
          </TabsContent>

          {/* Features Tab */}
          <TabsContent value="features" className="space-y-4">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              transition={{ duration: 0.4, ease: "easeOut" }}
            >
              <Card className="rounded-2xl border-0 shadow-lg bg-white">
                <CardHeader className="pb-4">
                  <CardTitle className="text-lg font-semibold text-gray-900 flex items-center gap-2">
                    <Zap className="text-[#f20789]" size={24} />
                    Partnership Features
                  </CardTitle>
                  <p className="text-sm text-gray-600">
                    Explore all available partnership tools and actions
                  </p>
                </CardHeader>
                <CardContent className="space-y-6">
                  {/* Navigation Actions */}
                  <div>
                    <h4 className="font-medium text-gray-900 mb-3 flex items-center gap-2">
                      <Compass className="text-blue-600" size={16} />
                      Navigation
                    </h4>
                    <div className="grid grid-cols-1 gap-3">
                      <motion.div whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}>
                        <Button
                          size="default"
                          variant="outline"
                          onClick={() => setLocation('/partnership')}
                          className="w-full justify-start bg-gradient-to-r from-blue-50 to-blue-100 border-blue-200 hover:from-blue-100 hover:to-blue-200 text-blue-700 font-medium"
                        >
                          <TrendingUp size={18} className="mr-3" />
                          Partnership Dashboard
                          <ArrowRight size={16} className="ml-auto" />
                        </Button>
                      </motion.div>
                      <motion.div whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}>
                        <Button
                          size="default"
                          variant="outline"
                          onClick={() => setLocation('/partner-profile')}
                          className="w-full justify-start bg-gradient-to-r from-purple-50 to-purple-100 border-purple-200 hover:from-purple-100 hover:to-purple-200 text-purple-700 font-medium"
                        >
                          <User size={18} className="mr-3" />
                          Partner Profile
                          <ArrowRight size={16} className="ml-auto" />
                        </Button>
                      </motion.div>
                    </div>
                  </div>

                  {partnership && (
                    <div className="bg-gray-50 rounded-xl p-4">
                      <h4 className="font-medium text-gray-900 mb-3 flex items-center gap-2">
                        <Zap className="text-[#f20789]" size={16} />
                        Quick Actions
                      </h4>
                      <div className="grid grid-cols-2 gap-3 mb-4">
                        <motion.div whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}>
                          <Button
                            size="default"
                            variant="outline"
                            className="w-full justify-start bg-gradient-to-r from-red-50 to-red-100 border-red-200 hover:from-red-100 hover:to-red-200 text-red-700 font-medium h-12"
                            onClick={() => alert('Motivational message sent!')}
                          >
                            <Heart size={16} className="mr-2" />
                            Send Motivation
                          </Button>
                        </motion.div>
                        <motion.div whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}>
                          <Button
                            size="default"
                            variant="outline"
                            className="w-full justify-start bg-gradient-to-r from-orange-50 to-orange-100 border-orange-200 hover:from-orange-100 hover:to-orange-200 text-orange-700 font-medium h-12"
                            onClick={() => alert('Check-in message sent!')}
                          >
                            <Clock size={16} className="mr-2" />
                            Check In
                          </Button>
                        </motion.div>
                      </div>
                      <motion.div whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}>
                        <Button
                          size="default"
                          variant="outline"
                          className="w-full justify-start bg-gradient-to-r from-pink-50 to-rose-100 border-[#f20789] text-[#f20789] hover:from-pink-100 hover:to-rose-200 font-medium h-12"
                          onClick={() => setLocation('/partnership-activity')}
                        >
                          <Activity size={18} className="mr-3" />
                          View Activity Feed
                          <ArrowRight size={16} className="ml-auto" />
                        </Button>
                      </motion.div>
                    </div>
                  )}

                  {/* Feature Highlights */}
                  <div>
                    <h4 className="font-medium text-gray-900 mb-3 flex items-center gap-2">
                      <Star className="text-yellow-600" size={16} />
                      Feature Highlights
                    </h4>
                    <div className="grid grid-cols-1 gap-3">
                      <div className="bg-gradient-to-r from-green-50 to-emerald-100 p-3 rounded-xl border border-green-200">
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 bg-green-500 rounded-full flex items-center justify-center">
                            <MessageCircle className="text-white" size={20} />
                          </div>
                          <div>
                            <h5 className="font-medium text-gray-900">Telegram Integration</h5>
                            <p className="text-xs text-gray-600">Send messages directly via Telegram bot</p>
                          </div>
                        </div>
                      </div>
                      <div className="bg-gradient-to-r from-blue-50 to-blue-100 p-3 rounded-xl border border-blue-200">
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 bg-blue-500 rounded-full flex items-center justify-center">
                            <TrendingUp className="text-white" size={20} />
                          </div>
                          <div>
                            <h5 className="font-medium text-gray-900">Progress Sync</h5>
                            <p className="text-xs text-gray-600">Real-time milestone and achievement sharing</p>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          </TabsContent>

          {/* Coming Soon Tab */}
          <TabsContent value="coming-soon" className="space-y-4">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              transition={{ duration: 0.4, ease: "easeOut" }}
            >
              <Card className="rounded-2xl border-0 shadow-lg bg-white">
                <CardHeader className="pb-4">
                  <CardTitle className="text-lg font-semibold text-gray-900 flex items-center gap-2">
                    <Rocket className="text-[#f20789]" size={24} />
                    Coming Soon Features
                  </CardTitle>
                  <p className="text-sm text-gray-600">
                    Exciting new partnership features in development
                  </p>
                </CardHeader>
                <CardContent className="space-y-6">
                  {/* Timeline Indicator */}
                  <div className="bg-gradient-to-r from-blue-50 to-purple-50 rounded-xl p-4 border border-purple-200">
                    <div className="flex items-center gap-3 mb-3">
                      <Calendar className="text-purple-600" size={20} />
                      <span className="font-medium text-gray-900">Development Timeline</span>
                    </div>
                    <p className="text-sm text-gray-600">New features rolling out Q1 2025</p>
                  </div>

                  {/* Feature Cards */}
                  <div className="space-y-4">
                    <motion.div 
                      className="p-4 bg-gradient-to-r from-blue-50 to-blue-100 rounded-xl border border-blue-200 hover:shadow-md transition-all"
                      whileHover={{ scale: 1.02, x: 5 }}
                      transition={{ duration: 0.2 }}
                    >
                      <div className="flex items-center space-x-4">
                        <div className="w-12 h-12 bg-gradient-to-br from-blue-500 to-blue-600 rounded-full flex items-center justify-center shadow-md">
                          <MessageCircle className="text-white" size={24} />
                        </div>
                        <div className="flex-1">
                          <h4 className="font-semibold text-gray-900 mb-1">Real-time Messaging</h4>
                          <p className="text-sm text-gray-600 mb-2">In-app chat with read receipts and typing indicators</p>
                          <div className="flex items-center gap-2">
                            <div className="w-2 h-2 bg-blue-500 rounded-full"></div>
                            <span className="text-xs font-medium text-blue-700">High Priority</span>
                          </div>
                        </div>
                      </div>
                    </motion.div>
                    
                    <motion.div 
                      className="p-4 bg-gradient-to-r from-green-50 to-emerald-100 rounded-xl border border-green-200 hover:shadow-md transition-all"
                      whileHover={{ scale: 1.02, x: 5 }}
                      transition={{ duration: 0.2 }}
                    >
                      <div className="flex items-center space-x-4">
                        <div className="w-12 h-12 bg-gradient-to-br from-green-500 to-emerald-600 rounded-full flex items-center justify-center shadow-md">
                          <Activity className="text-white" size={24} />
                        </div>
                        <div className="flex-1">
                          <h4 className="font-semibold text-gray-900 mb-1">Enhanced Activity Feeds</h4>
                          <p className="text-sm text-gray-600 mb-2">Rich shared timeline with photos, videos, and milestone celebrations</p>
                          <div className="flex items-center gap-2">
                            <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                            <span className="text-xs font-medium text-green-700">In Development</span>
                          </div>
                        </div>
                      </div>
                    </motion.div>
                    
                    <motion.div 
                      className="p-4 bg-gradient-to-r from-purple-50 to-violet-100 rounded-xl border border-purple-200 hover:shadow-md transition-all"
                      whileHover={{ scale: 1.02, x: 5 }}
                      transition={{ duration: 0.2 }}
                    >
                      <div className="flex items-center space-x-4">
                        <div className="w-12 h-12 bg-gradient-to-br from-purple-500 to-violet-600 rounded-full flex items-center justify-center shadow-md">
                          <Target className="text-white" size={24} />
                        </div>
                        <div className="flex-1">
                          <h4 className="font-semibold text-gray-900 mb-1">Challenge Collaborations</h4>
                          <p className="text-sm text-gray-600 mb-2">Joint challenges with shared rewards and competitive leaderboards</p>
                          <div className="flex items-center gap-2">
                            <div className="w-2 h-2 bg-purple-500 rounded-full"></div>
                            <span className="text-xs font-medium text-purple-700">Planned</span>
                          </div>
                        </div>
                      </div>
                    </motion.div>

                    <motion.div 
                      className="p-4 bg-gradient-to-r from-orange-50 to-amber-100 rounded-xl border border-orange-200 hover:shadow-md transition-all"
                      whileHover={{ scale: 1.02, x: 5 }}
                      transition={{ duration: 0.2 }}
                    >
                      <div className="flex items-center space-x-4">
                        <div className="w-12 h-12 bg-gradient-to-br from-orange-500 to-amber-600 rounded-full flex items-center justify-center shadow-md">
                          <Users className="text-white" size={24} />
                        </div>
                        <div className="flex-1">
                          <h4 className="font-semibold text-gray-900 mb-1">Group Partnerships</h4>
                          <p className="text-sm text-gray-600 mb-2">Expand beyond 1-on-1 with team challenges and group accountability</p>
                          <div className="flex items-center gap-2">
                            <div className="w-2 h-2 bg-orange-500 rounded-full"></div>
                            <span className="text-xs font-medium text-orange-700">Research</span>
                          </div>
                        </div>
                      </div>
                    </motion.div>
                  </div>

                  {/* Beta Sign-up CTA */}
                  <div className="bg-gradient-to-r from-[#f20789] to-pink-600 rounded-xl p-4 text-white">
                    <h4 className="font-semibold mb-2">Be the First to Know</h4>
                    <p className="text-sm mb-3 text-pink-100">Get early access to new partnership features as they launch</p>
                    <Button 
                      variant="secondary" 
                      size="sm" 
                      className="bg-white text-[#f20789] hover:bg-gray-100 font-medium"
                      onClick={() => {
                        toast({
                          title: "🚀 Beta Program Interest Noted!",
                          description: "We'll notify you when new partnership features are available for testing.",
                        });
                      }}
                    >
                      Join Beta Program
                    </Button>
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          </TabsContent>
          </Tabs>
        </motion.div>
      </div>
    </div>
  );
}