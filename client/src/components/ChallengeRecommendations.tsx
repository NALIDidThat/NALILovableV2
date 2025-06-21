import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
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
      <CardContent className="space-y-6 p-6">
        <AnimatePresence>
          {recommendations.map((rec: Recommendation) => (
            <motion.div
              key={rec.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="border border-gray-200 rounded-lg p-8 hover:shadow-md transition-shadow"
            >
              <div className="flex items-start justify-between">
                <div className="flex-1">
                  <div className="flex items-center space-x-3 mb-4">
                    <h4 className="font-semibold text-gray-900">{rec.activity.title}</h4>
                    <Badge 
                      className={getDifficultyColor(rec.activity.estimatedDuration, rec.activity.totalMilestones)}
                    >
                      {getDifficultyLabel(rec.activity.estimatedDuration, rec.activity.totalMilestones)}
                    </Badge>
                    <div className="flex items-center text-purple-600">
                      <TrendingUp className="w-4 h-4 mr-1" />
                      <span className="text-sm font-medium text-[#04adbf]">{rec.recommendationScore}% match</span>
                    </div>
                  </div>
                  
                  <p className="text-gray-600 text-sm mb-5 line-clamp-2 leading-relaxed">
                    {rec.activity.description}
                  </p>
                  
                  <div className="flex items-center space-x-6 mb-5">
                    <div className="flex items-center text-gray-500 text-sm">
                      <Clock className="w-4 h-4 mr-1" />
                      {rec.activity.estimatedDuration} days
                    </div>
                    <div className="flex items-center text-gray-500 text-sm">
                      <Target className="w-4 h-4 mr-1" />
                      {rec.activity.totalMilestones} milestones
                    </div>
                    <Badge className="text-xs bg-[#04adbf] text-white">
                      {rec.activity.focusArea}
                    </Badge>
                  </div>

                  {expandedCard === rec.id && (
                    <motion.div
                      initial={{ opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: "auto" }}
                      exit={{ opacity: 0, height: 0 }}
                      className="mb-5"
                    >
                      <div className="bg-purple-50 rounded-lg p-4">
                        <h5 className="text-sm font-medium text-purple-900 mb-3">
                          Why this is perfect for you:
                        </h5>
                        <ul className="space-y-2">
                          {rec.recommendationReasons.map((reason, index) => (
                            <li key={index} className="text-sm text-purple-800 flex items-start leading-relaxed">
                              <span className="w-1.5 h-1.5 bg-purple-600 rounded-full mt-2 mr-3 flex-shrink-0"></span>
                              {reason}
                            </li>
                          ))}
                        </ul>
                      </div>
                    </motion.div>
                  )}
                </div>
              </div>

              <div className="mt-6 pt-6 border-t border-gray-100">
                <div className="flex flex-col sm:flex-row sm:items-center gap-4">
                  <Button
                    onClick={() => setExpandedCard(expandedCard === rec.id ? null : rec.id)}
                    variant="ghost"
                    size="sm"
                    className="text-purple-600 hover:text-purple-700 hover:bg-purple-50 self-start"
                  >
                    {expandedCard === rec.id ? 'Show Less' : 'Why This?'}
                  </Button>
                  
                  <div className="flex gap-3 sm:ml-auto">
                    <Button
                      onClick={() => handleResponse(rec.id, 'declined')}
                      disabled={respondMutation.isPending}
                      variant="outline"
                      size="sm"
                      className="hover:text-gray-700 hover:bg-gray-50 border-gray-300 flex-1 sm:flex-initial text-[#000000] bg-[#d9d9d9]"
                    >
                      <X className="w-4 h-4 mr-2" />
                      Not Now
                    </Button>
                    <Button
                      onClick={() => handleResponse(rec.id, 'accepted')}
                      disabled={respondMutation.isPending}
                      size="sm"
                      className="bg-gradient-to-r from-pink-500 to-purple-500 hover:from-pink-600 hover:to-purple-600 text-white border-0 shadow-sm flex-1 sm:flex-initial"
                    >
                      <CheckCircle className="w-4 h-4 mr-2" />
                      Start Challenge
                    </Button>
                  </div>
                </div>
              </div>
            </motion.div>
          ))}
        </AnimatePresence>
      </CardContent>
    </Card>
  );
}