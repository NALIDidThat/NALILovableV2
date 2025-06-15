import { motion } from "framer-motion";
import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { useLocation } from "wouter";
import { ArrowLeft, Send, Link, Copy, User, MessageCircle, Users, Plus, UserCheck } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useToast } from "@/hooks/use-toast";
import { apiRequest, queryClient } from "@/lib/queryClient";

export default function InvitePartner() {
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const [username, setUsername] = useState("");
  const [inviteLink, setInviteLink] = useState("");
  const [contacts, setContacts] = useState([
    { id: 1, name: "Sarah Johnson", username: "sarah_learns", status: "available" },
    { id: 2, name: "Mike Chen", username: "mike_fitness", status: "partnered" },
    { id: 3, name: "Emma Wilson", username: "emma_codes", status: "available" },
  ]);
  
  const userId = localStorage.getItem('nali_user_id');

  const { data: userData } = useQuery({
    queryKey: [`/api/users/${userId}`],
    enabled: !!userId,
  });

  const { data: userActivity } = useQuery({
    queryKey: [`/api/user-activity/user/${userId}`],
    enabled: !!userId,
  });

  const { data: botInfo } = useQuery({
    queryKey: ['/api/telegram/bot-info'],
  });

  const inviteByUsernameMutation = useMutation({
    mutationFn: async (partnerUsername: string) => {
      const user = (userData as any)?.user;
      const activity = (userActivity as any)?.activity;
      
      return await apiRequest('POST', `/api/accountability-partner/invite`, {
        partnerUsername,
        requesterUsername: user?.username,
        requesterName: user?.fullName || user?.firstName || user?.username,
        activityTitle: activity?.title || 'Personal Development',
        activityId: activity?.id || 1,
        invitationId: `${userId}_${Date.now()}`
      });
    },
    onSuccess: async (response: any) => {
      const data = await response.json();
      
      if (data.success) {
        if (data.requiresManualShare && data.inviteLink) {
          // Copy link to clipboard and show it for manual sharing
          await navigator.clipboard.writeText(data.inviteLink);
          setInviteLink(data.inviteLink);
          toast({
            title: "Share Invitation Link",
            description: "Link copied! Send it to your partner on Telegram",
          });
        } else {
          toast({
            title: "Invitation Sent!",
            description: `Invitation sent to @${username} via Telegram`,
          });
          setUsername("");
        }
      } else {
        toast({
          title: "Failed to Send Invitation", 
          description: data.error || "Please check the username and try again",
          variant: "destructive",
        });
      }
    },
    onError: (error: any) => {
      toast({
        title: "Failed to Send Invitation",
        description: error.message || "Please check the username and try again",
        variant: "destructive",
      });
    },
  });

  const generateLinkMutation = useMutation({
    mutationFn: async () => {
      return await apiRequest('POST', `/api/accountability-partner/generate-link`, {
        userId,
        activityId: (userActivity as any)?.activityId
      });
    },
    onSuccess: (data: any) => {
      setInviteLink(data.inviteLink);
      toast({
        title: "Invite Link Generated!",
        description: "Share this link with your accountability partner",
      });
    },
    onError: () => {
      toast({
        title: "Failed to Generate Link",
        description: "Please try again",
        variant: "destructive",
      });
    },
  });

  const copyToClipboard = async (text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      toast({
        title: "Copied!",
        description: "Link copied to clipboard",
      });
    } catch (err) {
      toast({
        title: "Copy Failed",
        description: "Please copy the link manually",
        variant: "destructive",
      });
    }
  };

  const handleUsernameInvite = () => {
    if (!username.trim()) {
      toast({
        title: "Username Required",
        description: "Please enter a Telegram username",
        variant: "destructive",
      });
      return;
    }
    inviteByUsernameMutation.mutate(username.replace('@', ''));
  };

  const user = (userData as any)?.user || {};
  const activity = (userActivity as any)?.activity || {};
  const botUsername = (botInfo as any)?.botUsername;

  return (
    <div className="min-h-screen bg-gradient-to-br from-pink-50 to-purple-50">
      <div className="p-6">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex items-center mb-8"
        >
          <Button
            variant="ghost"
            size="sm"
            onClick={() => setLocation('/dashboard')}
            className="mr-4 p-2"
          >
            <ArrowLeft size={20} />
          </Button>
          <div className="text-center flex-1">
            <h1 className="text-2xl font-bold text-gray-900">Invite Partner</h1>
            <p className="text-gray-600">Find an accountability partner for your journey</p>
          </div>
        </motion.div>

        {/* Activity Info */}
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          className="bg-white rounded-xl p-4 mb-6 border-2"
          style={{ borderColor: '#f20789' }}
        >
          <div className="flex items-center space-x-3">
            <div className="text-2xl">🎯</div>
            <div>
              <h3 className="font-semibold text-gray-900">{activity?.title}</h3>
              <p className="text-sm text-gray-600">Looking for a partner to join your {activity?.estimatedDuration}-day journey</p>
            </div>
          </div>
        </motion.div>

        {/* Invitation Methods */}
        <div className="space-y-6">
          {/* Method 1: Direct Username Invitation */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <User size={20} style={{ color: '#f20789' }} />
                <span>Invite by Telegram Username</span>
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <p className="text-sm text-gray-600">
                Enter your partner's Telegram username to send them a direct invitation
              </p>
              
              <div className="border-t border-gray-200 my-4"></div>
              
              <div className="flex space-x-2">
                <div className="flex-1 relative">
                  <span className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400">@</span>
                  <Input
                    value={username}
                    onChange={(e) => setUsername(e.target.value)}
                    placeholder="username"
                    className="pl-8 border-2 focus:border-[#f20789] transition-colors duration-200 h-12"
                    onKeyPress={(e) => e.key === 'Enter' && handleUsernameInvite()}
                  />
                </div>
                <Button
                  onClick={handleUsernameInvite}
                  disabled={inviteByUsernameMutation.isPending || !username.trim()}
                  className="h-12 px-6"
                  style={{ backgroundColor: '#f20789' }}
                >
                  {inviteByUsernameMutation.isPending ? (
                    <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                  ) : (
                    <>
                      <Send size={16} className="mr-2" />
                      Send
                    </>
                  )}
                </Button>
              </div>
              
              {/* Show invite link if generated */}
              {inviteLink && (
                <div className="mt-4 p-4 bg-blue-50 border border-blue-200 rounded-lg">
                  <div className="flex items-center justify-between">
                    <div className="flex-1">
                      <h4 className="font-medium text-blue-900 mb-1">Share this invitation link:</h4>
                      <p className="text-sm text-blue-700 break-all">{inviteLink}</p>
                    </div>
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => {
                        navigator.clipboard.writeText(inviteLink);
                        toast({ title: "Link copied!" });
                      }}
                      className="ml-2"
                    >
                      <Copy size={14} />
                    </Button>
                  </div>
                  <p className="text-xs text-blue-600 mt-2">
                    Send this link to @{username} on Telegram to invite them as your accountability partner
                  </p>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Method 2: Friends & Contacts */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <Users size={20} style={{ color: '#f20789' }} />
                <span>Friends & Contacts</span>
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <p className="text-sm text-gray-600">
                Invite friends from your contact list to be your accountability partner
              </p>
              
              <div className="border-t border-gray-200 my-4"></div>
              
              <div className="space-y-3">
                {contacts.map((contact) => (
                  <div key={contact.id} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg border">
                    <div className="flex items-center space-x-3">
                      <div className="w-8 h-8 bg-gray-200 rounded-full flex items-center justify-center">
                        <User size={16} className="text-gray-600" />
                      </div>
                      <div>
                        <p className="font-medium text-gray-900">{contact.name}</p>
                        <p className="text-sm text-gray-500">@{contact.username}</p>
                      </div>
                    </div>
                    <div className="flex items-center space-x-2">
                      {contact.status === "partnered" ? (
                        <div className="flex items-center space-x-1 text-green-600">
                          <UserCheck size={16} />
                          <span className="text-xs font-medium">Partner</span>
                        </div>
                      ) : (
                        <Button
                          size="sm"
                          onClick={() => {
                            setUsername(contact.username);
                            handleUsernameInvite();
                          }}
                          className="px-3 py-1"
                          style={{ backgroundColor: '#f20789' }}
                        >
                          <Send size={14} className="mr-1" />
                          Invite
                        </Button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
              
              <Button
                variant="outline"
                className="w-full h-10 border-2 border-dashed border-gray-300 hover:border-gray-400"
                onClick={() => {
                  toast({
                    title: "Add Contact",
                    description: "Contact management feature coming soon!",
                  });
                }}
              >
                <Plus size={16} className="mr-2" />
                Add New Contact
              </Button>
            </CardContent>
          </Card>

        </div>

        

        {/* Tips */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.7 }}
          className="mt-6 p-4 bg-amber-50 border border-amber-200 rounded-xl"
        >
          <h4 className="font-semibold text-gray-900 mb-2">💡 Tips for Success</h4>
          <ul className="text-sm text-gray-600 space-y-1">
            <li>• Choose someone who shares similar goals and commitment</li>
            <li>• Partner with someone you trust and communicate well with</li>
            <li>• Set clear expectations about check-ins and support</li>
          </ul>
        </motion.div>
      </div>
    </div>
  );
}