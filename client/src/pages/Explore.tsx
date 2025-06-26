import { useState } from 'react';
import { useQuery, useMutation } from '@tanstack/react-query';
import { useLocation } from 'wouter';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Sparkles, Clock, Target, Brain, Zap, Filter } from 'lucide-react';
import { apiRequest, queryClient } from '@/lib/queryClient';

interface Activity {
  id: number;
  title: string;
  description: string;
  focusArea: string;
  totalMilestones: number;
  estimatedDuration: number;
}

export default function Explore() {
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [selectedDifficulty, setSelectedDifficulty] = useState('all');
  const [selectedDuration, setSelectedDuration] = useState('all');
  const [activeTab, setActiveTab] = useState('browse');
  const [, setLocation] = useLocation();

  // Fetch available activities with filters
  const { data: exploreData, isLoading } = useQuery({
    queryKey: ['/api/ai/explore-activities', selectedCategory, selectedDifficulty, selectedDuration],
    queryFn: () => 
      fetch(`/api/ai/explore-activities?category=${selectedCategory}&difficulty=${selectedDifficulty}&duration=${selectedDuration}`)
        .then(res => res.json())
  });

  // Generate new activities mutation
  const generateActivitiesMutation = useMutation({
    mutationFn: (data: { focusArea: string; count: number }) =>
      fetch('/api/ai/generate-activities', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      }).then(res => res.json()),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/ai/explore-activities'] });
    },
  });

  // Generate custom journey mutation
  const generateJourneyMutation = useMutation({
    mutationFn: (data: { theme: string; duration: number; difficulty: string }) =>
      fetch('/api/ai/generate-journey', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      }).then(res => res.json()),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/ai/explore-activities'] });
    },
  });

  const handleGenerateActivities = () => {
    generateActivitiesMutation.mutate({
      focusArea: selectedCategory === 'all' ? 'productivity' : selectedCategory,
      count: 5
    });
  };

  const handleGenerateJourney = (theme: string, duration: number, difficulty: string) => {
    generateJourneyMutation.mutate({ theme, duration, difficulty });
  };

  // Start journey mutation
  const startJourneyMutation = useMutation({
    mutationFn: async (activityId: number) => {
      // First create the user activity
      const userActivityResponse = await apiRequest('POST', '/api/user-activities', {
        activityId,
        status: 'active'
      });
      const userActivityData = await userActivityResponse.json();
      
      // Log the journey start in activity history
      await apiRequest('POST', '/api/activity-history', {
        actionType: 'activity_started',
        actionDescription: `Started new journey`,
        activityId: activityId,
        userActivityId: userActivityData.id,
        metadata: { source: 'explore_page', journey_type: 'template' }
      });
      
      return userActivityData;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/user-activities'] });
      queryClient.invalidateQueries({ queryKey: ['/api/activity-history'] });
      setLocation('/milestone-tracker');
    },
  });

  const handleStartJourney = (activityId: number) => {
    startJourneyMutation.mutate(activityId);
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
            <h1 className="text-3xl font-bold">Explore AI Journeys</h1>
          </div>
          <p className="text-pink-100 text-lg">
            Discover unlimited, personalized growth experiences powered by AI
          </p>
        </div>
      </div>

      <div className="container mx-auto px-4 py-8">
        <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
          <TabsList className="grid w-full grid-cols-2 bg-gray-100 p-1 rounded-lg">
            <TabsTrigger 
              value="browse" 
              className="data-[state=active]:bg-[#f20789] data-[state=active]:text-white data-[state=inactive]:bg-white data-[state=inactive]:text-black"
            >
              Browse Activities
            </TabsTrigger>
            <TabsTrigger 
              value="create"
              className="data-[state=active]:bg-[#f20789] data-[state=active]:text-white data-[state=inactive]:bg-white data-[state=inactive]:text-black"
            >
              Create Journey
            </TabsTrigger>
          </TabsList>

          <TabsContent value="browse" className="space-y-6">
            {/* Filters */}
            <Card className="bg-white">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Filter className="h-5 w-5" />
                  Filter Activities
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                  <div className="bg-white p-3 rounded-lg">
                    <label className="text-sm font-medium mb-2 block">Category</label>
                    <Select value={selectedCategory} onValueChange={setSelectedCategory}>
                      <SelectTrigger className="bg-white">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="all">All Categories</SelectItem>
                        <SelectItem value="productivity">Productivity</SelectItem>
                        <SelectItem value="learning">Learning</SelectItem>
                        <SelectItem value="habits">Habits</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="bg-white p-3 rounded-lg">
                    <label className="text-sm font-medium mb-2 block">Difficulty</label>
                    <Select value={selectedDifficulty} onValueChange={setSelectedDifficulty}>
                      <SelectTrigger className="bg-white">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="all">All Levels</SelectItem>
                        <SelectItem value="beginner">Beginner</SelectItem>
                        <SelectItem value="intermediate">Intermediate</SelectItem>
                        <SelectItem value="advanced">Advanced</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="bg-white p-3 rounded-lg">
                    <label className="text-sm font-medium mb-2 block">Duration</label>
                    <Select value={selectedDuration} onValueChange={setSelectedDuration}>
                      <SelectTrigger className="bg-white">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="all">Any Duration</SelectItem>
                        <SelectItem value="7">Up to 1 week</SelectItem>
                        <SelectItem value="14">Up to 2 weeks</SelectItem>
                        <SelectItem value="30">Up to 1 month</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="flex items-end">
                    <Button 
                      onClick={handleGenerateActivities}
                      disabled={generateActivitiesMutation.isPending}
                      className="w-full bg-pink-600 hover:bg-pink-700"
                    >
                      {generateActivitiesMutation.isPending ? (
                        <>Generating...</>
                      ) : (
                        <>
                          <Sparkles className="h-4 w-4 mr-2" />
                          Generate New
                        </>
                      )}
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Activities Grid */}
            {isLoading ? (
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
                {exploreData?.activities?.map((activity: Activity) => {
                  const durationBadge = getDurationBadge(activity.estimatedDuration);
                  
                  return (
                    <Card key={activity.id} className="hover:shadow-lg transition-shadow bg-white">
                      <CardHeader>
                        <div className="flex items-start justify-between">
                          <div className="flex items-center gap-2">
                            {getCategoryIcon(activity.focusArea)}
                            <CardTitle className="text-lg">{activity.title}</CardTitle>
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
                          <Button 
                            className="w-full bg-pink-600 hover:bg-pink-700"
                            onClick={() => handleStartJourney(activity.id)}
                            disabled={startJourneyMutation.isPending}
                          >
                            {startJourneyMutation.isPending ? 'Starting...' : 'Start Journey'}
                          </Button>
                        </div>
                      </CardContent>
                    </Card>
                  );
                })}
              </div>
            )}

            {exploreData && exploreData.totalCount === 0 && (
              <div className="text-center py-12">
                <Sparkles className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                <h3 className="text-lg font-semibold text-gray-600">No activities found</h3>
                <p className="text-gray-500 mb-4">Try adjusting your filters or generate new content</p>
                <Button onClick={handleGenerateActivities} className="bg-pink-600 hover:bg-pink-700">
                  Generate Activities
                </Button>
              </div>
            )}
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

                            <Button 
                              className="w-full bg-pink-600 hover:bg-pink-700"
                              onClick={() => {
                                if (generateJourneyMutation.data?.journey?.activities?.[0]) {
                                  handleStartJourney(generateJourneyMutation.data.journey.activities[0].id);
                                }
                              }}
                              disabled={startJourneyMutation.isPending}
                            >
                              {startJourneyMutation.isPending ? 'Starting Journey...' : 'Start This Journey'}
                            </Button>
                          </div>
                        </CardContent>
                      </Card>
                    ) : (
                      <div className="text-center py-12 border-2 border-dashed border-gray-200 rounded-lg">
                        <Brain className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                        <h3 className="text-lg font-semibold text-gray-600">Create Your Custom Journey</h3>
                        <p className="text-gray-500">
                          Select a template or describe your goals to generate a personalized learning path
                        </p>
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