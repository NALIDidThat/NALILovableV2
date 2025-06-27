import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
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
  AlertCircle
} from 'lucide-react';
import { motion } from 'framer-motion';
import { useLocation } from 'wouter';

export default function PartnershipChat() {
  const [, setLocation] = useLocation();
  const [activeTab, setActiveTab] = useState('overview');
  
  const userId = localStorage.getItem('nali_user_id');

  // Fetch partnership details
  const { data: partnership } = useQuery({
    queryKey: [`/api/partnerships/${userId}`],
    enabled: !!userId,
  });

  const getPartnerName = () => {
    if (!partnership) return 'Partner';
    const partner = (partnership as any)?.partner;
    return partner?.fullName || partner?.username || 'Partner';
  };

  const partner = partnership ? (partnership as any)?.partner : null;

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
            <h1 className="text-xl font-bold text-gray-900">Partnership Communication</h1>
            <p className="text-sm text-gray-600">Stay connected with your accountability partner</p>
          </div>
          <div className="w-8"></div>
        </div>

        {/* Partnership Status */}
        {partnership ? (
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
        ) : (
          <Card className="bg-gradient-to-r from-gray-50 to-gray-100 border-gray-200">
            <CardContent className="p-6 text-center">
              <AlertCircle className="mx-auto mb-4 text-gray-400" size={48} />
              <h3 className="text-lg font-semibold text-gray-900 mb-2">No Active Partnership</h3>
              <p className="text-gray-600 mb-4">
                Connect with an accountability partner to access communication features.
              </p>
              <Button 
                onClick={() => setLocation('/invite-partner')}
                className="bg-[#f20789] hover:bg-[#d1066b] text-white"
              >
                Find a Partner
              </Button>
            </CardContent>
          </Card>
        )}

        {/* Communication Features Preview */}
        <Tabs value={activeTab} onValueChange={setActiveTab}>
          <TabsList className="grid w-full grid-cols-3 bg-white">
            <TabsTrigger 
              value="overview" 
              className="data-[state=active]:bg-[#f20789] data-[state=active]:text-white"
            >
              Overview
            </TabsTrigger>
            <TabsTrigger 
              value="features" 
              className="data-[state=active]:bg-[#f20789] data-[state=active]:text-white"
            >
              Features
            </TabsTrigger>
            <TabsTrigger 
              value="coming-soon" 
              className="data-[state=active]:bg-[#f20789] data-[state=active]:text-white"
            >
              Future
            </TabsTrigger>
          </TabsList>

          {/* Overview Tab */}
          <TabsContent value="overview" className="space-y-4">
            <Card className="rounded-lg border text-card-foreground shadow-sm bg-[#ffffff]">
              <CardHeader>
                <CardTitle className="text-lg font-semibold text-gray-900">Partnership Communication</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div className="text-center p-4 bg-white rounded-lg border border-blue-200">
                    <MessageCircle className="mx-auto mb-2 text-blue-600" size={32} />
                    <h4 className="font-medium text-gray-900">Real-time Chat</h4>
                    <p className="text-sm text-gray-600">Direct messaging with your partner</p>
                  </div>
                  <div className="text-center p-4 bg-white rounded-lg border border-green-200">
                    <TrendingUp className="mx-auto mb-2 text-green-600" size={32} />
                    <h4 className="font-medium text-gray-900">Progress Sharing</h4>
                    <p className="text-sm text-gray-600">Share milestones and achievements</p>
                  </div>
                  <div className="text-center p-4 bg-white rounded-lg border border-purple-200">
                    <Heart className="mx-auto mb-2 text-purple-600" size={32} />
                    <h4 className="font-medium text-gray-900">Motivation</h4>
                    <p className="text-sm text-gray-600">Send encouraging messages</p>
                  </div>
                  <div className="text-center p-4 bg-white rounded-lg border border-orange-200">
                    <Trophy className="mx-auto mb-2 text-orange-600" size={32} />
                    <h4 className="font-medium text-gray-900">Celebrations</h4>
                    <p className="text-sm text-gray-600">Celebrate wins together</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Features Tab */}
          <TabsContent value="features" className="space-y-4">
            <Card className="rounded-lg border text-card-foreground shadow-sm bg-[#ffffff]">
              <CardHeader>
                <CardTitle className="text-sm font-medium text-gray-900">Available Actions</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <div className="grid grid-cols-2 gap-3">
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => setLocation('/partnership-dashboard')}
                    className="bg-white border-blue-200 hover:bg-blue-50"
                  >
                    <TrendingUp size={14} className="mr-2" />
                    Partnership Dashboard
                  </Button>
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => setLocation('/partner-profile')}
                    className="bg-white border-purple-200 hover:bg-purple-50"
                  >
                    <User size={14} className="mr-2" />
                    Partner Profile
                  </Button>
                </div>
                {partnership && (
                  <div className="pt-3 border-t">
                    <h4 className="text-sm font-medium text-gray-900 mb-2">Quick Actions</h4>
                    <div className="grid grid-cols-2 gap-3">
                      <Button
                        size="sm"
                        variant="outline"
                        className="bg-white border-red-200 hover:bg-red-50"
                        onClick={() => alert('Motivational message sent!')}
                      >
                        <Heart size={14} className="mr-2" />
                        Send Motivation
                      </Button>
                      <Button
                        size="sm"
                        variant="outline"
                        className="bg-white border-orange-200 hover:bg-orange-50"
                        onClick={() => alert('Check-in message sent!')}
                      >
                        <Clock size={14} className="mr-2" />
                        Check In
                      </Button>
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          {/* Coming Soon Tab */}
          <TabsContent value="coming-soon" className="space-y-4">
            <Card className="rounded-lg border text-card-foreground shadow-sm bg-[#ffffff]">
              <CardHeader>
                <CardTitle className="text-sm font-medium text-gray-900">Upcoming Features</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <motion.div 
                    className="p-4 bg-white rounded-lg border border-blue-200"
                    whileHover={{ scale: 1.02 }}
                    transition={{ duration: 0.2 }}
                  >
                    <div className="flex items-center space-x-3">
                      <div className="w-10 h-10 bg-blue-500 rounded-full flex items-center justify-center">
                        <MessageCircle className="text-white" size={20} />
                      </div>
                      <div>
                        <h4 className="font-semibold text-gray-900">Real-time Messaging</h4>
                        <p className="text-sm text-gray-600">In-app chat with read receipts and typing indicators</p>
                      </div>
                    </div>
                  </motion.div>
                  
                  <motion.div 
                    className="p-4 bg-white rounded-lg border border-green-200"
                    whileHover={{ scale: 1.02 }}
                    transition={{ duration: 0.2 }}
                  >
                    <div className="flex items-center space-x-3">
                      <div className="w-10 h-10 bg-green-500 rounded-full flex items-center justify-center">
                        <Activity className="text-white" size={20} />
                      </div>
                      <div>
                        <h4 className="font-semibold text-gray-900">Activity Feeds</h4>
                        <p className="text-sm text-gray-600">Shared timeline of partner progress and milestones</p>
                      </div>
                    </div>
                  </motion.div>
                  
                  <motion.div 
                    className="p-4 bg-white rounded-lg border border-purple-200"
                    whileHover={{ scale: 1.02 }}
                    transition={{ duration: 0.2 }}
                  >
                    <div className="flex items-center space-x-3">
                      <div className="w-10 h-10 bg-purple-500 rounded-full flex items-center justify-center">
                        <Target className="text-white" size={20} />
                      </div>
                      <div>
                        <h4 className="font-semibold text-gray-900">Challenge Collaborations</h4>
                        <p className="text-sm text-gray-600">Work together on shared goals and challenges</p>
                      </div>
                    </div>
                  </motion.div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}