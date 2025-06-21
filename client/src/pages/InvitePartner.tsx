import { useState } from "react";
import { motion } from "framer-motion";
import { useMutation, useQuery } from "@tanstack/react-query";
import { useLocation } from "wouter";
import { 
  ArrowLeft, 
  Copy, 
  Share, 
  Users,
  CheckCircle,
  UserPlus,
  MessageCircle
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";
import { useTelegram } from "@/hooks/use-telegram";

export default function InvitePartner() {
  const [, setLocation] = useLocation();
  const [inviteCode, setInviteCode] = useState('');
  const [isGenerating, setIsGenerating] = useState(false);
  const { toast } = useToast();
  const { user: telegramUser } = useTelegram();

  // Get current user data
  const { data: userData } = useQuery({
    queryKey: ['/api/auth/me']
  });

  const user = (userData as any)?.user || {};

  // Generate invitation code
  const generateInvite = useMutation({
    mutationFn: async () => {
      setIsGenerating(true);
      const response = await fetch('/api/partnership/invite', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          userId: user.id
        })
      });
      
      if (!response.ok) {
        throw new Error('Failed to generate invite');
      }
      
      return response.json();
    },
    onSuccess: (data) => {
      setInviteCode(data.invitationCode);
      setIsGenerating(false);
      toast({
        title: "Invite link generated!",
        description: "Share this link with your accountability partner"
      });
    },
    onError: () => {
      setIsGenerating(false);
      toast({
        title: "Error",
        description: "Failed to generate invite link",
        variant: "destructive"
      });
    }
  });

  const copyToClipboard = () => {
    const inviteUrl = `${window.location.origin}/welcome/${inviteCode}`;
    navigator.clipboard.writeText(inviteUrl);
    toast({
      title: "Copied!",
      description: "Invite link copied to clipboard"
    });
  };

  const shareVia = (platform: string) => {
    const inviteUrl = `${window.location.origin}/welcome/${inviteCode}`;
    const message = `Join me on NALI for accountability challenges! ${inviteUrl}`;
    
    if (platform === 'telegram') {
      window.open(`https://t.me/share/url?url=${encodeURIComponent(inviteUrl)}&text=${encodeURIComponent(message)}`);
    } else if (platform === 'generic') {
      if (navigator.share) {
        navigator.share({
          title: 'Join NALI',
          text: message,
          url: inviteUrl
        });
      } else {
        copyToClipboard();
      }
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="sticky top-0 z-50 bg-white border-b border-gray-200">
        <div className="flex items-center justify-between p-4">
          <div className="flex items-center space-x-3">
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setLocation('/profile')}
              className="p-2"
            >
              <ArrowLeft className="w-5 h-5" />
            </Button>
            <h1 className="text-lg font-semibold text-gray-900">Invite Partner</h1>
          </div>
        </div>
      </div>
      <div className="p-6 max-w-md mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
        >
          {/* Welcome Section */}
          <Card className="mb-6 bg-white">
            <CardHeader className="text-center">
              <div className="w-16 h-16 bg-gradient-to-r from-purple-500 to-pink-500 rounded-full flex items-center justify-center mx-auto mb-4">
                <Users className="w-8 h-8 text-white" />
              </div>
              <CardTitle className="text-xl">Find Your Partner</CardTitle>
              <p className="text-gray-600 text-sm">
                Studies show that having an accountability partner increases your success rate by 65%
              </p>
            </CardHeader>
          </Card>

          {/* Generate Invite Section */}
          {!inviteCode ? (
            <Card className="bg-white">
              <CardContent className="p-6">
                <div className="text-center space-y-4">
                  <UserPlus className="w-12 h-12 text-gray-400 mx-auto" />
                  <div>
                    <h3 className="font-semibold text-gray-900 mb-2">Create Invite Link</h3>
                    <p className="text-gray-600 text-sm mb-4">
                      Generate a special link to invite someone as your accountability partner
                    </p>
                  </div>
                  
                  <Button
                    onClick={() => generateInvite.mutate()}
                    disabled={isGenerating}
                    className="w-full text-white py-3"
                    style={{ backgroundColor: '#f20789' }}
                  >
                    {isGenerating ? 'Generating...' : 'Generate Invite Link'}
                  </Button>
                </div>
              </CardContent>
            </Card>
          ) : (
            <Card className="bg-white">
              <CardContent className="p-6">
                <div className="space-y-4">
                  <div className="text-center">
                    <CheckCircle className="w-12 h-12 text-green-500 mx-auto mb-3" />
                    <h3 className="font-semibold text-gray-900 mb-2">Invite Link Ready!</h3>
                    <p className="text-gray-600 text-sm">
                      Share this link with your accountability partner
                    </p>
                  </div>

                  <div className="space-y-3">
                    <Label>Invite Link</Label>
                    <div className="flex space-x-2">
                      <Input
                        value={`${window.location.origin}/welcome/${inviteCode}`}
                        readOnly
                        className="flex-1 bg-[#ffffff]"
                      />
                      <Button
                        onClick={copyToClipboard}
                        size="sm"
                        className="px-3 bg-gradient-to-r from-pink-500 to-purple-500 hover:from-pink-600 hover:to-purple-600 text-white border-0"
                      >
                        <Copy className="w-4 h-4" />
                      </Button>
                    </div>
                  </div>

                  <div className="space-y-2">
                    <Button
                      onClick={() => shareVia('telegram')}
                      className="w-full bg-gradient-to-r from-pink-500 to-purple-500 hover:from-pink-600 hover:to-purple-600 text-white border-0"
                    >
                      <MessageCircle className="w-4 h-4 mr-2" />
                      Share via Telegram
                    </Button>
                    
                    <Button
                      onClick={() => shareVia('generic')}
                      className="w-full bg-gradient-to-r from-pink-500 to-purple-500 hover:from-pink-600 hover:to-purple-600 text-white border-0"
                    >
                      <Share className="w-4 h-4 mr-2" />
                      Share Another Way
                    </Button>
                  </div>

                  <div className="rounded-lg p-4 mt-4 bg-[#f207891f] text-[#000000]">
                    <h4 className="font-medium text-purple-900 mb-2">What happens next?</h4>
                    <ul className="space-y-1 text-sm text-purple-800">
                      <li>• Your partner clicks the link and joins NALI</li>
                      <li>• You both get connected as accountability partners</li>
                      <li>• Start motivating each other to reach your goals!</li>
                    </ul>
                  </div>
                </div>
              </CardContent>
            </Card>
          )}
        </motion.div>
      </div>
    </div>
  );
}