import { motion } from "framer-motion";
import { useQuery } from "@tanstack/react-query";
import { useState } from "react";
import { Trophy, Star, Flame, Target, Award, Medal, Crown, Users, TrendingUp, Calendar, Eye } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import UserProfile from "@/components/UserProfile";

interface LeaderboardProps {
  variant?: 'full' | 'compact' | 'mini';
  showTabs?: boolean;
  defaultType?: string;
  maxItems?: number;
  title?: string;
}

export default function Leaderboard({ 
  variant = 'full', 
  showTabs = true, 
  defaultType = 'overall',
  maxItems = 10,
  title = "Leaderboard"
}: LeaderboardProps) {
  const [selectedType, setSelectedType] = useState(defaultType);
  const [selectedUserId, setSelectedUserId] = useState<string | null>(null);
  const [showUserProfile, setShowUserProfile] = useState(false);
  const userId = localStorage.getItem('nali_user_id');

  const handleUserClick = (clickedUserId: string) => {
    setSelectedUserId(clickedUserId);
    setShowUserProfile(true);
  };

  const { data: leaderboardData, isLoading } = useQuery({
    queryKey: [`/api/leaderboard/${selectedType}`],
    enabled: true,
    refetchInterval: 30000, // Refresh every 30 seconds
  });

  const leaderboard = leaderboardData?.leaderboard?.slice(0, maxItems) || [];
  const currentUser = leaderboardData?.currentUser;

  const getRankIcon = (rank: number, badge?: string) => {
    if (badge === 'gold') return <Crown className="text-yellow-500" size={20} />;
    if (badge === 'silver') return <Medal className="text-gray-400" size={20} />;
    if (badge === 'bronze') return <Award className="text-amber-600" size={20} />;
    return <span className="text-gray-600 font-bold">#{rank}</span>;
  };

  const getTypeIcon = (type: string) => {
    switch (type) {
      case 'xp': return <Star className="text-yellow-500" size={16} />;
      case 'streak': return <Flame className="text-orange-500" size={16} />;
      case 'milestones': return <Target className="text-blue-500" size={16} />;
      case 'achievements': return <Award className="text-purple-500" size={16} />;
      case 'activities': return <TrendingUp className="text-green-500" size={16} />;
      default: return <Trophy className="text-[#f20789]" size={16} />;
    }
  };

  const getStatValue = (user: any, type: string) => {
    switch (type) {
      case 'xp': return `${user.totalXP} XP`;
      case 'streak': return `${user.currentStreak} days`;
      case 'milestones': return `${user.milestonesCompleted} completed`;
      case 'achievements': return `${user.achievementsUnlocked} unlocked`;
      case 'activities': return `${user.activitiesCompleted} finished`;
      default: return `Level ${user.level}`;
    }
  };

  if (isLoading) {
    return (
      <Card className="bg-white border-gray-200">
        <CardContent className="p-6">
          <div className="animate-pulse space-y-4">
            <div className="h-4 bg-gray-200 rounded w-1/2"></div>
            {Array.from({ length: 5 }).map((_, i) => (
              <div key={i} className="flex items-center space-x-3">
                <div className="w-8 h-8 bg-gray-200 rounded-full"></div>
                <div className="flex-1">
                  <div className="h-3 bg-gray-200 rounded w-3/4 mb-1"></div>
                  <div className="h-2 bg-gray-100 rounded w-1/2"></div>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    );
  }

  if (variant === 'mini') {
    return (
      <Card className="bg-white border-gray-200">
        <CardHeader className="pb-3">
          <CardTitle className="text-sm flex items-center space-x-2">
            <Trophy className="text-[#f20789]" size={16} />
            <span>Top Performers</span>
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-2">
          {leaderboard.slice(0, 3).map((user: any, index: number) => (
            <div key={user.id} className="flex items-center space-x-2">
              <div className="w-6 h-6 flex items-center justify-center">
                {getRankIcon(user.rank, user.badge)}
              </div>
              <div className="flex-1 min-w-0">
                <p className={`text-xs font-medium truncate ${user.isCurrentUser ? 'text-[#f20789]' : 'text-gray-900'}`}>
                  {user.fullName || user.username}
                </p>
              </div>
              <Badge variant="outline" className="text-xs">
                {getStatValue(user, selectedType)}
              </Badge>
            </div>
          ))}
          {currentUser && currentUser.rank > 3 && (
            <div className="border-t pt-2 mt-2">
              <div className="flex items-center space-x-2">
                <div className="w-6 h-6 flex items-center justify-center">
                  <span className="text-[#f20789] font-bold text-xs">#{currentUser.rank}</span>
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-xs font-medium text-[#f20789] truncate">You</p>
                </div>
                <Badge className="bg-[#f20789] text-white text-xs">
                  {getStatValue(currentUser, selectedType)}
                </Badge>
              </div>
            </div>
          )}
        </CardContent>
      </Card>
    );
  }

  const TabsComponent = showTabs ? (
    <Tabs value={selectedType} onValueChange={setSelectedType}>
      <TabsList className="grid w-full grid-cols-2 md:grid-cols-3 lg:grid-cols-6 mb-6 bg-white border border-gray-200 rounded-xl shadow-sm p-1.5 gap-1">
        <TabsTrigger value="overall" className="flex items-center justify-center space-x-1.5 py-2.5 px-3 rounded-lg text-xs sm:text-sm font-medium transition-all data-[state=active]:bg-[#f20789] data-[state=active]:text-white data-[state=active]:shadow-md hover:bg-pink-50 hover:text-[#f20789]">
          <Trophy size={16} />
          <span className="font-semibold">Overall</span>
        </TabsTrigger>
        <TabsTrigger value="xp" className="flex items-center justify-center space-x-1.5 py-2.5 px-3 rounded-lg text-xs sm:text-sm font-medium transition-all data-[state=active]:bg-[#f20789] data-[state=active]:text-white data-[state=active]:shadow-md hover:bg-pink-50 hover:text-[#f20789]">
          <Star size={16} />
          <span className="font-semibold">XP</span>
        </TabsTrigger>
        <TabsTrigger value="streak" className="flex items-center justify-center space-x-1.5 py-2.5 px-3 rounded-lg text-xs sm:text-sm font-medium transition-all data-[state=active]:bg-[#f20789] data-[state=active]:text-white data-[state=active]:shadow-md hover:bg-pink-50 hover:text-[#f20789]">
          <Flame size={16} />
          <span className="font-semibold">Streak</span>
        </TabsTrigger>
        <TabsTrigger value="milestones" className="flex items-center justify-center space-x-1.5 py-2.5 px-3 rounded-lg text-xs sm:text-sm font-medium transition-all data-[state=active]:bg-[#f20789] data-[state=active]:text-white data-[state=active]:shadow-md hover:bg-pink-50 hover:text-[#f20789]">
          <Target size={16} />
          <span className="font-semibold">Goals</span>
        </TabsTrigger>
        <TabsTrigger value="achievements" className="flex items-center justify-center space-x-1.5 py-2.5 px-3 rounded-lg text-xs sm:text-sm font-medium transition-all data-[state=active]:bg-[#f20789] data-[state=active]:text-white data-[state=active]:shadow-md hover:bg-pink-50 hover:text-[#f20789]">
          <Award size={16} />
          <span className="font-semibold">Badges</span>
        </TabsTrigger>
        <TabsTrigger value="activities" className="flex items-center justify-center space-x-1.5 py-2.5 px-3 rounded-lg text-xs sm:text-sm font-medium transition-all data-[state=active]:bg-[#f20789] data-[state=active]:text-white data-[state=active]:shadow-md hover:bg-pink-50 hover:text-[#f20789]">
          <TrendingUp size={16} />
          <span className="font-semibold">Activities</span>
        </TabsTrigger>
      </TabsList>
    </Tabs>
  ) : null;

  return (
    <Card className="bg-white border-gray-200 shadow-lg">
      <CardHeader className="pb-4">
        <div className="flex items-center justify-between">
          <CardTitle className="flex items-center space-x-2">
            <Trophy className="text-[#f20789]" size={24} />
            <span>{title}</span>
          </CardTitle>
          <div className="flex items-center space-x-2 text-sm text-gray-600">
            <Users size={16} />
            <span>{leaderboardData?.totalUsers || 0} players</span>
          </div>
        </div>
      </CardHeader>
      <CardContent>
        {TabsComponent}
        
        <div className="space-y-4">
          {leaderboard.map((user: any, index: number) => (
            <motion.div
              key={user.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.1 }}
              className={`flex items-center p-4 rounded-xl border transition-all cursor-pointer hover:shadow-lg ${
                user.isCurrentUser 
                  ? 'border-[#f20789] bg-gradient-to-r from-pink-50 to-rose-50' 
                  : 'border-gray-200 hover:border-gray-300 bg-white hover:bg-gray-50'
              }`}
              onClick={() => handleUserClick(user.id)}
            >
              {/* Rank Badge */}
              <div className="flex-shrink-0 w-10 h-10 flex items-center justify-center mr-3">
                {getRankIcon(user.rank, user.badge)}
              </div>

              {/* User Avatar */}
              <div className="flex-shrink-0 mr-3">
                <div className={`w-10 h-10 rounded-full flex items-center justify-center text-white font-bold text-sm ${
                  user.isCurrentUser ? 'bg-[#f20789]' : 'bg-gradient-to-br from-gray-400 to-gray-600'
                }`}>
                  {user.fullName?.charAt(0) || user.username?.charAt(0) || 'U'}
                </div>
              </div>

              {/* User Info - Improved Layout */}
              <div className="flex-1 min-w-0 mr-3">
                <div className="flex items-center justify-between mb-1">
                  <h4 className={`font-semibold text-sm leading-tight truncate ${user.isCurrentUser ? 'text-[#f20789]' : 'text-gray-900'}`}>
                    {user.fullName || user.username}
                    {user.isCurrentUser && <span className="text-xs text-gray-600 ml-1">(You)</span>}
                  </h4>
                  {variant === 'full' && (
                    <Button 
                      size="sm" 
                      variant="ghost" 
                      className="h-6 w-6 p-0 opacity-60 hover:opacity-100"
                      onClick={(e) => {
                        e.stopPropagation();
                        handleUserClick(user.id);
                      }}
                    >
                      <Eye size={12} />
                    </Button>
                  )}
                </div>
                
                <div className="flex items-center text-xs text-gray-600 space-x-2">
                  <span>Level {user.level}</span>
                  {user.focusArea && (
                    <>
                      <span>•</span>
                      <span className="capitalize truncate">{user.focusArea}</span>
                    </>
                  )}
                  {variant === 'full' && user.activitiesCompleted > 0 && (
                    <>
                      <span>•</span>
                      <span>{user.activitiesCompleted} activities</span>
                    </>
                  )}
                </div>
                
                {variant === 'full' && (
                  <div className="flex items-center text-xs text-gray-500 mt-1 space-x-2">
                    {user.location && (
                      <span className="truncate">📍 {user.location}</span>
                    )}
                    {user.currentStreak > 0 && (
                      <>
                        {user.location && <span>•</span>}
                        <span className="flex items-center space-x-1">
                          <Flame size={10} />
                          <span>{user.currentStreak} day streak</span>
                        </span>
                      </>
                    )}
                  </div>
                )}
              </div>

              {/* Stats - Clickable XP */}
              <div className="flex-shrink-0 text-right">
                <div 
                  className={`flex items-center justify-end space-x-1 text-base font-bold transition-colors ${
                    selectedType === 'xp' 
                      ? 'text-[#f20789] hover:text-pink-700 cursor-pointer' 
                      : 'text-gray-900'
                  }`}
                  onClick={(e) => {
                    e.stopPropagation();
                    if (selectedType === 'xp') {
                      handleUserClick(user.id);
                    }
                  }}
                >
                  {getTypeIcon(selectedType)}
                  <span>{getStatValue(user, selectedType)}</span>
                </div>
                {variant === 'full' && selectedType === 'xp' && (
                  <div className="text-xs text-gray-500 mt-1">Click to view</div>
                )}
              </div>
            </motion.div>
          ))}

          {/* Current User Position (if not in top results) */}
          {currentUser && currentUser.rank > maxItems && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="border-t-2 border-gray-200 pt-4 mt-6"
            >
              <div 
                className="flex items-center p-4 rounded-xl border-2 border-[#f20789] bg-gradient-to-r from-pink-50 to-rose-50 cursor-pointer hover:shadow-lg transition-all"
                onClick={() => handleUserClick(currentUser.id)}
              >
                {/* Rank Badge */}
                <div className="flex-shrink-0 w-10 h-10 flex items-center justify-center mr-3">
                  <span className="text-[#f20789] font-bold text-base">#{currentUser.rank}</span>
                </div>

                {/* User Avatar */}
                <div className="flex-shrink-0 mr-3">
                  <div className="w-10 h-10 bg-[#f20789] rounded-full flex items-center justify-center text-white font-bold text-sm">
                    {currentUser.fullName?.charAt(0) || currentUser.username?.charAt(0) || 'U'}
                  </div>
                </div>

                {/* User Info */}
                <div className="flex-1 min-w-0 mr-3">
                  <div className="flex items-center justify-between mb-1">
                    <h4 className="font-semibold text-sm leading-tight truncate text-[#f20789]">
                      {currentUser.fullName || currentUser.username} (You)
                    </h4>
                    {variant === 'full' && (
                      <Button 
                        size="sm" 
                        variant="ghost" 
                        className="h-6 w-6 p-0 opacity-60 hover:opacity-100 text-[#f20789]"
                        onClick={(e) => {
                          e.stopPropagation();
                          handleUserClick(currentUser.id);
                        }}
                      >
                        <Eye size={12} />
                      </Button>
                    )}
                  </div>
                  
                  <div className="flex items-center text-xs text-gray-600 space-x-2">
                    <span>Level {currentUser.level}</span>
                    {currentUser.focusArea && (
                      <>
                        <span>•</span>
                        <span className="capitalize truncate">{currentUser.focusArea}</span>
                      </>
                    )}
                    {variant === 'full' && currentUser.activitiesCompleted > 0 && (
                      <>
                        <span>•</span>
                        <span>{currentUser.activitiesCompleted} activities</span>
                      </>
                    )}
                  </div>
                  
                  {variant === 'full' && (
                    <div className="flex items-center text-xs text-gray-500 mt-1 space-x-2">
                      {currentUser.location && (
                        <span className="truncate">📍 {currentUser.location}</span>
                      )}
                      {currentUser.currentStreak > 0 && (
                        <>
                          {currentUser.location && <span>•</span>}
                          <span className="flex items-center space-x-1">
                            <Flame size={10} />
                            <span>{currentUser.currentStreak} day streak</span>
                          </span>
                        </>
                      )}
                    </div>
                  )}
                </div>

                {/* Stats */}
                <div className="flex-shrink-0 text-right">
                  <div 
                    className={`flex items-center justify-end space-x-1 text-base font-bold transition-colors ${
                      selectedType === 'xp' 
                        ? 'text-[#f20789] hover:text-pink-700 cursor-pointer' 
                        : 'text-[#f20789]'
                    }`}
                    onClick={(e) => {
                      e.stopPropagation();
                      if (selectedType === 'xp') {
                        handleUserClick(currentUser.id);
                      }
                    }}
                  >
                    {getTypeIcon(selectedType)}
                    <span>{getStatValue(currentUser, selectedType)}</span>
                  </div>
                  {variant === 'full' && selectedType === 'xp' && (
                    <div className="text-xs text-gray-500 mt-1">Click to view</div>
                  )}
                </div>
              </div>
            </motion.div>
          )}
        </div>

        {leaderboard.length === 0 && (
          <div className="text-center py-8">
            <Trophy className="mx-auto mb-4 text-gray-400" size={48} />
            <h3 className="text-lg font-semibold text-gray-900 mb-2">No Data Available</h3>
            <p className="text-gray-600">Start completing activities to appear on the leaderboard!</p>
          </div>
        )}
      </CardContent>

      {/* User Profile Modal */}
      <UserProfile 
        userId={selectedUserId || ''} 
        isOpen={showUserProfile} 
        onClose={() => {
          setShowUserProfile(false);
          setSelectedUserId(null);
        }} 
      />
    </Card>
  );
}