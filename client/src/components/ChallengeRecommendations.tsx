import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { useLocation } from "wouter";
import { motion, AnimatePresence } from "framer-motion";
import { 
  Sparkles, 
  CheckCircle, 
  X, 
  Clock, 
  Target, 
  TrendingUp,
  RefreshCw
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { triggerHapticFeedback } from "@/lib/telegram";

interface Recommendation {
  id: number;
  activityId: number;
  recommendationScore: number;
  recommendationReasons: string[];
  status: string;
  presentedAt: string;
  activity: {
    id: number;
    title: string;
    description: string;
    focusArea: string;
    totalMilestones: number;
    estimatedDuration: number;
  };
}

export default function ChallengeRecommendations() {
  const [expandedCard, setExpandedCard] = useState<number | null>(null);
  const [, setLocation] = useLocation();
  const { toast } = useToast();

  const { data: recommendations = [], isLoading, refetch } = useQuery<Recommendation[]>({
    queryKey: ['/api/recommendations'],
    refetchOnWindowFocus: false,
  });

  const generateMutation = useMutation({
    mutationFn: async () => {
      const response = await apiRequest('POST', '/api/recommendations/generate');
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/recommendations'] });
      triggerHapticFeedback('light');
      toast({
        title: "New Recommendations Generated",
        description: "Fresh personalized challenges are ready for you!",
      });
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to generate recommendations. Please try again.",
        variant: "destructive",
      });
    },
  });

  const respondMutation = useMutation({
    mutationFn: async ({ id, status }: { id: number; status: string }) => {
      const response = await apiRequest('PATCH', `/api/recommendations/${id}/status`, {
        status
      });
      return response.json();
    },
    onSuccess: (data, variables) => {
      queryClient.invalidateQueries({ queryKey: ['/api/recommendations'] });
      queryClient.invalidateQueries({ queryKey: ['/api/goals'] });
      triggerHapticFeedback('light');
      
      const action = variables.status === 'accepted' ? 'accepted' : 'declined';
      toast({
        title: `Challenge ${action}`,
        description: variables.status === 'accepted' 
          ? "Challenge added to your active goals!" 
          : "Thanks for the feedback!",
      });
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to update recommendation. Please try again.",
        variant: "destructive",
      });
    },
  });

  const handleResponse = (id: number, status: string) => {
    respondMutation.mutate({ id, status });
  };

  const handleViewChallenge = (activityId: number) => {
    triggerHapticFeedback();
    setLocation(`/challenge/${activityId}`);
  };

  const getDifficultyColor = (duration: number, milestones: number) => {
    const complexity = duration * milestones;
    if (complexity <= 21) return "bg-green-100 text-green-700";
    if (complexity <= 60) return "bg-yellow-100 text-yellow-700";
    return "bg-red-100 text-red-700";
  };

  const getDifficultyLabel = (duration: number, milestones: number) => {
    const complexity = duration * milestones;
    if (complexity <= 21) return "Beginner";
    if (complexity <= 60) return "Intermediate";
    return "Advanced";
  };

  if (isLoading) {
    return (
      <Card className="bg-white border border-gray-200">
        <CardHeader>
          <div className="flex items-center space-x-2">
            <Sparkles className="w-5 h-5 text-purple-600" />
            <CardTitle className="text-lg">Personalized Recommendations</CardTitle>
          </div>
        </CardHeader>
        <CardContent>
          <div className="flex items-center justify-center py-8">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-purple-600"></div>
          </div>
        </CardContent>
      </Card>
    );
  }

  if (recommendations.length === 0) {
    return (
      <Card className="bg-white border border-gray-200">
        <CardHeader>
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-2">
              <Sparkles className="w-5 h-5 text-purple-600" />
              <CardTitle className="text-lg">Personalized Recommendations</CardTitle>
            </div>
            <Button
              onClick={() => generateMutation.mutate()}
              disabled={generateMutation.isPending}
              size="sm"
              className="bg-gradient-to-r from-pink-500 to-purple-500 hover:from-pink-600 hover:to-purple-600 text-white border-0"
            >
              {generateMutation.isPending ? (
                <RefreshCw className="w-4 h-4 animate-spin" />
              ) : (
                <Sparkles className="w-4 h-4" />
              )}
              Generate
            </Button>
          </div>
        </CardHeader>
        <CardContent>
          <div className="text-center py-8">
            <div className="w-16 h-16 bg-purple-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <Target className="w-8 h-8 text-purple-600" />
            </div>
            <h3 className="text-lg font-medium text-gray-900 mb-2">
              Ready for New Challenges?
            </h3>
            <p className="text-gray-500 mb-4">
              Get personalized challenge recommendations based on your interests and progress.
            </p>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="bg-white border border-gray-200">
      <CardHeader>
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <Sparkles className="w-5 h-5 text-purple-600" />
            <CardTitle className="text-lg">Recommended for You</CardTitle>
          </div>
          <Button
            onClick={() => generateMutation.mutate()}
            disabled={generateMutation.isPending}
            size="sm"
            variant="outline"
            className="text-[#ffffff] bg-[#000000]"
          >
            {generateMutation.isPending ? (
              <RefreshCw className="w-4 h-4 animate-spin" />
            ) : (
              <RefreshCw className="w-4 h-4" />
            )}
            Refresh
          </Button>
        </div>
      </CardHeader>
      <CardContent className="p-3 sm:p-6 bg-white">
        {/* Activity Feed */}
        <div className="space-y-3 sm:space-y-4">
          {recommendations.map((rec: Recommendation, index) => (
            <motion.div
              key={rec.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.1 }}
              className="bg-white border border-gray-200 rounded-xl p-4 sm:p-5 hover:shadow-md transition-shadow duration-200 touch-manipulation"
            >
              {/* Header with type and difficulty */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between mb-4 gap-2">
                <div className="flex items-center flex-wrap gap-2">
                  <Badge className="bg-nali-primary/10 text-nali-primary border-nali-primary/20 text-xs font-medium px-2 py-1">
                    <Target className="w-3 h-3" />
                    <span className="ml-1">Challenge</span>
                  </Badge>
                  <Badge className={`${getDifficultyColor(rec.activity.estimatedDuration, rec.activity.totalMilestones)} px-2 py-1`}>
                    {getDifficultyLabel(rec.activity.estimatedDuration, rec.activity.totalMilestones)}
                  </Badge>
                </div>
                <div className="flex items-center text-xs text-nali-primary font-medium bg-nali-primary/5 px-2 py-1 rounded-full">
                  <TrendingUp className="w-3 h-3 mr-1" />
                  {rec.recommendationScore}% match
                </div>
              </div>

              {/* Title and Description */}
              <h3 className="font-semibold text-gray-900 mb-3 leading-tight text-base sm:text-lg">
                {rec.activity.title}
              </h3>
              <p className="text-sm sm:text-base text-gray-600 mb-4 leading-relaxed line-clamp-3">
                {rec.activity.description}
              </p>

              {/* Stats Section */}
              <div className="flex flex-wrap items-center gap-3 mb-4 text-xs text-gray-500">
                <div className="flex items-center bg-gray-50 px-2 py-1 rounded-lg">
                  <Clock className="w-3 h-3 mr-1" />
                  {rec.activity.estimatedDuration} days
                </div>
                <div className="flex items-center bg-gray-50 px-2 py-1 rounded-lg">
                  <Target className="w-3 h-3 mr-1" />
                  {rec.activity.totalMilestones} milestones
                </div>
                <div className="flex items-center bg-nali-primary/5 px-2 py-1 rounded-lg">
                  <span className="w-2 h-2 bg-nali-primary rounded-full mr-1"></span>
                  {rec.activity.focusArea}
                </div>
              </div>

              {/* Action Buttons */}
              <div className="flex flex-col sm:flex-row gap-3 pt-3 border-t border-gray-100">
                <Button
                  onClick={() => handleResponse(rec.id, 'declined')}
                  disabled={respondMutation.isPending}
                  variant="outline"
                  className="w-full sm:w-auto flex-1 bg-white border-gray-300 hover:bg-gray-50 text-gray-700 py-3 sm:py-2 text-sm font-medium rounded-xl transition-colors touch-manipulation"
                >
                  <X className="w-4 h-4 mr-2" />
                  Skip
                </Button>
                <Button
                  onClick={() => handleViewChallenge(rec.activity.id)}
                  disabled={respondMutation.isPending}
                  className="w-full sm:w-auto flex-1 bg-nali-primary hover:bg-nali-primary/90 text-white py-3 sm:py-2 text-sm font-medium rounded-xl transition-colors touch-manipulation shadow-sm"
                >
                  View Challenge
                </Button>
              </div>
            </motion.div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}