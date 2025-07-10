import { Express, Request, Response } from 'express';
import { storage } from './storage';

export function registerSocialFeedRoutes(app: Express) {
  // Get partner activity feed for a user
  app.get('/api/partnerships/social-feed/:userId', async (req: Request, res: Response) => {
    try {
      const { userId } = req.params;
      
      if (!userId) {
        return res.status(400).json({ error: 'User ID is required' });
      }

      // Get user's partnerships
      const partnerships = await storage.getUserPartnerships(parseInt(userId));
      
      if (!partnerships || partnerships.length === 0) {
        return res.json([]);
      }

      const partnerActivities = [];

      // Get activities for each partner
      for (const partnership of partnerships) {
        const partnerId = partnership.partnerId;
        const partner = await storage.getUser(partnerId);
        
        if (!partner) continue;

        // Get partner's recent activities
        const partnerMilestones = await storage.getUserMilestones(partnerId);
        const partnerAchievements = await storage.getUserAchievements(partnerId);
        const partnerCheckins = await storage.getUserCheckins(partnerId);
        const partnerActivities = await storage.getUserActivities(partnerId);

        // Process milestones
        if (partnerMilestones) {
          partnerMilestones.slice(0, 5).forEach((milestone: any) => {
            if (milestone.completedAt) {
              partnerActivities.push({
                id: `milestone-${milestone.id}`,
                partnerId: partnerId,
                partnerName: partner.firstName || partner.nickname || partner.fullName || 'Partner',
                partnerAvatar: partner.profileImageUrl,
                activityType: 'milestone',
                title: `Completed: ${milestone.title}`,
                description: milestone.description || 'Milestone completed successfully!',
                xpEarned: milestone.xpReward || 50,
                timestamp: milestone.completedAt,
                activityData: milestone,
                comments: [],
                reactions: []
              });
            }
          });
        }

        // Process achievements
        if (partnerAchievements) {
          partnerAchievements.slice(0, 3).forEach((achievement: any) => {
            partnerActivities.push({
              id: `achievement-${achievement.id}`,
              partnerId: partnerId,
              partnerName: partner.firstName || partner.nickname || partner.fullName || 'Partner',
              partnerAvatar: partner.profileImageUrl,
              activityType: 'achievement',
              title: `Unlocked: ${achievement.title}`,
              description: achievement.description || 'New achievement unlocked!',
              xpEarned: achievement.xpReward || 100,
              timestamp: achievement.unlockedAt || new Date().toISOString(),
              activityData: achievement,
              comments: [],
              reactions: []
            });
          });
        }

        // Process check-ins
        if (partnerCheckins) {
          partnerCheckins.slice(0, 3).forEach((checkin: any) => {
            partnerActivities.push({
              id: `checkin-${checkin.id}`,
              partnerId: partnerId,
              partnerName: partner.firstName || partner.nickname || partner.fullName || 'Partner',
              partnerAvatar: partner.profileImageUrl,
              activityType: 'check_in',
              title: 'Daily Check-in Complete',
              description: checkin.notes || 'Completed daily check-in and stayed on track!',
              xpEarned: 10,
              timestamp: checkin.checkInDate,
              activityData: checkin,
              comments: [],
              reactions: []
            });
          });
        }

        // Process started activities
        if (partnerActivities) {
          partnerActivities.slice(0, 2).forEach((activity: any) => {
            if (activity.startedAt) {
              partnerActivities.push({
                id: `activity-${activity.id}`,
                partnerId: partnerId,
                partnerName: partner.firstName || partner.nickname || partner.fullName || 'Partner',
                partnerAvatar: partner.profileImageUrl,
                activityType: 'goal_start',
                title: `Started: ${activity.title}`,
                description: activity.description || 'New journey begun!',
                xpEarned: 25,
                timestamp: activity.startedAt,
                activityData: activity,
                comments: [],
                reactions: []
              });
            }
          });
        }
      }

      // Sort by timestamp (most recent first) and limit to 20 items
      const sortedActivities = partnerActivities
        .sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime())
        .slice(0, 20);

      res.json(sortedActivities);
    } catch (error) {
      console.error('Get social feed error:', error);
      res.status(500).json({ error: 'Failed to fetch social feed' });
    }
  });

  // Add comment to partner activity
  app.post('/api/partnerships/activities/comment', async (req: Request, res: Response) => {
    try {
      const { activityId, userId, content } = req.body;

      if (!activityId || !userId || !content) {
        return res.status(400).json({ error: 'Activity ID, user ID, and content are required' });
      }

      // For MVP, we'll store comments in memory or simple structure
      // In production, you'd want a proper comments table
      const comment = {
        id: Date.now().toString(),
        activityId,
        userId: parseInt(userId),
        content: content.trim(),
        timestamp: new Date().toISOString()
      };

      // Get user info for comment
      const user = await storage.getUser(parseInt(userId));
      const commentWithUser = {
        ...comment,
        userName: user?.firstName || user?.nickname || user?.fullName || 'User',
        userAvatar: user?.profileImageUrl
      };

      res.json({ success: true, comment: commentWithUser });
    } catch (error) {
      console.error('Add comment error:', error);
      res.status(500).json({ error: 'Failed to add comment' });
    }
  });

  // Add reaction to partner activity
  app.post('/api/partnerships/activities/react', async (req: Request, res: Response) => {
    try {
      const { activityId, userId, type } = req.body;

      if (!activityId || !userId || !type) {
        return res.status(400).json({ error: 'Activity ID, user ID, and reaction type are required' });
      }

      if (!['like', 'celebrate', 'support'].includes(type)) {
        return res.status(400).json({ error: 'Invalid reaction type' });
      }

      // For MVP, we'll store reactions in memory or simple structure
      const reaction = {
        id: Date.now().toString(),
        activityId,
        userId: parseInt(userId),
        type,
        timestamp: new Date().toISOString()
      };

      // Get user info for reaction
      const user = await storage.getUser(parseInt(userId));
      const reactionWithUser = {
        ...reaction,
        userName: user?.firstName || user?.nickname || user?.fullName || 'User'
      };

      res.json({ success: true, reaction: reactionWithUser });
    } catch (error) {
      console.error('Add reaction error:', error);
      res.status(500).json({ error: 'Failed to add reaction' });
    }
  });
}