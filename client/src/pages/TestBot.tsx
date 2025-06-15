import { useState } from "react";
import { motion } from "framer-motion";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Bot, Send, Settings } from "lucide-react";
import { useMutation } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";

export default function TestBot() {
  const [webhookUrl, setWebhookUrl] = useState("");
  const [testUsername, setTestUsername] = useState("");
  const { toast } = useToast();

  const setWebhookMutation = useMutation({
    mutationFn: async (url: string) => {
      const res = await apiRequest("POST", "/api/telegram/set-webhook", { webhookUrl: url });
      return await res.json();
    },
    onSuccess: (data) => {
      toast({
        title: "Webhook Set",
        description: `Webhook configured: ${data.ok ? 'Success' : 'Failed'}`,
      });
    },
    onError: (error: any) => {
      toast({
        title: "Error",
        description: error.message || "Failed to set webhook",
        variant: "destructive",
      });
    },
  });

  const testInviteMutation = useMutation({
    mutationFn: async (username: string) => {
      const res = await apiRequest("POST", "/api/accountability-partner/invite", {
        userId: "test_user_123",
        partnerUsername: username,
        activityId: 1,
      });
      return await res.json();
    },
    onSuccess: (data) => {
      toast({
        title: data.success ? "Invitation Sent" : "Invitation Failed",
        description: data.success ? data.message : data.error,
        variant: data.success ? "default" : "destructive",
      });
    },
    onError: (error: any) => {
      toast({
        title: "Error",
        description: error.message || "Failed to send invitation",
        variant: "destructive",
      });
    },
  });

  const handleSetWebhook = () => {
    if (!webhookUrl) {
      toast({
        title: "Error",
        description: "Please enter a webhook URL",
        variant: "destructive",
      });
      return;
    }
    setWebhookMutation.mutate(webhookUrl);
  };

  const handleTestInvite = () => {
    if (!testUsername) {
      toast({
        title: "Error",
        description: "Please enter a username to test",
        variant: "destructive",
      });
      return;
    }
    testInviteMutation.mutate(testUsername);
  };

  return (
    <div className="p-6 min-h-screen bg-gray-50">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="max-w-2xl mx-auto"
      >
        <div className="text-center mb-8">
          <Bot className="mx-auto mb-4 text-primary" size={48} />
          <h1 className="text-3xl font-bold text-gray-900 mb-2">Telegram Bot Testing</h1>
          <p className="text-gray-600">Test the accountability partner invitation system</p>
        </div>

        <div className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Settings size={20} />
                Set Webhook
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <Label htmlFor="webhook">Webhook URL</Label>
                <Input
                  id="webhook"
                  placeholder="https://your-domain.replit.app/api/telegram/webhook"
                  value={webhookUrl}
                  onChange={(e) => setWebhookUrl(e.target.value)}
                />
              </div>
              <Button 
                onClick={handleSetWebhook}
                disabled={setWebhookMutation.isPending}
                className="w-full"
              >
                {setWebhookMutation.isPending ? "Setting..." : "Set Webhook"}
              </Button>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Send size={20} />
                Test Invitation
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <Label htmlFor="username">Test Username</Label>
                <Input
                  id="username"
                  placeholder="telegram_username"
                  value={testUsername}
                  onChange={(e) => setTestUsername(e.target.value)}
                />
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

          <Card>
            <CardHeader>
              <CardTitle>Bot Setup Instructions</CardTitle>
            </CardHeader>
            <CardContent>
              <ol className="list-decimal list-inside space-y-2 text-sm text-gray-600">
                <li>Make sure your TELEGRAM_BOT_TOKEN is configured</li>
                <li>Set the webhook URL to your Replit domain + /api/telegram/webhook</li>
                <li>Test users must start your bot first by messaging /start</li>
                <li>Invitations will be sent with accept/decline buttons</li>
                <li>Check the webhook endpoint at /api/telegram/webhook for incoming updates</li>
              </ol>
            </CardContent>
          </Card>
        </div>
      </motion.div>
    </div>
  );
}