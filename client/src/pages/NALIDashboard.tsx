import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useQuery } from "@tanstack/react-query";
import { useLocation } from "wouter";
import { 
  Home, TrendingUp, Users, User, Calendar, Target, CheckCircle, Clock, Plus, ArrowRight, 
  Zap, Trophy, Star, School, Building, Users2, LibraryBig, MapPin, ChevronRight, Filter, Search 
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import PersonalizedInsights from "@/components/PersonalizedInsights";

// Activity icon mapping
const getActivityIcon = (title: string) => {
  if (title.toLowerCase().includes('digital') || title.toLowerCase().includes('tech')) {
    return <School className="h-5 w-5" />;
  }
  if (title.toLowerCase().includes('business') || title.toLowerCase().includes('work')) {
    return <Building className="h-5 w-5" />;
  }
  if (title.toLowerCase().includes('community') || title.toLowerCase().includes('garden')) {
    return <Users2 className="h-5 w-5" />;
  }
  return <Target className="h-5 w-5" />;
};

const getActivityColor = (focusArea: string) => {
  switch (focusArea?.toLowerCase()) {
    case 'education':
      return "bg-blue-100 text-blue-600";
    case 'business':
      return "bg-green-100 text-green-600";
    case 'health':
      return "bg-red-100 text-red-600";
    case 'productivity':
      return "bg-purple-100 text-purple-600";
    default:
      return "bg-amber-100 text-amber-600";
  }
};

export default function NALIDashboard() {
  const [, setLocation] = useLocation();
  const [activeTab, setActiveTab] = useState("overview");
  const [selectedExperience, setSelectedExperience] = useState<number | null>(null);
  const userId = localStorage.getItem('nali_user_id');

  const { data: userData } = useQuery({
    queryKey: [`/api/users/${userId}`],
    enabled: !!userId,
  });

  const { data: userActivity } = useQuery({
    queryKey: [`/api/user-activity/user/${userId}`],
    enabled: !!userId,
  });

  const { data: partnershipData } = useQuery({
    queryKey: [`/api/partnerships/user/${userId}`],
    enabled: !!userId,
  });

  const { data: activitiesData } = useQuery({
    queryKey: ['/api/activities'],
    enabled: !!userId,
  });

  // Initialize Telegram WebApp
  useEffect(() => {
    if (typeof window !== "undefined" && window.Telegram && window.Telegram.WebApp) {
      const tg = window.Telegram.WebApp;
      tg.expand();
    }
  }, []);

  const user = (userData as any)?.user || {};
  const activity = (userActivity as any)?.activity || {};
  const milestones = (userActivity as any)?.milestones || [];
  const completions = (userActivity as any)?.completions || [];
  const partnership = (partnershipData as any)?.partner;
  const activities = (activitiesData as any)?.activities || [];

  const totalMilestones = milestones.length;
  const completedMilestones = completions.length;
  
  // Calculate real XP based on completions
  const userXP = completedMilestones * 50; // 50 XP per completed milestone
  const userLevel = Math.floor(userXP / 200) + 1; // Level up every 200 XP
  const nextLevelXP = userLevel * 200;
  const currentLevelProgress = userXP % 200;

  // Check if user needs comprehensive onboarding
  const needsOnboarding = !user.onboardingComplete || !user.username;
  
  // Show enhanced onboarding if user hasn't completed setup
  if (needsOnboarding && userId) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-pink-50 to-purple-50 flex items-center justify-center p-4">
        <Card className="w-full max-w-md shadow-lg">
          <CardContent className="p-8 text-center">
            <div className="w-20 h-20 bg-[#FF0099] rounded-full flex items-center justify-center mx-auto mb-6">
              <Zap className="h-10 w-10 text-white" />
            </div>
            <h1 className="text-3xl font-bold text-gray-900 mb-2">Welcome to NALI</h1>
            <p className="text-gray-600 mb-6">
              Let's personalize your learning journey with insights tailored just for you.
            </p>
            <Button 
              onClick={() => setLocation('/onboarding')}
              className="w-full bg-[#FF0099] hover:bg-[#FF0099]/90 h-12"
            >
              Start Personalized Setup
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  const handleActivityClick = (id: number) => {
    setSelectedExperience(selectedExperience === id ? null : id);
    
    if (typeof window !== "undefined" && window.Telegram && window.Telegram.WebApp) {
      window.Telegram.WebApp.HapticFeedback.impactOccurred("medium");
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-md mx-auto pb-20">
        {/* NALI Header */}
        <div className="bg-[#FF0099] text-white p-4 rounded-b-3xl shadow-md">
          <div className="flex justify-between items-center">
            <div>
              <h1 className="text-2xl font-bold">NALI XP</h1>
              <p className="text-sm opacity-90">Welcome back, {user.fullName || user.username || 'Student'}!</p>
            </div>
            <div className="bg-white/20 px-3 py-1.5 rounded-full flex items-center">
              <Zap className="h-4 w-4 mr-1" />
              <span className="font-medium">{userXP} XP</span>
            </div>
          </div>

          <div className="mt-4">
            <div className="flex justify-between text-sm mb-1">
              <span>Level {userLevel}</span>
              <span>{currentLevelProgress}/{nextLevelXP} XP to Level {userLevel + 1}</span>
            </div>
            <div className="h-2 bg-white/20 rounded-full overflow-hidden">
              <div 
                className="h-full bg-white rounded-full transition-all duration-300" 
                style={{ width: `${(currentLevelProgress / nextLevelXP) * 100}%` }}
              />
            </div>
          </div>
        </div>

        {/* Navigation Tabs */}
        <div className="border-b border-gray-200 flex overflow-x-auto bg-white">
          {[
            { id: "overview", label: "Overview" },
            { id: "insights", label: "Insights" },
            { id: "experiences", label: "Experiences" },
            { id: "accountability", label: "Partners" }
          ].map((tab) => (
            <button
              key={tab.id}
              className={`px-4 py-3 text-sm whitespace-nowrap ${
                activeTab === tab.id 
                  ? "border-b-2 border-[#FF0099] text-[#FF0099] font-medium" 
                  : "text-gray-600 hover:text-gray-900"
              }`}
              onClick={() => setActiveTab(tab.id)}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* Content */}
        <div className="p-4">
          {activeTab === "overview" && (
            <div className="space-y-6">
              {/* Current Milestones */}
              {milestones.length > 0 && (
                <div>
                  <h2 className="text-lg font-medium mb-3 text-gray-900">Today's Goals</h2>
                  <Card className="shadow-sm">
                    <CardContent className="p-4 space-y-4">
                      {milestones.slice(0, 3).map((milestone: any, index: number) => {
                        const isCompleted = completions.some((completion: any) => completion.milestoneId === milestone.id);
                        return (
                          <div key={milestone.id} className="flex items-center justify-between">
                            <div className="flex items-center">
                              <div className={`p-2 rounded-lg mr-3 ${isCompleted ? 'bg-green-100' : 'bg-blue-100'}`}>
                                {isCompleted ? (
                                  <CheckCircle className="h-5 w-5 text-green-600" />
                                ) : (
                                  <Target className="h-5 w-5 text-blue-600" />
                                )}
                              </div>
                              <div>
                                <h3 className="font-medium text-gray-900">{milestone.title}</h3>
                                <p className="text-sm text-gray-500">{milestone.description}</p>
                              </div>
                            </div>
                            <Badge className={isCompleted ? "bg-green-100 text-green-700" : "bg-[#FF0099] hover:bg-[#FF0099]/90"}>
                              {isCompleted ? "Completed" : "+50 XP"}
                            </Badge>
                          </div>
                        );
                      })}
                    </CardContent>
                  </Card>
                </div>
              )}

              {/* Current Progress */}
              {activity.title ? (
                <div>
                  <h2 className="text-lg font-medium mb-3 text-gray-900">Your Progress</h2>
                  <Card 
                    className="shadow-sm cursor-pointer hover:shadow-md transition-shadow"
                    onClick={() => setLocation('/dashboard')}
                  >
                    <CardContent className="p-4">
                      <div className="flex justify-between items-center mb-2">
                        <h3 className="font-medium text-gray-900">{activity.title}</h3>
                        <div className="flex items-center space-x-2">
                          <span className="text-sm text-gray-500">
                            {completedMilestones}/{totalMilestones} completed
                          </span>
                          <ChevronRight size={16} className="text-gray-400" />
                        </div>
                      </div>
                      <Progress 
                        value={totalMilestones > 0 ? (completedMilestones / totalMilestones) * 100 : 0} 
                        className="h-2 mb-2" 
                      />
                      <p className="text-sm text-gray-600">{activity.description}</p>
                      <p className="text-xs text-[#FF0099] mt-2">Click to view detailed timeline</p>
                    </CardContent>
                  </Card>
                </div>
              ) : (
                <div>
                  <h2 className="text-lg font-medium mb-3 text-gray-900">Get Started</h2>
                  <Card className="shadow-sm">
                    <CardContent className="p-6 text-center">
                      <div className="w-16 h-16 bg-[#FF0099]/10 rounded-full flex items-center justify-center mx-auto mb-4">
                        <Target className="h-8 w-8 text-[#FF0099]" />
                      </div>
                      <h3 className="font-medium text-gray-900 mb-2">Choose Your First Activity</h3>
                      <p className="text-sm text-gray-600 mb-4">
                        Browse available activities and start your learning journey
                      </p>
                      <Button 
                        onClick={() => setActiveTab('experiences')}
                        className="bg-[#FF0099] hover:bg-[#FF0099]/90"
                      >
                        Browse Activities
                      </Button>
                    </CardContent>
                  </Card>
                </div>
              )}

              {/* Partnership Status */}
              {partnership && (
                <div>
                  <h2 className="text-lg font-medium mb-3 text-gray-900">Accountability Partner</h2>
                  <Card 
                    className="shadow-sm cursor-pointer hover:shadow-md transition-shadow"
                    onClick={() => setLocation('/partner-profile')}
                  >
                    <CardContent className="p-4">
                      <div className="flex items-center space-x-3">
                        <div className="w-12 h-12 bg-gradient-to-r from-purple-500 to-pink-500 rounded-full flex items-center justify-center text-white font-bold">
                          {partnership.fullName?.charAt(0) || partnership.username?.charAt(0) || 'P'}
                        </div>
                        <div className="flex-1">
                          <h4 className="font-semibold text-gray-900">
                            {partnership.fullName || partnership.username}
                          </h4>
                          <p className="text-sm text-gray-600">@{partnership.username}</p>
                          <div className="flex items-center space-x-2 mt-1">
                            <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                            <span className="text-xs text-green-600">Connected</span>
                          </div>
                        </div>
                        <ChevronRight size={16} className="text-gray-400" />
                      </div>
                    </CardContent>
                  </Card>
                </div>
              )}
            </div>
          )}

          {activeTab === "experiences" && (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="text-lg font-medium text-gray-900">Available Experiences</h2>
                <Button variant="outline" size="sm">
                  <Filter className="h-4 w-4 mr-2" />
                  Filter
                </Button>
              </div>

              {activities.length === 0 ? (
                <Card className="shadow-sm">
                  <CardContent className="p-6 text-center">
                    <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
                      <School className="h-8 w-8 text-gray-400" />
                    </div>
                    <h3 className="font-medium text-gray-900 mb-2">No Activities Available</h3>
                    <p className="text-sm text-gray-600 mb-4">
                      Activities will appear here once they're added to the system
                    </p>
                    <Button 
                      onClick={() => setLocation('/interest')}
                      className="bg-[#FF0099] hover:bg-[#FF0099]/90"
                    >
                      Set Up Your Interests
                    </Button>
                  </CardContent>
                </Card>
              ) : (
                activities.map((activityItem: any) => (
                  <motion.div
                    key={activityItem.id}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="cursor-pointer"
                    onClick={() => handleActivityClick(activityItem.id)}
                  >
                    <Card className="shadow-sm hover:shadow-md transition-shadow">
                      <CardContent className="p-4">
                        <div className="flex items-start space-x-3">
                          <div className={`p-2 rounded-lg ${getActivityColor(activityItem.focusArea)}`}>
                            {getActivityIcon(activityItem.title)}
                          </div>
                          <div className="flex-1">
                            <div className="flex items-start justify-between">
                              <div>
                                <h3 className="font-semibold text-gray-900">{activityItem.title}</h3>
                                <p className="text-sm text-gray-600 mt-1">{activityItem.focusArea}</p>
                              </div>
                              <div className="text-right">
                                <div className="bg-[#FF0099] text-white px-2 py-1 rounded-full text-xs font-medium">
                                  +{activityItem.totalMilestones * 50} XP
                                </div>
                              </div>
                            </div>
                            
                            <p className="text-sm text-gray-700 mt-2">{activityItem.description}</p>
                            
                            <div className="flex items-center justify-between mt-3">
                              <div className="flex items-center space-x-4 text-sm text-gray-600">
                                <span className="flex items-center">
                                  <Target className="h-3 w-3 mr-1" />
                                  {activityItem.totalMilestones} milestones
                                </span>
                              </div>
                              <Badge variant="secondary">{activityItem.focusArea}</Badge>
                            </div>
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  </motion.div>
                ))
              )}
            </div>
          )}

          {activeTab === "insights" && user.onboardingComplete && (
            <div className="space-y-6">
              <PersonalizedInsights 
                user={user}
                userXP={userXP}
                completedMilestones={completedMilestones}
                totalMilestones={totalMilestones}
              />
            </div>
          )}

          {activeTab === "accountability" && (
            <div className="space-y-6">
              <div className="text-center">
                <h2 className="text-lg font-medium mb-2 text-gray-900">Accountability Partners</h2>
                <p className="text-sm text-gray-600 mb-4">Stay motivated with peer support and shared goals</p>
              </div>

              {partnership ? (
                <Card 
                  className="shadow-sm cursor-pointer hover:shadow-md transition-shadow"
                  onClick={() => setLocation('/partner-profile')}
                >
                  <CardContent className="p-4">
                    <div className="flex items-center space-x-3">
                      <div className="w-16 h-16 bg-gradient-to-r from-purple-500 to-pink-500 rounded-full flex items-center justify-center text-white font-bold text-xl">
                        {partnership.fullName?.charAt(0) || partnership.username?.charAt(0) || 'P'}
                      </div>
                      <div className="flex-1">
                        <h4 className="font-semibold text-gray-900 text-lg">
                          {partnership.fullName || partnership.username}
                        </h4>
                        <p className="text-sm text-gray-600">@{partnership.username}</p>
                        <div className="flex items-center space-x-2 mt-2">
                          <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                          <span className="text-sm text-green-600">Active partner</span>
                        </div>
                      </div>
                      <ChevronRight size={20} className="text-gray-400" />
                    </div>
                  </CardContent>
                </Card>
              ) : (
                <Card className="shadow-sm">
                  <CardContent className="p-6 text-center">
                    <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
                      <Users className="h-8 w-8 text-gray-400" />
                    </div>
                    <h3 className="font-medium text-gray-900 mb-2">No Partner Yet</h3>
                    <p className="text-sm text-gray-600 mb-4">
                      Connect with a peer to share your learning journey and stay accountable
                    </p>
                    <Button 
                      onClick={() => setLocation('/accountability-partner')}
                      className="bg-[#FF0099] hover:bg-[#FF0099]/90"
                    >
                      <Plus className="h-4 w-4 mr-2" />
                      Find Partner
                    </Button>
                  </CardContent>
                </Card>
              )}

              {/* Achievement Stats */}
              <div className="grid grid-cols-2 gap-4">
                <Card className="shadow-sm">
                  <CardContent className="p-4 text-center">
                    <div className="flex items-center justify-center space-x-2 text-orange-600 mb-2">
                      <Zap size={20} />
                      <span className="text-sm font-medium">Total XP</span>
                    </div>
                    <p className="text-2xl font-bold text-gray-900">{userXP}</p>
                  </CardContent>
                </Card>

                <Card className="shadow-sm">
                  <CardContent className="p-4 text-center">
                    <div className="flex items-center justify-center space-x-2 text-green-600 mb-2">
                      <Trophy size={20} />
                      <span className="text-sm font-medium">Level</span>
                    </div>
                    <p className="text-2xl font-bold text-gray-900">{userLevel}</p>
                  </CardContent>
                </Card>
              </div>
            </div>
          )}

          {activeTab === "rewards" && (
            <div className="space-y-6">
              <div className="text-center">
                <h2 className="text-lg font-medium mb-2 text-gray-900">Rewards & Recognition</h2>
                <p className="text-sm text-gray-600">Earn rewards for your achievements and milestones</p>
              </div>

              <Card className="shadow-sm">
                <CardContent className="p-6 text-center">
                  <Trophy className="h-12 w-12 text-yellow-500 mx-auto mb-4" />
                  <h3 className="font-medium text-gray-900 mb-2">Rewards Coming Soon</h3>
                  <p className="text-sm text-gray-600">
                    Collect XP and reach milestones to unlock exclusive rewards and recognition
                  </p>
                </CardContent>
              </Card>
            </div>
          )}
        </div>

        {/* Bottom Navigation */}
        <div className="fixed bottom-0 left-1/2 transform -translate-x-1/2 w-full max-w-md bg-white border-t border-gray-200">
          <div className="flex items-center justify-around py-3">
            <button 
              onClick={() => setActiveTab('overview')}
              className={`flex flex-col items-center space-y-1 ${
                activeTab === 'overview' ? 'text-[#FF0099]' : 'text-gray-400 hover:text-[#FF0099]'
              }`}
            >
              <Home size={24} />
              <span className="text-xs">Home</span>
            </button>
            <button 
              onClick={() => setActiveTab('insights')}
              className={`flex flex-col items-center space-y-1 ${
                activeTab === 'insights' ? 'text-[#FF0099]' : 'text-gray-400 hover:text-[#FF0099]'
              }`}
            >
              <TrendingUp size={24} />
              <span className="text-xs">Insights</span>
            </button>
            <button 
              onClick={() => setActiveTab('accountability')}
              className={`flex flex-col items-center space-y-1 ${
                activeTab === 'accountability' ? 'text-[#FF0099]' : 'text-gray-400 hover:text-[#FF0099]'
              }`}
            >
              <Users size={24} />
              <span className="text-xs">Partners</span>
            </button>
            <button 
              onClick={() => setLocation('/profile')}
              className="flex flex-col items-center space-y-1 text-gray-400 hover:text-[#FF0099]"
            >
              <User size={24} />
              <span className="text-xs">Profile</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}