import { useState } from 'react';
import { useLocation } from 'wouter';
import { useQuery, useMutation } from '@tanstack/react-query';
import {
  ArrowLeft,
  Clock,
  Target,
  Trophy,
  Sparkles,
  Brain,
  CheckCircle,
  Circle,
  Users,
  Star,
  TrendingUp
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { useToast } from '@/hooks/use-toast';
import { apiRequest, queryClient } from '@/lib/queryClient';
import { triggerHapticFeedback } from '@/lib/telegram';

interface Challenge {
  id: number;
  title: string;
  description: string;
  focusArea: string;
  totalMilestones: number;
  estimatedDuration: number;
  difficulty?: string;
}

interface ChallengeMilestone {
  id?: number;
  title: string;
  description: string;
  xpReward: number;
  orderIndex?: number;
}

interface ChallengeDetailProps {
  params: {
    challengeId: string;
  };
}

export default function ChallengeDetail({ params }: ChallengeDetailProps) {
  const [, setLocation] = useLocation();
  const [showFullDescription, setShowFullDescription] = useState(false);
  const { toast } = useToast();

  const { data: challenge, isLoading: challengeLoading } = useQuery<Challenge>({
    queryKey: [`/api/activities/${params.challengeId}`],
    enabled: !!params.challengeId,
  });

  const { data: milestones, isLoading: milestonesLoading } = useQuery<ChallengeMilestone[]>({
    queryKey: [`/api/activities/${params.challengeId}/milestones`],
    enabled: !!params.challengeId,
  });

  const startChallengeMutation = useMutation({
    mutationFn: async () => {
      const response = await apiRequest('POST', '/api/user-activities', {
        activityId: parseInt(params.challengeId),
        status: 'active'
      });
      return response.json();
    },
    onSuccess: (data) => {
      triggerHapticFeedback();
      toast({
        title: "Challenge Started!",
        description: "Your personal growth challenge has begun. Track your progress in the dashboard.",
      });
      // Invalidate all related queries
      const userId = localStorage.getItem('nali_user_id');
      queryClient.invalidateQueries({ queryKey: [`/api/user-activities/user/${userId}`] });
      queryClient.invalidateQueries({ queryKey: [`/api/goals/${userId}`] });
      queryClient.invalidateQueries({ queryKey: [`/api/users/${userId}`] });
      setLocation('/dashboard');
    },
    onError: (error) => {
      console.error('Challenge start error:', error);
      toast({
        title: "Error",
        description: "Failed to start challenge. Please try again.",
        variant: "destructive",
      });
    },
  });

  const handleStartChallenge = () => {
    triggerHapticFeedback();
    startChallengeMutation.mutate();
  };

  const getCategoryIcon = (focusArea: string) => {
    const iconClasses = "h-12 w-12";
    switch (focusArea?.toLowerCase()) {
      case 'productivity':
        return <Target className={`${iconClasses} text-green-600`} />;
      case 'wellness':
        return <Sparkles className={`${iconClasses} text-purple-600`} />;
      case 'learning':
        return <Brain className={`${iconClasses} text-blue-600`} />;
      case 'creative':
        return <Sparkles className={`${iconClasses} text-orange-600`} />;
      default:
        return <Target className={`${iconClasses} text-pink-600`} />;
    }
  };

  const getDifficultyColor = (difficulty: string) => {
    switch (difficulty?.toLowerCase()) {
      case 'beginner':
        return 'bg-green-100 text-green-800 border-green-200';
      case 'intermediate':
        return 'bg-yellow-100 text-yellow-800 border-yellow-200';
      case 'advanced':
        return 'bg-red-100 text-red-800 border-red-200';
      default:
        return 'bg-blue-100 text-blue-800 border-blue-200';
    }
  };

  if (challengeLoading || milestonesLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-50 to-white flex items-center justify-center">
        <div className="text-center">
          <div className="w-8 h-8 border-4 border-pink-600 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-gray-600">Loading challenge details...</p>
        </div>
      </div>
    );
  }

  if (!challenge) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-50 to-white flex items-center justify-center">
        <div className="text-center">
          <p className="text-gray-600 mb-4">Challenge not found</p>
          <Button onClick={() => setLocation('/dashboard')} variant="outline">
            Back to Dashboard
          </Button>
        </div>
      </div>
    );
  }

  const totalXP = milestones?.reduce((sum: number, milestone: ChallengeMilestone) => sum + milestone.xpReward, 0) || 0;

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-white">
      <div className="container mx-auto px-4 py-6">
        {/* Header */}
        <div className="flex items-center gap-4 mb-6">
          <Button
            variant="ghost"
            size="sm"
            onClick={() => setLocation('/dashboard')}
            className="flex items-center gap-2 hover:bg-white/50"
          >
            <ArrowLeft className="h-4 w-4" />
            Back to Dashboard
          </Button>
        </div>

        {/* Hero Section */}
        <Card className="mb-8 bg-gradient-to-r from-pink-50 via-purple-50 to-blue-50 border-none shadow-lg">
          <CardContent className="p-8">
            <div className="flex items-start gap-6">
              <div className="p-4 bg-white rounded-2xl shadow-sm">
                {getCategoryIcon(challenge.focusArea)}
              </div>
              <div className="flex-1">
                <div className="flex items-center gap-2 mb-2">
                  <Badge className="bg-pink-100 text-pink-800 border-pink-200">
                    <Target className="h-3 w-3 mr-1" />
                    Challenge
                  </Badge>
                </div>
                <h1 className="text-4xl font-bold text-gray-900 mb-4 leading-tight">{challenge.title}</h1>
                
                {/* Key Stats Row */}
                <div className="flex flex-wrap items-center gap-3 mb-6">
                  <Badge className={`${getDifficultyColor('intermediate')} px-3 py-1 text-sm`}>
                    {challenge.difficulty || 'Intermediate'}
                  </Badge>
                  <div className="flex items-center gap-2 bg-white/70 px-3 py-1 rounded-full">
                    <Clock className="h-4 w-4 text-gray-600" />
                    <span className="text-sm font-medium">{challenge.estimatedDuration} days</span>
                  </div>
                  <div className="flex items-center gap-2 bg-white/70 px-3 py-1 rounded-full">
                    <Target className="h-4 w-4 text-gray-600" />
                    <span className="text-sm font-medium">{challenge.totalMilestones} milestones</span>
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
                      ? challenge.description 
                      : challenge.description?.length > 200 
                        ? `${challenge.description.slice(0, 200)}...` 
                        : challenge.description
                    }
                    {challenge.description?.length > 200 && (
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
            {/* Challenge Milestones */}
            <Card className="bg-white shadow-lg border-0">
              <CardHeader className="bg-gradient-to-r from-pink-50 to-purple-50 rounded-t-lg">
                <CardTitle className="flex items-center gap-3 text-xl">
                  <div className="p-2 bg-pink-100 rounded-lg">
                    <Target className="h-5 w-5 text-pink-600" />
                  </div>
                  Challenge Milestones
                </CardTitle>
                <CardDescription className="text-gray-600">
                  Complete these milestones to finish your challenge and earn XP
                </CardDescription>
              </CardHeader>
              <CardContent className="p-6">
                <div className="space-y-4">
                  {milestones?.map((milestone: ChallengeMilestone, index: number) => (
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

            {/* What You'll Achieve */}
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
                    { text: 'Complete structured milestones with clear objectives', icon: '🎯' },
                    { text: 'Build momentum through consistent daily actions', icon: '⚡' },
                    { text: 'Earn XP and track your progress visually', icon: '📊' },
                    { text: 'Develop skills in your chosen focus area', icon: '🏆' },
                    { text: 'Join others taking the same challenge', icon: '🤝' }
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
            {/* Start Challenge Card - Featured */}
            <Card className="bg-gradient-to-br from-pink-500 to-purple-600 border-0 shadow-xl text-white sticky top-6">
              <CardContent className="p-8 text-center">
                <div className="mb-6">
                  <div className="relative">
                    <div className="absolute inset-0 bg-white/20 rounded-full animate-pulse"></div>
                    <Target className="h-16 w-16 text-white mx-auto mb-4 relative z-10" />
                  </div>
                  <h3 className="font-bold text-xl text-white mb-3">Ready for the Challenge?</h3>
                  <p className="text-pink-100 leading-relaxed">
                    Start your challenge and track your progress through each milestone
                  </p>
                </div>
                
                <Button 
                  className="w-full bg-white text-pink-600 hover:bg-gray-100 font-bold text-lg py-3 shadow-lg transform hover:scale-105 transition-all duration-200"
                  onClick={handleStartChallenge}
                  disabled={startChallengeMutation.isPending}
                  size="lg"
                >
                  {startChallengeMutation.isPending ? (
                    <div className="flex items-center gap-2">
                      <div className="w-4 h-4 border-2 border-pink-600 border-t-transparent rounded-full animate-spin"></div>
                      Starting Challenge...
                    </div>
                  ) : (
                    'Start This Challenge'
                  )}
                </Button>
                
                <p className="text-xs text-pink-100 mt-4 opacity-80">
                  Pause or modify your challenge anytime
                </p>
              </CardContent>
            </Card>

            {/* Challenge Stats */}
            <Card className="bg-white shadow-lg border-0">
              <CardHeader className="bg-gradient-to-r from-gray-50 to-blue-50 rounded-t-lg">
                <CardTitle className="flex items-center gap-2 text-lg">
                  <div className="p-2 bg-blue-100 rounded-lg">
                    <Target className="h-4 w-4 text-blue-600" />
                  </div>
                  Challenge Details
                </CardTitle>
              </CardHeader>
              <CardContent className="p-6 space-y-5">
                <div className="grid grid-cols-2 gap-4">
                  <div className="text-center p-4 bg-gradient-to-br from-pink-50 to-purple-50 rounded-xl">
                    <div className="text-2xl font-bold text-pink-600">{challenge.estimatedDuration}</div>
                    <div className="text-xs text-gray-600 mt-1">Days</div>
                  </div>
                  <div className="text-center p-4 bg-gradient-to-br from-blue-50 to-green-50 rounded-xl">
                    <div className="text-2xl font-bold text-blue-600">{challenge.totalMilestones}</div>
                    <div className="text-xs text-gray-600 mt-1">Milestones</div>
                  </div>
                </div>
                
                <div className="grid grid-cols-2 gap-4">
                  <div className="text-center p-4 bg-gradient-to-br from-yellow-50 to-orange-50 rounded-xl">
                    <div className="text-2xl font-bold text-yellow-600">{totalXP}</div>
                    <div className="text-xs text-gray-600 mt-1">Total XP</div>
                  </div>
                  <div className="text-center p-4 bg-gradient-to-br from-green-50 to-teal-50 rounded-xl">
                    <div className="text-sm font-bold text-green-600 capitalize">{challenge.focusArea}</div>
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
                  <span className="font-bold text-xl text-blue-600">1,423</span>
                </div>
                
                <div className="flex items-center justify-between p-4 bg-gradient-to-r from-green-50 to-teal-50 rounded-xl">
                  <div className="flex items-center gap-3">
                    <div className="p-2 bg-green-100 rounded-lg">
                      <CheckCircle className="h-4 w-4 text-green-600" />
                    </div>
                    <span className="text-gray-700 font-medium">Success rate</span>
                  </div>
                  <span className="font-bold text-xl text-green-600">92%</span>
                </div>
                
                <div className="flex items-center justify-between p-4 bg-gradient-to-r from-yellow-50 to-orange-50 rounded-xl">
                  <div className="flex items-center gap-3">
                    <div className="p-2 bg-yellow-100 rounded-lg">
                      <Star className="h-4 w-4 text-yellow-600" />
                    </div>
                    <span className="text-gray-700 font-medium">Avg. rating</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="font-bold text-xl text-yellow-600">4.9</span>
                    <div className="flex">
                      {Array.from({ length: 5 }, (_, i) => (
                        <Star 
                          key={`star-${i}`}
                          className={`h-3 w-3 ${i < 5 ? 'fill-yellow-400 text-yellow-400' : 'text-gray-300'}`} 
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