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

      <div className="container mx-auto px-4 sm:px-6 py-8">
        {/* Enhanced Statistics Bar */}
        <motion.div 
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-gradient-to-r from-[#f20789]/10 via-pink-50 to-purple-50 rounded-2xl p-4 mb-8 border border-[#f20789]/20"
        >
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div className="text-center">
              <div className="text-2xl font-bold text-[#f20789]">{exploreData?.activities?.length || 0}</div>
              <div className="text-sm text-gray-600">AI Activities</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-purple-600">{browsableActivities.length}</div>
              <div className="text-sm text-gray-600">Browse Activities</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-blue-600">{userActivities ? Object.keys(userActivities).length : 0}</div>
              <div className="text-sm text-gray-600">Active Journeys</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-green-600">250+</div>
              <div className="text-sm text-gray-600">Total XP Available</div>
            </div>
          </div>
        </motion.div>

        <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
          {/* Enhanced Tab Navigation with Modern Design and Sliding Indicator */}
          <div className="relative mb-10">
            <div className="relative bg-white rounded-2xl p-2 shadow-lg border border-gray-200">
              <TabsList className="grid w-full grid-cols-3 bg-transparent p-0 h-auto relative">
                {/* Sliding Background Indicator */}
                <motion.div
                  className="absolute top-0 bottom-0 bg-gradient-to-r from-[#f20789] to-pink-600 rounded-xl shadow-md"
                  initial={false}
                  animate={{
                    x: activeTab === 'browse' ? '0%' : activeTab === 'generate' ? '100%' : '200%',
                    width: '33.333%'
                  }}
                  transition={{ type: "spring", stiffness: 300, damping: 30 }}
                  style={{ zIndex: 0 }}
                />
                
                <TabsTrigger 
                  value="browse" 
                  className="relative py-4 px-6 rounded-xl transition-all duration-300 bg-transparent border-0 data-[state=active]:text-white data-[state=inactive]:text-gray-600 data-[state=inactive]:hover:text-gray-800 font-semibold z-10"
                >
                  <motion.div 
                    className="flex items-center gap-2"
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                  >
                    <BookOpen className="h-4 w-4" />
                    <span className="hidden sm:inline">Browse & Discover</span>
                    <span className="sm:hidden">Browse</span>
                  </motion.div>
                </TabsTrigger>
                
                <TabsTrigger 
                  value="generate"
                  className="relative py-4 px-6 rounded-xl transition-all duration-300 bg-transparent border-0 data-[state=active]:text-white data-[state=inactive]:text-gray-600 data-[state=inactive]:hover:text-gray-800 font-semibold z-10"
                >
                  <motion.div 
                    className="flex items-center gap-2"
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                  >
                    <Sparkles className="h-4 w-4" />
                    <span className="hidden sm:inline">AI Generate</span>
                    <span className="sm:hidden">AI</span>
                  </motion.div>
                </TabsTrigger>
                
                <TabsTrigger 
                  value="create"
                  className="relative py-4 px-6 rounded-xl transition-all duration-300 bg-transparent border-0 data-[state=active]:text-white data-[state=inactive]:text-gray-600 data-[state=inactive]:hover:text-gray-800 font-semibold z-10"
                >
                  <motion.div 
                    className="flex items-center gap-2"
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                  >
                    <Plus className="h-4 w-4" />
                    <span className="hidden sm:inline">Create Custom</span>
                    <span className="sm:hidden">Create</span>
                  </motion.div>
                </TabsTrigger>
              </TabsList>
            </div>
            
            {/* Enhanced Progress Dots */}
            <div className="flex justify-center mt-6 space-x-3">
              {['browse', 'generate', 'create'].map((tab, index) => (
                <motion.div 
                  key={tab}
                  className={`w-3 h-3 rounded-full transition-all duration-300 cursor-pointer ${
                    activeTab === tab ? 'bg-[#f20789] shadow-lg' : 'bg-gray-300 hover:bg-gray-400'
                  }`}
                  whileHover={{ scale: 1.2 }}
                  whileTap={{ scale: 0.9 }}
                  animate={{ 
                    scale: activeTab === tab ? 1.2 : 1,
                    boxShadow: activeTab === tab ? '0 0 20px rgba(242, 7, 137, 0.3)' : '0 0 0px rgba(0,0,0,0)'
                  }}
                  onClick={() => setActiveTab(tab)}
                />
              ))}
            </div>
          </div>

          <TabsContent value="browse" className="space-y-6">
            {/* Enhanced Search and Filter System */}
            <motion.div 
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4 }}
              className="bg-white rounded-2xl border border-gray-200 shadow-sm overflow-hidden"
            >
              {/* Header with Activity Discovery */}
              <div className="bg-gradient-to-r from-[#f20789]/5 via-pink-50/50 to-purple-50/50 p-6 border-b border-gray-100">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="w-12 h-12 bg-gradient-to-r from-[#f20789] to-pink-600 rounded-xl flex items-center justify-center flex-shrink-0">
                      <Filter className="h-6 w-6 text-white" />
                    </div>
                    <div>
                      <h3 className="text-xl font-bold text-gray-900">Activity Discovery</h3>
                      <p className="text-sm text-gray-600">Find activities tailored to your goals and interests</p>
                    </div>
                  </div>
                  <Badge className="bg-[#f20789]/10 text-[#f20789] border-[#f20789]/20 font-semibold">
                    {(exploreData?.activities?.length || 0) + browsableActivities.length} available
                  </Badge>
                </div>
              </div>

              {/* Advanced Filter Controls */}
              <div className="p-6 space-y-6">
                {/* Primary Filters Row */}
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                  <div className="space-y-2">
                    <label className="text-sm font-medium text-gray-700">Category</label>
                    <Select value={selectedCategory} onValueChange={setSelectedCategory}>
                      <SelectTrigger className="h-12 bg-white border-gray-300 rounded-xl shadow-sm hover:shadow-md transition-all">
                        <SelectValue placeholder="All Categories" />
                      </SelectTrigger>
                      <SelectContent className="bg-white">
                        <SelectItem value="all">🌟 All Categories</SelectItem>
                        <SelectItem value="productivity">⚡ Productivity</SelectItem>
                        <SelectItem value="learning">📚 Learning</SelectItem>
                        <SelectItem value="habits">🎯 Habits</SelectItem>
                        <SelectItem value="mindfulness">🧘 Mindfulness</SelectItem>
                        <SelectItem value="creativity">🎨 Creativity</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  
                  <div className="space-y-2">
                    <label className="text-sm font-medium text-gray-700">Difficulty Level</label>
                    <Select value={selectedDifficulty} onValueChange={setSelectedDifficulty}>
                      <SelectTrigger className="h-12 bg-white border-gray-300 rounded-xl shadow-sm hover:shadow-md transition-all">
                        <SelectValue placeholder="All Levels" />
                      </SelectTrigger>
                      <SelectContent className="bg-white">
                        <SelectItem value="all">🎯 All Levels</SelectItem>
                        <SelectItem value="beginner">🟢 Beginner</SelectItem>
                        <SelectItem value="intermediate">🟡 Intermediate</SelectItem>
                        <SelectItem value="advanced">🔴 Advanced</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  
                  <div className="space-y-2">
                    <label className="text-sm font-medium text-gray-700">Duration</label>
                    <Select value={selectedDuration} onValueChange={setSelectedDuration}>
                      <SelectTrigger className="h-12 bg-white border-gray-300 rounded-xl shadow-sm hover:shadow-md transition-all">
                        <SelectValue placeholder="Any Duration" />
                      </SelectTrigger>
                      <SelectContent className="bg-white">
                        <SelectItem value="all">⏰ Any Duration</SelectItem>
                        <SelectItem value="7">📅 Up to 1 week</SelectItem>
                        <SelectItem value="14">📋 Up to 2 weeks</SelectItem>
                        <SelectItem value="30">📖 Up to 1 month</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  
                  <div className="space-y-2">
                    <label className="text-sm font-medium text-gray-700">Actions</label>
                    <div className="flex gap-2">
                      <Button 
                        onClick={handleGenerateActivities}
                        disabled={generateActivitiesMutation.isPending}
                        className="flex-1 h-12 bg-gradient-to-r from-[#f20789] to-pink-600 hover:from-[#d1056f] hover:to-pink-700 text-white rounded-xl shadow-md hover:shadow-lg transition-all duration-300"
                      >
                        {generateActivitiesMutation.isPending ? (
                          <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                        ) : (
                          <Sparkles className="h-4 w-4" />
                        )}
                      </Button>
                      <Button 
                        variant="outline"
                        onClick={() => {
                          setSelectedCategory('all');
                          setSelectedDifficulty('all');
                          setSelectedDuration('all');
                        }}
                        className="h-12 px-4 border-gray-300 rounded-xl"
                      >
                        Clear
                      </Button>
                    </div>
                  </div>
                </div>

                {/* Active Filters Display */}
                {(selectedCategory !== 'all' || selectedDifficulty !== 'all' || selectedDuration !== 'all') && (
                  <motion.div 
                    initial={{ opacity: 0, scale: 0.95 }}
                    animate={{ opacity: 1, scale: 1 }}
                    className="flex flex-wrap items-center gap-2 p-4 bg-gray-50 rounded-xl"
                  >
                    <span className="text-sm font-medium text-gray-700">Active filters:</span>
                    {selectedCategory !== 'all' && (
                      <Badge className="bg-[#f20789]/10 text-[#f20789] border-[#f20789]/20">
                        {selectedCategory}
                      </Badge>
                    )}
                    {selectedDifficulty !== 'all' && (
                      <Badge className="bg-blue-50 text-blue-700 border-blue-200">
                        {selectedDifficulty}
                      </Badge>
                    )}
                    {selectedDuration !== 'all' && (
                      <Badge className="bg-green-50 text-green-700 border-green-200">
                        {selectedDuration === '7' ? '1 week' : selectedDuration === '14' ? '2 weeks' : '1 month'}
                      </Badge>
                    )}
                  </motion.div>
                )}

                {/* Quick Access Categories */}
                <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                  {[
                    { label: 'Quick Start', icon: Zap, color: 'bg-yellow-50 border-yellow-200 text-yellow-700', action: () => setSelectedDuration('7') },
                    { label: 'Most Popular', icon: Star, color: 'bg-purple-50 border-purple-200 text-purple-700', action: () => setSelectedCategory('productivity') },
                    { label: 'Beginner Friendly', icon: Target, color: 'bg-green-50 border-green-200 text-green-700', action: () => setSelectedDifficulty('beginner') },
                    { label: 'AI Powered', icon: Brain, color: 'bg-blue-50 border-blue-200 text-blue-700', action: () => handleGenerateActivities() }
                  ].map((category) => (
                    <motion.button
                      key={category.label}
                      whileHover={{ scale: 1.02 }}
                      whileTap={{ scale: 0.98 }}
                      onClick={category.action}
                      className={`p-3 rounded-xl border ${category.color} hover:shadow-md transition-all text-left`}
                    >
                      <div className="flex items-center gap-2">
                        <category.icon className="h-4 w-4" />
                        <span className="font-medium text-sm">{category.label}</span>
                      </div>
                    </motion.button>
                  ))}
                </div>
              </div>
            </motion.div>

            {/* Enhanced Activity Grid with Masonry Layout */}
            {isLoading || activitiesLoading ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-6">
                {[...Array(6)].map((_, i) => (
                  <motion.div
                    key={i}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.3, delay: i * 0.1 }}
                  >
                    <Card className="animate-pulse bg-white shadow-lg rounded-2xl overflow-hidden">
                      <div className="h-2 bg-gradient-to-r from-gray-200 to-gray-300"></div>
                      <CardHeader className="p-6">
                        <div className="flex items-start gap-4">
                          <div className="w-12 h-12 bg-gray-200 rounded-xl"></div>
                          <div className="flex-1 space-y-3">
                            <div className="h-5 bg-gray-200 rounded-lg w-3/4"></div>
                            <div className="h-4 bg-gray-200 rounded w-1/2"></div>
                            <div className="flex gap-2">
                              <div className="h-6 bg-gray-200 rounded-full w-16"></div>
                              <div className="h-6 bg-gray-200 rounded-full w-12"></div>
                            </div>
                          </div>
                        </div>
                      </CardHeader>
                      <CardContent className="p-6 pt-0">
                        <div className="space-y-4">
                          <div className="space-y-2">
                            <div className="h-4 bg-gray-200 rounded"></div>
                            <div className="h-4 bg-gray-200 rounded w-5/6"></div>
                          </div>
                          <div className="grid grid-cols-2 gap-3">
                            <div className="h-16 bg-gray-200 rounded-xl"></div>
                            <div className="h-16 bg-gray-200 rounded-xl"></div>
                          </div>
                          <div className="flex gap-3">
                            <div className="h-12 bg-gray-200 rounded-xl flex-1"></div>
                            <div className="h-12 bg-gray-200 rounded-xl flex-1"></div>
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  </motion.div>
                ))}
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4 sm:gap-6">
                {/* Enhanced AI Generated Activities */}
                {exploreData?.activities?.map((activity: Activity) => {
                  const durationBadge = getDurationBadge(activity.estimatedDuration);
                  
                  return (
                    <motion.div
                      key={activity.id}
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ duration: 0.3 }}
                    >
                      <Card className="bg-white hover:shadow-xl transition-all duration-300 border border-blue-200 hover:border-blue-400 transform hover:-translate-y-1 rounded-xl overflow-hidden">
                        {/* AI Generated Card Header with Special Styling */}
                        <div className="relative">
                          <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-blue-500 to-blue-600"></div>
                          <CardHeader className="pb-4 pt-6">
                            <div className="flex items-start gap-4">
                              {/* AI Icon Container */}
                              <div className="flex-shrink-0">
                                <div className="w-12 h-12 bg-gradient-to-br from-blue-100 to-blue-200 rounded-xl flex items-center justify-center">
                                  <Sparkles className="h-6 w-6 text-blue-600" />
                                </div>
                              </div>
                              
                              {/* Content Area */}
                              <div className="min-w-0 flex-1">
                                <div className="flex items-start justify-between gap-3 mb-3">
                                  <CardTitle className="text-xl font-bold text-gray-900 line-clamp-2 leading-tight">
                                    {activity.title}
                                  </CardTitle>
                                </div>
                                
                                {/* Enhanced Badges Row */}
                                <div className="flex flex-wrap items-center gap-2 mb-3">
                                  <Badge className="bg-blue-100 text-blue-700 border-blue-300 text-xs font-medium">
                                    ✨ AI Generated
                                  </Badge>
                                  <Badge variant="secondary" className={`${durationBadge.color} text-xs font-medium`}>
                                    {durationBadge.text}
                                  </Badge>
                                  <Badge className="bg-[#f20789]/10 text-[#f20789] border-[#f20789]/20 text-xs font-medium">
                                    250 XP
                                  </Badge>
                                </div>
                                
                                {/* Description */}
                                <CardDescription className="line-clamp-3 text-gray-600 leading-relaxed">
                                  {activity.description}
                                </CardDescription>
                              </div>
                            </div>
                          </CardHeader>
                        </div>

                        {/* Enhanced Content Section */}
                        <CardContent className="pt-0 pb-6">
                          <div className="space-y-5">
                            {/* Stats Grid with Blue Theme */}
                            <div className="grid grid-cols-2 gap-4">
                              <div className="bg-blue-50 rounded-lg p-3 border border-blue-200">
                                <div className="flex items-center gap-2">
                                  <div className="w-8 h-8 bg-blue-100 rounded-lg flex items-center justify-center">
                                    <Target className="h-4 w-4 text-blue-600" />
                                  </div>
                                  <div>
                                    <p className="text-xs text-blue-700 font-medium uppercase tracking-wide">Milestones</p>
                                    <p className="text-sm font-bold text-blue-800">
                                      {activity.totalMilestones} steps
                                    </p>
                                  </div>
                                </div>
                              </div>
                              
                              <div className="bg-green-50 rounded-lg p-3 border border-green-200">
                                <div className="flex items-center gap-2">
                                  <div className="w-8 h-8 bg-green-100 rounded-lg flex items-center justify-center">
                                    <Clock className="h-4 w-4 text-green-600" />
                                  </div>
                                  <div>
                                    <p className="text-xs text-green-700 font-medium uppercase tracking-wide">Duration</p>
                                    <p className="text-sm font-bold text-green-800">
                                      {activity.estimatedDuration} days
                                    </p>
                                  </div>
                                </div>
                              </div>
                            </div>
                            
                            {/* Action Buttons */}
                            <div className="flex flex-col sm:flex-row gap-3">
                              <Button 
                                variant="outline"
                                size="default"
                                className="flex-1 border-2 border-blue-300 text-blue-700 bg-white hover:bg-white hover:border-blue-400 h-11 font-medium"
                                onClick={() => handleViewJourney(activity.id)}
                              >
                                <BookOpen className="h-4 w-4 mr-2" />
                                <span className="hidden sm:inline">View Details</span>
                                <span className="sm:hidden">View</span>
                              </Button>
                              <Button 
                                size="default"
                                className="flex-1 bg-gradient-to-r from-[#f20789] to-pink-600 hover:from-[#d1056f] hover:to-pink-700 text-white h-11 font-medium shadow-md hover:shadow-lg"
                                onClick={() => handleStartJourney(activity.id)}
                                disabled={startActivityMutation.isPending}
                              >
                                {startActivityMutation.isPending ? (
                                  <>
                                    <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin mr-2"></div>
                                    <span className="hidden sm:inline">Starting...</span>
                                    <span className="sm:hidden">...</span>
                                  </>
                                ) : (
                                  <>
                                    <Play className="h-4 w-4 mr-2" />
                                    <span className="hidden sm:inline">Start Journey</span>
                                    <span className="sm:hidden">Start</span>
                                  </>
                                )}
                              </Button>
                            </div>
                          </div>
                        </CardContent>
                      </Card>
                    </motion.div>
                  );
                })}
                
                {/* Enhanced Regular Activities */}
                {browsableActivities.map((activity: any) => (
                  <motion.div
                    key={`regular-${activity.id}`}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.3, delay: 0.1 }}
                  >
                    <Card className="bg-white hover:shadow-xl transition-all duration-300 border border-gray-200 hover:border-[#f20789]/30 transform hover:-translate-y-1 rounded-xl overflow-hidden">
                      {/* Card Header with Enhanced Layout */}
                      <div className="relative">
                        <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-[#f20789] to-pink-600"></div>
                        <CardHeader className="pb-4 pt-6">
                          <div className="flex items-start gap-4">
                            {/* Icon Container */}
                            <div className="flex-shrink-0">
                              <div className="w-12 h-12 bg-gradient-to-br from-gray-100 to-gray-200 rounded-xl flex items-center justify-center">
                                {getActivityTypeIcon(activity.type || 'activity')}
                              </div>
                            </div>
                            
                            {/* Content Area */}
                            <div className="min-w-0 flex-1">
                              <div className="flex items-start justify-between gap-3 mb-3">
                                <h3 className="font-bold text-gray-900 line-clamp-2 leading-tight text-xl">
                                  {activity.title}
                                </h3>
                              </div>
                              
                              {/* Badges Row */}
                              <div className="flex flex-wrap items-center gap-2 mb-3">
                                <Badge className={`${getDifficultyBadgeColor(activity.difficulty || 'easy')} text-xs font-medium`}>
                                  {activity.difficulty || 'Easy'}
                                </Badge>
                                <Badge variant="outline" className="text-xs border-gray-300 bg-gray-50">
                                  {activity.type || 'Activity'}
                                </Badge>
                                <Badge className="bg-[#f20789]/10 text-[#f20789] border-[#f20789]/20 text-xs font-medium">
                                  {activity.xpReward || 100} XP
                                </Badge>
                              </div>
                              
                              {/* Description */}
                              <p className="text-sm text-gray-600 line-clamp-3 leading-relaxed">
                                {activity.description}
                              </p>
                            </div>
                          </div>
                        </CardHeader>
                      </div>

                      {/* Enhanced Content Section */}
                      <CardContent className="pt-0 pb-6">
                        <div className="space-y-5">
                          {/* Stats Grid */}
                          <div className="grid grid-cols-2 gap-4">
                            <div className="bg-green-50 rounded-lg p-3 border border-green-200">
                              <div className="flex items-center gap-2">
                                <div className="w-8 h-8 bg-green-100 rounded-lg flex items-center justify-center">
                                  <Clock className="h-4 w-4 text-green-600" />
                                </div>
                                <div>
                                  <p className="text-xs text-green-700 font-medium uppercase tracking-wide">Duration</p>
                                  <p className="text-sm font-bold text-green-800">
                                    {activity.estimatedDuration || activity.duration || 7} days
                                  </p>
                                </div>
                              </div>
                            </div>
                            
                            <div className="bg-blue-50 rounded-lg p-3 border border-blue-200">
                              <div className="flex items-center gap-2">
                                <div className="w-8 h-8 bg-blue-100 rounded-lg flex items-center justify-center">
                                  <Target className="h-4 w-4 text-blue-600" />
                                </div>
                                <div>
                                  <p className="text-xs text-blue-700 font-medium uppercase tracking-wide">Steps</p>
                                  <p className="text-sm font-bold text-blue-800">
                                    {activity.totalMilestones || 5} milestones
                                  </p>
                                </div>
                              </div>
                            </div>
                          </div>
                          
                          {/* Action Buttons */}
                          <div className="flex flex-col sm:flex-row gap-3">
                            <Button
                              size="default"
                              variant="outline"
                              onClick={() => {
                                const route = activity.type === 'journey' ? `/journey/${activity.id}` :
                                            activity.type === 'challenge' ? `/challenge/${activity.id}` :
                                            `/activity-details/${activity.id}`;
                                setLocation(route);
                              }}
                              className="flex-1 border-2 border-gray-300 hover:border-gray-400 bg-white hover:bg-white h-11 font-medium"
                            >
                              <BookOpen className="h-4 w-4 mr-2" />
                              <span className="hidden sm:inline">View Details</span>
                              <span className="sm:hidden">View</span>
                            </Button>
                            <Button
                              size="default"
                              onClick={() => handleStartActivity(activity)}
                              disabled={isStarting}
                              className="flex-1 bg-gradient-to-r from-[#f20789] to-pink-600 hover:from-[#d1056f] hover:to-pink-700 text-white h-11 font-medium shadow-md hover:shadow-lg"
                            >
                              {isStarting ? (
                                <>
                                  <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin mr-2"></div>
                                  <span className="hidden sm:inline">Starting...</span>
                                  <span className="sm:hidden">...</span>
                                </>
                              ) : (
                                <>
                                  <Play className="h-4 w-4 mr-2" />
                                  <span className="hidden sm:inline">Start Journey</span>
                                  <span className="sm:hidden">Start</span>
                                </>
                              )}
                            </Button>
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  </motion.div>
                ))}
              </div>
            )}

            {/* Enhanced Empty State with Discovery Encouragement */}
            {(!exploreData?.activities?.length && !browsableActivities.length) && (
              <motion.div 
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.5 }}
                className="text-center py-20 px-4"
              >
                <div className="max-w-3xl mx-auto">
                  {/* Enhanced Icon with Animation */}
                  <motion.div 
                    className="w-32 h-32 bg-gradient-to-br from-[#f20789]/10 to-purple-100 rounded-full flex items-center justify-center mx-auto mb-8"
                    animate={{ 
                      scale: [1, 1.05, 1],
                      rotate: [0, 5, -5, 0]
                    }}
                    transition={{ 
                      duration: 4,
                      repeat: Infinity,
                      ease: "easeInOut"
                    }}
                  >
                    <BookOpen className="h-16 w-16 text-[#f20789]" />
                  </motion.div>
                  
                  <h3 className="text-3xl font-bold text-gray-900 mb-4">
                    Your Journey Awaits
                  </h3>
                  <p className="text-lg text-gray-600 mb-8 leading-relaxed max-w-2xl mx-auto">
                    Discover personalized activities tailored to your goals. Use AI to generate custom journeys, 
                    browse curated experiences, or create something completely unique.
                  </p>
                  
                  {/* Action Grid */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 mb-10">
                    <motion.div
                      whileHover={{ scale: 1.02, y: -2 }}
                      className="p-6 bg-gradient-to-br from-blue-50 to-blue-100 rounded-2xl border border-blue-200"
                    >
                      <Brain className="h-8 w-8 text-blue-600 mx-auto mb-3" />
                      <h4 className="font-semibold text-blue-900 mb-2">AI Generated</h4>
                      <p className="text-sm text-blue-700 mb-4">Smart activities based on your preferences</p>
                      <Button 
                        onClick={handleGenerateActivities}
                        disabled={generateActivitiesMutation.isPending}
                        className="w-full bg-blue-600 hover:bg-blue-700 text-white rounded-xl"
                        size="sm"
                      >
                        {generateActivitiesMutation.isPending ? (
                          <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                        ) : (
                          <>
                            <Sparkles className="h-4 w-4 mr-2" />
                            Generate Now
                          </>
                        )}
                      </Button>
                    </motion.div>
                    
                    <motion.div
                      whileHover={{ scale: 1.02, y: -2 }}
                      className="p-6 bg-gradient-to-br from-purple-50 to-purple-100 rounded-2xl border border-purple-200"
                    >
                      <Target className="h-8 w-8 text-purple-600 mx-auto mb-3" />
                      <h4 className="font-semibold text-purple-900 mb-2">Browse Library</h4>
                      <p className="text-sm text-purple-700 mb-4">Explore curated activities and challenges</p>
                      <Button 
                        onClick={() => {
                          setSelectedCategory('all');
                          setSelectedDifficulty('all');
                          setSelectedDuration('all');
                        }}
                        variant="outline"
                        className="w-full border-purple-300 text-purple-700 hover:bg-purple-50 rounded-xl"
                        size="sm"
                      >
                        <Route className="h-4 w-4 mr-2" />
                        Browse All
                      </Button>
                    </motion.div>
                    
                    <motion.div
                      whileHover={{ scale: 1.02, y: -2 }}
                      className="p-6 bg-gradient-to-br from-[#f20789]/10 to-pink-100 rounded-2xl border border-pink-200 sm:col-span-2 lg:col-span-1"
                    >
                      <Plus className="h-8 w-8 text-[#f20789] mx-auto mb-3" />
                      <h4 className="font-semibold text-gray-900 mb-2">Create Custom</h4>
                      <p className="text-sm text-gray-700 mb-4">Design your own personalized journey</p>
                      <Button 
                        onClick={() => setLocation('/create-activity')}
                        className="w-full bg-gradient-to-r from-[#f20789] to-pink-600 hover:from-[#d1056f] hover:to-pink-700 text-white rounded-xl"
                        size="sm"
                      >
                        <Rocket className="h-4 w-4 mr-2" />
                        Create Now
                      </Button>
                    </motion.div>
                  </div>
                  
                  {/* Additional Tips */}
                  <div className="bg-gray-50 rounded-2xl p-6 border border-gray-200">
                    <h4 className="font-semibold text-gray-900 mb-4">Getting Started Tips</h4>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm text-gray-600">
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 bg-yellow-100 rounded-lg flex items-center justify-center">
                          <Zap className="h-4 w-4 text-yellow-600" />
                        </div>
                        <span>Try "Quick Start" activities for immediate results</span>
                      </div>
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 bg-purple-100 rounded-lg flex items-center justify-center">
                          <Star className="h-4 w-4 text-purple-600" />
                        </div>
                        <span>Most popular activities have proven success rates</span>
                      </div>
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 bg-blue-100 rounded-lg flex items-center justify-center">
                          <Users className="h-4 w-4 text-blue-600" />
                        </div>
                        <span>Invite accountability partners for better results</span>
                      </div>
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 bg-green-100 rounded-lg flex items-center justify-center">
                          <Trophy className="h-4 w-4 text-green-600" />
                        </div>
                        <span>Earn XP and unlock achievements as you progress</span>
                      </div>
                    </div>
                  </div>
                </div>
              </motion.div>
            )}
            
            {/* Enhanced Quick Actions Section */}
            {(exploreData?.activities?.length || browsableActivities.length) && (
              <motion.div 
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.4, delay: 0.2 }}
                className="bg-gradient-to-r from-gray-50 to-white p-6 rounded-2xl border border-gray-200"
              >
                <div className="text-center">
                  <h4 className="font-semibold text-gray-800 mb-2">Want something different?</h4>
                  <p className="text-sm text-gray-600 mb-4">Create a completely personalized activity journey</p>
                  <Button 
                    onClick={() => setLocation('/create-activity')}
                    variant="outline"
                    className="border-[#f20789] text-[#f20789] hover:bg-[#f20789] hover:text-white h-11 px-6"
                  >
                    <Plus className="h-4 w-4 mr-2" />
                    Create Custom Activity
                  </Button>
                </div>
              </motion.div>
            )}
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