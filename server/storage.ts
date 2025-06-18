import {
  users,
  activities,
  userActivity,
  milestones,
  challenges,
  userChallenges,
  milestoneCompletions,
  partnershipInvitations,
  partnerships,
  achievements,
  userAchievements,
  type User,
  type InsertUser,
  type UpsertUser,
  type Activity,
  type InsertActivity,
  type UserActivity,
  type InsertUserActivity,
  type Milestone,
  type InsertMilestone,
  type Challenge,
  type InsertChallenge,
  type UserChallenge,
  type InsertUserChallenge,
  type MilestoneCompletion,
  type InsertMilestoneCompletion,
  type PartnershipInvitation,
  type InsertPartnershipInvitation,
  type Partnership,
  type InsertPartnership,
  type Achievement,
  type InsertAchievement,
  type UserAchievement,
  type InsertUserAchievement,
} from "@shared/schema";
import { db } from "./db";
import { eq, and, or } from "drizzle-orm";

export interface IStorage {
  // User operations for authentication
  getUser(id: string): Promise<User | undefined>;
  getUserByUsername(username: string): Promise<User | undefined>;
  getUserByEmail(email: string): Promise<User | undefined>;
  getUserByPhone(phone: string): Promise<User | undefined>;
  getUserByTelegramId(telegramId: string): Promise<User | undefined>;
  upsertUser(user: UpsertUser): Promise<User>;
  checkUsernameAvailability(username: string): Promise<boolean>;
  updateUser(id: string, updates: Partial<User>): Promise<User | undefined>;

  // Activity operations (new system)
  getActivity(id: number): Promise<Activity | undefined>;
  getActivitiesByFocusArea(focusArea: string): Promise<Activity[]>;
  createActivity(activity: InsertActivity): Promise<Activity>;
  getAllActivities(): Promise<Activity[]>;
  generatePersonalizedActivities(userId: string): Promise<Activity[]>;
  generatePersonalizedMilestones(userActivityId: number, activityType: string, user: User): Promise<Milestone[]>;

  // User activity operations
  getUserActivity(userId: string): Promise<UserActivity | undefined>;
  createUserActivity(userActivity: InsertUserActivity): Promise<UserActivity>;
  updateUserActivity(id: number, updates: Partial<UserActivity>): Promise<UserActivity | undefined>;
  getUserActivityWithDetails(userId: string): Promise<any>;

  // Milestone operations (updated)
  getMilestonesByUserActivity(userActivityId: number): Promise<Milestone[]>;
  createMilestone(milestone: InsertMilestone): Promise<Milestone>;
  updateMilestone(id: number, updates: Partial<Milestone>): Promise<Milestone | undefined>;
  getUserWeeklyProgress(userId: string): Promise<any>;

  // Partnership invitation operations
  createPartnershipInvitation(invitation: InsertPartnershipInvitation): Promise<PartnershipInvitation>;
  getPartnershipInvitation(invitationCode: string): Promise<PartnershipInvitation | undefined>;
  updatePartnershipInvitation(id: number, updates: Partial<PartnershipInvitation>): Promise<PartnershipInvitation | undefined>;
  getUserPartnershipInvitations(userId: string): Promise<PartnershipInvitation[]>;

  // Partnership operations
  createPartnership(partnership: InsertPartnership): Promise<Partnership>;
  getUserPartnership(userId: string): Promise<Partnership | undefined>;
  getPartnershipWithDetails(userId: string): Promise<any>;
  updatePartnership(id: number, updates: Partial<Partnership>): Promise<Partnership | undefined>;
  updateUserLastActivity(userId: string): Promise<void>;
  updateUserTelegramActivity(userId: string): Promise<void>;

  // Achievement operations
  getAchievement(id: number): Promise<Achievement | undefined>;
  getAllAchievements(): Promise<Achievement[]>;
  createAchievement(achievement: InsertAchievement): Promise<Achievement>;
  getUserAchievements(userId: string): Promise<UserAchievement[]>;
  getUserUnclaimedAchievements(userId: string): Promise<UserAchievement[]>;
  awardAchievement(userId: string, achievementId: number): Promise<UserAchievement>;
  claimAchievement(userAchievementId: number): Promise<UserAchievement | undefined>;

  // Challenge recommendation operations
  generateChallengeRecommendations(userId: string): Promise<ChallengeRecommendation[]>;
  getChallengeRecommendations(userId: string): Promise<ChallengeRecommendation[]>;
  updateRecommendationStatus(recommendationId: number, status: string, userId: string): Promise<ChallengeRecommendation | undefined>;
  
  // User preference operations
  getUserPreferences(userId: string): Promise<UserPreference[]>;
  updateUserPreference(userId: string, preferenceType: string, preferenceValue: string, weight?: number): Promise<UserPreference>;
  
  // Personalization and insights
  generatePersonalizedInsights(userId: string): Promise<any>;

