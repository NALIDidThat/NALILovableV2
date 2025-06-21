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
        <div className="p-6 flex justify-center items-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-500"></div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-blue-50">
      <div className="p-4 space-y-6 max-w-6xl mx-auto">
        {/* Header Section */}
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">Personal Insights</h1>
          <p className="text-gray-600">Discover your personalized growth recommendations</p>
        </div>

        {/* Personal Profile Summary */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
        >
          <Card className="bg-white shadow-lg border-0 overflow-hidden">
            <div className="bg-gradient-to-r from-blue-500 to-purple-500 p-6 text-white">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-white/20 rounded-lg">
                  <User size={24} />
                </div>
                <div>
                  <h2 className="text-xl font-semibold">Your Profile Overview</h2>
                  <p className="text-blue-100">Personal development insights tailored for you</p>
                </div>
              </div>
            </div>
            <CardContent className="p-6">
              {user ? (
                <div className="grid md:grid-cols-3 gap-6">
                  <div className="space-y-4">
                    <h3 className="font-medium text-gray-900 mb-3">Basic Info</h3>
                    <div className="space-y-3">
                      <div className="flex items-center gap-3">
                        <div className="p-2 bg-blue-50 rounded-lg">
                          <Badge variant="outline" className="bg-blue-100 text-blue-700 border-blue-200">
                            {user.userType || 'Professional'}
                          </Badge>
                        </div>
                        <span className="text-sm text-gray-600">Role</span>
                      </div>
                      
                      <div className="flex items-center gap-3">
                        <div className="p-2 bg-gray-50 rounded-lg">
                          <MapPin size={16} className="text-gray-500" />
                        </div>
                        <span className="text-sm text-gray-700">{user.location || 'Location not set'}</span>
                      </div>
                    </div>
                  </div>
                  
                  <div className="space-y-4">
                    <h3 className="font-medium text-gray-900 mb-3">Preferences</h3>
                    <div className="space-y-3">
                      <div className="flex items-center gap-3">
                        <div className="p-2 bg-purple-50 rounded-lg">
                          <Clock size={16} className="text-purple-500" />
                        </div>
                        <span className="text-sm text-gray-700 capitalize">{user.preferredTime || 'flexible'} person</span>
                      </div>
                      
                      <div className="flex items-center gap-3">
                        <div className="p-2 bg-green-50 rounded-lg">
                          <Brain size={16} className="text-green-500" />
                        </div>
                        <span className="text-sm text-gray-700 capitalize">{user.motivationStyle?.replace('-', ' ') || 'self-driven'}</span>
                      </div>
                    </div>
                  </div>
                  
                  <div className="space-y-4">
                    <h3 className="font-medium text-gray-900 mb-3">Goals</h3>
                    <div className="space-y-3">
                      <div className="flex items-center gap-3">
                        <div className="p-2 bg-orange-50 rounded-lg">
                          <Target size={16} className="text-orange-500" />
                        </div>
                        <span className="text-sm text-gray-700">{user.challengeLevel || 'intermediate'} level</span>
                      </div>
                      
                      <div className="flex items-center gap-3">
                        <div className="p-2 bg-indigo-50 rounded-lg">
                          <Calendar size={16} className="text-indigo-500" />
                        </div>
                        <span className="text-sm text-gray-700">{user.availableTimePerDay || 30} min/day</span>
                      </div>
                    </div>
                  </div>
                </div>
              ) : (
                <div className="text-center py-8">
                  <div className="p-4 bg-gray-50 rounded-full w-20 h-20 mx-auto mb-4 flex items-center justify-center">
                    <User className="text-gray-400" size={32} />
                  </div>
                  <h3 className="text-lg font-medium text-gray-900 mb-2">Complete Your Profile</h3>
                  <p className="text-gray-500 mb-4">Get personalized insights by completing your profile setup</p>
                  <Button 
                    onClick={() => setLocation('/onboarding/welcome')}
                    className="bg-gradient-to-r from-blue-500 to-purple-500 hover:from-blue-600 hover:to-purple-600"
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
            <Card className="bg-white shadow-lg border-0 overflow-hidden">
              <div className="bg-gradient-to-r from-green-500 to-emerald-500 p-6 text-white">
                <div className="flex items-center gap-3">
                  <div className="p-2 bg-white/20 rounded-lg">
                    <TrendingUp size={24} />
                  </div>
                  <div>
                    <h2 className="text-xl font-semibold">Recommended Actions</h2>
                    <p className="text-green-100">Personalized steps to accelerate your growth</p>
                  </div>
                </div>
              </div>
              <CardContent className="p-6">
                <div className="grid gap-4">
                  {(insights as any).recommendedActions.map((action: any, index: number) => (
                    <div 
                      key={index}
                      className="group relative p-5 bg-gradient-to-r from-gray-50 to-green-50 rounded-xl border border-gray-100 hover:shadow-md transition-all duration-200"
                    >
                      <div className="flex items-start justify-between">
                        <div className="flex-1">
                          <div className="flex items-center gap-3 mb-2">
                            <div className="flex items-center gap-2">
                              <span className="text-lg font-semibold text-gray-900">{action.title}</span>
                              <Badge 
                                variant={action.priority === 'high' ? 'destructive' : 'secondary'}
                                className={action.priority === 'high' 
                                  ? 'bg-red-100 text-red-700 border-red-200' 
                                  : 'bg-blue-100 text-blue-700 border-blue-200'
                                }
                              >
                                {action.priority} priority
                              </Badge>
                            </div>
                          </div>
                          <p className="text-gray-600 leading-relaxed">{action.description}</p>
                        </div>
                        <Button 
                          size="sm"
                          onClick={() => handleActionClick(action.type)}
                          className="ml-4 bg-gradient-to-r from-green-500 to-emerald-500 hover:from-green-600 hover:to-emerald-600 shrink-0"
                        >
                          Take Action
                          <ArrowRight size={16} className="ml-1" />
                        </Button>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </motion.div>
        )}

        {/* Personal Insights and Optimization Tips Grid */}
        <div className="grid lg:grid-cols-2 gap-6">
          {/* Personal Insights */}
          {(insights as any)?.personalProfile?.insights && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3 }}
            >
              <Card className="bg-white shadow-lg border-0 overflow-hidden h-full">
                <div className="bg-gradient-to-r from-yellow-500 to-orange-500 p-6 text-white">
                  <div className="flex items-center gap-3">
                    <div className="p-2 bg-white/20 rounded-lg">
                      <Lightbulb size={24} />
                    </div>
                    <div>
                      <h2 className="text-xl font-semibold">Personal Insights</h2>
                      <p className="text-yellow-100">What makes you unique</p>
                    </div>
                  </div>
                </div>
                <CardContent className="p-6">
                  <div className="space-y-4">
                    {(insights as any).personalProfile.insights.map((insight: string, index: number) => (
                      <div key={index} className="flex items-start gap-3 p-3 bg-yellow-50 rounded-lg">
                        <div className="p-1 bg-yellow-200 rounded-full">
                          <CheckCircle className="text-yellow-600" size={16} />
                        </div>
                        <p className="text-gray-700 leading-relaxed">{insight}</p>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          )}

          {/* Optimization Tips */}
          {(insights as any)?.optimizationTips && (insights as any).optimizationTips.length > 0 && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.4 }}
            >
              <Card className="bg-white shadow-lg border-0 overflow-hidden h-full">
                <div className="bg-gradient-to-r from-purple-500 to-pink-500 p-6 text-white">
                  <div className="flex items-center gap-3">
                    <div className="p-2 bg-white/20 rounded-lg">
                      <Star size={24} />
                    </div>
                    <div>
                      <h2 className="text-xl font-semibold">Optimization Tips</h2>
                      <p className="text-purple-100">Level up your performance</p>
                    </div>
                  </div>
                </div>
                <CardContent className="p-6">
                  <div className="space-y-4">
                    {(insights as any).optimizationTips.map((tip: string, index: number) => (
                      <div key={index} className="flex items-start gap-3 p-3 bg-purple-50 rounded-lg">
                        <div className="p-1 bg-purple-200 rounded-full">
                          <Trophy className="text-purple-600" size={16} />
                        </div>
                        <p className="text-gray-700 leading-relaxed">{tip}</p>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          )}
        </div>

        {/* Progress Insights */}
        {(insights as any)?.progressInsights && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.5 }}
          >
            <Card className="bg-white shadow-lg border-0 overflow-hidden">
              <div className="bg-gradient-to-r from-blue-500 to-indigo-500 p-6 text-white">
                <div className="flex items-center gap-3">
                  <div className="p-2 bg-white/20 rounded-lg">
                    <TrendingUp size={24} />
                  </div>
                  <div>
                    <h2 className="text-xl font-semibold">Progress Analysis</h2>
                    <p className="text-blue-100">Track your development journey</p>
                  </div>
                </div>
              </div>
              <CardContent className="p-6">
                <div className="space-y-6">
                  <div className="text-center p-4 bg-blue-50 rounded-xl">
                    <p className="text-gray-700 mb-4 text-lg">{(insights as any).progressInsights.message}</p>
                    {(insights as any).progressInsights.completionRate !== undefined && (
                      <div className="space-y-3">
                        <div className="flex justify-between text-sm font-medium">
                          <span className="text-gray-600">Completion Rate</span>
                          <span className="text-blue-600">{(insights as any).progressInsights.completionRate}%</span>
                        </div>
                        <Progress 
                          value={(insights as any).progressInsights.completionRate} 
                          className="h-3 bg-blue-100" 
                        />
                      </div>
                    )}
                  </div>
                  
                  {(insights as any).progressInsights.recommendations && (
                    <div className="space-y-3">
                      <h4 className="font-semibold text-gray-900 flex items-center gap-2">
                        <CheckCircle className="text-blue-500" size={18} />
                        Recommendations
                      </h4>
                      <div className="space-y-2">
                        {(insights as any).progressInsights.recommendations.map((rec: string, index: number) => (
                          <div key={index} className="flex items-start gap-3 p-3 bg-blue-50 rounded-lg border-l-4 border-blue-400">
                            <ArrowRight className="text-blue-500 mt-0.5 flex-shrink-0" size={16} />
                            <p className="text-gray-700">{rec}</p>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>
          </motion.div>
        )}

        {/* Next Steps */}
        {(insights as any)?.nextSteps && (insights as any).nextSteps.length > 0 && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.6 }}
          >
            <Card className="bg-white shadow-lg border-0 overflow-hidden">
              <div className="bg-gradient-to-r from-green-500 to-teal-500 p-6 text-white">
                <div className="flex items-center gap-3">
                  <div className="p-2 bg-white/20 rounded-lg">
                    <ArrowRight size={24} />
                  </div>
                  <div>
                    <h2 className="text-xl font-semibold">Your Next Steps</h2>
                    <p className="text-green-100">Ready to take action? Start here</p>
                  </div>
                </div>
              </div>
              <CardContent className="p-6">
                <div className="space-y-4 mb-6">
                  {(insights as any).nextSteps.map((step: any, index: number) => (
                    <div key={index} className="relative">
                      <div className="flex items-start gap-4 p-5 bg-gradient-to-r from-green-50 to-teal-50 rounded-xl border border-green-100 hover:shadow-md transition-all duration-200">
                        <div className="flex-shrink-0 w-10 h-10 bg-gradient-to-r from-green-500 to-teal-500 text-white rounded-full flex items-center justify-center text-sm font-bold shadow-lg">
                          {step.step}
                        </div>
                        <div className="flex-1">
                          <h4 className="font-semibold text-gray-900 mb-2 text-lg">{step.action}</h4>
                          <p className="text-gray-600 leading-relaxed">{step.description}</p>
                        </div>
                      </div>
                      
                      {/* Connector line for all but the last step */}
                      {index < (insights as any).nextSteps.length - 1 && (
                        <div className="absolute left-5 top-16 w-0.5 h-4 bg-green-200"></div>
                      )}
                    </div>
                  ))}
                </div>
                
                <div className="pt-6 border-t border-gray-100">
                  <div className="text-center mb-4">
                    <p className="text-gray-600 mb-2">Ready to begin your transformation?</p>
                  </div>
                  <Button 
                    onClick={() => setLocation('/activity-selection')}
                    className="w-full bg-gradient-to-r from-green-500 to-teal-500 hover:from-green-600 hover:to-teal-600 text-white font-semibold py-3 px-6 rounded-lg shadow-lg hover:shadow-xl transition-all duration-200"
                    size="lg"
                  >
                    <ArrowRight className="mr-2" size={18} />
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