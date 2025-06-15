import { useState } from "react";
import { motion } from "framer-motion";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Send, CheckCircle, AlertCircle, ExternalLink } from "lucide-react";
import { useMutation, useQuery } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";

export default function TestInvitation() {
  const [partnerUsername, setPartnerUsername] = useState("");
  const [invitationResult, setInvitationResult] = useState<any>(null);
  const { toast } = useToast();

  const { data: botInfo } = useQuery({
    queryKey: ["/api/telegram/bot-info"],
  });

  const generateLinkMutation = useMutation({
    mutationFn: async (userId: string) => {
      const res = await apiRequest("POST", "/api/accountability-partner/generate-link", {
        userId,
        activityId: 1
      });
      return await res.json();
    },
    onSuccess: (data) => {
      setInvitationResult(data);
      toast({
        title: "Invitation Link Generated",
        description: "Share this link with your accountability partner",
      });
    },
    onError: (error) => {
      toast({
        title: "Error",
        description: "Failed to generate invitation link",
        variant: "destructive",
      });
    },
  });

  const testInviteMutation = useMutation({
    mutationFn: async (username: string) => {
      // Generate unique test user data
      const timestamp = Date.now();
      const randomId = Math.floor(Math.random() * 10000);
      const testUser = {
        id: `test_${timestamp}_${randomId}`,
        username: `test_user_${timestamp}`,
        fullName: "Test Requester",
        telegramId: `${timestamp}`,
        userType: "student",
        focusArea: "productivity",
        hasCompletedOnboarding: true,
        consentToShare: true,
      };

      try {
        // Create test user
        await apiRequest("POST", "/api/auth/register", testUser);

        // Send invitation
        const res = await apiRequest("POST", "/api/accountability-partner/invite", {
          userId: testUser.id,
          partnerUsername: username,
          activityId: 1, // Daily Learning activity
        });
        return await res.json();
      } catch (error) {
        // If user creation fails, try using existing test user
        const res = await apiRequest("POST", "/api/accountability-partner/invite", {
          userId: testUser.id,
          partnerUsername: username,
          activityId: 1,
        });
        return await res.json();
      }
    },
    onSuccess: (data) => {
      setInvitationResult(data);
      if (data.success) {
        toast({
          title: "Test Invitation Sent!",
          description: "Check the partner's Telegram for the invitation message with buttons.",
        });
      } else {
        toast({
          title: "Invitation Failed",
          description: data.error,
          variant: "destructive",
        });
      }
    },
    onError: (error: any) => {
      toast({
        title: "Error",
        description: error.message || "Failed to send test invitation",
        variant: "destructive",
      });
    },
  });

  const handleTestInvite = () => {
    if (!partnerUsername.trim()) {
      toast({
        title: "Error",
        description: "Please enter a Telegram username to test",
        variant: "destructive",
      });
      return;
    }
    testInviteMutation.mutate(partnerUsername.replace('@', ''));
  };

  const handleGenerateLink = () => {
    // Generate a test user for link generation
    const timestamp = Date.now();
    const testUserId = `test_link_${timestamp}`;
    generateLinkMutation.mutate(testUserId);
  };

  return (
    <div className="p-6 min-h-screen bg-gray-50">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="max-w-2xl mx-auto"
      >
        <div className="text-center mb-8">
          <Send className="mx-auto mb-4 text-primary" size={48} />
          <h1 className="text-3xl font-bold text-gray-900 mb-2">Test Invitation Flow</h1>
          <p className="text-gray-600">Send a real Telegram invitation with interactive buttons</p>
        </div>

        <Card className="mb-6">
          <CardHeader>
            <CardTitle>Send Test Invitation</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <Label htmlFor="username">Partner's Telegram Username</Label>
              <div className="relative">
                <span className="absolute left-3 top-3 text-gray-500">@</span>
                <Input
                  id="username"
                  placeholder="your_telegram_username"
                  value={partnerUsername}
                  onChange={(e) => setPartnerUsername(e.target.value)}
                  className="pl-8"
                />
              </div>
              <div className="mt-2 p-3 bg-blue-50 rounded-lg">
                <p className="text-xs text-blue-700 font-medium mb-1">To test with your own account:</p>
                <ol className="text-xs text-blue-600 space-y-1">
                  <li>1. Find your bot on Telegram</li>
                  <li>2. Send /start to your bot</li>
                  <li>3. Enter your own username above</li>
                  <li>4. You'll receive the invitation message with buttons</li>
                </ol>
              </div>
            </div>
            <div className="space-y-3">
              <Button 
                onClick={handleTestInvite}
                disabled={testInviteMutation.isPending}
                className="w-full"
              >
                {testInviteMutation.isPending ? "Sending..." : "Send Test Invitation"}
              </Button>
              
              <div className="text-center text-gray-500 text-sm">or</div>
              
              <Button 
                onClick={handleGenerateLink}
                disabled={generateLinkMutation.isPending}
                variant="outline"
                className="w-full"
              >
                {generateLinkMutation.isPending ? "Generating..." : "Generate Invitation Link"}
              </Button>
              <p className="text-xs text-gray-500 text-center">
                Link approach bypasses username lookup issues
              </p>
            </div>
          </CardContent>
        </Card>

        {invitationResult && (
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                {invitationResult.success ? (
                  <CheckCircle className="text-green-500" size={20} />
                ) : (
                  <AlertCircle className="text-red-500" size={20} />
                )}
                Invitation Result
              </CardTitle>
            </CardHeader>
            <CardContent>
              {invitationResult.success ? (
                <div className="space-y-3">
                  <p className="text-green-700 font-medium">✅ Invitation sent successfully!</p>
                  <div className="bg-green-50 p-4 rounded-lg">
                    <h4 className="font-semibold mb-2">What happens next:</h4>
                    <ul className="text-sm space-y-1">
                      <li>• Partner receives a Telegram message with invitation details</li>
                      <li>• They can click "Accept" or "Decline" buttons directly in Telegram</li>
                      <li>• Both users get notified of the response</li>
                      <li>• If accepted, they become accountability partners</li>
                    </ul>
                  </div>
                </div>
              ) : (
                <div className="space-y-3">
                  <p className="text-red-700 font-medium">❌ Invitation failed</p>
                  <div className="bg-red-50 p-4 rounded-lg">
                    <h4 className="font-semibold mb-2">Error:</h4>
                    <p className="text-sm text-red-700">{invitationResult.error}</p>
                  </div>
                  <div className="bg-blue-50 p-4 rounded-lg">
                    <h4 className="font-semibold mb-2">To fix this:</h4>
                    <ol className="text-sm space-y-1">
                      <li>1. Ask the partner to find your bot on Telegram</li>
                      <li>2. They should send /start to your bot</li>
                      <li>3. Then try sending the invitation again</li>
                    </ol>
                  </div>
                </div>
              )}
            </CardContent>
          </Card>
        )}

        <Card className="mt-6">
          <CardHeader>
            <CardTitle>How to Find Your Bot</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div className="bg-blue-50 p-4 rounded-lg">
                <h4 className="font-semibold text-blue-800 mb-2">Quick Test Steps:</h4>
                <ol className="list-decimal list-inside space-y-1 text-sm text-blue-700">
                  <li>Open Telegram and search for your bot</li>
                  <li>Send the command: /start</li>
                  <li>Return here and enter your Telegram username</li>
                  <li>Click "Send Test Invitation"</li>
                  <li>Check Telegram for the invitation message with buttons</li>
                </ol>
              </div>
              
              <div className="bg-gray-50 p-4 rounded-lg">
                <h4 className="font-semibold mb-2">Bot Information</h4>
                {botInfo ? (
                  <div className="space-y-2">
                    <div className="bg-white p-2 rounded border">
                      <div className="text-sm">
                        <strong>Bot:</strong> {(botInfo as any).botName} (@{(botInfo as any).botUsername})
                      </div>
                      <div className="text-xs text-gray-500">
                        Status: {(botInfo as any).hasToken ? "✓ Active" : "❌ Not configured"}
                      </div>
                    </div>
                    {(botInfo as any).hasToken && (
                      <a 
                        href={(botInfo as any).botUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 text-blue-600 hover:text-blue-800 text-sm"
                      >
                        Open Bot in Telegram <ExternalLink size={12} />
                      </a>
                    )}
                  </div>
                ) : (
                  <div className="bg-white p-2 rounded border text-center text-sm text-gray-500">
                    Loading bot information...
                  </div>
                )}
                <p className="text-xs text-gray-500 mt-2">Contact @BotFather on Telegram to create a bot if needed</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="mt-6">
          <CardHeader>
            <CardTitle>Expected Telegram Message</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="bg-white border p-4 rounded-lg text-sm">
              <div className="font-bold mb-2">🤝 Accountability Partner Invitation</div>
              <div className="mb-2">
                <strong>Test Requester</strong> wants you to be their accountability partner!
              </div>
              <div className="mb-2">
                <strong>Activity:</strong> Daily Learning
              </div>
              <div className="mb-3">
                As accountability partners, you'll:<br/>
                • Receive updates on each other's progress<br/>
                • Celebrate milestones together<br/>
                • Support each other's journey
              </div>
              <div className="mb-2">What would you like to do?</div>
              <div className="flex gap-2">
                <span className="bg-green-100 px-3 py-1 rounded text-green-700">✅ Accept</span>
                <span className="bg-red-100 px-3 py-1 rounded text-red-700">❌ Decline</span>
              </div>
            </div>
          </CardContent>
        </Card>
      </motion.div>
    </div>
  );
}