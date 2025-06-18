import { useState } from "react";
import { motion } from "framer-motion";
import { useQuery, useMutation } from "@tanstack/react-query";
import { useLocation } from "wouter";
import { 
  Menu, 
  CheckCircle, 
  Trophy, 
  Award, 
  BarChart3,
  Edit,
  Settings,
  LogOut,
  LogIn,
  Brain,
  User,
  Users,
  UserPlus
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useToast } from "@/hooks/use-toast";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useTelegram } from "@/hooks/use-telegram";
import BottomNavigation from "@/components/BottomNavigation";
import Timeline from "@/components/Timeline";

export default function Profile() {
  const [, setLocation] = useLocation();
  const [activeTab, setActiveTab] = useState<'experiences' | 'achievements' | 'redeem' | 'claimed'>('experiences');
  const [isEditingNickname, setIsEditingNickname] = useState(false);
  const [nickname, setNickname] = useState('');
  const { toast } = useToast();
  const { user: telegramUser } = useTelegram();
  const userId = localStorage.getItem('nali_user_id');
  const isLoggedIn = !!userId;

  const { data: userData, isLoading } = useQuery({
    queryKey: [`/api/users/${userId}`],
    enabled: !!userId,
  });

  const { data: userActivity } = useQuery({
    queryKey: [`/api/user-activities/user/demo_user_id`],
    queryFn: async () => {
      const res = await apiRequest('GET', '/api/user-activities/user/demo_user_id');
      return res.json();
    },
  });

  const authMutation = useMutation({
    mutationFn: async () => {
      await apiRequest('POST', '/api/auth/logout');
    },
    onSuccess: () => {
      localStorage.removeItem('nali_user_id');
      queryClient.clear();
      toast({
        title: "Logged out successfully",
        description: "You have been signed out of your account.",
      });
      setLocation('/');
    },
    onError: (error: any) => {
      toast({
        title: "Error",
        description: "Failed to logout. Please try again.",
        variant: "destructive",
      });
    },
  });

  const nicknameMutation = useMutation({
    mutationFn: async (newNickname: string) => {
      const response = await apiRequest('PATCH', '/api/auth/nickname', {
        nickname: newNickname
      });
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [`/api/users/${userId}`] });
      setIsEditingNickname(false);
      toast({
        title: "Nickname updated",
        description: "Your display name has been updated successfully.",
      });
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to update nickname. Please try again.",
        variant: "destructive",
      });
    },
  });

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Loading profile...</p>
        </div>
      </div>
    );
  }

  if (!isLoggedIn) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center p-6">
          <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <LogIn className="w-8 h-8 text-gray-600" />
          </div>
          <h2 className="text-xl font-semibold text-gray-900 mb-2">Sign In Required</h2>
          <p className="text-gray-600 mb-6">Please sign in to view your profile</p>
          <Button 
            onClick={() => setLocation('/auth')}
            className="bg-blue-600 hover:bg-blue-700 text-white"
          >
            Sign In
          </Button>
        </div>
        <BottomNavigation />
      </div>
    );
  }

  const user = (userData as any)?.user || {};
  
  // Prioritize nickname if set, then Telegram name, then stored name
  const displayName = user?.nickname || 
                     (telegramUser?.first_name ? `${telegramUser.first_name} ${telegramUser.last_name || ''}`.trim() : '') ||
                     user?.fullName || 
                     user?.firstName || 
                     'User';
  
  // Always use Telegram avatar if available, fallback to stored avatar
  const userAvatar = telegramUser?.photo_url || user?.profileImageUrl;
  
  // Set nickname input to current nickname when editing starts
  const handleEditNickname = () => {
    setNickname(user?.nickname || '');
    setIsEditingNickname(true);
  };
  
  const handleSaveNickname = () => {
    if (nickname.trim()) {
      nicknameMutation.mutate(nickname.trim());
    }
  };
  
  const handleCancelEdit = () => {
    setIsEditingNickname(false);
    setNickname('');
  };

  // Sample timeline data for demonstration
  const timelineEntries = [
    {
      id: '1',
      date: '2024-05-09',
      type: 'achievement' as const,
      title: 'Claimed 250 Points on offer',
      description: 'Successfully completed morning workout challenge',
      points: 250,
      status: 'completed' as const,
      category: 'Fitness'
    },
    {
      id: '2',
      date: '2024-01-26',
      type: 'achievement' as const,
      title: 'Claimed 3000 Points on offer',
      description: 'Reached monthly fitness milestone',
      points: 3000,
      status: 'completed' as const,
      category: 'Achievement'
    },
    {
      id: '3',
      date: '2024-01-20',
      type: 'milestone' as const,
      title: 'Claimed 50 Points on offer',
      description: 'Daily check-in completed',
      points: 50,
      status: 'completed' as const,
      category: 'Daily'
    },
    {
      id: '4',
      date: '2023-12-28',
      type: 'achievement' as const,
      title: 'Claimed 250 Points on offer',
      description: 'Week streak achievement unlocked',
      points: 250,
      status: 'completed' as const,
      category: 'Streak'
    }
  ];

  return (
    <div className="min-h-screen bg-gray-50 text-gray-900">
      <div className="p-4 pb-20">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex items-center justify-between mb-6"
        >
          <div className="text-left">
            <p className="text-gray-600 text-sm">9:41</p>
          </div>
          <div className="flex items-center space-x-2">
            <Button
              variant="ghost"
              size="sm"
              className="text-gray-700 p-2"
              onClick={() => setLocation('/achievements')}
            >
              <Trophy size={20} />
            </Button>
            <Button
              variant="ghost"
              size="sm"
              className="text-gray-700 p-2"
              onClick={() => setLocation('/insights')}
            >
              <Brain size={20} />
            </Button>
            <Button
              variant="ghost"
              size="sm"
              className="text-gray-700 p-2"
              onClick={() => setLocation('/wallet')}
            >
              <Settings size={20} />
            </Button>
            <Button
              variant="ghost"
              size="sm"
              className="text-gray-700 p-2"
              onClick={() => authMutation.mutate()}
              disabled={authMutation.isPending}
            >
              <LogOut size={20} />
            </Button>
          </div>
        </motion.div>

        {/* Profile Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center mb-8"
        >
          <div className="relative mb-4">
            <Avatar className="w-24 h-24 mx-auto border-4 border-blue-500">
              {userAvatar && (
                <AvatarImage src={userAvatar} alt={displayName} />
              )}
              <AvatarFallback className="bg-gradient-to-br from-blue-500 to-purple-600 text-white text-3xl font-bold">
                {displayName.charAt(0).toUpperCase()}
              </AvatarFallback>
            </Avatar>
            <div className="absolute -bottom-1 -right-1 w-8 h-8 bg-blue-500 rounded-full flex items-center justify-center">
              <CheckCircle size={16} className="text-white" />
            </div>
          </div>
          
          {/* Display Name with Edit Option */}
          <div className="mb-2">
            {!isEditingNickname ? (
              <div className="flex items-center justify-center space-x-2">
                <h1 className="text-2xl font-bold">{displayName}</h1>
                <Button
                  variant="ghost"
                  size="sm"
                  className="p-1 h-auto"
                  onClick={handleEditNickname}
                >
                  <Edit size={16} className="text-gray-500" />
                </Button>
              </div>
            ) : (
              <div className="flex items-center justify-center space-x-2 max-w-xs mx-auto">
                <Input
                  value={nickname}
                  onChange={(e) => setNickname(e.target.value)}
                  placeholder="Enter nickname"
                  className="text-center text-lg font-bold"
                  maxLength={20}
                />
                <div className="flex space-x-1">
                  <Button
                    size="sm"
                    onClick={handleSaveNickname}
                    disabled={nicknameMutation.isPending || !nickname.trim()}
                    className="h-8 px-2"
                  >
                    ✓
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={handleCancelEdit}
                    className="h-8 px-2"
                  >
                    ✕
                  </Button>
                </div>
              </div>
            )}
          </div>
          
          {/* Show Telegram username if available */}
          {(telegramUser?.username || user?.telegramUsername) && (
            <p className="text-gray-600 text-sm mb-2">
              @{telegramUser?.username || user?.telegramUsername}
            </p>
          )}
          
          {/* Show custom nickname info */}
          {user?.nickname && (
            <p className="text-gray-500 text-xs mb-2">
              Telegram: {telegramUser?.first_name ? `${telegramUser.first_name} ${telegramUser.last_name || ''}`.trim() : user?.fullName}
            </p>
          )}
          
          <div className="flex items-center justify-center space-x-8 mt-4">
            <div className="text-center">
              <p className="text-2xl font-bold">{user.level || '1'}</p>
              <p className="text-gray-600 text-sm">Level</p>
            </div>
            <div className="text-center">
              <div className="flex items-center justify-center">
                <Trophy className="w-5 h-5 text-yellow-600 mr-1" />
                <p className="text-2xl font-bold text-yellow-600">{user.naliXP || '0'}</p>
              </div>
              <p className="text-gray-600 text-sm">NALI XP</p>
            </div>
          </div>
        </motion.div>

        {/* Tab Navigation */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="mb-6"
        >
          <div className="flex bg-gray-100 rounded-lg p-1">
            {[
              { id: 'experiences', label: 'Experiences', active: activeTab === 'experiences' },
              { id: 'achievements', label: 'Achievements', active: activeTab === 'achievements' },
              { id: 'redeem', label: 'Redeem', active: activeTab === 'redeem' },
              { id: 'claimed', label: 'Claimed', active: activeTab === 'claimed' }
            ].map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id as any)}
                className={`flex-1 py-2 px-4 text-sm font-medium rounded-md transition-all ${
                  tab.active 
                    ? 'bg-white text-gray-900 shadow-sm' 
                    : 'text-gray-600 hover:text-gray-900'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </motion.div>

        {/* Experiences Section */}
        {activeTab === 'experiences' && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
            className="space-y-4 mb-6"
          >
            <div className="space-y-3">
              {/* Progress Tracking Section */}
              <div className="mb-8">
                <h3 className="text-lg font-semibold text-gray-900 mb-4">Current Progress</h3>
                
                {/* 3 Items with 2 Tasks Layout */}
                <div className="rounded-2xl p-6 text-white mb-6 relative overflow-hidden" style={{ backgroundColor: '#f20789' }}>
                  <div className="absolute top-4 right-4">
                    <div className="relative w-16 h-16">
                      <svg className="w-16 h-16 transform -rotate-90" viewBox="0 0 36 36">
                        <path
                          d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                          fill="none"
                          stroke="rgba(255,255,255,0.2)"
                          strokeWidth="2"
                        />
                        <path
                          d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                          fill="none"
                          stroke="#FFD700"
                          strokeWidth="2"
                          strokeDasharray="75, 100"
                        />
                      </svg>
                      <div className="absolute inset-0 flex items-center justify-center">
                        <span className="text-lg font-bold">75%</span>
                      </div>
                    </div>
                  </div>
                  
                  <div className="mb-4">
                    <h4 className="text-xl font-bold mb-2">Insurance Verification</h4>
                    <p className="text-purple-100 text-sm">In Progress • Step 2</p>
                  </div>
                  
                  <div className="space-y-4">
                    <div className="text-sm font-medium mb-3">3 Items • 2 Tasks</div>
                    
                    {/* Interactive Vertical Milestone Stepper */}
                    <div className="relative">
                      {/* Vertical Connection Line */}
                      <div className="absolute left-3 top-6 bottom-6 w-0.5 bg-purple-300/30"></div>
                      
                      <div className="space-y-4">
                        {/* Task 1 - Completed */}
                        <motion.div 
                          className="relative cursor-pointer group"
                          whileHover={{ scale: 1.02 }}
                          whileTap={{ scale: 0.98 }}
                          transition={{ duration: 0.2 }}
                        >
                          <div className="flex items-start space-x-4">
                            <div className="relative z-10 w-6 h-6 bg-green-500 rounded-full flex items-center justify-center flex-shrink-0 group-hover:scale-110 transition-transform duration-200">
                              <CheckCircle className="w-4 h-4 text-white" />
                            </div>
                            <div className="flex-1 pb-2">
                              <div className="flex items-center justify-between mb-1">
                                <span className="text-white font-medium group-hover:text-green-200 transition-colors">
                                  Schedule Appointment
                                </span>
                                <span className="bg-green-500/20 text-green-200 text-xs px-2 py-1 rounded-full">
                                  Completed
                                </span>
                              </div>
                              <p className="text-purple-100 text-xs leading-relaxed">
                                Set up initial consultation meeting with healthcare provider
                              </p>
                              <div className="text-xs text-green-200 mt-1 opacity-75">
                                ✓ Completed on Dec 15, 2024
                              </div>
                            </div>
                          </div>
                        </motion.div>
                        
                        {/* Task 2 - In Progress */}
                        <motion.div 
                          className="relative cursor-pointer group"
                          whileHover={{ scale: 1.02 }}
                          whileTap={{ scale: 0.98 }}
                          transition={{ duration: 0.2 }}
                        >
                          <div className="flex items-start space-x-4">
                            <div className="relative z-10 w-6 h-6 bg-yellow-500 rounded-full flex items-center justify-center flex-shrink-0 group-hover:scale-110 transition-transform duration-200">
                              <div className="w-2 h-2 bg-white rounded-full animate-pulse"></div>
                            </div>
                            <div className="flex-1 pb-2">
                              <div className="flex items-center justify-between mb-1">
                                <span className="text-white font-medium group-hover:text-yellow-200 transition-colors">
                                  Verify Insurance
                                </span>
                                <span className="bg-yellow-500/20 text-yellow-200 text-xs px-2 py-1 rounded-full">
                                  In Progress
                                </span>
                              </div>
                              <p className="text-purple-100 text-xs leading-relaxed">
                                Complete insurance verification process and submit required documents
                              </p>
                              <div className="flex items-center mt-2 space-x-2">
                                <div className="flex-1 bg-purple-300/20 rounded-full h-1.5">
                                  <div className="bg-yellow-400 h-1.5 rounded-full" style={{ width: '60%' }}></div>
                                </div>
                                <span className="text-xs text-yellow-200">60%</span>
                              </div>
                            </div>
                          </div>
                        </motion.div>
                        
                        {/* Task 3 - Pending */}
                        <motion.div 
                          className="relative cursor-pointer group"
                          whileHover={{ scale: 1.02 }}
                          whileTap={{ scale: 0.98 }}
                          transition={{ duration: 0.2 }}
                        >
                          <div className="flex items-start space-x-4">
                            <div className="relative z-10 w-6 h-6 border-2 border-purple-300 rounded-full flex items-center justify-center flex-shrink-0 group-hover:scale-110 transition-transform duration-200">
                              <div className="w-2 h-2 border border-purple-300 rounded-full"></div>
                            </div>
                            <div className="flex-1 pb-2">
                              <div className="flex items-center justify-between mb-1">
                                <span className="text-white font-medium group-hover:text-purple-200 transition-colors">
                                  Verification Complete
                                </span>
                                <span className="bg-purple-300/20 text-purple-200 text-xs px-2 py-1 rounded-full">
                                  Pending
                                </span>
                              </div>
                              <p className="text-purple-100 text-xs leading-relaxed">
                                Finalize verification process and submit all completed documents
                              </p>
                              <div className="text-xs text-purple-300 mt-1 opacity-75">
                                Estimated completion: 2-3 business days
                              </div>
                            </div>
                          </div>
                        </motion.div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Recently Completed Experiences */}
              <h3 className="text-lg font-semibold text-gray-900 mb-4">Recent Experiences</h3>
              
              <Card className="bg-white border border-gray-200 hover:shadow-md transition-shadow">
                <CardContent className="p-4">
                  <div className="flex items-center space-x-4">
                    <div className="w-12 h-12 bg-green-100 rounded-full flex items-center justify-center">
                      <CheckCircle className="w-6 h-6 text-green-600" />
                    </div>
                    <div className="flex-1">
                      <h4 className="font-semibold text-gray-900">Morning Workout Challenge</h4>
                      <p className="text-gray-600 text-sm">Completed 7-day fitness routine</p>
                      <p className="text-gray-500 text-xs mt-1">Completed 2 days ago</p>
                    </div>
                    <div className="text-right">
                      <div className="flex items-center text-yellow-600">
                        <Trophy className="w-4 h-4 mr-1" />
                        <span className="text-sm font-medium">+50 XP</span>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card className="bg-white border border-gray-200 hover:shadow-md transition-shadow">
                <CardContent className="p-4">
                  <div className="flex items-center space-x-4">
                    <div className="w-12 h-12 bg-blue-100 rounded-full flex items-center justify-center">
                      <CheckCircle className="w-6 h-6 text-blue-600" />
                    </div>
                    <div className="flex-1">
                      <h4 className="font-semibold text-gray-900">Mindfulness Practice</h4>
                      <p className="text-gray-600 text-sm">21-day meditation journey</p>
                      <p className="text-gray-500 text-xs mt-1">Completed 1 week ago</p>
                    </div>
                    <div className="text-right">
                      <div className="flex items-center text-yellow-600">
                        <Trophy className="w-4 h-4 mr-1" />
                        <span className="text-sm font-medium">+75 XP</span>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card className="bg-white border border-gray-200 hover:shadow-md transition-shadow">
                <CardContent className="p-4">
                  <div className="flex items-center space-x-4">
                    <div className="w-12 h-12 bg-purple-100 rounded-full flex items-center justify-center">
                      <CheckCircle className="w-6 h-6 text-purple-600" />
                    </div>
                    <div className="flex-1">
                      <h4 className="font-semibold text-gray-900">Learning Sprint</h4>
                      <p className="text-gray-600 text-sm">JavaScript fundamentals course</p>
                      <p className="text-gray-500 text-xs mt-1">Completed 2 weeks ago</p>
                    </div>
                    <div className="text-right">
                      <div className="flex items-center text-yellow-600">
                        <Trophy className="w-4 h-4 mr-1" />
                        <span className="text-sm font-medium">+100 XP</span>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card className="bg-white border border-gray-200 hover:shadow-md transition-shadow">
                <CardContent className="p-4">
                  <div className="flex items-center space-x-4">
                    <div className="w-12 h-12 bg-orange-100 rounded-full flex items-center justify-center">
                      <CheckCircle className="w-6 h-6 text-orange-600" />
                    </div>
                    <div className="flex-1">
                      <h4 className="font-semibold text-gray-900">Productivity Reset</h4>
                      <p className="text-gray-600 text-sm">Digital detox and focus training</p>
                      <p className="text-gray-500 text-xs mt-1">Completed 3 weeks ago</p>
                    </div>
                    <div className="text-right">
                      <div className="flex items-center text-yellow-600">
                        <Trophy className="w-4 h-4 mr-1" />
                        <span className="text-sm font-medium">+60 XP</span>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Accountability Partner Section */}
            <Card className="bg-white border border-gray-200 hover:shadow-md transition-shadow mt-6">
              <CardContent className="p-6">
                <div className="flex items-center space-x-4 mb-4">
                  <div className="w-12 h-12 bg-gradient-to-r from-purple-500 to-pink-500 rounded-full flex items-center justify-center">
                    <Users className="w-6 h-6 text-white" />
                  </div>
                  <div className="flex-1">
                    <h4 className="font-semibold text-gray-900">Accountability Partner</h4>
                    <p className="text-gray-600 text-sm">Stay motivated together</p>
                  </div>
                </div>
                
                <div className="space-y-3">
                  <Button 
                    className="w-full text-white py-3 rounded-lg"
                    style={{ backgroundColor: '#f20789' }}
                    onClick={() => setLocation('/invite-partner')}
                  >
                    <UserPlus className="w-4 h-4 mr-2" />
                    Invite Partner
                  </Button>
                  
                  <div className="text-center">
                    <p className="text-gray-500 text-xs">
                      Partner up with a friend to boost your success rate by 65%
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Button 
              className="w-full bg-blue-600 hover:bg-blue-700 text-white py-3 rounded-lg mt-6"
              onClick={() => setLocation('/activity-selection')}
            >
              + Start New Experience
            </Button>
          </motion.div>
        )}

        {/* Timeline Section for Claimed tab */}
        {activeTab === 'claimed' && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
          >
            <Timeline 
              entries={timelineEntries} 
              userXP={user.naliXP || 0} 
              userLevel={user.level || 1} 
            />
          </motion.div>
        )}

        {/* Placeholder content for other tabs */}
        {(activeTab === 'achievements' || activeTab === 'redeem') && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
            className="text-center py-12"
          >
            <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
              {activeTab === 'achievements' ? (
                <Award className="w-8 h-8 text-gray-600" />
              ) : (
                <BarChart3 className="w-8 h-8 text-gray-600" />
              )}
            </div>
            <h3 className="text-lg font-medium text-gray-700 mb-2">
              {activeTab === 'achievements' ? 'Achievements' : 'Redeem Points'}
            </h3>
            <p className="text-gray-500">
              {activeTab === 'achievements' 
                ? 'Your earned achievements will appear here' 
                : 'Redeem your NALI points for rewards'
              }
            </p>
          </motion.div>
        )}
      </div>
      <BottomNavigation />
    </div>
  );
}