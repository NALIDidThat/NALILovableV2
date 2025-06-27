import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";
import {
  Bell,
  CheckCircle2,
  Trophy,
  MessageSquare,
  Target,
  Clock,
  X,
  ThumbsUp,
  Star,
  Zap,
  Heart,
  Award
} from "lucide-react";

interface PartnerNotification {
  id: string;
  type: 'milestone_completed' | 'achievement_unlocked' | 'challenge_completed' | 'motivation_message' | 'streak_achievement' | 'level_up';
  title: string;
  message: string;
  partnerName: string;
  timestamp: string;
  isRead: boolean;
  actionRequired?: boolean;
  data?: any;
}

interface PartnerNotificationCenterProps {
  userId: string;
  isOpen: boolean;
  onClose: () => void;
}

export default function PartnerNotificationCenter({ userId, isOpen, onClose }: PartnerNotificationCenterProps) {
  const [selectedNotification, setSelectedNotification] = useState<PartnerNotification | null>(null);
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const { data: notifications = [], isLoading } = useQuery({
    queryKey: ['/api/partner-notifications', userId],
    queryFn: async () => {
      // Mock data for demonstration - would be replaced with real API
      return [
        {
          id: '1',
          type: 'milestone_completed' as const,
          title: 'Milestone Completed!',
          message: 'Your partner just completed "Morning Meditation" milestone',
          partnerName: 'Sarah Johnson',
          timestamp: new Date(Date.now() - 30 * 60 * 1000).toISOString(),
          isRead: false,
          actionRequired: true,
          data: { milestoneId: 'med-001', xpEarned: 25 }
        },
        {
          id: '2',
          type: 'achievement_unlocked' as const,
          title: 'Achievement Unlocked!',
          message: 'Sarah earned "Early Bird" badge for 7-day morning routine streak',
          partnerName: 'Sarah Johnson',
          timestamp: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString(),
          isRead: false,
          data: { achievementId: 'early-bird', badgeLevel: 'gold' }
        },
        {
          id: '3',
          type: 'challenge_completed' as const,
          title: 'Weekly Challenge Won!',
          message: 'Sarah completed 8 milestones this week and won the challenge',
          partnerName: 'Sarah Johnson',
          timestamp: new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString(),
          isRead: true,
          data: { challengeType: 'weekly_milestones', score: 8 }
        },
        {
          id: '4',
          type: 'motivation_message' as const,
          title: 'Motivation Received',
          message: '"Keep pushing forward! You\'re doing amazing work! 💪"',
          partnerName: 'Sarah Johnson',
          timestamp: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000).toISOString(),
          isRead: true,
          actionRequired: true
        }
      ];
    },
    enabled: isOpen
  });

  const markAsReadMutation = useMutation({
    mutationFn: async (notificationId: string) => {
      // Mock API call
      await new Promise(resolve => setTimeout(resolve, 500));
      return { success: true };
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/partner-notifications', userId] });
    }
  });

  const sendCongratulationMutation = useMutation({
    mutationFn: async (data: { notificationId: string; message: string }) => {
      // Mock API call
      await new Promise(resolve => setTimeout(resolve, 500));
      return { success: true };
    },
    onSuccess: () => {
      toast({
        title: "Congratulations sent!",
        description: "Your partner will be notified of your support.",
      });
    }
  });

  const getNotificationIcon = (type: PartnerNotification['type']) => {
    switch (type) {
      case 'milestone_completed': return <CheckCircle2 className="w-5 h-5 text-green-600" />;
      case 'achievement_unlocked': return <Award className="w-5 h-5 text-yellow-600" />;
      case 'challenge_completed': return <Trophy className="w-5 h-5 text-purple-600" />;
      case 'motivation_message': return <Heart className="w-5 h-5 text-pink-600" />;
      case 'streak_achievement': return <Zap className="w-5 h-5 text-orange-600" />;
      case 'level_up': return <Star className="w-5 h-5 text-blue-600" />;
      default: return <Bell className="w-5 h-5 text-gray-600" />;
    }
  };

  const getNotificationColor = (type: PartnerNotification['type']) => {
    switch (type) {
      case 'milestone_completed': return 'bg-green-50 border-green-200';
      case 'achievement_unlocked': return 'bg-yellow-50 border-yellow-200';
      case 'challenge_completed': return 'bg-purple-50 border-purple-200';
      case 'motivation_message': return 'bg-pink-50 border-pink-200';
      case 'streak_achievement': return 'bg-orange-50 border-orange-200';
      case 'level_up': return 'bg-blue-50 border-blue-200';
      default: return 'bg-gray-50 border-gray-200';
    }
  };

  const formatTimeAgo = (timestamp: string) => {
    const now = new Date();
    const time = new Date(timestamp);
    const diffMs = now.getTime() - time.getTime();
    const diffMins = Math.floor(diffMs / (1000 * 60));
    const diffHours = Math.floor(diffMs / (1000 * 60 * 60));
    const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));

    if (diffMins < 60) return `${diffMins}m ago`;
    if (diffHours < 24) return `${diffHours}h ago`;
    return `${diffDays}d ago`;
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4"
          onClick={onClose}
        >
          <motion.div
            initial={{ scale: 0.95, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0.95, opacity: 0 }}
            className="bg-white rounded-2xl w-full max-w-md max-h-[80vh] overflow-hidden"
            onClick={e => e.stopPropagation()}
          >
            {/* Header */}
            <div className="flex items-center justify-between p-6 border-b border-gray-200">
              <div>
                <h2 className="text-xl font-semibold text-gray-900">Partner Updates</h2>
                <p className="text-sm text-gray-600">
                  {notifications.filter(n => !n.isRead).length} new notifications
                </p>
              </div>
              <Button variant="ghost" size="sm" onClick={onClose}>
                <X className="w-5 h-5" />
              </Button>
            </div>

            {/* Notifications List */}
            <div className="overflow-y-auto max-h-96">
              {isLoading ? (
                <div className="p-6 text-center">
                  <div className="w-8 h-8 border-4 border-[#f20789] border-t-transparent rounded-full animate-spin mx-auto mb-4" />
                  <p className="text-gray-600">Loading notifications...</p>
                </div>
              ) : notifications.length === 0 ? (
                <div className="p-6 text-center">
                  <Bell className="w-12 h-12 text-gray-300 mx-auto mb-4" />
                  <p className="text-gray-600">No notifications yet</p>
                  <p className="text-sm text-gray-500">Partner updates will appear here</p>
                </div>
              ) : (
                <div className="space-y-3 p-4">
                  {notifications.map((notification) => (
                    <motion.div
                      key={notification.id}
                      layout
                      className={`p-4 rounded-xl border cursor-pointer transition-all duration-200 hover:shadow-md ${
                        getNotificationColor(notification.type)
                      } ${!notification.isRead ? 'ring-2 ring-[#f20789]/20' : ''}`}
                      onClick={() => {
                        setSelectedNotification(notification);
                        if (!notification.isRead) {
                          markAsReadMutation.mutate(notification.id);
                        }
                      }}
                    >
                      <div className="flex items-start space-x-3">
                        <div className="flex-shrink-0 mt-1">
                          {getNotificationIcon(notification.type)}
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center justify-between mb-1">
                            <h4 className="text-sm font-medium text-gray-900 truncate">
                              {notification.title}
                            </h4>
                            <div className="flex items-center space-x-2">
                              {!notification.isRead && (
                                <div className="w-2 h-2 bg-[#f20789] rounded-full" />
                              )}
                              <span className="text-xs text-gray-500">
                                {formatTimeAgo(notification.timestamp)}
                              </span>
                            </div>
                          </div>
                          <p className="text-sm text-gray-600 line-clamp-2">
                            {notification.message}
                          </p>
                          {notification.actionRequired && (
                            <Badge variant="outline" className="mt-2 text-xs">
                              Action Available
                            </Badge>
                          )}
                        </div>
                      </div>
                    </motion.div>
                  ))}
                </div>
              )}
            </div>

            {/* Quick Actions */}
            {notifications.some(n => n.actionRequired && !n.isRead) && (
              <div className="p-4 border-t border-gray-200 bg-gray-50">
                <h3 className="text-sm font-medium text-gray-900 mb-3">Quick Actions</h3>
                <div className="flex gap-2">
                  <Button
                    size="sm"
                    variant="outline"
                    className="flex-1"
                    onClick={() => {
                      const milestoneNotification = notifications.find(
                        n => n.type === 'milestone_completed' && !n.isRead
                      );
                      if (milestoneNotification) {
                        sendCongratulationMutation.mutate({
                          notificationId: milestoneNotification.id,
                          message: "Amazing work! Keep it up! 🎉"
                        });
                      }
                    }}
                  >
                    <ThumbsUp className="w-4 h-4 mr-1" />
                    Congratulate
                  </Button>
                  <Button
                    size="sm"
                    className="flex-1 bg-[#f20789] hover:bg-[#d1066b]"
                    onClick={() => onClose()}
                  >
                    <MessageSquare className="w-4 h-4 mr-1" />
                    Message
                  </Button>
                </div>
              </div>
            )}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}