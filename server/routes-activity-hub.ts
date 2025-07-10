import { Express } from 'express';
import { storage } from './storage';
import { z } from 'zod';

// Activity creation schema
const createActivitySchema = z.object({
  title: z.string().min(1, 'Title is required'),
  description: z.string().min(1, 'Description is required'),
  activityType: z.enum(['journey', 'challenge', 'experience', 'task']),
  focusArea: z.string(),
  difficulty: z.enum(['beginner', 'intermediate', 'advanced']),
  estimatedDuration: z.number().min(1).max(365),
  milestones: z.array(z.string()).optional(),
  userId: z.string()
});

// Share activity schema
const shareActivitySchema = z.object({
  activityId: z.number(),
  userId: z.string(),
  shareText: z.string(),
  platform: z.enum(['telegram', 'general'])
});

export function registerActivityHubRoutes(app: Express) {
  // Create new activity with milestones
  app.post('/api/activity-hub/create', async (req, res) => {
    try {
      const validatedData = createActivitySchema.parse(req.body);
      
      // Create the activity
      const activity = await storage.createActivity({
        title: validatedData.title,
        description: validatedData.description,
        activityType: validatedData.activityType,
        focusArea: validatedData.focusArea,
        difficulty: validatedData.difficulty,
        estimatedDuration: validatedData.estimatedDuration,
        createdBy: validatedData.userId,
        isPublic: true,
        xpReward: calculateXPReward(validatedData.estimatedDuration, validatedData.difficulty)
      });

      // Create milestones if provided
      if (validatedData.milestones && validatedData.milestones.length > 0) {
        const milestones = await Promise.all(
          validatedData.milestones.map((milestoneTitle, index) =>
            storage.createMilestone({
              activityId: activity.id,
              title: milestoneTitle,
              description: `Complete ${milestoneTitle}`,
              orderIndex: index + 1,
              xpReward: Math.floor(activity.xpReward / validatedData.milestones.length)
            })
          )
        );
        
        res.json({
          success: true,
          activity: {
            ...activity,
            milestones
          },
          shareUrl: `${req.protocol}://${req.get('host')}/activity/${activity.id}`
        });
      } else {
        res.json({
          success: true,
          activity,
          shareUrl: `${req.protocol}://${req.get('host')}/activity/${activity.id}`
        });
      }
    } catch (error) {
      console.error('Activity creation error:', error);
      if (error instanceof z.ZodError) {
        return res.status(400).json({
          error: 'Validation failed',
          details: error.errors
        });
      }
      res.status(500).json({ error: 'Failed to create activity' });
    }
  });

  // Share activity to social platforms
  app.post('/api/activity-hub/share', async (req, res) => {
    try {
      const validatedData = shareActivitySchema.parse(req.body);
      
      // Get activity details
      const activity = await storage.getActivity(validatedData.activityId);
      if (!activity) {
        return res.status(404).json({ error: 'Activity not found' });
      }

      // Log the share action
      await storage.logActivityAction(
        validatedData.userId,
        'activity_shared',
        `Shared activity: ${activity.title}`,
        validatedData.activityId,
        null,
        {
          platform: validatedData.platform,
          shareText: validatedData.shareText
        }
      );

      // Generate shareable content
      const shareContent = {
        title: activity.title,
        description: activity.description,
        url: `${req.protocol}://${req.get('host')}/activity/${activity.id}`,
        text: validatedData.shareText,
        hashtags: ['NALI', 'PersonalGrowth', activity.focusArea]
      };

      res.json({
        success: true,
        shareContent,
        message: 'Activity shared successfully'
      });
    } catch (error) {
      console.error('Activity sharing error:', error);
      if (error instanceof z.ZodError) {
        return res.status(400).json({
          error: 'Validation failed',
          details: error.errors
        });
      }
      res.status(500).json({ error: 'Failed to share activity' });
    }
  });

  // Get activity templates for quick creation
  app.get('/api/activity-hub/templates', async (req, res) => {
    try {
      const { activityType, focusArea } = req.query;
      
      const templates = [
        {
          id: 1,
          title: '7-Day Morning Routine Builder',
          description: 'Establish a powerful morning routine that sets you up for daily success',
          activityType: 'journey',
          focusArea: 'productivity',
          difficulty: 'beginner',
          estimatedDuration: 7,
          milestones: [
            'Define your ideal morning routine',
            'Implement wake-up time consistency',
            'Add one beneficial habit',
            'Optimize your routine timing',
            'Track routine completion',
            'Adjust for sustainability',
            'Celebrate your new habit'
          ]
        },
        {
          id: 2,
          title: '21-Day Mindfulness Challenge',
          description: 'Develop daily mindfulness practice for better mental clarity and emotional balance',
          activityType: 'challenge',
          focusArea: 'mindfulness',
          difficulty: 'intermediate',
          estimatedDuration: 21,
          milestones: [
            'Learn basic meditation techniques',
            'Establish daily practice schedule',
            'Practice mindful breathing',
            'Explore body scan meditation',
            'Integrate mindfulness into daily activities',
            'Develop awareness of thought patterns',
            'Create sustainable mindfulness routine'
          ]
        },
        {
          id: 3,
          title: 'Creative Writing Workshop',
          description: 'Unlock your creative potential through structured writing exercises and techniques',
          activityType: 'experience',
          focusArea: 'creativity',
          difficulty: 'beginner',
          estimatedDuration: 14,
          milestones: [
            'Complete character development exercise',
            'Write daily journal entries',
            'Practice descriptive writing',
            'Experiment with different genres',
            'Share work for feedback'
          ]
        },
        {
          id: 4,
          title: 'Workspace Organization Sprint',
          description: 'Transform your workspace into a productivity powerhouse',
          activityType: 'task',
          focusArea: 'productivity',
          difficulty: 'beginner',
          estimatedDuration: 3,
          milestones: [
            'Declutter and organize desk',
            'Set up digital file system',
            'Create daily cleanup routine'
          ]
        }
      ];

      let filteredTemplates = templates;
      
      if (activityType && activityType !== 'all') {
        filteredTemplates = filteredTemplates.filter(t => t.activityType === activityType);
      }
      
      if (focusArea && focusArea !== 'all') {
        filteredTemplates = filteredTemplates.filter(t => t.focusArea === focusArea);
      }

      res.json(filteredTemplates);
    } catch (error) {
      console.error('Templates fetch error:', error);
      res.status(500).json({ error: 'Failed to fetch templates' });
    }
  });

  // Get activity statistics for dashboard
  app.get('/api/activity-hub/stats', async (req, res) => {
    try {
      const userId = req.headers['user-id'] as string;
      
      if (!userId) {
        return res.status(401).json({ error: 'User authentication required' });
      }

      // Get user's created activities
      const createdActivities = await storage.getActivitiesByCreator(userId);
      
      // Get user's active activities
      const activeActivities = await storage.getUserActiveActivities(userId);
      
      // Calculate statistics
      const stats = {
        activitiesCreated: createdActivities.length,
        activeJourneys: activeActivities.filter(a => a.activityType === 'journey').length,
        activeChallenges: activeActivities.filter(a => a.activityType === 'challenge').length,
        totalActiveActivities: activeActivities.length,
        completionRate: activeActivities.length > 0 
          ? Math.round((activeActivities.filter(a => a.status === 'completed').length / activeActivities.length) * 100)
          : 0
      };

      res.json(stats);
    } catch (error) {
      console.error('Stats fetch error:', error);
      res.status(500).json({ error: 'Failed to fetch statistics' });
    }
  });
}

// Helper function to calculate XP reward based on duration and difficulty
function calculateXPReward(duration: number, difficulty: string): number {
  const baseXP = Math.min(duration * 10, 1000); // Cap at 1000 XP
  
  const difficultyMultiplier = {
    beginner: 1.0,
    intermediate: 1.2,
    advanced: 1.5
  };

  return Math.floor(baseXP * (difficultyMultiplier[difficulty as keyof typeof difficultyMultiplier] || 1.0));
}