  // Legacy challenge operations
  getChallenge(id: number): Promise<Challenge | undefined>;
  getChallengesByInterest(interest: string): Promise<Challenge[]>;
  createChallenge(challenge: InsertChallenge): Promise<Challenge>;
  getAllChallenges(): Promise<Challenge[]>;
  getUserChallenge(userId: string): Promise<UserChallenge | undefined>;
  createUserChallenge(userChallenge: InsertUserChallenge): Promise<UserChallenge>;
  updateUserChallenge(id: number, updates: Partial<UserChallenge>): Promise<UserChallenge | undefined>;
  getUserChallengeWithDetails(userId: string): Promise<any>;
  getMilestonesByChallenge(challengeId: number): Promise<Milestone[]>;
  completeMilestone(completion: InsertMilestoneCompletion): Promise<MilestoneCompletion>;
  getMilestoneCompletions(userChallengeId: number): Promise<MilestoneCompletion[]>;
}

export class DatabaseStorage implements IStorage {
  // User operations for Telegram auth
  async getUser(id: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.id, id));
    return user || undefined;
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.username, username));
    return user || undefined;
  }

  async getUserByEmail(email: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.email, email));
    return user || undefined;
  }

  async getUserByPhone(phone: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.phoneNumber, phone));
    return user || undefined;
  }

  async getUserByTelegramId(telegramId: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.telegramId, telegramId));
    return user || undefined;
  }

  async upsertUser(userData: UpsertUser): Promise<User> {
    try {
      const [user] = await db
        .insert(users)
        .values(userData)
        .onConflictDoUpdate({
          target: users.telegramId,
          set: {
            firstName: userData.firstName,
            lastName: userData.lastName,
            username: userData.username,
            email: userData.email,
            phoneNumber: userData.phoneNumber,
            updatedAt: new Date(),
          },
        })
        .returning();
      return user;
    } catch (error) {
      // If there's still a conflict, try to find existing user and update
      if (userData.telegramId) {
        const existingUser = await this.getUserByTelegramId(userData.telegramId);
        if (existingUser) {
          const [updatedUser] = await db
            .update(users)
            .set({
              firstName: userData.firstName,
              lastName: userData.lastName,
              username: userData.username,
              email: userData.email,
              phoneNumber: userData.phoneNumber,
              updatedAt: new Date(),
            })
            .where(eq(users.telegramId, userData.telegramId))
            .returning();
          return updatedUser;
        }
      }
      throw error;
    }
  }

  async checkUsernameAvailability(username: string): Promise<boolean> {
    const [user] = await db.select().from(users).where(eq(users.username, username));
    return !user;
  }

  async updateUser(id: string, updates: Partial<User>): Promise<User | undefined> {
    const [user] = await db
      .update(users)
      .set({ ...updates, updatedAt: new Date() })
      .where(eq(users.id, id))
      .returning();
    return user || undefined;
  }

  // Activity operations
  async getActivity(id: number): Promise<Activity | undefined> {
    const [activity] = await db.select().from(activities).where(eq(activities.id, id));
    return activity || undefined;
  }

  async getActivitiesByFocusArea(focusArea: string): Promise<Activity[]> {
    return await db.select().from(activities).where(eq(activities.focusArea, focusArea));
  }

  async createActivity(activityData: InsertActivity): Promise<Activity> {
    const [activity] = await db.insert(activities).values(activityData).returning();
    return activity;
  }

  async getAllActivities(): Promise<Activity[]> {
    return await db.select().from(activities);
  }

  // User activity operations
  async getUserActivity(userId: string): Promise<UserActivity | undefined> {
    const [userActivityRecord] = await db
      .select()
      .from(userActivity)
      .where(eq(userActivity.userId, userId));
    return userActivityRecord || undefined;
  }

  async createUserActivity(userActivityData: InsertUserActivity): Promise<UserActivity> {
    const [userActivityRecord] = await db
      .insert(userActivity)
      .values(userActivityData)
      .returning();
    return userActivityRecord;
  }

  async updateUserActivity(id: number, updates: Partial<UserActivity>): Promise<UserActivity | undefined> {
    const [userActivityRecord] = await db
      .update(userActivity)
      .set(updates)
      .where(eq(userActivity.id, id))
      .returning();
    return userActivityRecord || undefined;
  }

  async getUserActivityWithDetails(userId: string): Promise<any> {
    const userActivityRecord = await this.getUserActivity(userId);
    if (!userActivityRecord) return null;

    const activity = await this.getActivity(userActivityRecord.activityId);
    const milestonesList = await this.getMilestonesByUserActivity(userActivityRecord.id);

    return {
      ...userActivityRecord,
      activity,
      milestones: milestonesList,
    };
  }

  // Milestone operations
  async getMilestonesByUserActivity(userActivityId: number): Promise<Milestone[]> {
    return await db
      .select()
      .from(milestones)
      .where(eq(milestones.userActivityId, userActivityId));
  }

  async createMilestone(milestoneData: InsertMilestone): Promise<Milestone> {
    const [milestone] = await db.insert(milestones).values(milestoneData).returning();
    return milestone;
  }

  async updateMilestone(id: number, updates: Partial<Milestone>): Promise<Milestone | undefined> {
    const [milestone] = await db
      .update(milestones)
      .set(updates)
      .where(eq(milestones.id, id))
      .returning();
    return milestone || undefined;
  }

  // Legacy challenge operations for backward compatibility
  async getChallenge(id: number): Promise<Challenge | undefined> {
    const [challenge] = await db.select().from(challenges).where(eq(challenges.id, id));
    return challenge || undefined;
  }

  async getChallengesByInterest(interest: string): Promise<Challenge[]> {
    // Legacy compatibility - return empty for now since we're using the new activities system
    return [];
  }

  async createChallenge(challengeData: InsertChallenge): Promise<Challenge> {
    const [challenge] = await db.insert(challenges).values(challengeData).returning();
    return challenge;
  }

  async getAllChallenges(): Promise<Challenge[]> {
    return await db.select().from(challenges);
  }

  async getUserChallenge(userId: string): Promise<UserChallenge | undefined> {
    const [userChallenge] = await db
      .select()
      .from(userChallenges)
      .where(eq(userChallenges.userId, parseInt(userId)));
    return userChallenge || undefined;
  }

  async createUserChallenge(userChallengeData: InsertUserChallenge): Promise<UserChallenge> {
    const [userChallenge] = await db
      .insert(userChallenges)
      .values(userChallengeData)
      .returning();
    return userChallenge;
  }

  async updateUserChallenge(id: number, updates: Partial<UserChallenge>): Promise<UserChallenge | undefined> {
    const [userChallenge] = await db
      .update(userChallenges)
      .set(updates)
      .where(eq(userChallenges.id, id))
      .returning();
    return userChallenge || undefined;
  }

  async getUserChallengeWithDetails(userId: string): Promise<any> {
    const userChallenge = await this.getUserChallenge(userId);
    if (!userChallenge) return null;

    const challenge = await this.getChallenge(userChallenge.challengeId);
    const completions = await this.getMilestoneCompletions(userChallenge.id);

    return {
      ...userChallenge,
      challenge,
      completions,
    };
  }

  async getMilestonesByChallenge(challengeId: number): Promise<Milestone[]> {
    // This is now handled by getMilestonesByUserActivity for the new system
    return [];
  }

  async completeMilestone(completionData: InsertMilestoneCompletion): Promise<MilestoneCompletion> {
    const [completion] = await db
      .insert(milestoneCompletions)
      .values(completionData)
      .returning();
    return completion;
  }

  async getMilestoneCompletions(userChallengeId: number): Promise<MilestoneCompletion[]> {
    return await db
      .select()
      .from(milestoneCompletions)
      .where(eq(milestoneCompletions.userChallengeId, userChallengeId));
  }

  // Partnership invitation operations
  async createPartnershipInvitation(invitationData: InsertPartnershipInvitation): Promise<PartnershipInvitation> {
    const [invitation] = await db.insert(partnershipInvitations).values(invitationData).returning();
    return invitation;
  }

  async getPartnershipInvitation(invitationCode: string): Promise<PartnershipInvitation | undefined> {
    const [invitation] = await db.select().from(partnershipInvitations).where(eq(partnershipInvitations.invitationCode, invitationCode));
    return invitation || undefined;
  }

  async updatePartnershipInvitation(id: number, updates: Partial<PartnershipInvitation>): Promise<PartnershipInvitation | undefined> {
    const [invitation] = await db
      .update(partnershipInvitations)
      .set({ ...updates, respondedAt: updates.status && updates.status !== 'pending' ? new Date() : undefined })
      .where(eq(partnershipInvitations.id, id))
      .returning();
    return invitation || undefined;
  }

  async getUserPartnershipInvitations(userId: string): Promise<PartnershipInvitation[]> {
    return await db.select().from(partnershipInvitations)
      .where(eq(partnershipInvitations.requesterId, userId));
  }

  async createPartnership(partnershipData: InsertPartnership): Promise<Partnership> {
    const [partnership] = await db.insert(partnerships)
      .values(partnershipData)
      .returning();
    return partnership;
  }

  async getUserPartnership(userId: string): Promise<Partnership | undefined> {
    const [partnership] = await db.select()
      .from(partnerships)
      .where(
        and(
          eq(partnerships.status, 'active'),
          // User can be either user1 or user2 in the partnership
          or(
            eq(partnerships.user1Id, userId),
            eq(partnerships.user2Id, userId)
          )
        )
      );
    return partnership || undefined;
  }

  async getPartnershipWithDetails(userId: string): Promise<any> {
    const partnership = await this.getUserPartnership(userId);
    if (!partnership) return null;

    // Get the partner's ID (the other user in the partnership)
    const partnerId = partnership.user1Id === userId ? partnership.user2Id : partnership.user1Id;
    
    // Get partner details
    const partner = await this.getUser(partnerId);
    if (!partner) return null;

    // Get partner's activity details
    const partnerActivity = await this.getUserActivityWithDetails(partnerId);
    
    // Get partner's weekly progress
    const partnerProgress = await this.getUserWeeklyProgress(partnerId);

    return {
      partnership,
      partner,
      partnerActivity,
      partnerProgress,
      connectedAt: partnership.connectedAt,
      lastInteractionAt: partnership.lastInteractionAt
    };
  }

  async updatePartnership(id: number, updates: Partial<Partnership>): Promise<Partnership | undefined> {
    const [partnership] = await db.update(partnerships)
      .set({ ...updates, lastInteractionAt: new Date() })
      .where(eq(partnerships.id, id))
      .returning();
    return partnership || undefined;
  }

  async updateUserLastActivity(userId: string): Promise<void> {
    await db.update(users)
      .set({ lastActiveAt: new Date() })
      .where(eq(users.id, userId));
  }

  async updateUserTelegramActivity(userId: string): Promise<void> {
    await db.update(users)
      .set({ lastTelegramMessageAt: new Date() })
      .where(eq(users.id, userId));
  }

  async getUserWeeklyProgress(userId: string): Promise<any> {
    const userActivityResult = await this.getUserActivityWithDetails(userId);
    if (!userActivityResult) {
      return null;
    }

    // Get milestones for the user's activity
    const milestonesResult = await db.select()
      .from(milestones)
      .where(eq(milestones.userActivityId, userActivityResult.id));

    // Calculate dates for the past week
    const now = new Date();
    const oneWeekAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);

    // Filter milestones completed in the past week
    const weeklyCompletedMilestones = milestonesResult.filter(milestone => {
      if (milestone.completedAt) {
        const completedDate = new Date(milestone.completedAt);
        return completedDate >= oneWeekAgo && completedDate <= now;
      }
      return false;
    });

    // Count total milestones vs completed
    const totalMilestones = milestonesResult.length;
    const completedMilestones = milestonesResult.filter(m => m.status === 'completed').length;
    const weeklyCompletedCount = weeklyCompletedMilestones.length;

    // Calculate streak (consecutive days with completed milestones)
    let currentStreak = 0;
    const sortedMilestones = milestonesResult
      .filter(m => m.completedAt)
      .sort((a, b) => new Date(b.completedAt!).getTime() - new Date(a.completedAt!).getTime());

    if (sortedMilestones.length > 0) {
      const today = new Date().toDateString();
      const yesterday = new Date(Date.now() - 24 * 60 * 60 * 1000).toDateString();
      
      for (let i = 0; i < sortedMilestones.length; i++) {
        const milestoneDate = new Date(sortedMilestones[i].completedAt!).toDateString();
        if (i === 0 && (milestoneDate === today || milestoneDate === yesterday)) {
          currentStreak++;
        } else if (i > 0) {
          const prevDate = new Date(sortedMilestones[i-1].completedAt!);
          const currentDate = new Date(sortedMilestones[i].completedAt!);
          const daysDiff = Math.floor((prevDate.getTime() - currentDate.getTime()) / (1000 * 60 * 60 * 24));
          if (daysDiff === 1) {
            currentStreak++;
          } else {
            break;
          }
        }
      }
    }

    return {
      user: {
        name: userActivityResult.user?.fullName || userActivityResult.user?.username || 'Unknown User',
        username: userActivityResult.user?.username
      },
      activity: {
        title: userActivityResult.activity?.title || 'Unknown Activity',
        description: userActivityResult.activity?.description
      },
      progress: {
        totalMilestones,
        completedMilestones,
        completionPercentage: totalMilestones > 0 ? Math.round((completedMilestones / totalMilestones) * 100) : 0,
        currentStreak,
        weeklyCompletedCount,
        weeklyMilestones: weeklyCompletedMilestones.map(m => ({
          title: m.title,
          completedAt: m.completedAt,
          dayNumber: m.dayNumber
        }))
      },
      startDate: userActivityResult.startDate,
      lastActive: sortedMilestones.length > 0 ? sortedMilestones[0].completedAt : userActivityResult.startDate
    };
  }

  // Generate personalized activities based on user profile
  async generatePersonalizedActivities(userId: string): Promise<Activity[]> {
    const user = await this.getUser(userId);
    if (!user) {
      throw new Error("User not found");
    }

    const activities = [];
    
    // Activity 1: Primary Goal Focus
    const primaryGoalActivity = this.createGoalBasedActivity(user);
    const goalActivity = await this.createActivity(primaryGoalActivity);
    activities.push(goalActivity);

    // Activity 2: Skill Development 
    const skillActivity = this.createSkillBasedActivity(user);
    const skillActvty = await this.createActivity(skillActivity);
    activities.push(skillActvty);

    // Activity 3: Habit Formation
    const habitActivity = this.createHabitBasedActivity(user);
    const habitActvty = await this.createActivity(habitActivity);
    activities.push(habitActvty);

    return activities;
  }

  // Generate detailed milestones for personalized activities
  async generatePersonalizedMilestones(userActivityId: number, activityType: string, user: User): Promise<Milestone[]> {
    const milestones = [];
    const level = user.challengeLevel || 'beginner';
    const preferredTime = user.preferredTime || 'morning';
    
    switch (activityType) {
      case 'goal_based':
        milestones.push(...this.createGoalBasedMilestones(userActivityId, user.primaryGoals?.[0] || 'productivity', level));
        break;
      case 'skill_based':
        milestones.push(...this.createSkillBasedMilestones(userActivityId, user.interests?.[0] || 'communication', level));
        break;
      case 'habit_based':
        milestones.push(...this.createHabitBasedMilestones(userActivityId, user.motivationStyle || 'self-driven', level, preferredTime));
        break;
    }

    const createdMilestones = [];
    for (const milestone of milestones) {
      createdMilestones.push(await this.createMilestone(milestone));
    }

    return createdMilestones;
  }

  private createGoalBasedMilestones(userActivityId: number, primaryGoal: string, level: string): InsertMilestone[] {
    const goalMilestones: Record<string, Record<string, InsertMilestone[]>> = {
      'career_growth': {
        beginner: [
          {
            userActivityId,
            dayNumber: 1,
            title: "Skills Assessment",
            description: "Complete a comprehensive skills assessment and identify 3 key areas for improvement",
            status: "pending"
          },
          {
            userActivityId,
            dayNumber: 2,
            title: "Learning Plan Creation",
            description: "Research and create a structured 30-day learning plan for your priority skill",
            status: "pending"
          },
          {
            userActivityId,
            dayNumber: 3,
            title: "Network Building",
            description: "Connect with 2 professionals in your field and schedule informational interviews",
            status: "pending"
          },
          {
            userActivityId,
            dayNumber: 4,
            title: "Skill Practice Session",
            description: "Complete first 60-minute focused practice session on your priority skill",
            status: "pending"
          },
          {
            userActivityId,
            dayNumber: 5,
            title: "Progress Review",
            description: "Document learnings and adjust your development plan based on initial progress",
            status: "pending"
          }
        ],
        intermediate: [
          {
            userActivityId,
            dayNumber: 1,
            title: "Leadership Style Assessment",
            description: "Complete leadership assessment and identify your natural leadership style",
            status: "pending"
          },
          {
            userActivityId,
            dayNumber: 3,
            title: "Team Project Initiative",
            description: "Propose and lead a small team project or improvement initiative",
            status: "pending"
          },
          {
            userActivityId,
            dayNumber: 7,
            title: "Mentorship Connection",
            description: "Establish a mentorship relationship with a senior leader in your organization",
            status: "pending"
          },
          {
            userActivityId,
            dayNumber: 10,
            title: "Public Speaking Practice",
            description: "Deliver a presentation to your team or join a speaking group like Toastmasters",
            status: "pending"
          },
          {
            userActivityId,
            dayNumber: 14,
            title: "Leadership Reflection",
            description: "Complete comprehensive reflection on leadership growth and set next goals",
            status: "pending"
          }
        ]
      },
      'health_fitness': {
        beginner: [
          {
            userActivityId,
            dayNumber: 1,
            title: "Movement Baseline",
            description: "Track current activity levels and establish baseline fitness measurements",
            status: "pending"
          },
          {
            userActivityId,
            dayNumber: 2,
            title: "Daily Walk Routine",
            description: "Complete a 20-minute walk and establish preferred time and route",
            status: "pending"
          },
          {
            userActivityId,
            dayNumber: 3,
            title: "Strength Foundation",
            description: "Learn and practice 5 basic bodyweight exercises (push-ups, squats, planks)",
            status: "pending"
          },
          {
            userActivityId,
            dayNumber: 5,
            title: "Nutrition Planning",
            description: "Plan and prepare one healthy meal, focusing on whole foods and proper portions",
            status: "pending"
          },
          {
            userActivityId,
            dayNumber: 7,
            title: "Weekly Assessment",
            description: "Review progress, measure improvements, and plan next week's activities",
            status: "pending"
          }
        ]
      },
      'productivity': {
        beginner: [
          {
            userActivityId,
            dayNumber: 1,
            title: "Time Audit",
            description: "Track how you spend time for one full day and identify improvement opportunities",
            status: "pending"
          },
          {
            userActivityId,
            dayNumber: 2,
            title: "Priority Matrix",
            description: "Learn and apply the Eisenhower Matrix to categorize and prioritize your tasks",
            status: "pending"
          },
          {
            userActivityId,
            dayNumber: 4,
            title: "Digital Organization",
            description: "Organize your digital workspace: clean email inbox, organize files, optimize tools",
            status: "pending"
          },
          {
            userActivityId,
            dayNumber: 6,
            title: "Deep Work Session",
            description: "Complete a 90-minute focused work session without distractions",
            status: "pending"
          }
        ]
      }
    };

    return goalMilestones[primaryGoal]?.[level] || goalMilestones['productivity']['beginner'];
  }

  private createSkillBasedMilestones(userActivityId: number, interest: string, level: string): InsertMilestone[] {
    const skillMilestones: Record<string, InsertMilestone[]> = {
      'technology': [
        {
          userActivityId,
          dayNumber: 1,
          title: "Technology Landscape Review",
          description: "Research current trends in your technology area and identify learning priorities",
          status: "pending"
        },
        {
          userActivityId,
          dayNumber: 3,
          title: "Hands-on Project Start",
          description: "Begin a practical project to apply new technology skills",
          status: "pending"
        },
        {
          userActivityId,
          dayNumber: 7,
          title: "Community Engagement",
          description: "Join a tech community, forum, or attend a meetup related to your interest",
          status: "pending"
        },
        {
          userActivityId,
          dayNumber: 14,
          title: "Project Completion",
          description: "Complete and document your technology project, share learnings",
          status: "pending"
        }
      ],
      'communication': [
        {
          userActivityId,
          dayNumber: 1,
          title: "Communication Style Assessment",
          description: "Assess your current communication strengths and identify improvement areas",
          status: "pending"
        },
        {
          userActivityId,
          dayNumber: 3,
          title: "Active Listening Practice",
          description: "Practice active listening techniques in 3 different conversations",
          status: "pending"
        },
        {
          userActivityId,
          dayNumber: 6,
          title: "Written Communication",
          description: "Write a clear, concise document or email using professional communication principles",
          status: "pending"
        }
      ]
    };

    return skillMilestones[interest] || skillMilestones['communication'];
  }

  private createHabitBasedMilestones(userActivityId: number, motivationStyle: string, level: string, preferredTime: string): InsertMilestone[] {
    const baseMilestones = [
      {
        userActivityId,
        dayNumber: 1,
        title: "Habit Selection & Planning",
        description: `Choose one keystone habit to focus on and plan implementation for ${preferredTime}`,
        status: "pending" as const
      },
      {
        userActivityId,
        dayNumber: 2,
        title: "Environment Design",
        description: "Modify your environment to make the new habit easier and remove obstacles",
        status: "pending" as const
      },
      {
        userActivityId,
        dayNumber: 4,
        title: "Habit Stacking",
        description: "Link your new habit to an existing routine using the habit stacking method",
        status: "pending" as const
      },
      {
        userActivityId,
        dayNumber: 7,
        title: "Week 1 Reflection",
        description: "Reflect on progress, identify challenges, and adjust approach as needed",
        status: "pending" as const
      }
    ];

    if (motivationStyle === 'peer-support') {
      baseMilestones.push({
        userActivityId,
        dayNumber: 3,
        title: "Accountability Partner Setup",
        description: "Connect with an accountability partner and establish check-in schedule",
        status: "pending" as const
      });
    }

    if (level === 'advanced') {
      baseMilestones.push(
        {
          userActivityId,
          dayNumber: 14,
          title: "Habit Automation",
          description: "Implement systems to automate or streamline your habit execution",
          status: "pending" as const
        },
        {
          userActivityId,
          dayNumber: 21,
          title: "Habit Mastery Review",
          description: "Assess habit integration and plan for long-term sustainability",
          status: "pending" as const
        }
      );
    }

    return baseMilestones;
  }

  private createGoalBasedActivity(user: User): InsertActivity {
    const primaryGoal = user.primaryGoals?.[0] || 'productivity';
    const timeCommitment = user.availableTimePerDay || 30;
    const level = user.challengeLevel || 'beginner';
    const timestamp = Date.now();
    
    const goalActivities: Record<string, Record<string, any>> = {
      'career_growth': {
        beginner: {
          title: `Professional Skills Foundation ${timestamp}`,
          description: `Build essential professional skills with ${timeCommitment} minutes daily focus sessions`,
          milestones: 5,
          duration: 7
        },
        intermediate: {
          title: `Leadership Development Track ${timestamp}`,
          description: "Develop leadership capabilities through practical exercises and reflection",
          milestones: 7,
          duration: 14
        },
        advanced: {
          title: `Industry Expertise Challenge ${timestamp}`,
          description: "Deep dive into cutting-edge industry knowledge and trends",
          milestones: 10,
          duration: 21
        }
      },
      'health_fitness': {
        beginner: {
          title: `Daily Movement Starter ${timestamp}`,
          description: "Establish a sustainable daily movement routine that fits your schedule",
          milestones: 7,
          duration: 7
        },
        intermediate: {
          title: `Fitness Habit Builder ${timestamp}`,
          description: "Build consistent workout habits with progressive challenges",
          milestones: 14,
          duration: 21
        },
        advanced: {
          title: `Athletic Performance Quest ${timestamp}`,
          description: "Advanced training program to reach peak physical performance",
          milestones: 21,
          duration: 42
        }
      },
      'learning': {
        beginner: {
          title: `Knowledge Discovery Journey ${timestamp}`,
          description: "Explore new topics and build learning habits through bite-sized sessions",
          milestones: 5,
          duration: 10
        },
        intermediate: {
          title: `Skill Mastery Challenge ${timestamp}`,
          description: "Deep dive into a specific skill with structured learning path",
          milestones: 12,
          duration: 30
        },
        advanced: {
          title: `Expertise Development Program ${timestamp}`,
          description: "Advanced learning track to achieve subject matter expertise",
          milestones: 20,
          duration: 60
        }
      },
      'productivity': {
        beginner: {
          title: `Productivity Foundations ${timestamp}`,
          description: "Master basic productivity techniques and time management",
          milestones: 6,
          duration: 14
        },
        intermediate: {
          title: `Efficiency Optimization ${timestamp}`,
          description: "Advanced productivity systems for maximum effectiveness",
          milestones: 10,
          duration: 21
        },
        advanced: {
          title: `Peak Performance Protocol ${timestamp}`,
          description: "Elite-level productivity mastery for exceptional results",
          milestones: 15,
          duration: 30
        }
      }
    };

    const activity = goalActivities[primaryGoal]?.[level] || goalActivities['productivity']['beginner'];
    
    return {
      title: activity.title,
      description: activity.description,
      focusArea: primaryGoal,
      totalMilestones: activity.milestones,
      estimatedDuration: activity.duration
    };
  }

  private createSkillBasedActivity(user: User): InsertActivity {
    const interests = user.interests || [];
    const level = user.challengeLevel || 'beginner';
    const timeCommitment = user.availableTimePerDay || 30;
    const timestamp = Date.now();
    
    const skillActivities: Record<string, any> = {
      'technology': {
        title: `Tech Skills Accelerator ${timestamp}`,
        description: "Master essential technology skills through hands-on projects",
        focusArea: "learning",
        milestones: 8,
        duration: 16
      },
      'creative_arts': {
        title: `Creative Expression Journey ${timestamp}`,
        description: "Develop artistic skills and creative thinking abilities",
        focusArea: "learning",
        milestones: 10,
        duration: 20
      },
      'communication': {
        title: `Communication Mastery Path ${timestamp}`,
        description: "Enhance verbal and written communication skills",
        focusArea: "productivity",
        milestones: 6,
        duration: 12
      },
      'finance': {
        title: `Financial Literacy Quest ${timestamp}`,
        description: "Build strong financial management and investment knowledge",
        focusArea: "learning",
        milestones: 12,
        duration: 24
      },
      'languages': {
        title: `Language Learning Adventure ${timestamp}`,
        description: "Systematic approach to acquiring new language skills",
        focusArea: "learning",
        milestones: 15,
        duration: 30
      }
    };

    const matchedSkill = interests.find(interest => interest in skillActivities) || 'communication';
    const activity = skillActivities[matchedSkill];
    
    const duration = level === 'beginner' ? Math.ceil(activity.duration * 0.7) : 
                    level === 'advanced' ? Math.ceil(activity.duration * 1.3) : activity.duration;
    
    return {
      title: activity.title,
      description: `${activity.description} - ${timeCommitment} min daily commitment`,
      focusArea: activity.focusArea,
      totalMilestones: activity.milestones,
      estimatedDuration: duration
    };
  }

  private createHabitBasedActivity(user: User): InsertActivity {
    const rawMotivationStyle = user.motivationStyle || 'supportive';
    const preferredTime = user.preferredTime || 'morning';
    const level = user.challengeLevel || 'beginner';
    const timestamp = Date.now();
    
    const habitActivities = {
      'supportive': {
        title: `Personal Excellence Blueprint ${timestamp}`,
        description: "Self-guided habit formation focusing on your unique growth areas",
        focusArea: "habits"
      },
      'competitive': {
        title: `Habit Champions League ${timestamp}`,
        description: "Competitive habit tracking with achievement milestones",
        focusArea: "habits"
      },
      'structured': {
        title: `Systematic Habit Builder ${timestamp}`,
        description: "Structured approach to habit formation with clear plans and tracking",
        focusArea: "habits"
      }
    };

    // Map motivation styles to valid keys
    const motivationMap: Record<string, keyof typeof habitActivities> = {
      'supportive': 'supportive',
      'competitive': 'competitive',
      'structured': 'structured',
      'self-driven': 'supportive',
      'peer-support': 'supportive',
      'competition': 'competitive',
      'rewards': 'structured'
    };

    const motivationStyle = motivationMap[rawMotivationStyle] || 'supportive';
    const activity = habitActivities[motivationStyle];
    const milestones = level === 'beginner' ? 7 : level === 'intermediate' ? 14 : 21;
    const duration = level === 'beginner' ? 14 : level === 'intermediate' ? 21 : 30;
    
    return {
      title: activity.title,
      description: `${activity.description} - Optimized for ${preferredTime} routine`,
      focusArea: activity.focusArea,
      totalMilestones: milestones,
      estimatedDuration: duration
    };
  }

  // Initialize default activities
  async initializeDefaultActivities(): Promise<void> {
    const defaultActivities = [
      {
        title: "Morning Routine Builder",
        description: "Create and follow a simple morning routine for 3 days to build consistency",
        focusArea: "productivity",
        totalMilestones: 3,
        estimatedDuration: 3,
      },
      {
        title: "Daily Learning Challenge",
        description: "Dedicate 30 minutes daily to learning something new for 5 days",
        focusArea: "learning",
        totalMilestones: 5,
        estimatedDuration: 5,
      },
      {
        title: "Habit Formation Sprint",
        description: "Choose one small habit and practice it consistently for a week",
        focusArea: "habits",
        totalMilestones: 7,
        estimatedDuration: 7,
      },
      {
        title: "Community Impact Project",
        description: "Plan and execute a small project to help your local community",
        focusArea: "community",
        totalMilestones: 4,
        estimatedDuration: 14,
      },
    ];

    for (const activity of defaultActivities) {
      try {
        await this.createActivity(activity);
      } catch (error) {
        // Activity might already exist, continue
      }
    }
  }

  // Achievement operations
  async getAchievement(id: number): Promise<Achievement | undefined> {
    const [achievement] = await db.select().from(achievements).where(eq(achievements.id, id));
    return achievement || undefined;
  }

  async getAllAchievements(): Promise<Achievement[]> {
    return await db.select().from(achievements).where(eq(achievements.isActive, true));
  }

  async createAchievement(achievementData: InsertAchievement): Promise<Achievement> {
    const [achievement] = await db.insert(achievements).values(achievementData).returning();
    return achievement;
  }

  async getUserAchievements(userId: string): Promise<UserAchievement[]> {
    return await db.select().from(userAchievements).where(eq(userAchievements.userId, userId));
  }

  async getUserUnclaimedAchievements(userId: string): Promise<UserAchievement[]> {
    return await db.select().from(userAchievements)
      .where(and(eq(userAchievements.userId, userId), eq(userAchievements.claimed, false)));
  }

  async awardAchievement(userId: string, achievementId: number): Promise<UserAchievement> {
    const [userAchievement] = await db.insert(userAchievements)
      .values({ userId, achievementId, claimed: false })
      .returning();
    return userAchievement;
  }

  async claimAchievement(userAchievementId: number): Promise<UserAchievement | undefined> {
    const [userAchievement] = await db.update(userAchievements)
      .set({ claimed: true, claimedAt: new Date() })
      .where(eq(userAchievements.id, userAchievementId))
      .returning();
    
    if (userAchievement) {
      // Get the achievement details to know how much XP to award
      const achievement = await this.getAchievement(userAchievement.achievementId);
      if (achievement) {
        // Get current user XP and update it
        const user = await this.getUser(userAchievement.userId);
        if (user) {
          const newXP = (user.naliXP || 0) + achievement.xpReward;
          await db.update(users)
            .set({ naliXP: newXP })
            .where(eq(users.id, userAchievement.userId));
        }
      }
    }
    
    return userAchievement || undefined;
  }

  async generatePersonalizedInsights(userId: string): Promise<any> {
    try {
      const user = await this.getUser(userId);
      if (!user) {
        throw new Error('User not found');
      }

      // Get user's current activity progress
      const userActivity = await this.getUserActivity(userId);
      const weeklyProgress = await this.getUserWeeklyProgress(userId);
      
      const insights = {
        personalProfile: this.generatePersonalProfile(user),
        recommendedActions: this.generateRecommendedActions(user),
        optimizationTips: this.generateOptimizationTips(user),
        progressInsights: this.generateProgressInsights(user, weeklyProgress),
        nextSteps: this.generateNextSteps(user, userActivity)
      };

      return insights;
    } catch (error) {
      console.error('Error generating personalized insights:', error);
      throw error;
    }
  }

  private generatePersonalProfile(user: any) {
    const profile = {
      userType: user.userType,
      ageRange: user.ageRange,
      location: user.location,
      motivationStyle: user.motivationStyle,
      preferredTime: user.preferredTime,
      challengeLevel: user.challengeLevel,
      availableTimePerDay: user.availableTimePerDay,
      primaryGoals: user.primaryGoals
    };

    const insights = [];
    
    if (user.motivationStyle === 'peer-support') {
      insights.push("You thrive with community support and accountability partners");
    }
    
    if (user.preferredTime === 'morning') {
      insights.push("Morning activities align well with your natural energy patterns");
    }
    
    if (user.challengeLevel === 'beginner') {
      insights.push("Starting with foundational activities will build confidence");
    }

    return { profile, insights };
  }

  private generateRecommendedActions(user: any) {
    const actions = [];
    
    if (!user.accountabilityPartnerId) {
      actions.push({
        type: 'partnership',
        title: 'Find an Accountability Partner',
        description: 'Connect with someone who shares similar goals',
        priority: 'high'
      });
    }

    if (user.availableTimePerDay < 30) {
      actions.push({
        type: 'time-management',
        title: 'Optimize Your Schedule',
        description: 'Consider micro-habits that fit your busy lifestyle',
        priority: 'medium'
      });
    }

    if (user.primaryGoals?.includes('productivity')) {
      actions.push({
        type: 'productivity',
        title: 'Start with Time Blocking',
        description: 'Begin organizing your day with focused work sessions',
        priority: 'high'
      });
    }

    return actions;
  }

  private generateOptimizationTips(user: any) {
    const tips = [];
    
    if (user.motivationStyle === 'competition') {
      tips.push("Set up friendly competitions with peers to boost motivation");
    }
    
    if (user.preferredTime === 'evening') {
      tips.push("Use evening reflection time to plan tomorrow's priorities");
    }
    
    if (user.challengeLevel === 'advanced') {
      tips.push("Challenge yourself with complex, multi-step goals");
    }

    return tips;
  }

  private generateProgressInsights(user: any, weeklyProgress: any) {
    if (!weeklyProgress) {
      return {
        message: "Start your first activity to see progress insights",
        recommendations: ["Choose an activity that aligns with your primary goals"]
      };
    }

    const insights = {
      streakAnalysis: `Current streak: ${user.currentStreak} days`,
      completionRate: weeklyProgress.completionRate || 0,
      recommendations: [] as string[]
    };

    if (weeklyProgress.completionRate < 50) {
      insights.recommendations.push("Consider reducing activity complexity to build consistency");
    }

    return insights;
  }

  private generateNextSteps(user: any, userActivity: any) {
    const steps = [];
    
    if (!userActivity) {
      steps.push({
        step: 1,
        action: "Select Your First Activity",
        description: "Choose an activity that matches your goals and experience level"
      });
    } else {
      steps.push({
        step: 1,
        action: "Continue Current Activity",
        description: "Focus on completing today's milestone"
      });
    }

    if (!user.accountabilityPartnerId) {
      steps.push({
        step: 2,
        action: "Invite an Accountability Partner",
        description: "Share your journey with someone who can support your progress"
      });
    }

    return steps;
  }
}

export const storage = new DatabaseStorage();