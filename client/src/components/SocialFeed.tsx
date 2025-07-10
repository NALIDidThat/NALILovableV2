import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { 
  Heart, 
  MessageCircle, 
  Trophy, 
  Target, 
  CheckCircle2, 
  Flame,
  Calendar,
  Award,
  TrendingUp,
  Clock,
  Send
} from 'lucide-react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useToast } from '@/hooks/use-toast';
import { triggerHapticFeedback } from '@/lib/telegram';
import { formatDistanceToNow } from 'date-fns';

interface PartnerActivity {
  id: string;
  partnerId: string;
  partnerName: string;
  partnerAvatar?: string;
  activityType: 'milestone' | 'achievement' | 'streak' | 'goal_start' | 'check_in' | 'activity_complete' | 'level_up';
  title: string;
  description: string;
  xpEarned?: number;
  timestamp: string;
  activityData?: any;
  comments?: Comment[];
  reactions?: Reaction[];
}

interface Comment {
  id: string;
  userId: string;
  userName: string;
  userAvatar?: string;
  content: string;
  timestamp: string;
}

interface Reaction {
  id: string;
  userId: string;
  userName: string;
  type: 'like' | 'celebrate' | 'support';
  timestamp: string;
}

const activityIcons = {
  milestone: Target,
  achievement: Trophy,
  streak: Flame,
  goal_start: CheckCircle2,
  check_in: Calendar,
  activity_complete: Award,
  level_up: TrendingUp
};

const activityColors = {
  milestone: 'bg-blue-100 text-blue-600',
  achievement: 'bg-yellow-100 text-yellow-600',
  streak: 'bg-red-100 text-red-600',
  goal_start: 'bg-green-100 text-green-600',
  check_in: 'bg-purple-100 text-purple-600',
  activity_complete: 'bg-orange-100 text-orange-600',
  level_up: 'bg-pink-100 text-pink-600'
};

