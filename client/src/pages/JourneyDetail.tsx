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
    <div className="min-h-screen bg-white">
      <div className="container mx-auto px-4 py-8">
        {/* Header */}
        <div className="flex items-center gap-4 mb-6">
          <Button
            variant="ghost"
            size="sm"
            onClick={() => setLocation('/explore')}
            className="flex items-center gap-2"
          >
            <ArrowLeft className="h-4 w-4" />
            Back to Explore
          </Button>
        </div>

        {/* Journey Title and Overview */}
        <div className="mb-8">
          <div className="flex items-start gap-4 mb-4">
            {getCategoryIcon(activity.focusArea)}
            <div className="flex-1">
              <h1 className="text-3xl font-bold text-gray-900 mb-2">{activity.title}</h1>
              <div className="flex items-center gap-4 mb-4">
                <Badge className={getDifficultyColor('intermediate')}>
                  {activity.difficulty || 'Intermediate'}
                </Badge>
                <Badge variant="outline" className="flex items-center gap-1">
                  <Clock className="h-3 w-3" />
                  {activity.estimatedDuration} days
                </Badge>
                <Badge variant="outline" className="flex items-center gap-1">
                  <Target className="h-3 w-3" />
                  {activity.totalMilestones} milestones
                </Badge>
                <Badge variant="outline" className="flex items-center gap-1">
                  <Trophy className="h-3 w-3" />
                  {totalXP} XP
                </Badge>
              </div>
            </div>
          </div>
          
          <p className="text-gray-600 text-lg leading-relaxed">
            {showFullDescription 
              ? activity.description 
              : activity.description?.length > 200 
                ? `${activity.description.slice(0, 200)}...` 
                : activity.description
            }
            {activity.description?.length > 200 && (
              <button
                onClick={() => setShowFullDescription(!showFullDescription)}
                className="text-pink-600 hover:text-pink-700 ml-2 font-medium"
              >
                {showFullDescription ? 'Show less' : 'Read more'}
              </button>
            )}
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Main Content */}
          <div className="lg:col-span-2 space-y-6">
            {/* Journey Milestones */}
            <Card className="bg-white">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Target className="h-5 w-5 text-pink-600" />
                  Journey Milestones
                </CardTitle>
                <CardDescription>
                  Complete these milestones to finish your journey and earn XP
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {milestones?.map((milestone: JourneyMilestone, index: number) => (
                    <div key={milestone.id} className="flex items-start gap-4 p-4 rounded-lg border">
                      <div className="flex-shrink-0 mt-1">
                        <Circle className="h-5 w-5 text-gray-300" />
                      </div>
                      <div className="flex-1">
                        <div className="flex items-center justify-between mb-2">
                          <h4 className="font-medium text-gray-900">
                            Milestone {index + 1}: {milestone.title}
                          </h4>
                          <Badge variant="secondary" className="text-xs">
                            +{milestone.xpReward} XP
                          </Badge>
                        </div>
                        <p className="text-sm text-gray-600">{milestone.description}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>

            {/* What You'll Learn */}
            <Card className="bg-white">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Brain className="h-5 w-5 text-blue-600" />
                  What You'll Achieve
                </CardTitle>
              </CardHeader>
              <CardContent>
                <ul className="space-y-3">
                  {[
                    'Build sustainable habits that last beyond the journey',
                    'Develop practical skills you can apply immediately',
                    'Track your progress with detailed milestone breakdowns',
                    'Earn XP and achievements for completing challenges',
                    'Join a community of like-minded growth seekers'
                  ].map((benefit, index) => (
                    <li key={index} className="flex items-start gap-3">
                      <CheckCircle className="h-5 w-5 text-green-600 mt-0.5 flex-shrink-0" />
                      <span className="text-gray-700">{benefit}</span>
                    </li>
                  ))}
                </ul>
              </CardContent>
            </Card>
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            {/* Journey Stats */}
            <Card className="bg-white">
              <CardHeader>
                <CardTitle>Journey Overview</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-center justify-between">
                  <span className="text-gray-600">Duration</span>
                  <span className="font-medium">{activity.estimatedDuration} days</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-gray-600">Milestones</span>
                  <span className="font-medium">{activity.totalMilestones}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-gray-600">Total XP</span>
                  <span className="font-medium">{totalXP} points</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-gray-600">Focus Area</span>
                  <span className="font-medium capitalize">{activity.focusArea}</span>
                </div>
                
                <Separator />
                
                <div className="space-y-2">
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-gray-600">Estimated time per day</span>
                    <span className="font-medium">15-30 min</span>
                  </div>
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-gray-600">Difficulty</span>
                    <Badge className={getDifficultyColor('intermediate')}>
                      Intermediate
                    </Badge>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Start Journey Card */}
            <Card className="bg-gradient-to-br from-pink-50 to-purple-50 border-pink-200">
              <CardContent className="p-6 text-center">
                <div className="mb-4">
                  <Sparkles className="h-12 w-12 text-pink-600 mx-auto mb-3" />
                  <h3 className="font-semibold text-gray-900 mb-2">Ready to Begin?</h3>
                  <p className="text-sm text-gray-600">
                    Start your journey and track your progress through each milestone
                  </p>
                </div>
                
                <Button 
                  className="w-full bg-pink-600 hover:bg-pink-700 text-white"
                  onClick={handleStartJourney}
                  disabled={startJourneyMutation.isPending}
                  size="lg"
                >
                  {startJourneyMutation.isPending ? 'Starting Journey...' : 'Start This Journey'}
                </Button>
                
                <p className="text-xs text-gray-500 mt-3">
                  You can pause or modify your journey anytime
                </p>
              </CardContent>
            </Card>

            {/* Community Stats */}
            <Card className="bg-white">
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-base">
                  <Users className="h-4 w-4 text-blue-600" />
                  Community
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <div className="flex items-center justify-between text-sm">
                  <span className="text-gray-600">People completed</span>
                  <span className="font-medium">2,847</span>
                </div>
                <div className="flex items-center justify-between text-sm">
                  <span className="text-gray-600">Success rate</span>
                  <span className="font-medium text-green-600">89%</span>
                </div>
                <div className="flex items-center justify-between text-sm">
                  <span className="text-gray-600">Average rating</span>
                  <div className="flex items-center gap-1">
                    <Star className="h-3 w-3 fill-yellow-400 text-yellow-400" />
                    <span className="font-medium">4.8</span>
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