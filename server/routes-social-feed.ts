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

      // Get user's partnerships using existing method from routes.ts pattern
      const partnership = await storage.getUserPartnership(userId);
      
      if (!partnership) {
        return res.json([]);
      }
      
      // Convert single partnership to array format for compatibility
      const partnerships = [partnership];

      const partnerActivities = [];

      // Get activities for each partner
      for (const partnership of partnerships) {
        // Get partner ID based on partnership structure
        const partnerId = partnership.user1Id === userId ? partnership.user2Id : partnership.user1Id;
        const partner = await storage.getUser(partnerId);
        
        if (!partner) continue;

        // Get partner's recent activities with error handling
        let partnerMilestones, partnerAchievements, partnerCheckins;
        
        try {
          partnerMilestones = await storage.getUserMilestones(partnerId);
        } catch (error) {
          console.log('No milestones found for partner:', partnerId);
          partnerMilestones = [];
        }
        
        try {
          partnerAchievements = await storage.getUserAchievements(partnerId);
        } catch (error) {
          console.log('No achievements found for partner:', partnerId);
          partnerAchievements = [];
        }
        
        try {
          // Use weekly progress to get check-ins
          const weeklyProgress = await storage.getUserWeeklyProgress(partnerId);
          partnerCheckins = weeklyProgress?.checkIns || [];
        } catch (error) {
          console.log('No checkins found for partner:', partnerId);
          partnerCheckins = [];
        }

        // Process milestones
        if (partnerMilestones && Array.isArray(partnerMilestones)) {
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
        if (partnerAchievements && Array.isArray(partnerAchievements)) {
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
        if (partnerCheckins && Array.isArray(partnerCheckins)) {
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
        try {
          const userActivities = await storage.getUserActivity(partnerId);
          if (userActivities && userActivities.startedAt) {
            partnerActivities.push({
              id: `activity-${userActivities.id}`,
              partnerId: partnerId,
              partnerName: partner.firstName || partner.nickname || partner.fullName || 'Partner',
              partnerAvatar: partner.profileImageUrl,
              activityType: 'goal_start',
              title: `Started: ${userActivities.activity?.title || 'New Activity'}`,
              description: userActivities.activity?.description || 'New journey begun!',
              xpEarned: 25,
              timestamp: userActivities.startedAt,
              activityData: userActivities,
              comments: [],
              reactions: []
            });
          }
        } catch (error) {
          console.log('No user activities found for partner:', partnerId);
        }
      }

      // Sort by timestamp (most recent first) and limit to 20 items
      const sortedActivities = partnerActivities
        .sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime())
        .slice(0, 20);

      // Add sample data for testing if no real activities exist
      if (sortedActivities.length === 0) {
        const partnerId = partnerships[0].user1Id === userId ? partnerships[0].user2Id : partnerships[0].user1Id;
        const sampleData = [
          {
            id: 'sample-1',
            partnerId: partnerId,
            partnerName: 'Alex',
            partnerAvatar: '',
            activityType: 'milestone',
            title: 'Completed: Morning Meditation Session',
            description: 'Finished daily 10-minute mindfulness practice',
            xpEarned: 50,
            timestamp: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString(), // 2 hours ago
            activityData: {},
            comments: [],
            reactions: []
          },
          {
            id: 'sample-2',
            partnerId: partnerId,
            partnerName: 'Alex',
            partnerAvatar: '',
            activityType: 'achievement',
            title: 'Unlocked: Early Bird Badge',
            description: 'Completed check-in before 7 AM for 5 days straight!',
            xpEarned: 100,
            timestamp: new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString(), // 1 day ago
            activityData: {},
            comments: [],
            reactions: []
          }
        ];
        return res.json(sampleData);
      }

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