export default function SocialFeed() {
  const [newComment, setNewComment] = useState<Record<string, string>>({});
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const currentUserId = localStorage.getItem('currentUserId') || localStorage.getItem('nali_user_id');

  // Fetch partner activities
  const { data: partnerActivities = [], isLoading } = useQuery({
    queryKey: ['/api/partnerships/social-feed', currentUserId],
    queryFn: async () => {
      const response = await fetch(`/api/partnerships/social-feed/${currentUserId}`);
      if (!response.ok) throw new Error('Failed to fetch partner activities');
      return response.json();
    },
    enabled: !!currentUserId,
    refetchInterval: 30000, // Refresh every 30 seconds
  });

  // Add comment mutation
  const addCommentMutation = useMutation({
    mutationFn: async ({ activityId, content }: { activityId: string; content: string }) => {
      const response = await fetch('/api/partnerships/activities/comment', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          activityId,
          userId: currentUserId,
          content
        })
      });
      if (!response.ok) throw new Error('Failed to add comment');
      return response.json();
    },
    onSuccess: (data, variables) => {
      queryClient.invalidateQueries({ queryKey: ['/api/partnerships/social-feed'] });
      setNewComment(prev => ({ ...prev, [variables.activityId]: '' }));
      triggerHapticFeedback('medium');
      toast({
        title: "Comment Added",
        description: "Your comment has been posted successfully."
      });
    }
  });

  // Add reaction mutation
  const addReactionMutation = useMutation({
    mutationFn: async ({ activityId, type }: { activityId: string; type: 'like' | 'celebrate' | 'support' }) => {
      const response = await fetch('/api/partnerships/activities/react', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          activityId,
          userId: currentUserId,
          type
        })
      });
      if (!response.ok) throw new Error('Failed to add reaction');
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/partnerships/social-feed'] });
      triggerHapticFeedback('light');
    }
  });

  const handleAddComment = (activityId: string) => {
    const content = newComment[activityId]?.trim();
    if (!content) return;
    
    addCommentMutation.mutate({ activityId, content });
  };

  const handleReaction = (activityId: string, type: 'like' | 'celebrate' | 'support') => {
    addReactionMutation.mutate({ activityId, type });
  };

  const getReactionEmoji = (type: string) => {
    switch (type) {
      case 'like': return '👍';
      case 'celebrate': return '🎉';
      case 'support': return '💪';
      default: return '👍';
    }
  };

  if (!currentUserId) {
    return null;
  }

  if (isLoading) {
    return (
      <Card className="bg-white border-0 shadow-lg">
        <CardHeader>
          <CardTitle className="text-lg font-semibold text-gray-900">Partner Activity Feed</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {[1, 2, 3].map((i) => (
              <div key={i} className="animate-pulse">
                <div className="flex items-start space-x-3">
                  <div className="w-10 h-10 bg-gray-200 rounded-full" />
                  <div className="flex-1 space-y-2">
                    <div className="h-4 bg-gray-200 rounded w-3/4" />
                    <div className="h-3 bg-gray-200 rounded w-1/2" />
                  </div>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    );
  }

  if (partnerActivities.length === 0) {
    return (
      <Card className="bg-white border-0 shadow-lg">
        <CardHeader>
          <CardTitle className="text-lg font-semibold text-gray-900">Partner Activity Feed</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="text-center py-8 space-y-3">
            <div className="w-16 h-16 mx-auto rounded-full bg-gray-100 flex items-center justify-center">
              <MessageCircle className="w-8 h-8 text-gray-400" />
            </div>
            <div>
              <h3 className="font-medium text-gray-900">No Partner Activity Yet</h3>
              <p className="text-sm text-gray-600">Connect with accountability partners to see their progress here</p>
            </div>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="bg-white border-0 shadow-lg">
      <CardHeader>
        <CardTitle className="flex items-center space-x-2">
          <MessageCircle className="w-5 h-5 text-[#f20789]" />
          <span className="text-lg font-semibold text-gray-900">Partner Activity Feed</span>
          <Badge variant="secondary" className="text-xs">
            {partnerActivities.length}
          </Badge>
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-3 sm:space-y-4 max-h-80 sm:max-h-96 overflow-y-auto p-4 sm:p-6">
        <AnimatePresence>
          {partnerActivities.map((activity: PartnerActivity, index: number) => {
            const ActivityIcon = activityIcons[activity.activityType] || Target;
            const iconColorClass = activityColors[activity.activityType] || 'bg-gray-100 text-gray-600';
            
            return (
              <motion.div
                key={activity.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                transition={{ delay: index * 0.1 }}
                className="bg-gray-50 rounded-xl p-4 space-y-3"
              >
                {/* Activity Header */}
                <div className="flex items-start space-x-3">
                  <Avatar className="w-8 h-8 sm:w-10 sm:h-10">
                    <AvatarImage src={activity.partnerAvatar} />
                    <AvatarFallback className="bg-[#f20789] text-white text-xs sm:text-sm">
                      {activity.partnerName.charAt(0).toUpperCase()}
                    </AvatarFallback>
                  </Avatar>
                  
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center space-x-2 mb-1">
                      <span className="font-medium text-gray-900">{activity.partnerName}</span>
                      <div className={`w-6 h-6 rounded-full ${iconColorClass} flex items-center justify-center`}>
                        <ActivityIcon className="w-3 h-3" />
                      </div>
                      {activity.xpEarned && (
                        <Badge variant="secondary" className="text-xs">
                          +{activity.xpEarned} XP
                        </Badge>
                      )}
                    </div>
                    
                    <h4 className="font-semibold text-gray-900 text-xs sm:text-sm mb-1">{activity.title}</h4>
                    <p className="text-xs sm:text-sm text-gray-600 mb-2">{activity.description}</p>
                    
                    <div className="flex items-center space-x-1 text-xs text-gray-500">
                      <Clock className="w-3 h-3" />
                      <span>{formatDistanceToNow(new Date(activity.timestamp), { addSuffix: true })}</span>
                    </div>
                  </div>
                </div>

                {/* Reactions */}
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-2">
                    <Button
                      size="sm"
                      variant="ghost"
                      onClick={() => handleReaction(activity.id, 'like')}
                      className="text-xs py-1 px-2 h-auto"
                    >
                      👍 Like
                    </Button>
                    <Button
                      size="sm"
                      variant="ghost"
                      onClick={() => handleReaction(activity.id, 'celebrate')}
                      className="text-xs py-1 px-2 h-auto"
                    >
                      🎉 Celebrate
                    </Button>
                    <Button
                      size="sm"
                      variant="ghost"
                      onClick={() => handleReaction(activity.id, 'support')}
                      className="text-xs py-1 px-2 h-auto"
                    >
                      💪 Support
                    </Button>
                  </div>
                  
                  {activity.reactions && activity.reactions.length > 0 && (
                    <div className="flex items-center space-x-1">
                      {activity.reactions.slice(0, 3).map((reaction) => (
                        <span key={reaction.id} className="text-sm">
                          {getReactionEmoji(reaction.type)}
                        </span>
                      ))}
                      {activity.reactions.length > 3 && (
                        <span className="text-xs text-gray-500">+{activity.reactions.length - 3}</span>
                      )}
                    </div>
                  )}
                </div>

                {/* Comments */}
                {activity.comments && activity.comments.length > 0 && (
                  <div className="space-y-2 pt-2 border-t border-gray-200">
                    {activity.comments.map((comment) => (
                      <div key={comment.id} className="flex items-start space-x-2">
                        <Avatar className="w-6 h-6">
                          <AvatarImage src={comment.userAvatar} />
                          <AvatarFallback className="bg-gray-300 text-gray-600 text-xs">
                            {comment.userName.charAt(0).toUpperCase()}
                          </AvatarFallback>
                        </Avatar>
                        <div className="flex-1">
                          <div className="bg-white rounded-lg px-3 py-2">
                            <div className="flex items-center space-x-2 mb-1">
                              <span className="font-medium text-sm">{comment.userName}</span>
                              <span className="text-xs text-gray-500">
                                {formatDistanceToNow(new Date(comment.timestamp), { addSuffix: true })}
                              </span>
                            </div>
                            <p className="text-sm text-gray-700">{comment.content}</p>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}

                {/* Add Comment */}
                <div className="flex items-center space-x-2 pt-2 border-t border-gray-200">
                  <Input
                    placeholder="Add a comment..."
                    value={newComment[activity.id] || ''}
                    onChange={(e) => setNewComment(prev => ({ ...prev, [activity.id]: e.target.value }))}
                    onKeyPress={(e) => e.key === 'Enter' && handleAddComment(activity.id)}
                    className="flex-1 bg-white text-sm h-8"
                  />
                  <Button
                    size="sm"
                    onClick={() => handleAddComment(activity.id)}
                    disabled={!newComment[activity.id]?.trim() || addCommentMutation.isPending}
                    className="h-8 px-3 bg-[#f20789] hover:bg-pink-700 text-white"
                  >
                    <Send className="w-3 h-3" />
                  </Button>
                </div>
              </motion.div>
            );
          })}
        </AnimatePresence>
      </CardContent>
    </Card>
  );
}