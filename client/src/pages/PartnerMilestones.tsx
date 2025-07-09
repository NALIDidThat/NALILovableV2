import { useQuery } from '@tanstack/react-query';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { 
  ArrowLeft, 
  Target, 
  CheckCircle, 
  Clock, 
  Trophy,
  User,
  Calendar,
  Activity,
  Zap,
  Award
} from 'lucide-react';
import { motion } from 'framer-motion';
import { useLocation } from 'wouter';

interface PartnerMilestonesProps {
  partnerId?: string;
}

export default function PartnerMilestones({ partnerId }: PartnerMilestonesProps) {
  const [, setLocation] = useLocation();
  const userId = localStorage.getItem('nali_user_id');
  
  // Get partner ID from URL params if not provided
  const currentPartnerId = partnerId || new URLSearchParams(window.location.search).get('partnerId');

  // Fetch partner information
  const { data: partnerData, isLoading: partnerLoading } = useQuery({
    queryKey: [`/api/users/${currentPartnerId}`],
    enabled: !!currentPartnerId,
  });

  // Fetch partner's user activity and milestones
  const { data: partnerActivity, isLoading: activityLoading } = useQuery({
    queryKey: [`/api/user-activities/user/${currentPartnerId}`],
    enabled: !!currentPartnerId,
  });

  // Fetch partner's milestone progress
  const { data: partnerMilestones, isLoading: milestonesLoading } = useQuery({
    queryKey: [`/api/milestones/user/${currentPartnerId}`],
    enabled: !!currentPartnerId,
  });

  // Fetch partner's XP data
  const { data: partnerXP, isLoading: xpLoading } = useQuery({
    queryKey: [`/api/users/${currentPartnerId}/xp`],
    enabled: !!currentPartnerId,
  });

  const isLoading = partnerLoading || activityLoading || milestonesLoading || xpLoading;

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-nali-primary mx-auto mb-4"></div>
          <p className="text-gray-600">Loading partner's progress...</p>
        </div>
      </div>
    );
  }

  if (!partnerData || !currentPartnerId) {
    return (
      <div className="min-h-screen bg-white p-6">
        <div className="text-center py-12">
          <User className="w-16 h-16 text-gray-400 mx-auto mb-4" />
          <h3 className="text-xl font-semibold text-gray-700 mb-2">Partner Not Found</h3>
          <p className="text-gray-600 mb-6">Unable to load partner information.</p>
          <Button onClick={() => setLocation('/partnership-chat')}>
            Back to Partnerships
          </Button>
        </div>
      </div>
    );
  }

  const completedMilestones = partnerMilestones?.filter((m: any) => m.status === 'completed') || [];
  const totalMilestones = partnerMilestones?.length || 0;
  const progressPercentage = totalMilestones > 0 ? Math.round((completedMilestones.length / totalMilestones) * 100) : 0;

  return (
    <div className="min-h-screen bg-white pb-20">
      <div className="p-6 space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <Button 
            variant="ghost" 
            size="sm"
            onClick={() => setLocation('/partnership-chat')}
          >
            <ArrowLeft size={16} className="mr-2" />
            Back
          </Button>
          <h1 className="text-xl font-bold text-gray-900">Partner Progress</h1>
          <div></div>
        </div>

        {/* Partner Info Card */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3 }}
        >
          <Card className="border-[#f20789]/20 bg-gradient-to-r from-[#f20789]/5 to-purple-500/5">
            <CardContent className="p-6 bg-white rounded-lg">
              <div className="flex items-center space-x-4">
                <div className="w-16 h-16 bg-gradient-to-br from-[#f20789] to-purple-500 rounded-2xl flex items-center justify-center text-white font-bold text-xl">
                  {partnerData.fullName?.charAt(0) || partnerData.username?.charAt(0) || 'P'}
                </div>
                <div className="flex-1">
                  <h2 className="text-xl font-semibold text-gray-900">
                    {partnerData.fullName || partnerData.username || 'Your Partner'}
                  </h2>
                  <div className="flex items-center space-x-4 mt-2">
                    <div className="flex items-center text-sm text-gray-600">
                      <Trophy className="w-4 h-4 mr-1 text-yellow-500" />
                      Level {partnerXP?.level || 1}
                    </div>
                    <div className="flex items-center text-sm text-gray-600">
                      <Zap className="w-4 h-4 mr-1 text-[#f20789]" />
                      {partnerXP?.totalXP || 0} XP
                    </div>
                    <div className="flex items-center text-sm text-gray-600">
                      <Target className="w-4 h-4 mr-1 text-blue-500" />
                      {partnerXP?.currentStreak || 0} day streak
                    </div>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </motion.div>

        {/* Current Activity Overview */}
        {partnerActivity && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1, duration: 0.3 }}
          >
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center">
                  <Activity className="w-5 h-5 mr-2 text-[#f20789]" />
                  Current Activity
                </CardTitle>
              </CardHeader>
              <CardContent className="bg-white">
                <div className="space-y-4">
                  <div>
                    <h3 className="font-semibold text-lg">{partnerActivity.activity?.title}</h3>
                    <p className="text-gray-600 text-sm">{partnerActivity.activity?.description}</p>
                    <div className="flex items-center mt-2 space-x-2">
                      <Badge variant="outline">{partnerActivity.activity?.focusArea}</Badge>
                      <span className="text-xs text-gray-500">
                        Started {new Date(partnerActivity.startDate).toLocaleDateString()}
                      </span>
                    </div>
                  </div>
                  
                  <div className="grid grid-cols-3 gap-4">
                    <div className="text-center">
                      <div className="text-2xl font-bold text-[#f20789]">{completedMilestones.length}</div>
                      <div className="text-sm text-gray-600">Completed</div>
                    </div>
                    <div className="text-center">
                      <div className="text-2xl font-bold text-blue-600">{totalMilestones}</div>
                      <div className="text-sm text-gray-600">Total</div>
                    </div>
                    <div className="text-center">
                      <div className="text-2xl font-bold text-green-600">{progressPercentage}%</div>
                      <div className="text-sm text-gray-600">Progress</div>
                    </div>
                  </div>
                  
                  <div className="space-y-2">
                    <div className="flex justify-between text-sm">
                      <span>Overall Progress</span>
                      <span>{progressPercentage}%</span>
                    </div>
                    <Progress value={progressPercentage} className="h-2" />
                  </div>
                </div>
              </CardContent>
            </Card>
          </motion.div>
        )}

        {/* Milestones List */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2, duration: 0.3 }}
        >
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center">
                <Target className="w-5 h-5 mr-2 text-[#f20789]" />
                Partner's Milestones
              </CardTitle>
            </CardHeader>
            <CardContent className="bg-white">
              {partnerMilestones && partnerMilestones.length > 0 ? (
                <div className="space-y-4">
                  {partnerMilestones.map((milestone: any, index: number) => (
                    <motion.div
                      key={milestone.id}
                      initial={{ opacity: 0, x: -20 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: index * 0.1, duration: 0.3 }}
                      className={`p-4 rounded-lg border-2 ${
                        milestone.status === 'completed'
                          ? 'border-green-200 bg-green-50'
                          : milestone.status === 'active'
                          ? 'border-yellow-200 bg-yellow-50'
                          : 'border-gray-200 bg-gray-50'
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <div className="flex items-center space-x-3">
                          <div className={`w-10 h-10 rounded-full flex items-center justify-center ${
                            milestone.status === 'completed'
                              ? 'bg-green-500'
                              : milestone.status === 'active'
                              ? 'bg-yellow-500'
                              : 'bg-gray-400'
                          }`}>
                            {milestone.status === 'completed' ? (
                              <CheckCircle className="w-5 h-5 text-white" />
                            ) : milestone.status === 'active' ? (
                              <Clock className="w-5 h-5 text-white" />
                            ) : (
                              <Target className="w-5 h-5 text-white" />
                            )}
                          </div>
                          <div>
                            <h4 className="font-semibold text-gray-900">{milestone.title}</h4>
                            <p className="text-sm text-gray-600">{milestone.description}</p>
                            <div className="flex items-center mt-1 space-x-2">
                              <span className="text-xs text-gray-500">Day {milestone.dayNumber}</span>
                              {milestone.xpReward > 0 && (
                                <div className="flex items-center text-xs text-yellow-600">
                                  <Award className="w-3 h-3 mr-1" />
                                  {milestone.xpReward} XP
                                </div>
                              )}
                            </div>
                          </div>
                        </div>
                        <Badge 
                          variant={milestone.status === 'completed' ? 'default' : 'secondary'}
                          className={
                            milestone.status === 'completed'
                              ? 'bg-green-500 text-white'
                              : milestone.status === 'active'
                              ? 'bg-yellow-500 text-white'
                              : 'bg-gray-400 text-white'
                          }
                        >
                          {milestone.status === 'completed' ? 'Completed' : 
                           milestone.status === 'active' ? 'In Progress' : 'Pending'}
                        </Badge>
                      </div>
                      {milestone.completedAt && (
                        <div className="mt-2 flex items-center text-xs text-gray-500">
                          <Calendar className="w-3 h-3 mr-1" />
                          Completed on {new Date(milestone.completedAt).toLocaleDateString()}
                        </div>
                      )}
                    </motion.div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-8">
                  <Target className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                  <h4 className="text-lg font-semibold text-gray-700 mb-2">No Milestones Yet</h4>
                  <p className="text-gray-600">Your partner hasn't started any activities yet.</p>
                </div>
              )}
            </CardContent>
          </Card>
        </motion.div>

        {/* Motivation Section */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3, duration: 0.3 }}
        >
          <Card className="border-[#f20789]/20">
            <CardContent className="p-6 bg-white text-center">
              <h3 className="text-lg font-semibold text-gray-900 mb-2">Keep Each Other Motivated!</h3>
              <p className="text-gray-600 mb-4">
                Seeing your partner's progress can inspire your own journey. 
                Send them a message to celebrate their achievements!
              </p>
              <Button 
                onClick={() => setLocation('/partnership-chat')}
                className="bg-gradient-to-r from-[#f20789] to-purple-500 hover:from-[#d1066f] hover:to-purple-600 text-white"
              >
                Send Encouragement
              </Button>
            </CardContent>
          </Card>
        </motion.div>
      </div>
    </div>
  );
}