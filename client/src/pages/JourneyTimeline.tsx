import { useState, useEffect } from 'react';
import { useQuery, useMutation } from '@tanstack/react-query';
import { useLocation } from 'wouter';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { 
  CheckCircle2, 
  Circle, 
  Clock, 
  Target, 
  ArrowLeft, 
  Trophy,
  Zap,
  Calendar,
  Play,
  ChevronDown,
  ChevronRight,
  BookOpen,
  CheckSquare,
  Star,
  Users,
  MessageCircle
} from 'lucide-react';
import { queryClient } from '@/lib/queryClient';

interface Milestone {
  id: number;
  title: string;
  description: string;
  dayNumber: number;
  status: 'pending' | 'completed';
  xpReward?: number;
  completedAt?: string;
  tasks?: string[];
  tips?: string[];
  estimatedTime?: number;
  difficulty?: 'easy' | 'medium' | 'hard';
}

interface Activity {
  id: number;
  title: string;
  description: string;
  focusArea: string;
  totalMilestones: number;
  estimatedDuration: number;
}

interface JourneyData {
  activity: Activity;
  milestones: Milestone[];
  progress: {
    completed: number;
    total: number;
    percentage: number;
  };
}

export default function JourneyTimeline() {
  const [, setLocation] = useLocation();
  const [selectedMilestone, setSelectedMilestone] = useState<number | null>(null);
  
  // Get journey ID from URL params (in a real app, you'd use proper routing)
  const journeyId = 1; // This would come from route params

  // Fetch journey data
  const { data: journeyData, isLoading } = useQuery({
    queryKey: ['/api/journey', journeyId],
    queryFn: () => 
      fetch(`/api/journey/${journeyId}`)
        .then(res => res.json()) as Promise<JourneyData>
  });

  // Complete milestone mutation
  const completeMilestoneMutation = useMutation({
    mutationFn: (milestoneId: number) =>
      fetch(`/api/milestones/${milestoneId}/complete`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
      }).then(res => res.json()),
    onSuccess: (data) => {
      // Invalidate journey data to refresh milestone statuses
      queryClient.invalidateQueries({ queryKey: ['/api/journey', journeyId] });
      queryClient.invalidateQueries({ queryKey: ['/api/auth/me'] });
      queryClient.invalidateQueries({ queryKey: ['/api/users'] });
      queryClient.invalidateQueries({ queryKey: ['/api/user-activities'] });
      queryClient.invalidateQueries({ queryKey: ['/api/users', 'weekly-progress'] });
      
      // Close expanded milestone after completion
      setSelectedMilestone(null);
      
      // Log completion success
      if (data.xpAwarded > 0) {
        console.log(`Milestone completed! +${data.xpAwarded} XP earned. Next milestone now available.`);
      }
      
      // Show completion feedback
      if (data.milestone) {
        console.log(`✓ "${data.milestone.title}" completed successfully!`);
      }
    },
  });

  const handleCompleteMilestone = (milestoneId: number) => {
    completeMilestoneMutation.mutate(milestoneId);
  };

  const getNextMilestone = () => {
    if (!journeyData) return null;
    return journeyData.milestones.find(m => m.status === 'pending');
  };

  const getMilestoneIcon = (milestone: Milestone) => {
    if (milestone.status === 'completed') {
      return <CheckCircle2 className="h-6 w-6 text-green-600" />;
    }
    
    const nextMilestone = getNextMilestone();
    if (nextMilestone && milestone.id === nextMilestone.id) {
      return <Play className="h-6 w-6 text-[#f20789]" />;
    }
    
    return <Circle className="h-6 w-6 text-gray-400" />;
  };

  const getMilestoneStatus = (milestone: Milestone) => {
    if (milestone.status === 'completed') {
      return 'completed';
    }
    
    const nextMilestone = getNextMilestone();
    if (nextMilestone && milestone.id === nextMilestone.id) {
      return 'current';
    }
    
    return 'upcoming';
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric'
    });
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-50 p-4">
        <div className="max-w-2xl mx-auto">
          <div className="animate-pulse space-y-6">
            <div className="h-8 bg-gray-200 rounded w-1/3"></div>
            <div className="h-4 bg-gray-200 rounded w-2/3"></div>
            <div className="space-y-4">
              {[...Array(5)].map((_, i) => (
                <div key={i} className="flex items-center space-x-4">
                  <div className="h-6 w-6 bg-gray-200 rounded-full"></div>
                  <div className="flex-1 space-y-2">
                    <div className="h-4 bg-gray-200 rounded w-3/4"></div>
                    <div className="h-3 bg-gray-200 rounded w-1/2"></div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (!journeyData) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <h2 className="text-xl font-semibold text-gray-600">Journey not found</h2>
          <Button 
            onClick={() => setLocation('/explore')}
            className="mt-4 bg-[#f20789] hover:bg-[#d1066d]"
          >
            Explore Journeys
          </Button>
        </div>
      </div>
    );
  }

  const { activity, milestones, progress } = journeyData;
  const nextMilestone = getNextMilestone();

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-gradient-to-r from-[#f20789] to-purple-600 text-white">
        <div className="max-w-2xl mx-auto px-4 py-6">
          <Button
            variant="ghost"
            size="sm"
            onClick={() => setLocation('/explore')}
            className="text-white hover:bg-white/20 mb-4"
          >
            <ArrowLeft className="h-4 w-4 mr-2" />
            Back to Explore
          </Button>
          
          <div className="space-y-4">
            <div>
              <h1 className="text-2xl font-bold">{activity.title}</h1>
              <p className="text-pink-100 mt-2">{activity.description}</p>
            </div>
            
            <div className="flex items-center gap-4 text-sm">
              <div className="flex items-center gap-1">
                <Calendar className="h-4 w-4" />
                {activity.estimatedDuration} days
              </div>
              <div className="flex items-center gap-1">
                <Target className="h-4 w-4" />
                {activity.totalMilestones} milestones
              </div>
              <Badge variant="secondary" className="bg-white/20 text-white">
                {activity.focusArea}
              </Badge>
            </div>
            
            <div className="space-y-2">
              <div className="flex justify-between text-sm">
                <span>Progress</span>
                <span>{progress.completed} of {progress.total} completed</span>
              </div>
              <Progress value={progress.percentage} className="h-2" />
            </div>
          </div>
        </div>
      </div>

      {/* Timeline Content */}
      <div className="max-w-2xl mx-auto px-4 py-8">
        {nextMilestone && (
          <Card className="mb-8 bg-gradient-to-r from-[#f20789]/10 to-purple-600/10 border-[#f20789]/20">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-[#f20789]">
                <Play className="h-5 w-5" />
                Current Milestone
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div>
                  <h3 className="font-semibold text-lg">{nextMilestone.title}</h3>
                  <p className="text-gray-600 mt-1">{nextMilestone.description}</p>
                </div>
                
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-4 text-sm text-gray-600">
                    <div className="flex items-center gap-1">
                      <Calendar className="h-4 w-4" />
                      Day {nextMilestone.dayNumber}
                    </div>
                    {nextMilestone.xpReward && (
                      <div className="flex items-center gap-1">
                        <Trophy className="h-4 w-4" />
                        {nextMilestone.xpReward} XP
                      </div>
                    )}
                  </div>
                  
                  <Button
                    onClick={() => handleCompleteMilestone(nextMilestone.id)}
                    disabled={completeMilestoneMutation.isPending}
                    className="bg-[#f20789] hover:bg-[#d1066d]"
                  >
                    {completeMilestoneMutation.isPending ? 'Completing...' : 'Mark Complete'}
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Milestone Timeline */}
        <div className="space-y-6">
          <h2 className="text-xl font-semibold text-gray-800">Journey Timeline</h2>
          
          <div className="relative">
            {/* Vertical line */}
            <div className="absolute left-3 top-0 bottom-0 w-0.5 bg-gray-200"></div>
            
            <div className="space-y-6">
              {milestones.map((milestone, index) => {
                const status = getMilestoneStatus(milestone);
                const isSelected = selectedMilestone === milestone.id;
                
                return (
                  <div key={milestone.id} className="relative flex items-start space-x-4">
                    {/* Timeline icon */}
                    <div className="relative z-10 flex-shrink-0">
                      {getMilestoneIcon(milestone)}
                    </div>
                    
                    {/* Milestone card */}
                    <Card 
                      className={`flex-1 transition-all ${
                        status === 'completed' 
                          ? 'bg-green-50 border-green-200' 
                          : status === 'current'
                          ? 'bg-[#f20789]/5 border-[#f20789]/20 shadow-lg'
                          : 'bg-white border-gray-200'
                      } ${isSelected ? 'ring-2 ring-[#f20789]/50' : ''}`}
                    >
                      <CardHeader 
                        className="pb-3 cursor-pointer hover:bg-gray-50/50 rounded-t-lg transition-colors"
                        onClick={() => setSelectedMilestone(isSelected ? null : milestone.id)}
                      >
                        <div className="flex items-start justify-between">
                          <div className="flex-1">
                            <div className="flex items-center gap-2">
                              <CardTitle className="text-lg">{milestone.title}</CardTitle>
                              {isSelected ? 
                                <ChevronDown className="h-4 w-4 text-gray-600" /> : 
                                <ChevronRight className="h-4 w-4 text-gray-600" />
                              }
                            </div>
                            <CardDescription className="mt-1">
                              {milestone.description}
                            </CardDescription>
                          </div>
                          
                          <div className="ml-4 text-right space-y-1">
                            <div className="text-sm font-medium text-gray-600">
                              Day {milestone.dayNumber}
                            </div>
                            {milestone.xpReward && (
                              <Badge variant="secondary" className="text-xs">
                                <Zap className="h-3 w-3 mr-1" />
                                {milestone.xpReward} XP
                              </Badge>
                            )}
                            {milestone.difficulty && (
                              <Badge 
                                variant={milestone.difficulty === 'easy' ? 'default' : milestone.difficulty === 'medium' ? 'secondary' : 'destructive'}
                                className="text-xs"
                              >
                                {milestone.difficulty}
                              </Badge>
                            )}
                          </div>
                        </div>
                      </CardHeader>
                      
                      {/* Completion status */}
                      {milestone.status === 'completed' && milestone.completedAt && (
                        <CardContent className="pt-0 pb-3">
                          <div className="flex items-center gap-2 text-sm text-green-600">
                            <CheckCircle2 className="h-4 w-4" />
                            Completed on {formatDate(milestone.completedAt)}
                          </div>
                        </CardContent>
                      )}
                      
                      {status === 'current' && !isSelected && (
                        <CardContent className="pt-0 pb-3">
                          <div className="flex items-center gap-2 text-sm text-[#f20789]">
                            <Clock className="h-4 w-4" />
                            Ready to start
                          </div>
                        </CardContent>
                      )}

                      {/* Expanded content */}
                      {isSelected && (
                        <CardContent className="pt-0 space-y-4 border-t bg-gray-50/50">
                          {/* Milestone details */}
                          <div className="space-y-3">
                            {milestone.estimatedTime && (
                              <div className="flex items-center gap-2 text-sm text-gray-600">
                                <Clock className="h-4 w-4" />
                                Estimated time: {milestone.estimatedTime} minutes
                              </div>
                            )}

                            {/* Tasks/Steps */}
                            {milestone.tasks && milestone.tasks.length > 0 && (
                              <div className="space-y-2">
                                <h4 className="font-medium text-gray-900 flex items-center gap-2">
                                  <CheckSquare className="h-4 w-4" />
                                  Steps to Complete
                                </h4>
                                <ul className="space-y-2">
                                  {milestone.tasks.map((task, taskIndex) => (
                                    <li key={taskIndex} className="flex items-start gap-2 text-sm text-gray-700">
                                      <Circle className="h-3 w-3 mt-1 flex-shrink-0" />
                                      {task}
                                    </li>
                                  ))}
                                </ul>
                              </div>
                            )}

                            {/* Tips */}
                            {milestone.tips && milestone.tips.length > 0 && (
                              <div className="space-y-2">
                                <h4 className="font-medium text-gray-900 flex items-center gap-2">
                                  <Star className="h-4 w-4" />
                                  Tips for Success
                                </h4>
                                <ul className="space-y-1">
                                  {milestone.tips.map((tip, tipIndex) => (
                                    <li key={tipIndex} className="text-sm text-gray-600 flex items-start gap-2">
                                      <span className="text-[#f20789] font-bold">•</span>
                                      {tip}
                                    </li>
                                  ))}
                                </ul>
                              </div>
                            )}
                          </div>

                          {/* Action buttons */}
                          <div className="flex gap-3 pt-3 border-t">
                            {status === 'current' && (
                              <Button
                                onClick={() => handleCompleteMilestone(milestone.id)}
                                disabled={completeMilestoneMutation.isPending}
                                className="bg-[#f20789] hover:bg-[#d1066d] text-white flex-1"
                              >
                                {completeMilestoneMutation.isPending ? (
                                  <>
                                    <Circle className="h-4 w-4 mr-2 animate-spin" />
                                    Completing...
                                  </>
                                ) : (
                                  <>
                                    <CheckSquare className="h-4 w-4 mr-2" />
                                    Complete Step
                                  </>
                                )}
                              </Button>
                            )}
                            
                            {status !== 'completed' && (
                              <Button
                                variant="outline"
                                onClick={() => {
                                  // Add to favorites or bookmark functionality
                                }}
                                className="border-[#f20789] text-[#f20789] hover:bg-[#f20789]/10"
                              >
                                <BookOpen className="h-4 w-4 mr-2" />
                                Save for Later
                              </Button>
                            )}
                            
                            <Button
                              variant="outline"
                              onClick={() => {
                                // Share or ask for help functionality
                              }}
                              className="border-gray-300 text-gray-600 hover:bg-gray-50"
                            >
                              <Users className="h-4 w-4 mr-2" />
                              Get Help
                            </Button>
                          </div>
                        </CardContent>
                      )}
                    </Card>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* Completion celebration */}
        {progress.percentage === 100 && (
          <Card className="mt-8 bg-gradient-to-r from-green-50 to-emerald-50 border-green-200">
            <CardContent className="p-6 text-center">
              <Trophy className="h-12 w-12 text-green-600 mx-auto mb-4" />
              <h3 className="text-xl font-bold text-green-800 mb-2">
                Congratulations! 🎉
              </h3>
              <p className="text-green-700 mb-4">
                You've completed your {activity.title} journey!
              </p>
              <Button 
                onClick={() => setLocation('/activity-assignment')}
                className="bg-green-600 hover:bg-green-700"
              >
                Start Another Journey
              </Button>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
}