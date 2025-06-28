import { useState } from 'react';
import { useQuery, useMutation } from '@tanstack/react-query';
import { useLocation, useParams } from 'wouter';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { Separator } from '@/components/ui/separator';
import { 
  ArrowLeft, 
  Clock, 
  Target, 
  Users, 
  Trophy, 
  CheckCircle, 
  Circle,
  Sparkles,
  Brain,
  Zap,
  Star
} from 'lucide-react';
import { apiRequest, queryClient } from '@/lib/queryClient';

interface JourneyActivity {
  id: number;
  title: string;
  description: string;
  focusArea: string;
  totalMilestones: number;
  estimatedDuration: number;
}

interface JourneyMilestone {
  id: number;
  title: string;
  description: string;
  orderIndex: number;
  xpReward: number;
}

export default function JourneyDetail() {
  const { activityId } = useParams();
  const [, setLocation] = useLocation();
  const [showFullDescription, setShowFullDescription] = useState(false);

  // Fetch journey details
  const { data: activity, isLoading } = useQuery({
    queryKey: ['/api/activities', activityId],
    queryFn: () => fetch(`/api/activities/${activityId}`).then(res => res.json()),
    enabled: !!activityId
  });

  // Fetch journey milestones
  const { data: milestones } = useQuery({
    queryKey: ['/api/activities', activityId, 'milestones'],
    queryFn: () => fetch(`/api/activities/${activityId}/milestones`).then(res => res.json()),
    enabled: !!activityId
  });

  // Start journey mutation
  const startJourneyMutation = useMutation({
    mutationFn: async () => {
      // Create the user activity
      const userActivityResponse = await apiRequest('POST', '/api/user-activities', {
        activityId: parseInt(activityId!),
        status: 'active'
      });
      const userActivityData = await userActivityResponse.json();
      
      // Log the journey start in activity history
      await apiRequest('POST', '/api/activity-history', {
        actionType: 'activity_started',
        actionDescription: `Started new journey: ${activity?.title}`,
        activityId: parseInt(activityId!),
        userActivityId: userActivityData.id,
        metadata: { source: 'journey_detail_page', journey_type: 'template' }
      });
      
      return userActivityData;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/user-activities'] });
      queryClient.invalidateQueries({ queryKey: ['/api/activity-history'] });
      setLocation('/milestone-tracker');
    },
  });

  const handleStartJourney = () => {
    startJourneyMutation.mutate();
  };

  const getCategoryIcon = (focusArea: string) => {
    switch (focusArea?.toLowerCase()) {
      case 'learning':
      case 'ai':
      case 'data science':
      case 'development':
        return <Brain className="h-5 w-5 text-blue-600" />;
      case 'productivity':
      case 'time management':
        return <Target className="h-5 w-5 text-green-600" />;
      case 'wellness':
      case 'mindfulness':
      case 'health':
        return <Sparkles className="h-5 w-5 text-purple-600" />;
      case 'creative':
      case 'creativity':
      case 'design':
        return <Zap className="h-5 w-5 text-orange-600" />;
      default:
        return <Star className="h-5 w-5 text-pink-600" />;
    }
  };

  const getDifficultyColor = (difficulty: string) => {
    switch (difficulty) {
      case 'beginner':
        return 'bg-green-100 text-green-800';
      case 'intermediate':
        return 'bg-yellow-100 text-yellow-800';
      case 'advanced':
        return 'bg-red-100 text-red-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-white">
        <div className="container mx-auto px-4 py-8">
          <div className="animate-pulse">
            <div className="h-8 bg-gray-200 rounded w-1/4 mb-6"></div>
            <div className="h-12 bg-gray-200 rounded w-3/4 mb-4"></div>
            <div className="h-4 bg-gray-200 rounded w-1/2 mb-8"></div>
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              <div className="lg:col-span-2 space-y-6">
                <div className="h-64 bg-gray-200 rounded"></div>
              </div>
              <div className="space-y-6">
                <div className="h-48 bg-gray-200 rounded"></div>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (!activity) {
    return (
      <div className="min-h-screen bg-white flex items-center justify-center">
        <div className="text-center">
          <h2 className="text-2xl font-bold text-gray-900 mb-2">Journey Not Found</h2>
          <p className="text-gray-600 mb-4">The journey you're looking for doesn't exist.</p>
          <Button onClick={() => setLocation('/explore')} variant="outline">
            Back to Explore
          </Button>
        </div>
      </div>
    );
  }

  const totalXP = milestones?.reduce((sum: number, milestone: JourneyMilestone) => sum + milestone.xpReward, 0) || 0;

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-white">
      <div className="container mx-auto px-4 py-6">
        {/* Header */}
        <div className="flex items-center gap-4 mb-6">
          <Button
            variant="ghost"
            size="sm"
            onClick={() => setLocation('/explore')}
            className="flex items-center gap-2 hover:bg-white/50"
          >
            <ArrowLeft className="h-4 w-4" />
            Back to Explore
          </Button>
        </div>

        {/* Hero Section */}
        <Card className="mb-8 bg-gradient-to-r from-pink-50 via-purple-50 to-blue-50 border-none shadow-lg">
          <CardContent className="p-8">
            <div className="flex items-start gap-6">
              <div className="p-4 bg-white rounded-2xl shadow-sm">
                {getCategoryIcon(activity.focusArea)}
              </div>
              <div className="flex-1">
                <h1 className="text-4xl font-bold text-gray-900 mb-4 leading-tight">{activity.title}</h1>
                
                {/* Key Stats Row */}
                <div className="flex flex-wrap items-center gap-3 mb-6">
                  <Badge className={`${getDifficultyColor('intermediate')} px-3 py-1 text-sm`}>
                    {activity.difficulty || 'Intermediate'}
                  </Badge>
                  <div className="flex items-center gap-2 bg-white/70 px-3 py-1 rounded-full">
                    <Clock className="h-4 w-4 text-gray-600" />
                    <span className="text-sm font-medium">{activity.estimatedDuration} days</span>
                  </div>
                  <div className="flex items-center gap-2 bg-white/70 px-3 py-1 rounded-full">
                    <Target className="h-4 w-4 text-gray-600" />
                    <span className="text-sm font-medium">{activity.totalMilestones} milestones</span>
                  </div>
                  <div className="flex items-center gap-2 bg-white/70 px-3 py-1 rounded-full">
                    <Trophy className="h-4 w-4 text-yellow-600" />
                    <span className="text-sm font-medium">{totalXP} XP</span>
                  </div>
                </div>
                
                {/* Description */}
                <div className="bg-white/70 backdrop-blur-sm rounded-xl p-6">
                  <p className="text-gray-700 text-lg leading-relaxed">
                    {showFullDescription 
                      ? activity.description 
                      : activity.description?.length > 200 
                        ? `${activity.description.slice(0, 200)}...` 
                        : activity.description
                    }
                    {activity.description?.length > 200 && (
                      <button
                        onClick={() => setShowFullDescription(!showFullDescription)}
                        className="text-pink-600 hover:text-pink-700 ml-2 font-medium underline underline-offset-2"
                      >
                        {showFullDescription ? 'Show less' : 'Read more'}
                      </button>
                    )}
                  </p>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Main Content */}
          <div className="lg:col-span-2 space-y-8">
            {/* Journey Milestones */}
            <Card className="bg-white shadow-lg border-0">
              <CardHeader className="bg-gradient-to-r from-pink-50 to-purple-50 rounded-t-lg">
                <CardTitle className="flex items-center gap-3 text-xl">
                  <div className="p-2 bg-pink-100 rounded-lg">
                    <Target className="h-5 w-5 text-pink-600" />
                  </div>
                  Journey Milestones
                </CardTitle>
                <CardDescription className="text-gray-600">
                  Complete these milestones to finish your journey and earn XP
                </CardDescription>
              </CardHeader>
              <CardContent className="p-6">
                <div className="space-y-4">
                  {milestones?.map((milestone: JourneyMilestone, index: number) => (
                    <div key={`milestone-${milestone.id || index}`} className="group relative">
                      <div className="flex items-start gap-4 p-5 rounded-xl border-2 border-gray-100 hover:border-pink-200 hover:shadow-md transition-all duration-200 bg-gradient-to-r from-white to-gray-50">
                        <div className="flex-shrink-0 mt-1">
                          <div className="relative">
                            <div className="w-8 h-8 rounded-full bg-gradient-to-br from-pink-100 to-purple-100 flex items-center justify-center border-2 border-pink-200">
                              <span className="text-sm font-bold text-pink-600">{index + 1}</span>
                            </div>
                            {index < (milestones?.length || 0) - 1 && (
                              <div className="absolute top-10 left-1/2 transform -translate-x-1/2 w-0.5 h-6 bg-gradient-to-b from-pink-200 to-transparent"></div>
                            )}
                          </div>
                        </div>
                        <div className="flex-1">
                          <div className="flex items-start justify-between mb-3">
                            <h4 className="font-semibold text-gray-900 text-lg group-hover:text-pink-700 transition-colors">
                              {milestone.title}
                            </h4>
                            <Badge className="bg-gradient-to-r from-yellow-100 to-orange-100 text-yellow-800 border-yellow-200 font-medium">
                              +{milestone.xpReward} XP
                            </Badge>
                          </div>
                          <p className="text-gray-600 leading-relaxed">{milestone.description}</p>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>

            {/* What You'll Learn */}
            <Card className="bg-white shadow-lg border-0">
              <CardHeader className="bg-gradient-to-r from-blue-50 to-green-50 rounded-t-lg">
                <CardTitle className="flex items-center gap-3 text-xl">
                  <div className="p-2 bg-blue-100 rounded-lg">
                    <Brain className="h-5 w-5 text-blue-600" />
                  </div>
                  What You'll Achieve
                </CardTitle>
              </CardHeader>
              <CardContent className="p-6">
                <div className="grid grid-cols-1 gap-4">
                  {[
                    { text: 'Build sustainable habits that last beyond the journey', icon: '🎯' },
                    { text: 'Develop practical skills you can apply immediately', icon: '⚡' },
                    { text: 'Track your progress with detailed milestone breakdowns', icon: '📊' },
                    { text: 'Earn XP and achievements for completing challenges', icon: '🏆' },
                    { text: 'Join a community of like-minded growth seekers', icon: '🤝' }
                  ].map((benefit, index) => (
                    <div key={`benefit-${index}`} className="flex items-start gap-4 p-4 rounded-xl bg-gradient-to-r from-green-50 to-blue-50 hover:from-green-100 hover:to-blue-100 transition-all duration-200">
                      <div className="text-2xl">{benefit.icon}</div>
                      <div className="flex-1">
                        <span className="text-gray-700 font-medium leading-relaxed">{benefit.text}</span>
                      </div>
                      <CheckCircle className="h-5 w-5 text-green-600 mt-0.5 flex-shrink-0" />
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            {/* Start Journey Card - Featured */}
            <Card className="bg-gradient-to-br from-pink-500 to-purple-600 border-0 shadow-xl text-white sticky top-6">
              <CardContent className="p-8 text-center">
                <div className="mb-6">
                  <div className="relative">
                    <div className="absolute inset-0 bg-white/20 rounded-full animate-pulse"></div>
                    <Sparkles className="h-16 w-16 text-white mx-auto mb-4 relative z-10" />
                  </div>
                  <h3 className="font-bold text-xl text-white mb-3">Ready to Transform?</h3>
                  <p className="text-pink-100 leading-relaxed">
                    Start your journey and track your progress through each milestone
                  </p>
                </div>
                
                <Button 
                  className="w-full bg-white text-pink-600 hover:bg-gray-100 font-bold text-lg py-3 shadow-lg transform hover:scale-105 transition-all duration-200"
                  onClick={handleStartJourney}
                  disabled={startJourneyMutation.isPending}
                  size="lg"
                >
                  {startJourneyMutation.isPending ? (
                    <div className="flex items-center gap-2">
                      <div className="w-4 h-4 border-2 border-pink-600 border-t-transparent rounded-full animate-spin"></div>
                      Starting Journey...
                    </div>
                  ) : (
                    'Start This Journey'
                  )}
                </Button>
                
                <p className="text-xs text-pink-100 mt-4 opacity-80">
                  Pause or modify your journey anytime
                </p>
              </CardContent>
            </Card>

            {/* Journey Stats */}
            <Card className="bg-white shadow-lg border-0">
              <CardHeader className="bg-gradient-to-r from-gray-50 to-blue-50 rounded-t-lg">
                <CardTitle className="flex items-center gap-2 text-lg">
                  <div className="p-2 bg-blue-100 rounded-lg">
                    <Target className="h-4 w-4 text-blue-600" />
                  </div>
                  Journey Details
                </CardTitle>
              </CardHeader>
              <CardContent className="p-6 space-y-5">
                <div className="grid grid-cols-2 gap-4">
                  <div className="text-center p-4 bg-gradient-to-br from-pink-50 to-purple-50 rounded-xl">
                    <div className="text-2xl font-bold text-pink-600">{activity.estimatedDuration}</div>
                    <div className="text-xs text-gray-600 mt-1">Days</div>
                  </div>
                  <div className="text-center p-4 bg-gradient-to-br from-blue-50 to-green-50 rounded-xl">
                    <div className="text-2xl font-bold text-blue-600">{activity.totalMilestones}</div>
                    <div className="text-xs text-gray-600 mt-1">Milestones</div>
                  </div>
                </div>
                
                <div className="grid grid-cols-2 gap-4">
                  <div className="text-center p-4 bg-gradient-to-br from-yellow-50 to-orange-50 rounded-xl">
                    <div className="text-2xl font-bold text-yellow-600">{totalXP}</div>
                    <div className="text-xs text-gray-600 mt-1">Total XP</div>
                  </div>
                  <div className="text-center p-4 bg-gradient-to-br from-green-50 to-teal-50 rounded-xl">
                    <div className="text-sm font-bold text-green-600 capitalize">{activity.focusArea}</div>
                    <div className="text-xs text-gray-600 mt-1">Focus Area</div>
                  </div>
                </div>
                
                <Separator />
                
                <div className="space-y-3">
                  <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                    <span className="text-gray-600 text-sm">Daily commitment</span>
                    <span className="font-semibold text-gray-900">15-30 min</span>
                  </div>
                  <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                    <span className="text-gray-600 text-sm">Difficulty level</span>
                    <Badge className={getDifficultyColor('intermediate')}>
                      Intermediate
                    </Badge>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Community Stats */}
            <Card className="bg-white shadow-lg border-0">
              <CardHeader className="bg-gradient-to-r from-blue-50 to-green-50 rounded-t-lg">
                <CardTitle className="flex items-center gap-2 text-lg">
                  <div className="p-2 bg-green-100 rounded-lg">
                    <Users className="h-4 w-4 text-green-600" />
                  </div>
                  Community Impact
                </CardTitle>
              </CardHeader>
              <CardContent className="p-6 space-y-4">
                <div className="flex items-center justify-between p-4 bg-gradient-to-r from-blue-50 to-purple-50 rounded-xl">
                  <div className="flex items-center gap-3">
                    <div className="p-2 bg-blue-100 rounded-lg">
                      <Users className="h-4 w-4 text-blue-600" />
                    </div>
                    <span className="text-gray-700 font-medium">Completed</span>
                  </div>
                  <span className="font-bold text-xl text-blue-600">2,847</span>
                </div>
                
                <div className="flex items-center justify-between p-4 bg-gradient-to-r from-green-50 to-teal-50 rounded-xl">
                  <div className="flex items-center gap-3">
                    <div className="p-2 bg-green-100 rounded-lg">
                      <CheckCircle className="h-4 w-4 text-green-600" />
                    </div>
                    <span className="text-gray-700 font-medium">Success rate</span>
                  </div>
                  <span className="font-bold text-xl text-green-600">89%</span>
                </div>
                
                <div className="flex items-center justify-between p-4 bg-gradient-to-r from-yellow-50 to-orange-50 rounded-xl">
                  <div className="flex items-center gap-3">
                    <div className="p-2 bg-yellow-100 rounded-lg">
                      <Star className="h-4 w-4 text-yellow-600" />
                    </div>
                    <span className="text-gray-700 font-medium">Avg. rating</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="font-bold text-xl text-yellow-600">4.8</span>
                    <div className="flex">
                      {Array.from({ length: 5 }, (_, i) => (
                        <Star 
                          key={`star-${i}`}
                          className={`h-3 w-3 ${i < 4 ? 'fill-yellow-400 text-yellow-400' : 'text-gray-300'}`} 
                        />
                      ))}
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}