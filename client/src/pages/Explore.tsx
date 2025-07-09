import { useState } from 'react';
import { useQuery, useMutation } from '@tanstack/react-query';
import { useLocation } from 'wouter';
import { motion } from 'framer-motion';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { 
  Sparkles, 
  Clock, 
  Target, 
  Brain, 
  Zap, 
  Filter, 
  Plus, 
  Trophy,
  Route,
  CheckCircle,
  ArrowRight,
  Star,
  Calendar,
  Users,
  Play,
  Rocket,
  BookOpen,
  Share2
} from 'lucide-react';
import { apiRequest, queryClient } from '@/lib/queryClient';
import { useToast } from '@/hooks/use-toast';
import { useActivityLifecycle } from '@/components/ActivityLifecycleManager';
import { playSound } from '@/lib/sounds';
import { triggerHapticFeedback } from '@/lib/telegram';

interface Activity {
  id: number;
  title: string;
  description: string;
  focusArea: string;
  totalMilestones: number;
  estimatedDuration: number;
  type?: 'activity' | 'task' | 'journey' | 'challenge';
  difficulty?: 'easy' | 'medium' | 'hard';
  duration?: number;
  xpReward?: number;
  category?: string;
  isCompleted?: boolean;
  progress?: number;
  dueDate?: string;
}

