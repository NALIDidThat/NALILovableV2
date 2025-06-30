import { useState } from "react";
import { motion } from "framer-motion";
import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { 
  Target, 
  Users, 
  Star, 
  Calendar, 
  Trophy,
  ArrowRight,
  CheckCircle,
  Clock,
  MapPin,
  Zap,
  BookOpen,
  Route,
  Play,
  Pause,
  MoreHorizontal
} from "lucide-react";
import { useLocation } from "wouter";
import { playSound } from "@/lib/sounds";
import { triggerHapticFeedback } from "@/lib/telegram";
import { useActivityLifecycle } from "@/components/ActivityLifecycleManager";
import { useToast } from "@/hooks/use-toast";

interface Activity {
  id: number;
  title: string;
  description: string;
  type: 'activity' | 'task' | 'journey' | 'challenge';
  difficulty: 'easy' | 'medium' | 'hard';
  duration: number;
  estimatedDuration?: number;
  xpReward: number;
  category: string;
  focusArea?: string;
  isCompleted?: boolean;
  progress?: number;
  dueDate?: string;
}

export default function ActivityAssignment() {
  const [, setLocation] = useLocation();
  const [activeTab, setActiveTab] = useState("all");
  const { toast } = useToast();
  const { startActivity, isStarting } = useActivityLifecycle();

  // Fetch activities from API
  const { data: activities = [], isLoading } = useQuery({
    queryKey: ['/api/activities'],
  });

  // Fetch user's current active activities
  const { data: userActivities } = useQuery({
    queryKey: ['/api/user-activities/user', localStorage.getItem('nali_user_id')],
  });

  // Helper functions for activity management
  const getActivityTypeIcon = (type: string) => {
    switch (type) {
      case 'journey': return <Route className="text-purple-500" size={20} />;
      case 'challenge': return <Trophy className="text-orange-500" size={20} />;
      case 'task': return <CheckCircle className="text-green-500" size={20} />;
      case 'activity': 
      default: return <Target className="text-blue-500" size={20} />;
    }
  };

  const getActivityTypeColor = (type: string) => {
    switch (type) {
      case 'journey': return 'from-purple-500 to-indigo-500';
      case 'challenge': return 'from-orange-500 to-red-500';
      case 'task': return 'from-green-500 to-emerald-500';
      case 'activity':
      default: return 'from-blue-500 to-cyan-500';
    }
  };

  const getDifficultyBadgeColor = (difficulty: string) => {
    switch (difficulty) {
      case 'easy': return 'bg-green-100 text-green-800';
      case 'medium': return 'bg-yellow-100 text-yellow-800';
      case 'hard': return 'bg-red-100 text-red-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const handleStartActivity = async (activity: any) => {
    if (!activity) return;
    
    triggerHapticFeedback('medium');
    
    try {
      const userId = localStorage.getItem('nali_user_id');
      if (!userId) {
        toast({
          title: "Authentication Required",
          description: "Please log in to start activities.",
          variant: "destructive",
        });
        return;
      }

      // Start the activity using the lifecycle manager
      startActivity.mutate({
        activityId: activity.id,
        activityType: activity.type || 'activity',
        userId: userId,
        source: 'activity_assignment_page',
        metadata: {
          difficulty: activity.difficulty,
          category: activity.focusArea || activity.category,
          estimatedDuration: activity.estimatedDuration || activity.duration,
          startedAt: new Date().toISOString()
        }
      });
    } catch (error) {
      console.error('Failed to start activity:', error);
      toast({
        title: "Failed to Start Activity",
        description: "Please try again or contact support.",
        variant: "destructive",
      });
    }
  };

  const handleViewDetails = (activity: any) => {
    triggerHapticFeedback('light');
    
    // Navigate to appropriate detail page based on activity type
    switch (activity.type) {
      case 'journey':
        setLocation(`/journey-detail/${activity.id}`);
        break;
      case 'challenge':
        setLocation(`/challenge-detail/${activity.id}`);
        break;
      case 'task':
        setLocation(`/task-details/${activity.id}`);
        break;
      default:
        setLocation(`/activity-details/${activity.id}`);
    }
  };

  // Process activities data to ensure consistent format
  const processedActivities = activities?.activities || activities || [];
  
  // Filter activities based on active tab
  const filteredActivities = processedActivities.filter((activity: any) => {
    if (activeTab === "all") return true;
    if (activeTab === "journeys") return activity.type === 'journey' || activity.focusArea;
    if (activeTab === "challenges") return activity.type === 'challenge';
    if (activeTab === "tasks") return activity.type === 'task';
    return true;
  });

  // Check if user already has this activity active
  const isActivityActive = (activityId: number) => {
    return userActivities?.activityId === activityId && userActivities?.status === 'active';
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-white p-4">
        <div className="max-w-4xl mx-auto">
          <div className="animate-pulse space-y-4">
            <div className="h-8 bg-gray-200 rounded w-1/3"></div>
            <div className="h-4 bg-gray-200 rounded w-2/3"></div>
            <div className="grid gap-4 mt-6">
              {[1, 2, 3].map((i) => (
                <div key={i} className="h-32 bg-gray-200 rounded-xl"></div>
              ))}
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-white">
      {/* Header */}
      <motion.div 
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="bg-gradient-to-r from-blue-600 to-purple-600 text-white p-6"
      >
        <div className="max-w-4xl mx-auto">
          <h1 className="text-2xl font-bold mb-2">Activity Hub</h1>
          <p className="text-blue-100">Choose your next growth activity and start your journey</p>
          
          {/* Activity Stats */}
          <div className="flex gap-6 mt-4">
            <div className="flex items-center gap-2">
              <Target className="w-5 h-5" />
              <span className="text-sm">{processedActivities.length} Available</span>
            </div>
            <div className="flex items-center gap-2">
              <Users className="w-5 h-5" />
              <span className="text-sm">Community Powered</span>
            </div>
            <div className="flex items-center gap-2">
              <Zap className="w-5 h-5" />
              <span className="text-sm">Instant Start</span>
            </div>
          </div>
        </div>
      </motion.div>

      <div className="max-w-4xl mx-auto p-4">
        {/* Activity Type Tabs */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
        >
          <Tabs value={activeTab} onValueChange={setActiveTab} className="mb-6">
            <TabsList className="grid w-full grid-cols-4 bg-gray-100">
              <TabsTrigger value="all" className="flex items-center gap-2">
                <Star className="w-4 h-4" />
                All
              </TabsTrigger>
              <TabsTrigger value="journeys" className="flex items-center gap-2">
                <Route className="w-4 h-4" />
                Journeys
              </TabsTrigger>
              <TabsTrigger value="challenges" className="flex items-center gap-2">
                <Trophy className="w-4 h-4" />
                Challenges
              </TabsTrigger>
              <TabsTrigger value="tasks" className="flex items-center gap-2">
                <CheckCircle className="w-4 h-4" />
                Tasks
              </TabsTrigger>
            </TabsList>

            <TabsContent value={activeTab} className="space-y-4 mt-6">
              {filteredActivities.length === 0 ? (
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  className="text-center py-12"
                >
                  <Target className="w-16 h-16 mx-auto text-gray-400 mb-4" />
                  <h3 className="text-lg font-medium text-gray-900 mb-2">No Activities Available</h3>
                  <p className="text-gray-500 mb-6">
                    We're working on adding more {activeTab === 'all' ? 'activities' : activeTab} for you.
                  </p>
                  <div className="flex gap-3 justify-center">
                    <Button onClick={() => setLocation('/explore')} className="bg-nali-primary hover:bg-nali-primary/90">
                      Explore All Activities
                    </Button>
                    <Button 
                      variant="outline" 
                      onClick={() => setLocation('/dashboard')}
                      className="border-gray-300 hover:bg-gray-50"
                    >
                      Back to Dashboard
                    </Button>
                  </div>
                </motion.div>
              ) : (
                <div className="grid gap-4">
                  {filteredActivities.map((activity: any, index: number) => (
                    <motion.div
                      key={activity.id}
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: index * 0.1 }}
                    >
                      <Card className="bg-white hover:shadow-lg transition-all duration-200 border border-gray-200">
                        <CardContent className="p-6">
                          <div className="flex items-start justify-between">
                            <div className="flex-1">
                              <div className="flex items-center gap-3 mb-3">
                                {getActivityTypeIcon(activity.type || 'activity')}
                                <div>
                                  <h3 className="font-semibold text-gray-900 text-lg">
                                    {activity.title}
                                  </h3>
                                  <div className="flex items-center gap-2 mt-1">
                                    <Badge 
                                      variant="secondary" 
                                      className={`text-xs ${getDifficultyBadgeColor(activity.difficulty || 'medium')}`}
                                    >
                                      {activity.difficulty || 'Medium'}
                                    </Badge>
                                    <Badge variant="outline" className="text-xs">
                                      {activity.focusArea || activity.category || 'General'}
                                    </Badge>
                                  </div>
                                </div>
                              </div>
                              
                              <p className="text-gray-600 mb-4 line-clamp-2">
                                {activity.description}
                              </p>
                              
                              <div className="flex items-center gap-4 text-sm text-gray-500">
                                <div className="flex items-center gap-1">
                                  <Clock className="w-4 h-4" />
                                  <span>{activity.estimatedDuration || activity.duration || 0} min</span>
                                </div>
                                <div className="flex items-center gap-1">
                                  <Star className="w-4 h-4" />
                                  <span>{activity.xpReward || 0} XP</span>
                                </div>
                                {activity.totalMilestones && (
                                  <div className="flex items-center gap-1">
                                    <MapPin className="w-4 h-4" />
                                    <span>{activity.totalMilestones} milestones</span>
                                  </div>
                                )}
                              </div>
                            </div>
                            
                            {/* Action Buttons */}
                            <div className="flex flex-col gap-2 ml-4">
                              {isActivityActive(activity.id) ? (
                                <Button
                                  onClick={() => setLocation('/milestone-tracker')}
                                  className="bg-green-600 hover:bg-green-700 text-white"
                                >
                                  <Play className="w-4 h-4 mr-2" />
                                  Continue
                                </Button>
                              ) : (
                                <Button
                                  onClick={() => handleStartActivity(activity)}
                                  disabled={isStarting}
                                  className="bg-nali-primary hover:bg-nali-primary/90 text-white"
                                >
                                  {isStarting ? (
                                    <>
                                      <div className="w-4 h-4 mr-2 animate-spin rounded-full border-2 border-white border-t-transparent" />
                                      Starting...
                                    </>
                                  ) : (
                                    <>
                                      <Play className="w-4 h-4 mr-2" />
                                      Start
                                    </>
                                  )}
                                </Button>
                              )}
                              
                              <Button
                                variant="outline"
                                onClick={() => handleViewDetails(activity)}
                                className="text-gray-600 hover:text-gray-900"
                              >
                                <ArrowRight className="w-4 h-4 mr-2" />
                                Details
                              </Button>
                            </div>
                          </div>
                        </CardContent>
                      </Card>
                    </motion.div>
                  ))}
                </div>
              )}
            </TabsContent>
          </Tabs>
        </motion.div>

        {/* Quick Actions */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
          className="mt-8"
        >
          <h2 className="text-lg font-semibold text-gray-900 mb-4">Quick Actions</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <Button
              variant="outline"
              onClick={() => setLocation('/explore')}
              className="p-4 h-auto flex-col gap-2 hover:bg-gray-50"
            >
              <BookOpen className="w-6 h-6 text-blue-600" />
              <span className="font-medium">Browse All</span>
              <span className="text-sm text-gray-500">Explore activity library</span>
            </Button>
            
            <Button
              variant="outline"
              onClick={() => setLocation('/milestone-tracker')}
              className="p-4 h-auto flex-col gap-2 hover:bg-gray-50"
            >
              <Target className="w-6 h-6 text-green-600" />
              <span className="font-medium">Current Progress</span>
              <span className="text-sm text-gray-500">Check active activities</span>
            </Button>
            
            <Button
              variant="outline"
              onClick={() => setLocation('/profile')}
              className="p-4 h-auto flex-col gap-2 hover:bg-gray-50"
            >
              <Trophy className="w-6 h-6 text-purple-600" />
              <span className="font-medium">My Achievements</span>
              <span className="text-sm text-gray-500">View completed goals</span>
            </Button>
          </div>
        </motion.div>

        {/* Navigation Section */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.6 }}
          className="mt-8"
        >
          <Card className="bg-gradient-to-r from-blue-50 to-purple-50 border-0">
            <CardHeader>
              <h2 className="text-lg font-semibold text-gray-900">Continue Your Journey</h2>
              <p className="text-gray-600 text-sm">Explore other areas of your personal growth platform</p>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-2 gap-3">
                <Button
                  variant="outline"
                  onClick={() => {
                    playSound.click();
                    setLocation('/dashboard');
                  }}
                  className="bg-white border-blue-200 hover:bg-blue-50"
                >
                  Dashboard
                </Button>
                <Button
                  variant="outline"
                  onClick={() => {
                    playSound.click();
                    setLocation('/partnership-chat');
                  }}
                  className="bg-white border-green-200 hover:bg-green-50"
                >
                  Partner Support
                </Button>
                <Button
                  variant="outline"
                  onClick={() => {
                    playSound.click();
                    setLocation('/ai-agent');
                  }}
                  className="bg-white border-purple-200 hover:bg-purple-50"
                >
                  AI Assistant
                </Button>
                <Button
                  variant="outline"
                  onClick={() => {
                    playSound.click();
                    setLocation('/achievements');
                  }}
                  className="bg-white border-orange-200 hover:bg-orange-50"
                >
                  Achievements
                </Button>
              </div>
            </CardContent>
          </Card>
        </motion.div>
      </div>
    </div>
  );
}