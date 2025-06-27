import { useState, useEffect, useRef } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Separator } from '@/components/ui/separator';
import { 
  ArrowLeft, 
  Send, 
  MessageCircle, 
  Heart, 
  TrendingUp, 
  Trophy,
  Clock,
  Target,
  Zap,
  Star,
  User,
  CheckCircle2,
  Activity
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { useLocation } from 'wouter';
import { apiRequest } from '@/lib/queryClient';

interface PartnershipMessage {
  id: number;
  senderId: string;
  receiverId: string;
  messageType: 'text' | 'progress_share' | 'motivation' | 'milestone_celebration' | 'reminder';
  content: string;
  metadata?: any;
  isRead: boolean;
  createdAt: string;
}

interface PartnershipActivity {
  id: number;
  userId: string;
  activityType: string;
  description: string;
  metadata?: any;
  xpEarned: number;
  createdAt: string;
}

export default function PartnershipChat() {
  const [, setLocation] = useLocation();
  const [newMessage, setNewMessage] = useState('');
  const [activeTab, setActiveTab] = useState('chat');
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const queryClient = useQueryClient();

  // Fetch user info
  const { data: user } = useQuery({
    queryKey: ['/api/auth/me'],
  });

  // Fetch partnership details
  const { data: partnership } = useQuery({
    queryKey: [`/api/partnerships/details`],
    enabled: !!user?.id,
  });

  // Fetch messages
  const { data: messages = [], isLoading: messagesLoading } = useQuery({
    queryKey: [`/api/partnerships/${partnership?.id}/messages`],
    enabled: !!partnership?.id,
    refetchInterval: 5000, // Poll for new messages every 5 seconds
  });

  // Fetch partnership activities
  const { data: activities = [] } = useQuery({
    queryKey: [`/api/partnerships/${partnership?.id}/activities`],
    enabled: !!partnership?.id,
  });

  // Fetch unread count
  const { data: unreadData } = useQuery({
    queryKey: ['/api/partnerships/unread-count'],
    enabled: !!user?.id,
    refetchInterval: 10000,
  });

  // Send message mutation
  const sendMessageMutation = useMutation({
    mutationFn: async ({ content, messageType = 'text', metadata }: any) => {
      if (!partnership?.id) throw new Error('No partnership found');
      
      return apiRequest(`/api/partnerships/${partnership.id}/messages`, {
        method: 'POST',
        body: JSON.stringify({ content, messageType, metadata }),
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [`/api/partnerships/${partnership?.id}/messages`] });
      setNewMessage('');
    },
  });

  // Share progress mutation
  const shareProgressMutation = useMutation({
    mutationFn: async (progressData: any) => {
      if (!partnership?.id) throw new Error('No partnership found');
      
      return apiRequest(`/api/partnerships/${partnership.id}/share-progress`, {
        method: 'POST',
        body: JSON.stringify({ progressData }),
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [`/api/partnerships/${partnership?.id}/messages`] });
    },
  });

  // Send nudge mutation
  const sendNudgeMutation = useMutation({
    mutationFn: async (nudgeMessage: string) => {
      if (!partnership?.id) throw new Error('No partnership found');
      
      return apiRequest(`/api/partnerships/${partnership.id}/nudge`, {
        method: 'POST',
        body: JSON.stringify({ message: nudgeMessage }),
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [`/api/partnerships/${partnership?.id}/messages`] });
    },
  });

  // Auto-scroll to bottom when new messages arrive
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const handleSendMessage = () => {
    if (!newMessage.trim()) return;
    
    sendMessageMutation.mutate({
      content: newMessage,
      messageType: 'text'
    });
  };

  const handleShareProgress = () => {
    const progressData = {
      milestones: 3,
      xpEarned: 150,
      currentStreak: 7,
      timestamp: new Date().toISOString()
    };
    
    shareProgressMutation.mutate(progressData);
  };

  const handleSendNudge = (message: string) => {
    sendNudgeMutation.mutate(message);
  };

  const getMessageIcon = (messageType: string) => {
    switch (messageType) {
      case 'progress_share': return <TrendingUp className="text-blue-500" size={16} />;
      case 'motivation': return <Heart className="text-red-500" size={16} />;
      case 'milestone_celebration': return <Trophy className="text-yellow-500" size={16} />;
      case 'reminder': return <Clock className="text-orange-500" size={16} />;
      default: return <MessageCircle className="text-gray-500" size={16} />;
    }
  };

  const formatMessageTime = (timestamp: string) => {
    return new Date(timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  };

  const getPartnerName = () => {
    if (!partnership || !user) return 'Partner';
    
    const partnerId = partnership.user1Id === user.id ? partnership.user2Id : partnership.user1Id;
    return partnership.user1Id === user.id ? partnership.user2?.username || 'Partner' : partnership.user1?.username || 'Partner';
  };

  if (!partnership) {
    return (
      <div className="min-h-screen bg-white flex items-center justify-center p-6">
        <Card className="max-w-md w-full text-center">
          <CardContent className="p-6">
            <User className="mx-auto mb-4 text-gray-400" size={48} />
            <h3 className="text-lg font-semibold text-gray-900 mb-2">No Partnership Found</h3>
            <p className="text-gray-600 mb-4">
              You need an active accountability partnership to use the communication features.
            </p>
            <Button 
              onClick={() => setLocation('/partnerships')}
              className="bg-[#f20789] hover:bg-[#d1066b] text-white"
            >
              Find a Partner
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-white pb-20">
      <div className="p-6 space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <Button 
            variant="ghost" 
            size="sm"
            onClick={() => setLocation('/profile')}
          >
            <ArrowLeft size={16} className="mr-2" />
            Back
          </Button>
          <div className="text-center">
            <h1 className="text-xl font-bold text-gray-900">{getPartnerName()}</h1>
            <p className="text-sm text-gray-600">Partnership Chat</p>
          </div>
          <div className="relative">
            {unreadData?.count > 0 && (
              <Badge className="absolute -top-2 -right-2 bg-[#f20789] text-white min-w-[20px] h-5 flex items-center justify-center text-xs">
                {unreadData.count}
              </Badge>
            )}
            <MessageCircle className="text-gray-600" size={20} />
          </div>
        </div>

        {/* Partner Info Card */}
        <Card className="bg-gradient-to-r from-purple-50 to-pink-50 border-purple-200">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-3">
                <div className="w-12 h-12 bg-gradient-to-r from-purple-500 to-pink-500 rounded-full flex items-center justify-center">
                  <User className="text-white" size={20} />
                </div>
                <div>
                  <h3 className="font-semibold text-gray-900">{getPartnerName()}</h3>
                  <p className="text-sm text-gray-600">Accountability Partner</p>
                </div>
              </div>
              <div className="text-right">
                <Badge variant="outline" className="bg-green-50 text-green-700 border-green-200">
                  <CheckCircle2 size={12} className="mr-1" />
                  Active
                </Badge>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Tabs for Chat and Activities */}
        <Tabs value={activeTab} onValueChange={setActiveTab}>
          <TabsList className="grid w-full grid-cols-2 bg-white">
            <TabsTrigger 
              value="chat" 
              className="data-[state=active]:bg-[#f20789] data-[state=active]:text-white"
            >
              Chat
            </TabsTrigger>
            <TabsTrigger 
              value="activities" 
              className="data-[state=active]:bg-[#f20789] data-[state=active]:text-white"
            >
              Activities
            </TabsTrigger>
          </TabsList>

          {/* Chat Tab */}
          <TabsContent value="chat" className="space-y-4">
            {/* Quick Actions */}
            <Card>
              <CardHeader>
                <CardTitle className="text-sm font-medium text-gray-900">Quick Actions</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <div className="grid grid-cols-2 gap-3">
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={handleShareProgress}
                    disabled={shareProgressMutation.isPending}
                    className="bg-white border-blue-200 hover:bg-blue-50"
                  >
                    <TrendingUp size={14} className="mr-2" />
                    Share Progress
                  </Button>
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => handleSendNudge("You've got this! Keep pushing forward! 💪")}
                    disabled={sendNudgeMutation.isPending}
                    className="bg-white border-red-200 hover:bg-red-50"
                  >
                    <Heart size={14} className="mr-2" />
                    Send Motivation
                  </Button>
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => handleSendNudge("How's your progress going today?")}
                    disabled={sendNudgeMutation.isPending}
                    className="bg-white border-orange-200 hover:bg-orange-50"
                  >
                    <Clock size={14} className="mr-2" />
                    Check In
                  </Button>
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => handleSendNudge("🎯 Let's crush those goals together!")}
                    disabled={sendNudgeMutation.isPending}
                    className="bg-white border-green-200 hover:bg-green-50"
                  >
                    <Target size={14} className="mr-2" />
                    Goal Boost
                  </Button>
                </div>
              </CardContent>
            </Card>

            {/* Messages */}
            <Card className="h-96">
              <CardHeader>
                <CardTitle className="text-sm font-medium text-gray-900">Conversation</CardTitle>
              </CardHeader>
              <CardContent className="p-0">
                <ScrollArea className="h-80 px-4">
                  <div className="space-y-3">
                    <AnimatePresence>
                      {messages.map((message: PartnershipMessage) => (
                        <motion.div
                          key={message.id}
                          initial={{ opacity: 0, y: 20 }}
                          animate={{ opacity: 1, y: 0 }}
                          className={`flex ${message.senderId === user?.id ? 'justify-end' : 'justify-start'}`}
                        >
                          <div className={`max-w-[75%] rounded-lg p-3 ${
                            message.senderId === user?.id
                              ? 'bg-[#f20789] text-white'
                              : 'bg-gray-100 text-gray-900'
                          }`}>
                            <div className="flex items-center space-x-2 mb-1">
                              {getMessageIcon(message.messageType)}
                              <span className="text-xs opacity-75">
                                {formatMessageTime(message.createdAt)}
                              </span>
                            </div>
                            <p className="text-sm">{message.content}</p>
                            {message.metadata && (
                              <div className="mt-2 text-xs opacity-75">
                                {message.messageType === 'progress_share' && (
                                  <div className="flex space-x-2">
                                    <span>🎯 {message.metadata.milestones} milestones</span>
                                    <span>⚡ {message.metadata.xpEarned} XP</span>
                                    <span>🔥 {message.metadata.currentStreak} streak</span>
                                  </div>
                                )}
                              </div>
                            )}
                          </div>
                        </motion.div>
                      ))}
                    </AnimatePresence>
                    <div ref={messagesEndRef} />
                  </div>
                </ScrollArea>
                
                {/* Message Input */}
                <div className="p-4 border-t">
                  <div className="flex space-x-2">
                    <Input
                      value={newMessage}
                      onChange={(e) => setNewMessage(e.target.value)}
                      placeholder="Type a message..."
                      onKeyPress={(e) => e.key === 'Enter' && handleSendMessage()}
                      disabled={sendMessageMutation.isPending}
                    />
                    <Button
                      onClick={handleSendMessage}
                      disabled={!newMessage.trim() || sendMessageMutation.isPending}
                      className="bg-[#f20789] hover:bg-[#d1066b] text-white"
                    >
                      <Send size={16} />
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Activities Tab */}
          <TabsContent value="activities" className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle className="text-sm font-medium text-gray-900">Recent Partnership Activities</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {activities.length > 0 ? (
                    activities.map((activity: PartnershipActivity) => (
                      <div key={activity.id} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                        <div className="flex items-center space-x-3">
                          <Activity className="text-blue-500" size={16} />
                          <div>
                            <p className="text-sm font-medium text-gray-900">{activity.description}</p>
                            <p className="text-xs text-gray-600">
                              {new Date(activity.createdAt).toLocaleDateString()}
                            </p>
                          </div>
                        </div>
                        {activity.xpEarned > 0 && (
                          <Badge variant="outline" className="bg-yellow-50 text-yellow-700 border-yellow-200">
                            <Star size={12} className="mr-1" />
                            +{activity.xpEarned} XP
                          </Badge>
                        )}
                      </div>
                    ))
                  ) : (
                    <div className="text-center py-8">
                      <Activity className="mx-auto mb-4 text-gray-400" size={48} />
                      <h3 className="text-lg font-semibold text-gray-900 mb-2">No Activities Yet</h3>
                      <p className="text-gray-600">
                        Start interacting with your partner to see activities here.
                      </p>
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}