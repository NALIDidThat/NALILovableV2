import { motion } from "framer-motion";
import { useQuery } from "@tanstack/react-query";
import { useState } from "react";
import { 
  User, 
  Trophy, 
  Star, 
  Target, 
  Award, 
  Calendar, 
  MapPin,
  TrendingUp,
  Clock,
  ChevronRight,
  X,
  Medal,
  Flame,
  Activity
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

interface UserProfileProps {
  userId: string;
  isOpen: boolean;
  onClose: () => void;
}

export default function UserProfile({ userId, isOpen, onClose }: UserProfileProps) {
  const [activeTab, setActiveTab] = useState('overview');

  const { data: userProfile, isLoading } = useQuery({
    queryKey: [`/api/users/${userId}/profile`],
    enabled: isOpen && !!userId,
  });

  const { data: userExperiences } = useQuery({
    queryKey: [`/api/users/${userId}/experiences`],
    enabled: isOpen && !!userId,
  });

  const { data: userStats } = useQuery({
    queryKey: [`/api/users/${userId}/stats`],
    enabled: isOpen && !!userId,
  });

  if (!isOpen) return null;

  if (isLoading) {
    return (
      <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
        <div className="bg-white rounded-2xl p-6 max-w-2xl w-full max-h-[90vh] overflow-y-auto">
          <div className="animate-pulse space-y-6">
            <div className="h-8 bg-gray-200 rounded w-1/2"></div>
            <div className="h-20 bg-gray-200 rounded"></div>
            <div className="grid grid-cols-3 gap-4">
              {Array.from({ length: 3 }).map((_, i) => (
                <div key={i} className="h-16 bg-gray-200 rounded"></div>
              ))}
            </div>
          </div>
        </div>
      </div>
    );
  }

  const user = userProfile || {};
  const experiences = userExperiences || [];
  const stats = userStats || {};

  const getRankIcon = (level: number) => {
    if (level >= 20) return <Trophy className="text-yellow-500" size={20} />;
    if (level >= 15) return <Medal className="text-gray-400" size={20} />;
    if (level >= 10) return <Award className="text-amber-600" size={20} />;
    return <Star className="text-blue-500" size={20} />;
  };

  const getExperienceIcon = (type: string) => {
    switch (type) {
      case 'milestone': return <Target className="text-blue-500" size={16} />;
      case 'achievement': return <Award className="text-purple-500" size={16} />;
      case 'journey': return <TrendingUp className="text-green-500" size={16} />;
      case 'checkin': return <Calendar className="text-orange-500" size={16} />;
      default: return <Activity className="text-gray-500" size={16} />;
    }
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', { 
      month: 'short', 
      day: 'numeric',
      year: date.getFullYear() !== new Date().getFullYear() ? 'numeric' : undefined
    });
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        exit={{ opacity: 0, scale: 0.95 }}
        className="bg-white rounded-2xl max-w-2xl w-full max-h-[90vh] overflow-hidden"
      >
        {/* Header */}
        <div className="bg-gradient-to-r from-[#f20789] to-pink-600 text-white p-6">
          <div className="flex items-center justify-between mb-4">
            <h1 className="text-xl font-bold">User Profile</h1>
            <Button 
              variant="ghost" 
              size="sm" 
              onClick={onClose}
              className="text-white hover:bg-white/20"
            >
              <X size={20} />
            </Button>
          </div>
          
          <div className="flex items-center space-x-4">
            <div className="w-16 h-16 bg-white/20 rounded-full flex items-center justify-center text-white font-bold text-xl">
              {user.fullName?.charAt(0) || user.username?.charAt(0) || 'U'}
            </div>
            <div className="flex-1">
              <h2 className="text-xl font-bold">{user.fullName || user.username}</h2>
              <div className="flex items-center space-x-3 text-white/90 text-sm mt-1">
                <div className="flex items-center space-x-1">
                  {getRankIcon(user.level || 1)}
                  <span>Level {user.level || 1}</span>
                </div>
                {user.focusArea && (
                  <>
                    <span>•</span>
                    <span className="capitalize">{user.focusArea}</span>
                  </>
                )}
              </div>
              {user.location && (
                <div className="flex items-center space-x-1 text-white/80 text-sm mt-1">
                  <MapPin size={14} />
                  <span>{user.location}</span>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Content */}
        <div className="p-6 overflow-y-auto max-h-[calc(90vh-200px)]">
          <Tabs value={activeTab} onValueChange={setActiveTab}>
            <TabsList className="grid w-full grid-cols-3 mb-6 bg-white">
              <TabsTrigger value="overview" className="text-sm">Overview</TabsTrigger>
              <TabsTrigger value="experiences" className="text-sm">Experiences</TabsTrigger>
              <TabsTrigger value="achievements" className="text-sm">Achievements</TabsTrigger>
            </TabsList>

            <TabsContent value="overview" className="space-y-6">
              {/* Stats Grid */}
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                <Card className="bg-blue-50 border-blue-200">
                  <CardContent className="p-4 text-center bg-white">
                    <Star className="text-blue-600 mx-auto mb-2" size={24} />
                    <div className="text-2xl font-bold text-blue-900">{stats.totalXP || user.totalXP || 0}</div>
                    <div className="text-xs text-blue-700">Total XP</div>
                  </CardContent>
                </Card>
                
                <Card className="bg-orange-50 border-orange-200">
                  <CardContent className="p-4 text-center bg-white">
                    <Flame className="text-orange-600 mx-auto mb-2" size={24} />
                    <div className="text-2xl font-bold text-orange-900">{stats.currentStreak || user.currentStreak || 0}</div>
                    <div className="text-xs text-orange-700">Day Streak</div>
                  </CardContent>
                </Card>
                
                <Card className="bg-green-50 border-green-200">
                  <CardContent className="p-4 text-center bg-white">
                    <Target className="text-green-600 mx-auto mb-2" size={24} />
                    <div className="text-2xl font-bold text-green-900">{stats.milestonesCompleted || user.milestonesCompleted || 0}</div>
                    <div className="text-xs text-green-700">Milestones</div>
                  </CardContent>
                </Card>
                
                <Card className="bg-purple-50 border-purple-200">
                  <CardContent className="p-4 text-center bg-white">
                    <Award className="text-purple-600 mx-auto mb-2" size={24} />
                    <div className="text-2xl font-bold text-purple-900">{stats.achievementsUnlocked || user.achievementsUnlocked || 0}</div>
                    <div className="text-xs text-purple-700">Achievements</div>
                  </CardContent>
                </Card>
              </div>

              {/* Recent Activity Summary */}
              <Card>
                <CardHeader>
                  <CardTitle className="text-sm flex items-center space-x-2">
                    <Activity size={16} />
                    <span>Activity Summary</span>
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-3 bg-white">
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-600">Activities Completed</span>
                    <span className="font-semibold">{stats.activitiesCompleted || 0}</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-600">Active Goals</span>
                    <span className="font-semibold">{stats.activeGoals || 0}</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-600">Join Date</span>
                    <span className="font-semibold">
                      {user.createdAt ? formatDate(user.createdAt) : 'Recently'}
                    </span>
                  </div>
                  {user.lastActive && (
                    <div className="flex justify-between text-sm">
                      <span className="text-gray-600">Last Active</span>
                      <span className="font-semibold">{formatDate(user.lastActive)}</span>
                    </div>
                  )}
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="experiences" className="space-y-4">
              {experiences.length > 0 ? (
                experiences.map((exp: any, index: number) => (
                  <motion.div
                    key={exp.id || index}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: index * 0.1 }}
                  >
                    <Card className="hover:shadow-md transition-shadow">
                      <CardContent className="p-4 bg-white">
                        <div className="flex items-start space-x-3">
                          <div className="flex-shrink-0 mt-1">
                            {getExperienceIcon(exp.type)}
                          </div>
                          <div className="flex-1 min-w-0">
                            <div className="flex items-center justify-between">
                              <h4 className="font-medium text-gray-900 truncate">
                                {exp.title || exp.description}
                              </h4>
                              {exp.xpEarned && (
                                <Badge variant="outline" className="ml-2 text-xs">
                                  +{exp.xpEarned} XP
                                </Badge>
                              )}
                            </div>
                            <div className="flex items-center space-x-2 text-sm text-gray-600 mt-1">
                              <Badge className="bg-gray-100 text-gray-700 text-xs capitalize">
                                {exp.type}
                              </Badge>
                              <span>•</span>
                              <div className="flex items-center space-x-1">
                                <Calendar size={12} />
                                <span>{formatDate(exp.createdAt || exp.completedAt)}</span>
                              </div>
                            </div>
                            {exp.description && exp.title && (
                              <p className="text-sm text-gray-600 mt-2 line-clamp-2">{exp.description}</p>
                            )}
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  </motion.div>
                ))
              ) : (
                <div className="text-center py-8">
                  <Activity className="mx-auto mb-4 text-gray-400" size={48} />
                  <h3 className="text-lg font-semibold text-gray-900 mb-2">No Recent Experiences</h3>
                  <p className="text-gray-600">This user hasn't recorded any activities yet.</p>
                </div>
              )}
            </TabsContent>

            <TabsContent value="achievements" className="space-y-4">
              <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                {stats.achievements?.map((achievement: any, index: number) => (
                  <motion.div
                    key={achievement.id}
                    initial={{ opacity: 0, scale: 0.9 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ delay: index * 0.1 }}
                  >
                    <Card className={`text-center ${achievement.isUnlocked ? 'border-yellow-200 bg-yellow-50' : 'border-gray-200'}`}>
                      <CardContent className="p-4 bg-white">
                        <div className={`w-12 h-12 mx-auto mb-2 rounded-full flex items-center justify-center ${
                          achievement.isUnlocked ? 'bg-yellow-100' : 'bg-gray-100'
                        }`}>
                          <Award className={achievement.isUnlocked ? 'text-yellow-600' : 'text-gray-400'} size={24} />
                        </div>
                        <h4 className={`font-medium text-sm ${achievement.isUnlocked ? 'text-yellow-900' : 'text-gray-500'}`}>
                          {achievement.name}
                        </h4>
                        <p className={`text-xs mt-1 ${achievement.isUnlocked ? 'text-yellow-700' : 'text-gray-400'}`}>
                          {achievement.description}
                        </p>
                        {achievement.isUnlocked && achievement.unlockedAt && (
                          <div className="text-xs text-yellow-600 mt-2">
                            Unlocked {formatDate(achievement.unlockedAt)}
                          </div>
                        )}
                      </CardContent>
                    </Card>
                  </motion.div>
                )) || (
                  <div className="col-span-full text-center py-8">
                    <Award className="mx-auto mb-4 text-gray-400" size={48} />
                    <h3 className="text-lg font-semibold text-gray-900 mb-2">No Achievements</h3>
                    <p className="text-gray-600">This user hasn't unlocked any achievements yet.</p>
                  </div>
                )}
              </div>
            </TabsContent>
          </Tabs>
        </div>
      </motion.div>
    </div>
  );
}