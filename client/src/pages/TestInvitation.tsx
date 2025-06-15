import { useState } from "react";
import { motion } from "framer-motion";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Send, CheckCircle, AlertCircle } from "lucide-react";
import { useMutation } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";

export default function TestInvitation() {
  const [partnerUsername, setPartnerUsername] = useState("");
  const [invitationResult, setInvitationResult] = useState<any>(null);
  const { toast } = useToast();

  const testInviteMutation = useMutation({
    mutationFn: async (username: string) => {
      // Create a test user first
      const testUser = {
        id: `test_${Date.now()}`,
        username: "test_requester",
        fullName: "Test User",
        telegramId: `${Date.now()}`,
        userType: "student",
        focusArea: "productivity",
        hasCompletedOnboarding: true,
        consentToShare: true,
      };

      // Create test user
      await apiRequest("POST", "/api/auth/register", testUser);

      // Send invitation
      const res = await apiRequest("POST", "/api/accountability-partner/invite", {
        userId: testUser.id,
        partnerUsername: username,
        activityId: 1, // Daily Learning activity
      });
      return await res.json();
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
                  placeholder="partner_username"
                  value={partnerUsername}
                  onChange={(e) => setPartnerUsername(e.target.value)}
                  className="pl-8"
                />
              </div>
              <p className="text-xs text-gray-500 mt-1">
                They must have started your bot first (/start command)
              </p>
            </div>
            <Button 
              onClick={handleTestInvite}
              disabled={testInviteMutation.isPending}
              className="w-full"
            >
              {testInviteMutation.isPending ? "Sending..." : "Send Test Invitation"}
            </Button>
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
            <CardTitle>Expected Telegram Message</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="bg-white border p-4 rounded-lg text-sm">
              <div className="font-bold mb-2">🤝 Accountability Partner Invitation</div>
              <div className="mb-2">
                <strong>Test User</strong> (@test_requester) wants you to be their accountability partner!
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