export default function Explore() {
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [selectedDifficulty, setSelectedDifficulty] = useState('all');
  const [selectedDuration, setSelectedDuration] = useState('all');
  
  // Check URL for tab parameter and set initial state
  const urlParams = new URLSearchParams(window.location.search);
  const tabParam = urlParams.get('tab');
  // Map 'all' tab to 'browse' since we merged them
  const initialTab = tabParam === 'all' ? 'browse' : (tabParam || 'browse');
  const [activeTab, setActiveTab] = useState(initialTab);
  
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const { startActivity, isStarting } = useActivityLifecycle();

  // Fetch available activities with filters
  const { data: exploreData, isLoading } = useQuery({
    queryKey: ['/api/ai/explore-activities', selectedCategory, selectedDifficulty, selectedDuration],
    queryFn: () => 
      fetch(`/api/ai/explore-activities?category=${selectedCategory}&difficulty=${selectedDifficulty}&duration=${selectedDuration}`)
        .then(res => res.json())
  });

  // Fetch all activities for browsing
  const { data: allActivities = [], isLoading: activitiesLoading } = useQuery({
    queryKey: ['/api/activities'],
  });

  // Fetch user's current active activities
  const { data: userActivities } = useQuery({
    queryKey: ['/api/user-activities/user', localStorage.getItem('nali_user_id')],
  });

  // Generate new activities mutation
  const generateActivitiesMutation = useMutation({
    mutationFn: (data: { focusArea: string; count: number }) => {
      const userId = localStorage.getItem('user-id');
      return fetch('/api/ai/generate-activities', {
        method: 'POST',
        headers: { 
          'Content-Type': 'application/json',
          'user-id': userId || ''
        },
        body: JSON.stringify(data),
      }).then(res => res.json());
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ['/api/ai/explore-activities'] });
      toast({
        title: "Activities Generated",
        description: `Found ${data.activities?.length || 0} new activities for you to explore!`,
      });
    },
    onError: () => {
      toast({
        title: "Generation Failed",
        description: "Unable to generate activities. Please try again.",
        variant: "destructive",
      });
    },
  });

  // Generate custom journey mutation
  const generateJourneyMutation = useMutation({
    mutationFn: (data: { theme: string; duration: number; difficulty: string }) => {
      const userId = localStorage.getItem('user-id');
      return fetch('/api/ai/generate-journey', {
        method: 'POST',
        headers: { 
          'Content-Type': 'application/json',
          'user-id': userId || ''
        },
        body: JSON.stringify(data),
      }).then(res => res.json());
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ['/api/ai/explore-activities'] });
      toast({
        title: "Journey Created",
        description: `Your personalized ${data.journey?.title || 'journey'} is ready to start!`,
      });
    },
    onError: () => {
      toast({
        title: "Journey Creation Failed",
        description: "Unable to create your journey. Please try again.",
        variant: "destructive",
      });
    },
  });

  // Start activity mutation to properly begin journeys
  const startActivityMutation = useMutation({
    mutationFn: async (activityId: number) => {
      const userId = localStorage.getItem('user-id');
      const response = await fetch('/api/user-activities', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'user-id': userId || ''
        },
        body: JSON.stringify({
          userId,
          activityId,
          status: 'active'
        })
      });
      return response.json();
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ['/api/user-activities'] });
      queryClient.invalidateQueries({ queryKey: ['/api/goals'] });
      queryClient.invalidateQueries({ queryKey: ['/api/activity-history'] });
      toast({
        title: "Journey Started!",
        description: "Your new journey has been activated and you can now track your progress.",
      });
    },
    onError: () => {
      toast({
        title: "Failed to Start Journey",
        description: "Unable to start this journey. Please try again.",
        variant: "destructive",
      });
    },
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
    playSound('welcomeStepForward');
    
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

      await startActivity(activity.id, 'journey');
      
      toast({
        title: "Activity Started!",
        description: `You've successfully started "${activity.title}". Good luck on your journey!`,
      });

      // Navigate to milestone tracker after starting
      setTimeout(() => {
        setLocation('/milestone-tracker');
      }, 1500);
      
    } catch (error) {
      console.error('Error starting activity:', error);
      toast({
        title: "Start Failed",
        description: "Unable to start this activity. Please try again.",
        variant: "destructive",
      });
    }
  };

  const activities = exploreData?.activities || [];
  const browsableActivities = allActivities?.activities?.slice(0, 20) || [];

  const handleGenerateActivities = () => {
    generateActivitiesMutation.mutate({
      focusArea: selectedCategory === 'all' ? 'productivity' : selectedCategory,
      count: 5
    });
  };

  const handleGenerateJourney = (theme: string, duration: number, difficulty: string) => {
    generateJourneyMutation.mutate({ theme, duration, difficulty });
  };

  const handleViewJourney = (activityId: number) => {
    setLocation(`/journey/${activityId}`);
  };

  const handleStartJourney = async (activityId: number) => {
    try {
      await startActivityMutation.mutateAsync(activityId);
      setLocation('/milestone-tracker'); // Navigate to active journey tracking
    } catch (error) {
      console.error('Failed to start journey:', error);
    }
  };

  const getCategoryIcon = (category: string) => {
    switch (category) {
      case 'productivity': return <Target className="h-4 w-4" />;
      case 'learning': return <Brain className="h-4 w-4" />;
      case 'habits': return <Zap className="h-4 w-4" />;
      default: return <Sparkles className="h-4 w-4" />;
    }
  };

  const getDurationBadge = (duration: number) => {
    if (duration <= 7) return { color: 'bg-green-100 text-green-800', text: 'Quick' };
    if (duration <= 14) return { color: 'bg-blue-100 text-blue-800', text: 'Standard' };
    return { color: 'bg-purple-100 text-purple-800', text: 'Deep Dive' };
  };

  return (
    <div className="min-h-screen bg-white">
      {/* Header */}
      <div className="bg-gradient-to-r from-pink-500 to-purple-600 text-white">
        <div className="container mx-auto px-4 py-8">
          <div className="flex items-center gap-3 mb-4">
            <Sparkles className="h-8 w-8" />
            <h1 className="text-3xl font-bold">Activity Hub</h1>
          </div>
          <p className="text-pink-100 text-lg">
            Browse, create, and start activities, journeys, challenges, and tasks - all in one place
          </p>
        </div>
      </div>

      <div className="container mx-auto px-6 py-10">
        <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
          {/* Enhanced Tab Navigation with Modern Design */}
          <div className="relative mb-8">
            <TabsList className="grid w-full grid-cols-3 bg-white border-2 border-gray-200 p-2 rounded-2xl shadow-lg">
              <TabsTrigger 
                value="browse" 
                className="relative py-4 px-6 rounded-xl transition-all duration-300 data-[state=active]:bg-gradient-to-r data-[state=active]:from-[#f20789] data-[state=active]:to-pink-600 data-[state=active]:text-white data-[state=active]:shadow-lg data-[state=active]:scale-105 data-[state=inactive]:bg-transparent data-[state=inactive]:text-gray-600 data-[state=inactive]:hover:bg-gray-50 data-[state=inactive]:hover:text-gray-800"
              >
                <BookOpen className="h-5 w-5 mr-2" />
                <span className="font-semibold">Browse & Discover</span>
              </TabsTrigger>
              <TabsTrigger 
                value="generate"
                className="relative py-4 px-6 rounded-xl transition-all duration-300 data-[state=active]:bg-gradient-to-r data-[state=active]:from-[#f20789] data-[state=active]:to-pink-600 data-[state=active]:text-white data-[state=active]:shadow-lg data-[state=active]:scale-105 data-[state=inactive]:bg-transparent data-[state=inactive]:text-gray-600 data-[state=inactive]:hover:bg-gray-50 data-[state=inactive]:hover:text-gray-800"
              >
                <Sparkles className="h-5 w-5 mr-2" />
                <span className="font-semibold">AI Generate</span>
              </TabsTrigger>
              <TabsTrigger 
                value="create"
                className="relative py-4 px-6 rounded-xl transition-all duration-300 data-[state=active]:bg-gradient-to-r data-[state=active]:from-[#f20789] data-[state=active]:to-pink-600 data-[state=active]:text-white data-[state=active]:shadow-lg data-[state=active]:scale-105 data-[state=inactive]:bg-transparent data-[state=inactive]:text-gray-600 data-[state=inactive]:hover:bg-gray-50 data-[state=inactive]:hover:text-gray-800"
              >
                <Plus className="h-5 w-5 mr-2" />
                <span className="font-semibold">Create Custom</span>
              </TabsTrigger>
            </TabsList>
            
            {/* Visual indicator dots */}
            <div className="flex justify-center mt-4 space-x-2">
              <div className={`w-2 h-2 rounded-full transition-all duration-300 ${activeTab === 'browse' ? 'bg-[#f20789] scale-125' : 'bg-gray-300'}`}></div>
              <div className={`w-2 h-2 rounded-full transition-all duration-300 ${activeTab === 'generate' ? 'bg-[#f20789] scale-125' : 'bg-gray-300'}`}></div>
              <div className={`w-2 h-2 rounded-full transition-all duration-300 ${activeTab === 'create' ? 'bg-[#f20789] scale-125' : 'bg-gray-300'}`}></div>
            </div>
          </div>

          <TabsContent value="browse" className="space-y-8">
            {/* Enhanced Filter Bar with Modern Design */}
            <motion.div 
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4 }}
              className="bg-gradient-to-r from-white to-gray-50 p-6 rounded-2xl border border-gray-200 shadow-sm"
            >
              <div className="flex flex-wrap items-center gap-4">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-gradient-to-r from-[#f20789] to-pink-600 rounded-xl flex items-center justify-center">
                    <Filter className="h-5 w-5 text-white" />
                  </div>
                  <div>
                    <span className="text-lg font-semibold text-gray-800">Smart Filters</span>
                    <p className="text-sm text-gray-600">Find your perfect activity match</p>
                  </div>
                </div>
                
                <div className="flex-1 flex flex-wrap items-center gap-3 min-w-0">
                  <Select value={selectedCategory} onValueChange={setSelectedCategory}>
                    <SelectTrigger className="w-40 h-11 bg-white border-gray-300 rounded-xl shadow-sm hover:shadow-md transition-shadow">
                      <SelectValue placeholder="Category" />
                    </SelectTrigger>
                    <SelectContent className="bg-white">
                      <SelectItem value="all">All Categories</SelectItem>
                      <SelectItem value="productivity">Productivity</SelectItem>
                      <SelectItem value="learning">Learning</SelectItem>
                      <SelectItem value="habits">Habits</SelectItem>
                    </SelectContent>
                  </Select>
                  
                  <Select value={selectedDifficulty} onValueChange={setSelectedDifficulty}>
                    <SelectTrigger className="w-36 h-11 bg-white border-gray-300 rounded-xl shadow-sm hover:shadow-md transition-shadow">
                      <SelectValue placeholder="Level" />
                    </SelectTrigger>
                    <SelectContent className="bg-white">
                      <SelectItem value="all">All Levels</SelectItem>
                      <SelectItem value="beginner">Beginner</SelectItem>
                      <SelectItem value="intermediate">Intermediate</SelectItem>
                      <SelectItem value="advanced">Advanced</SelectItem>
                    </SelectContent>
                  </Select>
                  
                  <Select value={selectedDuration} onValueChange={setSelectedDuration}>
                    <SelectTrigger className="w-40 h-11 bg-white border-gray-300 rounded-xl shadow-sm hover:shadow-md transition-shadow">
                      <SelectValue placeholder="Duration" />
                    </SelectTrigger>
                    <SelectContent className="bg-white">
                      <SelectItem value="all">Any Duration</SelectItem>
                      <SelectItem value="7">Up to 1 week</SelectItem>
                      <SelectItem value="14">Up to 2 weeks</SelectItem>
                      <SelectItem value="30">Up to 1 month</SelectItem>
                    </SelectContent>
                  </Select>
                  
                  <Button 
                    onClick={handleGenerateActivities}
                    disabled={generateActivitiesMutation.isPending}
                    className="h-11 px-6 bg-gradient-to-r from-[#f20789] to-pink-600 hover:from-[#d1056f] hover:to-pink-700 text-white rounded-xl shadow-md hover:shadow-lg transition-all duration-300 transform hover:scale-105"
                  >
                    {generateActivitiesMutation.isPending ? (
                      <>
                        <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin mr-2"></div>
                        Generating...
                      </>
                    ) : (
                      <>
                        <Sparkles className="h-5 w-5 mr-2" />
                        Generate More
                      </>
                    )}
                  </Button>
                </div>
              </div>
            </motion.div>

            {/* Combined Activities Grid - shows both AI generated and all activities */}
            {isLoading || activitiesLoading ? (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {[...Array(6)].map((_, i) => (
                  <Card key={i} className="animate-pulse bg-white">
                    <CardHeader>
                      <div className="h-4 bg-gray-200 rounded w-3/4"></div>
                      <div className="h-3 bg-gray-200 rounded w-1/2"></div>
                    </CardHeader>
                    <CardContent>
                      <div className="space-y-2">
                        <div className="h-3 bg-gray-200 rounded"></div>
                        <div className="h-3 bg-gray-200 rounded w-5/6"></div>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {/* Show AI generated activities first */}
                {exploreData?.activities?.map((activity: Activity) => {
                  const durationBadge = getDurationBadge(activity.estimatedDuration);
                  
                  return (
                    <motion.div
                      key={activity.id}
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ duration: 0.3 }}
                    >
                      <Card className="bg-white hover:shadow-lg transition-all duration-200 border-l-4 border-l-blue-500">
                        <CardHeader>
                          <div className="flex items-start justify-between">
                            <div className="flex items-center gap-2">
                              <div className="w-2 h-2 bg-blue-500 rounded-full"></div>
                              <CardTitle className="text-lg truncate">{activity.title}</CardTitle>
                            </div>
                            <Badge variant="secondary" className={durationBadge.color}>
                              {durationBadge.text}
                            </Badge>
                          </div>
                          <CardDescription className="line-clamp-2">
                            {activity.description}
                          </CardDescription>
                        </CardHeader>
                        <CardContent>
                          <div className="space-y-3">
                            <div className="flex items-center gap-4 text-sm text-gray-600">
                              <div className="flex items-center gap-1">
                                <Target className="h-4 w-4" />
                                {activity.totalMilestones} milestones
                              </div>
                              <div className="flex items-center gap-1">
                                <Clock className="h-4 w-4" />
                                {activity.estimatedDuration} days
                              </div>
                            </div>
                            <div className="flex gap-2">
                              <Button 
                                variant="outline"
                                className="flex-1"
                                onClick={() => handleViewJourney(activity.id)}
                              >
                                View Details
                              </Button>
                              <Button 
                                className="flex-1 bg-[#f20789] hover:bg-[#d1056f]"
                                onClick={() => handleStartJourney(activity.id)}
                                disabled={startActivityMutation.isPending}
                              >
                                {startActivityMutation.isPending ? 'Starting...' : 'Start Journey'}
                              </Button>
                            </div>
                          </div>
                        </CardContent>
                      </Card>
                    </motion.div>
                  );
                })}
                
                {/* Show regular activities */}
                {browsableActivities.map((activity: any) => (
                  <motion.div
                    key={`regular-${activity.id}`}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.3, delay: 0.1 }}
                  >
                    <Card className="bg-white hover:shadow-lg transition-all duration-200 border-l-4 border-l-transparent hover:border-l-[#f20789]">
                      <CardHeader className="pb-3">
                        <div className="flex items-start justify-between">
                          <div className="flex items-center gap-3">
                            {getActivityTypeIcon(activity.type || 'activity')}
                            <div>
                              <h3 className="font-semibold text-gray-900 truncate">
                                {activity.title}
                              </h3>
                              <div className="flex items-center gap-2 mt-1">
                                <Badge className={getDifficultyBadgeColor(activity.difficulty || 'easy')}>
                                  {activity.difficulty || 'Easy'}
                                </Badge>
                                <Badge variant="outline" className="text-xs">
                                  {activity.type || 'Activity'}
                                </Badge>
                              </div>
                            </div>
                          </div>
                          <div className="text-right">
                            <div className="flex items-center gap-1 text-sm text-gray-600">
                              <Clock className="h-3 w-3" />
                              {activity.estimatedDuration || activity.duration || 7} days
                            </div>
                            <div className="flex items-center gap-1 text-sm text-[#f20789] font-medium">
                              <Star className="h-3 w-3" />
                              {activity.xpReward || 100} XP
                            </div>
                          </div>
                        </div>
                      </CardHeader>

                      <CardContent className="pt-0">
                        <p className="text-sm text-gray-600 mb-4 line-clamp-2">
                          {activity.description}
                        </p>

                        <div className="flex gap-2">
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => {
                              const route = activity.type === 'journey' ? `/journey/${activity.id}` :
                                          activity.type === 'challenge' ? `/challenge/${activity.id}` :
                                          `/activity-details/${activity.id}`;
                              setLocation(route);
                            }}
                            className="flex-1"
                          >
                            <BookOpen className="h-4 w-4 mr-1" />
                            View Details
                          </Button>
                          <Button
                            size="sm"
                            onClick={() => handleStartActivity(activity)}
                            disabled={isStarting}
                            className="flex-1 bg-[#f20789] hover:bg-[#d1056f] text-white"
                          >
                            {isStarting ? (
                              <>Starting...</>
                            ) : (
                              <>
                                <Play className="h-4 w-4 mr-1" />
                                Start Now
                              </>
                            )}
                          </Button>
                        </div>
                      </CardContent>
                    </Card>
                  </motion.div>
                ))}
              </div>
            )}

            {/* Empty State */}
            {(!exploreData?.activities?.length && !browsableActivities.length) && (
              <div className="text-center py-12">
                <Sparkles className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                <h3 className="text-lg font-semibold text-gray-600">No activities found</h3>
                <p className="text-gray-500 mb-4">Try adjusting your filters or generate new content</p>
                <div className="flex gap-3 justify-center">
                  <Button onClick={handleGenerateActivities} className="bg-[#f20789] hover:bg-[#d1056f]">
                    <Sparkles className="h-4 w-4 mr-2" />
                    Generate Activities
                  </Button>
                  <Button 
                    variant="outline"
                    onClick={() => setLocation('/create-activity')}
                  >
                    <Plus className="h-4 w-4 mr-2" />
                    Create Custom
                  </Button>
                </div>
              </div>
            )}
            
            {/* Quick Actions */}
            <div className="flex justify-center pt-6">
              <Button 
                onClick={() => setLocation('/create-activity')}
                variant="outline"
                className="border-[#f20789] text-[#f20789] hover:bg-[#f20789] hover:text-white"
              >
                <Plus className="h-4 w-4 mr-2" />
                Create Custom Activity
              </Button>
            </div>
          </TabsContent>

          {/* AI Generate Tab */}
          <TabsContent value="generate" className="space-y-6">
            <div className="text-center py-12">
              <div className="w-24 h-24 bg-gradient-to-br from-[#f20789] to-purple-600 rounded-full flex items-center justify-center mx-auto mb-4">
                <Sparkles className="h-12 w-12 text-white" />
              </div>
              <h3 className="text-2xl font-bold text-gray-900 mb-2">AI-Powered Activity Generation</h3>
              <p className="text-gray-600 mb-6 max-w-2xl mx-auto">
                Generate personalized activities, journeys, and challenges tailored to your goals using advanced AI technology.
              </p>
              
              {generateJourneyMutation.data?.journey && (
                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="mb-8"
                >
                  <Card className="bg-gradient-to-r from-green-50 to-emerald-50 border-green-200 max-w-2xl mx-auto">
                    <CardHeader>
                      <CardTitle className="text-green-800 flex items-center gap-2">
                        <CheckCircle className="h-5 w-5" />
                        Journey Created Successfully!
                      </CardTitle>
                    </CardHeader>
                    <CardContent>
                      <h4 className="font-semibold text-green-900 mb-2">
                        {generateJourneyMutation.data.journey.title}
                      </h4>
                      <p className="text-green-700 mb-4">
                        {generateJourneyMutation.data.journey.description}
                      </p>
                      <div className="grid grid-cols-3 gap-4 mb-4">
                        {generateJourneyMutation.data.journey.activities.slice(0, 3).map((activity: Activity, index: number) => (
                          <div key={index} className="bg-white rounded-lg p-3 border border-green-200">
                            <h5 className="font-medium text-green-900 text-sm mb-1">{activity.title}</h5>
                            <p className="text-xs text-green-700 truncate">{activity.description}</p>
                          </div>
                        ))}
                      </div>
                      <div className="flex gap-3 justify-center">
                        <Button 
                          onClick={() => handleStartJourney(generateJourneyMutation.data.journey.id)}
                          className="bg-green-600 hover:bg-green-700 text-white"
                        >
                          <Play className="h-4 w-4 mr-2" />
                          Start This Journey
                        </Button>
                        <Button 
                          variant="outline"
                          onClick={() => handleViewJourney(generateJourneyMutation.data.journey.id)}
                          className="border-green-300 text-green-700 hover:bg-green-50"
                        >
                          <BookOpen className="h-4 w-4 mr-2" />
                          View Details
                        </Button>
                      </div>
                    </CardContent>
                  </Card>
                </motion.div>
              )}

              <div className="grid grid-cols-1 md:grid-cols-3 gap-6 max-w-4xl mx-auto">
                <Card className="bg-white hover:shadow-lg transition-shadow">
                  <CardHeader className="text-center pb-3">
                    <div className="w-12 h-12 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-3">
                      <Brain className="h-6 w-6 text-blue-600" />
                    </div>
                    <CardTitle className="text-lg">Quick Journey</CardTitle>
                  </CardHeader>
                  <CardContent className="text-center">
                    <p className="text-gray-600 mb-4">7-day focused improvement journey</p>
                    <Button 
                      onClick={() => handleGenerateJourney('productivity', 7, 'easy')}
                      disabled={generateJourneyMutation.isPending}
                      className="w-full bg-blue-600 hover:bg-blue-700 text-white"
                    >
                      Generate 7-Day Journey
                    </Button>
                  </CardContent>
                </Card>

                <Card className="bg-white hover:shadow-lg transition-shadow">
                  <CardHeader className="text-center pb-3">
                    <div className="w-12 h-12 bg-purple-100 rounded-full flex items-center justify-center mx-auto mb-3">
                      <Target className="h-6 w-6 text-purple-600" />
                    </div>
                    <CardTitle className="text-lg">Deep Dive</CardTitle>
                  </CardHeader>
                  <CardContent className="text-center">
                    <p className="text-gray-600 mb-4">21-day comprehensive transformation</p>
                    <Button 
                      onClick={() => handleGenerateJourney('personal-growth', 21, 'medium')}
                      disabled={generateJourneyMutation.isPending}
                      className="w-full bg-purple-600 hover:bg-purple-700 text-white"
                    >
                      Generate 21-Day Journey
                    </Button>
                  </CardContent>
                </Card>

                <Card className="bg-white hover:shadow-lg transition-shadow">
                  <CardHeader className="text-center pb-3">
                    <div className="w-12 h-12 bg-orange-100 rounded-full flex items-center justify-center mx-auto mb-3">
                      <Rocket className="h-6 w-6 text-orange-600" />
                    </div>
                    <CardTitle className="text-lg">Challenge Mode</CardTitle>
                  </CardHeader>
                  <CardContent className="text-center">
                    <p className="text-gray-600 mb-4">30-day intensive challenge</p>
                    <Button 
                      onClick={() => handleGenerateJourney('habits', 30, 'hard')}
                      disabled={generateJourneyMutation.isPending}
                      className="w-full bg-orange-600 hover:bg-orange-700 text-white"
                    >
                      Generate 30-Day Challenge
                    </Button>
                  </CardContent>
                </Card>
              </div>

              {generateJourneyMutation.isPending && (
                <div className="flex items-center justify-center gap-3 mt-8">
                  <div className="w-6 h-6 border-4 border-[#f20789] border-t-transparent rounded-full animate-spin"></div>
                  <span className="text-gray-600">Generating your personalized journey...</span>
                </div>
              )}
            </div>
          </TabsContent>

          <TabsContent value="create" className="space-y-6">
            <Card className="bg-white">
              <CardHeader>
                <CardTitle>Create Custom Journey</CardTitle>
                <CardDescription>
                  Generate a personalized learning journey tailored to your specific goals
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  {/* Quick Journey Templates */}
                  <div className="space-y-4">
                    <h3 className="font-semibold">Quick Start Templates</h3>
                    {[
                      { theme: 'Productivity Mastery', duration: 14, difficulty: 'intermediate' },
                      { theme: 'Mindfulness & Focus', duration: 7, difficulty: 'beginner' },
                      { theme: 'Creative Thinking', duration: 21, difficulty: 'intermediate' },
                      { theme: 'Leadership Skills', duration: 30, difficulty: 'advanced' }
                    ].map((template, index) => (
                      <Card key={index} className="cursor-pointer hover:bg-gray-50 transition-colors bg-white">
                        <CardContent className="p-4">
                          <h4 className="font-medium">{template.theme}</h4>
                          <div className="flex items-center gap-2 text-sm text-gray-600 mt-1">
                            <Clock className="h-3 w-3" />
                            {template.duration} days
                            <Badge variant="outline" className="text-xs">
                              {template.difficulty}
                            </Badge>
                          </div>
                          <Button 
                            size="sm" 
                            className="w-full mt-3 bg-pink-600 hover:bg-pink-700"
                            onClick={() => handleGenerateJourney(template.theme, template.duration, template.difficulty)}
                            disabled={generateJourneyMutation.isPending}
                          >
                            {generateJourneyMutation.isPending ? 'Creating...' : 'Create Journey'}
                          </Button>
                        </CardContent>
                      </Card>
                    ))}
                  </div>

                  {/* Generated Journey Preview */}
                  <div className="md:col-span-2">
                    {generateJourneyMutation.data && generateJourneyMutation.data.journey ? (
                      <Card className="bg-white">
                        <CardHeader>
                          <CardTitle className="flex items-center gap-2">
                            <Sparkles className="h-5 w-5 text-pink-600" />
                            {generateJourneyMutation.data.journey.title}
                          </CardTitle>
                          <CardDescription>
                            {generateJourneyMutation.data.journey.description}
                          </CardDescription>
                        </CardHeader>
                        <CardContent>
                          <div className="space-y-4">
                            <div className="flex items-center gap-4 text-sm">
                              <Badge className="bg-pink-100 text-pink-800">
                                {generateJourneyMutation.data.journey.duration} days
                              </Badge>
                              <Badge variant="outline">
                                {generateJourneyMutation.data.journey.difficulty}
                              </Badge>
                              <span className="text-gray-600">
                                {generateJourneyMutation.data.journey.totalActivities} activities
                              </span>
                            </div>
                            
                            <div className="space-y-2">
                              <h4 className="font-medium">Journey Activities:</h4>
                              {generateJourneyMutation.data.journey.activities.slice(0, 3).map((activity: Activity, index: number) => (
                                <div key={index} className="flex items-center gap-2 text-sm">
                                  <div className="w-6 h-6 rounded-full bg-pink-100 text-pink-600 flex items-center justify-center text-xs font-medium">
                                    {index + 1}
                                  </div>
                                  <span>{activity.title}</span>
                                </div>
                              ))}
                              {generateJourneyMutation.data.journey.activities.length > 3 && (
                                <p className="text-sm text-gray-500 ml-8">
                                  +{generateJourneyMutation.data.journey.activities.length - 3} more activities
                                </p>
                              )}
                            </div>

                            <div className="flex gap-2">
                              <Button 
                                variant="outline"
                                className="flex-1"
                                onClick={() => {
                                  if (generateJourneyMutation.data?.journey?.activities?.[0]) {
                                    handleViewJourney(generateJourneyMutation.data.journey.activities[0].id);
                                  }
                                }}
                              >
                                View Details
                              </Button>
                              <Button 
                                className="flex-1 bg-pink-600 hover:bg-pink-700"
                                onClick={() => {
                                  if (generateJourneyMutation.data?.journey?.activities?.[0]) {
                                    handleStartJourney(generateJourneyMutation.data.journey.activities[0].id);
                                  }
                                }}
                                disabled={startActivityMutation.isPending}
                              >
                                {startActivityMutation.isPending ? 'Starting...' : 'Start Journey'}
                              </Button>
                            </div>
                          </div>
                        </CardContent>
                      </Card>
                    ) : (
                      <div className="space-y-6">
                        {/* Template Category Buttons */}
                        <div className="text-center space-y-4">
                          <h3 className="text-lg font-semibold text-gray-900">Choose Your Journey Type</h3>
                          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                            {[
                              { icon: Brain, label: 'Learning', color: 'blue', themes: [
                                { theme: 'AI & Machine Learning Fundamentals', duration: 30, difficulty: 'beginner' },
                                { theme: 'Data Science Bootcamp', duration: 45, difficulty: 'intermediate' },
                                { theme: 'Web Development Mastery', duration: 60, difficulty: 'intermediate' }
                              ]},
                              { icon: Target, label: 'Productivity', color: 'green', themes: [
                                { theme: '30-Day Productivity Reset', duration: 30, difficulty: 'intermediate' },
                                { theme: 'Time Management Mastery', duration: 14, difficulty: 'beginner' },
                                { theme: 'Deep Work Challenge', duration: 21, difficulty: 'intermediate' }
                              ]},
                              { icon: Sparkles, label: 'Wellness', color: 'purple', themes: [
                                { theme: 'Mindfulness & Meditation Journey', duration: 21, difficulty: 'beginner' },
                                { theme: 'Stress Management Mastery', duration: 14, difficulty: 'intermediate' },
                                { theme: 'Sleep Optimization Challenge', duration: 30, difficulty: 'beginner' }
                              ]},
                              { icon: Zap, label: 'Creative', color: 'orange', themes: [
                                { theme: '30-Day Creative Writing Sprint', duration: 30, difficulty: 'beginner' },
                                { theme: 'Design Thinking Workshop', duration: 7, difficulty: 'intermediate' },
                                { theme: 'Innovation Challenge', duration: 14, difficulty: 'advanced' }
                              ]}
                            ].map((category, index) => {
                              const IconComponent = category.icon;
                              const colorClasses = {
                                blue: 'bg-blue-100 text-blue-600 border-blue-200 hover:bg-blue-200',
                                green: 'bg-green-100 text-green-600 border-green-200 hover:bg-green-200',
                                purple: 'bg-purple-100 text-purple-600 border-purple-200 hover:bg-purple-200',
                                orange: 'bg-orange-100 text-orange-600 border-orange-200 hover:bg-orange-200'
                              };
                              return (
                                <Card key={index} className={`cursor-pointer transition-all border-2 ${colorClasses[category.color as keyof typeof colorClasses]}`}>
                                  <CardContent className="p-6 text-center">
                                    <IconComponent className="h-8 w-8 mx-auto mb-2" />
                                    <h4 className="font-semibold">{category.label}</h4>
                                    <p className="text-xs mt-1 opacity-75">{category.themes.length} journeys</p>
                                  </CardContent>
                                </Card>
                              );
                            })}
                          </div>
                        </div>

                        {/* Popular Templates Section */}
                        <div className="space-y-4">
                          <div className="flex items-center justify-between">
                            <h4 className="font-semibold text-gray-900">Popular Templates</h4>
                            <Button 
                              variant="outline" 
                              size="sm"
                              onClick={() => setActiveTab('browse')}
                              className="text-xs"
                            >
                              View All
                            </Button>
                          </div>
                          
                          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                            {[
                              { theme: 'Productivity Mastery', duration: 14, difficulty: 'intermediate', color: 'green', popular: true },
                              { theme: 'Mindfulness & Focus', duration: 7, difficulty: 'beginner', color: 'purple', popular: true },
                              { theme: 'Creative Thinking', duration: 21, difficulty: 'intermediate', color: 'orange', popular: true }
                            ].map((template, index) => {
                              const colorClasses = {
                                green: 'border-green-200 bg-green-50',
                                purple: 'border-purple-200 bg-purple-50',
                                orange: 'border-orange-200 bg-orange-50'
                              };
                              const buttonClasses = {
                                green: 'bg-green-600 hover:bg-green-700',
                                purple: 'bg-purple-600 hover:bg-purple-700',
                                orange: 'bg-orange-600 hover:bg-orange-700'
                              };
                              return (
                                <Card key={index} className={`cursor-pointer hover:shadow-md transition-all ${colorClasses[template.color as keyof typeof colorClasses]}`}>
                                  <CardContent className="p-4">
                                    <div className="flex items-start justify-between mb-2">
                                      <h5 className="font-medium text-sm">{template.theme}</h5>
                                      <Badge className="bg-pink-100 text-pink-600 text-xs">Popular</Badge>
                                    </div>
                                    <div className="flex items-center gap-2 text-xs text-gray-600 mb-3">
                                      <Clock className="h-3 w-3" />
                                      {template.duration} days
                                      <Badge variant="outline" className="text-xs">
                                        {template.difficulty}
                                      </Badge>
                                    </div>
                                    <Button 
                                      size="sm" 
                                      className={`w-full text-xs ${buttonClasses[template.color as keyof typeof buttonClasses]}`}
                                      onClick={() => handleGenerateJourney(template.theme, template.duration, template.difficulty)}
                                      disabled={generateJourneyMutation.isPending}
                                    >
                                      {generateJourneyMutation.isPending ? 'Creating...' : 'Start Journey'}
                                    </Button>
                                  </CardContent>
                                </Card>
                              );
                            })}
                          </div>
                        </div>

                        {/* Quick Actions */}
                        <div className="text-center py-6 border-t border-gray-200">
                          <h4 className="font-semibold text-gray-900 mb-3">Need something specific?</h4>
                          <div className="flex gap-2 justify-center flex-wrap">
                            <Button 
                              variant="outline" 
                              onClick={() => setActiveTab('browse')}
                              className="text-sm"
                            >
                              Browse All Activities
                            </Button>
                            <Button 
                              className="bg-[#f20789] hover:bg-[#d1056f] text-sm"
                              onClick={() => setLocation('/create-activity')}
                            >
                              <Plus className="w-4 h-4 mr-1" />
                              Create Your Own
                            </Button>
                            <Button 
                              variant="outline"
                              className="text-sm"
                              onClick={() => handleGenerateJourney('Custom Personal Growth Journey', 21, 'intermediate')}
                              disabled={generateJourneyMutation.isPending}
                            >
                              {generateJourneyMutation.isPending ? 'Generating...' : 'AI Generate'}
                            </Button>
                          </div>
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}