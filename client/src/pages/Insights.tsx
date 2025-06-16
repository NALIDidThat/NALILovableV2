import { motion } from "framer-motion";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { 
  User, Target, Clock, MapPin, Brain, Trophy, 
  TrendingUp, Lightbulb, CheckCircle, ArrowRight,
  Users, Calendar, Star
} from "lucide-react";
import { useQuery } from "@tanstack/react-query";
import { useLocation } from "wouter";
import PageHeader from "@/components/PageHeader";
import { triggerHapticFeedback } from "@/lib/telegram";

export default function Insights() {
  const [, setLocation] = useLocation();

  // Get user insights data
  const { data: insights, isLoading } = useQuery({
    queryKey: ['/api/users/demo_user_id/insights'],
    enabled: true
  });

  // Get current user data for profile display
  const { data: userData } = useQuery({
    queryKey: ['/api/auth/me'],
    enabled: true
  });

  const user = (userData as any)?.user;

  const handleActionClick = (actionType: string) => {
    triggerHapticFeedback('light');
    
    switch (actionType) {
      case 'partnership':
        setLocation('/accountability-partner');
        break;
      case 'productivity':
        setLocation('/activity-selection');
        break;
      case 'time-management':
        setLocation('/activity-selection');
        break;
      default:
        setLocation('/activity-selection');
    }
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-white">
        <PageHeader 
          title="Your Insights" 
          showBack={true}
          backPath="/profile"
        />
        <div className="p-6 flex justify-center items-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-500"></div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <PageHeader 
        title="Your Insights" 
        subtitle="Personalized recommendations based on your profile"
        showBack={true}
        backPath="/profile"
      />
      
      <div className="p-6 space-y-6 max-w-4xl mx-auto">
        {/* Personal Profile Summary */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
        >
          <Card className="bg-white">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <User className="text-blue-500" size={20} />
                Your Profile Overview
              </CardTitle>
            </CardHeader>
            <CardContent>
              {user ? (
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-3">
                    <div className="flex items-center gap-2">
                      <Badge variant="outline" className="bg-blue-50">
                        {user.userType || 'Professional'}
                      </Badge>
                      <span className="text-sm text-gray-600">Role</span>
                    </div>
                    
                    <div className="flex items-center gap-2">
                      <MapPin size={16} className="text-gray-400" />
                      <span className="text-sm">{user.location || 'Location not set'}</span>
                    </div>
                    
                    <div className="flex items-center gap-2">
                      <Clock size={16} className="text-gray-400" />
                      <span className="text-sm capitalize">{user.preferredTime || 'flexible'} person</span>
                    </div>
                  </div>
                  
                  <div className="space-y-3">
                    <div className="flex items-center gap-2">
                      <Brain size={16} className="text-gray-400" />
                      <span className="text-sm capitalize">{user.motivationStyle?.replace('-', ' ') || 'self-driven'}</span>
                    </div>
                    
                    <div className="flex items-center gap-2">
                      <Target size={16} className="text-gray-400" />
                      <span className="text-sm">{user.challengeLevel || 'intermediate'} level</span>
                    </div>
                    
                    <div className="flex items-center gap-2">
                      <Calendar size={16} className="text-gray-400" />
                      <span className="text-sm">{user.availableTimePerDay || 30} min/day</span>
                    </div>
                  </div>
                </div>
              ) : (
                <div className="text-center py-4">
                  <p className="text-gray-500">Complete your profile to see personalized insights</p>
                  <Button 
                    onClick={() => setLocation('/onboarding/welcome')}
                    className="mt-3"
                    size="sm"
                  >
                    Complete Profile
                  </Button>
                </div>
              )}
            </CardContent>
          </Card>
        </motion.div>

        {/* Recommended Actions */}
        {(insights as any)?.recommendedActions && (insights as any).recommendedActions.length > 0 && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
          >
            <Card className="bg-white">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <TrendingUp className="text-green-500" size={20} />
                  Recommended Actions
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {insights.recommendedActions.map((action: any, index: number) => (
                    <div 
                      key={index}
                      className="flex items-start justify-between p-4 bg-gray-50 rounded-lg"
                    >
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-1">
                          <h4 className="font-medium text-gray-900">{action.title}</h4>
                          <Badge 
                            variant={action.priority === 'high' ? 'default' : 'secondary'}
                            className={action.priority === 'high' ? 'bg-red-100 text-red-800' : ''}
                          >
                            {action.priority}
                          </Badge>
                        </div>
                        <p className="text-sm text-gray-600">{action.description}</p>
                      </div>
                      <Button 
                        size="sm"
                        onClick={() => handleActionClick(action.type)}
                        className="ml-4"
                      >
                        <ArrowRight size={16} />
                      </Button>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </motion.div>
        )}

        {/* Personal Insights */}
        {insights?.personalProfile?.insights && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
          >
            <Card className="bg-white">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Lightbulb className="text-yellow-500" size={20} />
                  Personal Insights
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {insights.personalProfile.insights.map((insight: string, index: number) => (
                    <div key={index} className="flex items-start gap-3">
                      <CheckCircle className="text-blue-500 mt-0.5 flex-shrink-0" size={16} />
                      <p className="text-sm text-gray-700">{insight}</p>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </motion.div>
        )}

        {/* Optimization Tips */}
        {insights?.optimizationTips && insights.optimizationTips.length > 0 && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4 }}
          >
            <Card className="bg-white">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Star className="text-purple-500" size={20} />
                  Optimization Tips
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {insights.optimizationTips.map((tip: string, index: number) => (
                    <div key={index} className="flex items-start gap-3 p-3 bg-purple-50 rounded-lg">
                      <Trophy className="text-purple-500 mt-0.5 flex-shrink-0" size={16} />
                      <p className="text-sm text-gray-700">{tip}</p>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </motion.div>
        )}

        {/* Progress Insights */}
        {insights?.progressInsights && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.5 }}
          >
            <Card className="bg-white">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <TrendingUp className="text-blue-500" size={20} />
                  Progress Analysis
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="text-center">
                    <p className="text-sm text-gray-600 mb-2">{insights.progressInsights.message}</p>
                    {insights.progressInsights.completionRate !== undefined && (
                      <div className="space-y-2">
                        <div className="flex justify-between text-sm">
                          <span>Completion Rate</span>
                          <span>{insights.progressInsights.completionRate}%</span>
                        </div>
                        <Progress value={insights.progressInsights.completionRate} className="h-2" />
                      </div>
                    )}
                  </div>
                  
                  {insights.progressInsights.recommendations && (
                    <div className="space-y-2">
                      <h4 className="font-medium text-gray-900">Recommendations:</h4>
                      {insights.progressInsights.recommendations.map((rec: string, index: number) => (
                        <p key={index} className="text-sm text-gray-600 pl-4 border-l-2 border-blue-200">
                          {rec}
                        </p>
                      ))}
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>
          </motion.div>
        )}

        {/* Next Steps */}
        {insights?.nextSteps && insights.nextSteps.length > 0 && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.6 }}
          >
            <Card className="bg-white border-green-200">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <ArrowRight className="text-green-500" size={20} />
                  Your Next Steps
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {insights.nextSteps.map((step: any, index: number) => (
                    <div key={index} className="flex items-start gap-4 p-4 bg-green-50 rounded-lg">
                      <div className="flex-shrink-0 w-8 h-8 bg-green-500 text-white rounded-full flex items-center justify-center text-sm font-medium">
                        {step.step}
                      </div>
                      <div className="flex-1">
                        <h4 className="font-medium text-gray-900 mb-1">{step.action}</h4>
                        <p className="text-sm text-gray-600">{step.description}</p>
                      </div>
                    </div>
                  ))}
                </div>
                
                <div className="mt-6 pt-4 border-t">
                  <Button 
                    onClick={() => setLocation('/activity-selection')}
                    className="w-full bg-green-500 hover:bg-green-600"
                  >
                    Start Your Journey
                  </Button>
                </div>
              </CardContent>
            </Card>
          </motion.div>
        )}
      </div>
    </div>
  );
}