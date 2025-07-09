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
  partnershipMessages,
  partnershipActivities,
  partnershipReminders,
  achievements,
  userAchievements,
  challengeRecommendations,
  userPreferences,
  activityHistory,
  telegramGroups,
  groupMembers,
  groupChallenges,
  groupChallengeParticipants,
  groupMilestones,
  groupLeaderboards,
  groupNotifications,
  userGroupContributions,
  userGroupStats,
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
  type PartnershipMessage,
  type InsertPartnershipMessage,
  type PartnershipActivity,
  type InsertPartnershipActivity,
  type PartnershipReminder,
  type InsertPartnershipReminder,
  type Achievement,
  type InsertAchievement,
  type UserAchievement,
  type InsertUserAchievement,
  type ChallengeRecommendation,
  type InsertChallengeRecommendation,
  type UserPreference,
  type TelegramGroup,
  type InsertTelegramGroup,
  type GroupMember,
  type InsertGroupMember,
  type GroupChallenge,
  type InsertGroupChallenge,
  type GroupChallengeParticipant,
  type InsertGroupChallengeParticipant,
  type GroupMilestone,
  type InsertGroupMilestone,
  type GroupLeaderboard,
  type InsertGroupLeaderboard,
  type GroupNotification,
  type InsertGroupNotification,
  type UserGroupContribution,
  type InsertUserGroupContribution,
  type UserGroupStats,
  type InsertUserGroupStats,
  type InsertUserPreference,
  type ActivityHistory,
  type InsertActivityHistory,
} from "@shared/schema";
import { db } from "./db";
import { eq, and, or, notInArray, desc, sql } from "drizzle-orm";
import { aiContentGenerator } from './aiContentGenerator';

export interface IStorage {
  // User operations for authentication
  getUser(id: string): Promise<User | undefined>;
  getUserByUsername(username: string): Promise<User | undefined>;
  getUserByEmail(email: string): Promise<User | undefined>;
  getUserByPhone(phone: string): Promise<User | undefined>;
  getUserByTelegramId(telegramId: string): Promise<User | undefined>;
  getUserByWalletAddress(walletAddress: string): Promise<User | undefined>;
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
  getUserActivityById(id: number): Promise<UserActivity | undefined>;
  getUserActivities(userId: string): Promise<UserActivity[]>;
  createUserActivity(userActivity: InsertUserActivity): Promise<UserActivity>;
  updateUserActivity(id: number, updates: Partial<UserActivity>): Promise<UserActivity | undefined>;
  getUserActivityWithDetails(userId: string): Promise<any>;

  // Milestone operations (updated)
  getMilestone(id: number): Promise<Milestone | undefined>;
  getMilestonesByUserActivity(userActivityId: number): Promise<Milestone[]>;
  getMilestonesByActivity(activityId: number): Promise<Milestone[]>;
  getCompletedMilestones(userId: string): Promise<Milestone[]>;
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

  // Partnership communication operations
  sendPartnershipMessage(message: InsertPartnershipMessage): Promise<PartnershipMessage>;
  getPartnershipMessages(partnershipId: number, limit?: number): Promise<PartnershipMessage[]>;
  markMessageAsRead(messageId: number): Promise<PartnershipMessage | undefined>;
  getUnreadMessageCount(userId: string): Promise<number>;
  getPartnershipConversation(userId: string, partnerId: string): Promise<PartnershipMessage[]>;
  
  // Partnership activity tracking
  logPartnershipActivity(activity: InsertPartnershipActivity): Promise<PartnershipActivity>;
  getPartnershipActivities(partnershipId: number, limit?: number): Promise<PartnershipActivity[]>;
  
  // Partnership reminders and nudges
  createPartnershipReminder(reminder: InsertPartnershipReminder): Promise<PartnershipReminder>;
  getActiveReminders(userId: string): Promise<PartnershipReminder[]>;
  markReminderAsSent(reminderId: number): Promise<PartnershipReminder | undefined>;

  // XP Management operations
  awardXP(userId: string, xpAmount: number, reason?: string): Promise<User | undefined>;
  getUserTotalXP(userId: string): Promise<number>;
  
  // Motivational features
  sendMotivationalNudge(partnershipId: number, targetUserId: string, message: string): Promise<PartnershipMessage>;
  shareProgress(partnershipId: number, senderId: string, progressData: any): Promise<PartnershipMessage>;
  celebrateMilestone(partnershipId: number, senderId: string, milestoneData: any): Promise<PartnershipMessage>;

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
  clearOldRecommendations(userId: string): Promise<void>;
  
  // User preference operations
  getUserPreferences(userId: string): Promise<UserPreference[]>;
  updateUserPreference(userId: string, preferenceType: string, preferenceValue: string, weight?: number): Promise<UserPreference>;
  
  // Personalization and insights
  generatePersonalizedInsights(userId: string): Promise<any>;
  generatePersonalizedMilestones(userActivityId: number, focusArea: string, user: User): Promise<Milestone[]>;

  // Activity history tracking
  logActivityAction(userId: string, actionType: string, actionDescription: string, activityId?: number, userActivityId?: number, metadata?: any): Promise<ActivityHistory>;
  getActivityHistory(userId: string, limit?: number): Promise<ActivityHistory[]>;

  // Leaderboard operations
  getAllUsers(): Promise<User[]>;
  getUserMilestones(userId: string): Promise<Milestone[]>;

  // Telegram Group Operations
  createTelegramGroup(groupData: InsertTelegramGroup): Promise<TelegramGroup>;
  getTelegramGroup(id: number): Promise<TelegramGroup | undefined>;
  getTelegramGroupByTelegramId(telegramGroupId: string): Promise<TelegramGroup | undefined>;
  updateTelegramGroup(id: number, updates: Partial<TelegramGroup>): Promise<TelegramGroup | undefined>;
  getActiveGroups(): Promise<TelegramGroup[]>;
  
  // Group Member Operations
  addGroupMember(memberData: InsertGroupMember): Promise<GroupMember>;
  getGroupMember(groupId: number, userId: string): Promise<GroupMember | undefined>;
  getGroupMembers(groupId: number): Promise<GroupMember[]>;
  getUserGroups(userId: string): Promise<GroupMember[]>;
  updateGroupMember(id: number, updates: Partial<GroupMember>): Promise<GroupMember | undefined>;
  removeGroupMember(groupId: number, userId: string): Promise<boolean>;
  
  // Group Challenge Operations
  createGroupChallenge(challengeData: InsertGroupChallenge): Promise<GroupChallenge>;
  getGroupChallenge(id: number): Promise<GroupChallenge | undefined>;
  getActiveGroupChallenge(groupId: number): Promise<GroupChallenge | undefined>;
  getGroupChallenges(groupId: number): Promise<GroupChallenge[]>;
  updateGroupChallenge(id: number, updates: Partial<GroupChallenge>): Promise<GroupChallenge | undefined>;
  
  // Group Challenge Participation
  joinGroupChallenge(participantData: InsertGroupChallengeParticipant): Promise<GroupChallengeParticipant>;
  getGroupChallengeParticipants(challengeId: number): Promise<GroupChallengeParticipant[]>;
  updateChallengeProgress(challengeId: number, userId: string, progress: number): Promise<GroupChallengeParticipant | undefined>;
  completeChallengeForUser(challengeId: number, userId: string): Promise<GroupChallengeParticipant | undefined>;
  
  // Group Leaderboard Operations
  updateGroupLeaderboard(groupId: number, userId: string, metricType: string, value: number): Promise<GroupLeaderboard>;
  getGroupLeaderboard(groupId: number, metricType: string, limit?: number): Promise<GroupLeaderboard[]>;
  getUserGroupRank(groupId: number, userId: string, metricType: string): Promise<number>;
  
  // Group Milestone and Celebration Operations
  createGroupMilestone(milestoneData: InsertGroupMilestone): Promise<GroupMilestone>;
  getGroupMilestones(groupId: number, limit?: number): Promise<GroupMilestone[]>;
  getUserGroupMilestones(groupId: number, userId: string): Promise<GroupMilestone[]>;
  
  // Group Notification Operations
  createGroupNotification(notificationData: InsertGroupNotification): Promise<GroupNotification>;
  getGroupNotifications(groupId: number, limit?: number): Promise<GroupNotification[]>;
  getUserGroupNotifications(groupId: number, userId: string): Promise<GroupNotification[]>;
  markGroupNotificationAsRead(id: number): Promise<GroupNotification | undefined>;

  // Helper methods for group functionality
  getRecentCompletedMilestones(userId: string, limit: number): Promise<Milestone[]>;
  getRecentAchievements(userId: string, limit: number): Promise<Achievement[]>;
  createUser(userData: any): Promise<User>;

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

  // Group XP Tracking
  createUserGroupContribution(contribution: InsertUserGroupContribution): Promise<UserGroupContribution>;
  
  // XP System Operations
  createXPAction(xpAction: any): Promise<any>;
  trackUserAction(actionData: any): Promise<any>;
  getUserDailyXPActions(userId: string, date: Date): Promise<Record<string, number>>;
  getUserGroupContributions(userId: string, groupId?: number): Promise<UserGroupContribution[]>;
  getUserGroupStats(userId: string): Promise<UserGroupStats[]>;
  updateUserGroupStats(userId: string, groupId: number, contributionData: { xpEarned: number, contributionType: string }): Promise<void>;
  getGroupContributionsLeaderboard(groupId: number, limit?: number): Promise<any[]>;
  getUserGroupContributionSummary(userId: string): Promise<{ totalGroups: number, totalXP: number, totalContributions: number }>;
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

  async getUserByWalletAddress(walletAddress: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.walletAddress, walletAddress));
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

  async getActivityMilestones(activityId: number): Promise<Milestone[]> {
    return await db
      .select()
      .from(milestones)
      .where(eq(milestones.userActivityId, activityId))
      .orderBy(milestones.dayNumber);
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

  async getUserActivityById(id: number): Promise<UserActivity | undefined> {
    try {
      const [userActivityRecord] = await db.select()
        .from(userActivity)
        .where(eq(userActivity.id, id));
        
      return userActivityRecord || undefined;
    } catch (error) {
      console.error("Error getting user activity by ID:", error);
      return undefined;
    }
  }

  async getUserActivities(userId: string): Promise<UserActivity[]> {
    try {
      const userActivityRecords = await db.select()
        .from(userActivity)
        .where(eq(userActivity.userId, userId))
        .orderBy(desc(userActivity.startDate));
        
      return userActivityRecords;
    } catch (error) {
      console.error("Error getting user activities:", error);
      return [];
    }
  }

  async createUserActivity(userActivityData: InsertUserActivity): Promise<UserActivity> {
    const [userActivityRecord] = await db
      .insert(userActivity)
      .values(userActivityData)
      .returning();
    
    // Log the activity start action for comprehensive tracking
    const activity = await this.getActivity(userActivityData.activityId);
    if (activity) {
      await this.logActivityAction(
        userActivityData.userId,
        'activity_started',
        `Started activity: ${activity.title}`,
        activity.id,
        userActivityRecord.id,
        {
          activityTitle: activity.title,
          activityFocusArea: activity.focusArea,
          estimatedDuration: activity.estimatedDuration,
          totalMilestones: activity.totalMilestones
        }
      );
    }
    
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
  async getMilestone(id: number): Promise<Milestone | undefined> {
    const result = await db.select().from(milestones).where(eq(milestones.id, id)).limit(1);
    return result[0];
  }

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

  async getMilestonesByActivity(activityId: number): Promise<Milestone[]> {
    try {
      // Get user activities for this activity and then get milestones
      const userActivities = await db
        .select()
        .from(userActivity)
        .where(eq(userActivity.activityId, activityId));
      
      if (userActivities.length === 0) {
        return [];
      }
      
      const userActivityIds = userActivities.map(ua => ua.id);
      const result = await db
        .select()
        .from(milestones)
        .where(or(...userActivityIds.map(id => eq(milestones.userActivityId, id))));
      
      return result;
    } catch (error) {
      console.error('Error getting milestones by activity:', error);
      return [];
    }
  }

  async getCompletedMilestones(userId: string): Promise<Milestone[]> {
    try {
      // Get user challenges for this user (handle both tg_ prefixed and numeric IDs)
      let userIdNum: number;
      if (userId.startsWith('tg_')) {
        userIdNum = parseInt(userId.replace('tg_', ''));
      } else {
        userIdNum = parseInt(userId);
      }
      
      // Skip if we couldn't parse a valid user ID
      if (isNaN(userIdNum)) {
        console.error('Invalid userId provided to getCompletedMilestones:', userId);
        return [];
      }
      
      const userChallengesForUser = await db
        .select()
        .from(userChallenges)
        .where(eq(userChallenges.userId, userIdNum));
      
      if (userChallengesForUser.length === 0) {
        return [];
      }
      
      const userChallengeIds = userChallengesForUser.map(uc => uc.id);
      
      if (userChallengeIds.length === 0) {
        return [];
      }
      
      const completions = await db
        .select({
          milestone: milestones
        })
        .from(milestoneCompletions)
        .innerJoin(milestones, eq(milestoneCompletions.milestoneId, milestones.id))
        .where(or(...userChallengeIds.map(id => eq(milestoneCompletions.userChallengeId, id))));
      
      return completions.map(c => c.milestone);
    } catch (error) {
      console.error('Error getting completed milestones:', error);
      return [];
    }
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

    try {
      // Use AI to generate personalized activities
      const generatedActivities = await aiContentGenerator.generatePersonalizedActivities(user, 5);
      
      const savedActivities = [];
      for (const genActivity of generatedActivities) {
        // Create the activity
        const activityData: InsertActivity = {
          title: genActivity.title,
          description: genActivity.description,
          focusArea: genActivity.focusArea,
          totalMilestones: genActivity.totalMilestones,
          estimatedDuration: genActivity.estimatedDuration
        };

        const [savedActivity] = await db.insert(activities).values(activityData).returning();
        savedActivities.push(savedActivity);

        // Note: Milestones will be created when user starts the activity
        // to ensure proper userActivityId foreign key relationship
      }

      return savedActivities;
    } catch (error) {
      console.error('Error generating AI activities:', error);
      
      // Fallback to existing activities from database
      const existingActivities = await this.getAllActivities();
      
      if (existingActivities.length > 0) {
        // Return a subset of existing activities based on user preferences
        const filteredActivities = existingActivities.filter(activity => {
          if (user.focusArea) {
            return activity.focusArea === user.focusArea;
          }
          return true;
        });
        
        return filteredActivities.length > 0 ? filteredActivities.slice(0, 5) : existingActivities.slice(0, 5);
      }
      
      // Only create new activities if database is completely empty
      const activities = [];
      
      const primaryGoalActivity = this.createGoalBasedActivity(user);
      const goalActivity = await this.createActivity(primaryGoalActivity);
      activities.push(goalActivity);

      const skillActivity = this.createSkillBasedActivity(user);
      const skillActvty = await this.createActivity(skillActivity);
      activities.push(skillActvty);

      const habitActivity = this.createHabitBasedActivity(user);
      const habitActvty = await this.createActivity(habitActivity);
      activities.push(habitActvty);

      return activities;
    }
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

  async generatePersonalizedMilestones(userActivityId: number, focusArea: string, user: User): Promise<Milestone[]> {
    const createdMilestones: Milestone[] = [];
    
    try {
      // Generate AI-powered milestones if possible
      const { aiContentGenerator } = await import('./aiContentGenerator');
      
      // Create a temporary activity object for AI generation
      const tempActivity = {
        id: 0,
        title: `${focusArea} Journey`,
        description: `Personalized ${focusArea} development path`,
        focusArea,
        totalMilestones: 7,
        estimatedDuration: 14,
        createdAt: new Date(),
        updatedAt: new Date()
      };

      let aiMilestones = [];
      
      try {
        aiMilestones = await aiContentGenerator.generateActivityMilestones(tempActivity, user);
      } catch (error) {
        console.error("AI milestone generation failed, using fallback milestones:", error);
        // Use fallback milestone generation based on focus area
        aiMilestones = this.getFallbackMilestonesByFocus(focusArea, userActivityId);
      }
      
      if (aiMilestones.length > 0) {
        // Insert generated milestones
        for (const milestone of aiMilestones) {
          const [created] = await db.insert(milestones).values({
            userActivityId,
            dayNumber: (milestone as any).orderIndex || (milestone as any).dayNumber || 1,
            title: milestone.title,
            description: milestone.description,
            xpReward: milestone.xpReward,
            status: 'pending'
          }).returning();
          createdMilestones.push(created);
        }
        return createdMilestones;
      }
    } catch (error) {
      console.log("AI milestone generation failed, using fallback milestones");
    }

    // Fallback to predefined milestones
    const fallbackMilestones = this.getFallbackMilestonesByFocus(focusArea, userActivityId);
    
    for (const milestone of fallbackMilestones) {
      const [created] = await db.insert(milestones).values(milestone).returning();
      createdMilestones.push(created);
    }
    
    return createdMilestones;
  }

  private getFallbackMilestonesByFocus(focusArea: string, userActivityId: number): InsertMilestone[] {
    const milestoneTemplates: Record<string, InsertMilestone[]> = {
      productivity: [
        {
          userActivityId,
          dayNumber: 1,
          title: "Morning Routine Setup",
          description: "Create a structured morning routine to start your day with intention",
          xpReward: 100,
          status: 'pending'
        },
        {
          userActivityId,
          dayNumber: 3,
          title: "Task Prioritization",
          description: "Learn and apply a prioritization method like Eisenhower Matrix",
          xpReward: 150,
          status: 'pending'
        },
        {
          userActivityId,
          dayNumber: 7,
          title: "Deep Work Session",
          description: "Complete a 2-hour focused work session without distractions",
          xpReward: 200,
          status: 'pending'
        }
      ],
      habits: [
        {
          userActivityId,
          dayNumber: 1,
          title: "Habit Selection",
          description: "Choose one keystone habit to focus on building",
          xpReward: 100,
          status: 'pending'
        },
        {
          userActivityId,
          dayNumber: 3,
          title: "Consistency Check",
          description: "Complete your chosen habit for 3 consecutive days",
          xpReward: 150,
          status: 'pending'
        },
        {
          userActivityId,
          dayNumber: 7,
          title: "Habit Reflection",
          description: "Reflect on your progress and adjust your approach if needed",
          xpReward: 200,
          status: 'pending'
        }
      ],
      learning: [
        {
          userActivityId,
          dayNumber: 1,
          title: "Learning Goal Definition",
          description: "Define specific learning objectives and success criteria",
          xpReward: 100,
          status: 'pending'
        },
        {
          userActivityId,
          dayNumber: 3,
          title: "Resource Collection",
          description: "Gather quality learning materials and create a study plan",
          xpReward: 150,
          status: 'pending'
        },
        {
          userActivityId,
          dayNumber: 7,
          title: "Knowledge Application",
          description: "Apply what you've learned in a practical project or exercise",
          xpReward: 200,
          status: 'pending'
        }
      ]
    };

    return milestoneTemplates[focusArea] || milestoneTemplates.productivity;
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

  // Challenge recommendation methods
  async generateChallengeRecommendations(userId: string): Promise<ChallengeRecommendation[]> {
    try {
      const user = await this.getUser(userId);
      if (!user) {
        throw new Error('User not found');
      }

      // Get user's completed activities
      const completedActivities = await db
        .select({ activityId: userActivity.activityId })
        .from(userActivity)
        .where(and(
          eq(userActivity.userId, userId),
          eq(userActivity.status, 'completed')
        ));

      const completedActivityIds = completedActivities.map(ca => ca.activityId);

      // Get user preferences
      const preferences = await this.getUserPreferences(userId);
      const preferenceMap = new Map(preferences.map(p => [p.preferenceType, p.preferenceValue]));

      // Get all available activities (excluding completed ones)
      let availableActivities;
      if (completedActivityIds.length > 0) {
        availableActivities = await db
          .select()
          .from(activities)
          .where(notInArray(activities.id, completedActivityIds));
      } else {
        availableActivities = await db.select().from(activities);
      }

      // Generate recommendations with scoring
      const recommendations: InsertChallengeRecommendation[] = [];

      for (const activity of availableActivities) {
        const score = this.calculateRecommendationScore(user, activity, preferences);
        const reasons = this.generateRecommendationReasons(user, activity, preferences);

        if (score >= 50) { // Only recommend activities with score >= 50
          recommendations.push({
            userId,
            activityId: activity.id,
            recommendationScore: score,
            recommendationReasons: reasons,
            status: 'pending'
          });
        }
      }

      // Sort by score and take top 5
      recommendations.sort((a, b) => b.recommendationScore - a.recommendationScore);
      const topRecommendations = recommendations.slice(0, 5);

      // Save recommendations to database
      const savedRecommendations = [];
      for (const rec of topRecommendations) {
        const [saved] = await db.insert(challengeRecommendations).values(rec).returning();
        savedRecommendations.push(saved);
      }

      return savedRecommendations;
    } catch (error) {
      console.error('Error generating challenge recommendations:', error);
      return [];
    }
  }

  async getChallengeRecommendations(userId: string): Promise<ChallengeRecommendation[]> {
    try {
      const recommendations = await db
        .select()
        .from(challengeRecommendations)
        .where(and(
          eq(challengeRecommendations.userId, userId),
          eq(challengeRecommendations.status, 'pending')
        ))
        .orderBy(desc(challengeRecommendations.recommendationScore));

      return recommendations;
    } catch (error) {
      console.error('Error getting challenge recommendations:', error);
      return [];
    }
  }

  async updateRecommendationStatus(recommendationId: number, status: string, userId: string): Promise<ChallengeRecommendation | undefined> {
    try {
      const [updated] = await db
        .update(challengeRecommendations)
        .set({ 
          status: status as any,
          respondedAt: new Date()
        })
        .where(and(
          eq(challengeRecommendations.id, recommendationId),
          eq(challengeRecommendations.userId, userId)
        ))
        .returning();

      // Update user preferences based on response
      if (status === 'accepted' || status === 'declined') {
        await this.updateUserPreferencesFromFeedback(userId, recommendationId, status);
      }

      return updated;
    } catch (error) {
      console.error('Error updating recommendation status:', error);
      return undefined;
    }
  }

  async clearOldRecommendations(userId: string): Promise<void> {
    try {
      // Mark all old pending recommendations as expired
      await db
        .update(challengeRecommendations)
        .set({ status: 'expired' })
        .where(and(
          eq(challengeRecommendations.userId, userId),
          eq(challengeRecommendations.status, 'pending')
        ));
    } catch (error) {
      console.error('Error clearing old recommendations:', error);
    }
  }

  // User preference methods
  async getUserPreferences(userId: string): Promise<UserPreference[]> {
    try {
      const preferences = await db
        .select()
        .from(userPreferences)
        .where(eq(userPreferences.userId, userId));

      return preferences;
    } catch (error) {
      console.error('Error getting user preferences:', error);
      return [];
    }
  }

  async updateUserPreference(userId: string, preferenceType: string, preferenceValue: string, weight: number = 1): Promise<UserPreference> {
    try {
      // Check if preference exists
      const existing = await db
        .select()
        .from(userPreferences)
        .where(and(
          eq(userPreferences.userId, userId),
          eq(userPreferences.preferenceType, preferenceType)
        ))
        .limit(1);

      if (existing.length > 0) {
        // Update existing preference
        const [updated] = await db
          .update(userPreferences)
          .set({ 
            preferenceValue,
            weight,
            updatedAt: new Date()
          })
          .where(and(
            eq(userPreferences.userId, userId),
            eq(userPreferences.preferenceType, preferenceType)
          ))
          .returning();
        return updated;
      } else {
        // Create new preference
        const [created] = await db
          .insert(userPreferences)
          .values({
            userId,
            preferenceType,
            preferenceValue,
            weight
          })
          .returning();
        return created;
      }
    } catch (error) {
      console.error('Error updating user preference:', error);
      throw error;
    }
  }

  // Helper methods for recommendation algorithm
  private calculateRecommendationScore(user: User, activity: Activity, preferences: UserPreference[]): number {
    let score = 50; // Base score

    // Focus area match (high weight)
    if (user.focusArea === activity.focusArea) {
      score += 30;
    }

    // User level and challenge level alignment
    const userLevel = user.level || 1;
    if (userLevel <= 2 && activity.estimatedDuration <= 7) {
      score += 15; // Shorter challenges for beginners
    } else if (userLevel >= 3 && activity.estimatedDuration >= 7) {
      score += 15; // Longer challenges for experienced users
    }

    // Available time alignment
    if (user.availableTimePerDay) {
      const estimatedDailyTime = (activity.estimatedDuration * 30) / activity.estimatedDuration; // Rough estimate
      if (estimatedDailyTime <= user.availableTimePerDay) {
        score += 10;
      }
    }

    // Motivation style preference
    if (user.motivationStyle) {
      const motivationPrefs = preferences.filter(p => p.preferenceType === 'motivation_style');
      if (motivationPrefs.some(p => p.preferenceValue === user.motivationStyle)) {
        score += 10;
      }
    }

    // NEW: Personality-based scoring
    if (user.personality && Array.isArray(user.personality)) {
      user.personality.forEach(trait => {
        // Map personality traits to activity focus areas
        if (trait === 'adventurous' && activity.focusArea.includes('learning')) score += 15;
        if (trait === 'organized' && activity.focusArea.includes('productivity')) score += 15;
        if (trait === 'social' && activity.focusArea.includes('communication')) score += 15;
        if (trait === 'creative' && activity.focusArea.includes('creativity')) score += 15;
        if (trait === 'analytical' && activity.focusArea.includes('learning')) score += 15;
        if (trait === 'ambitious' && activity.estimatedDuration > 14) score += 10;
        if (trait === 'patient' && activity.estimatedDuration > 21) score += 10;
        if (trait === 'focused' && activity.focusArea.includes('mindfulness')) score += 15;
      });
    }

    // Enhanced interest alignment with more specific matching
    if (user.interests && user.interests.length > 0) {
      const activityKeywords = [activity.title.toLowerCase(), activity.description.toLowerCase()].join(' ');
      
      user.interests.forEach(interest => {
        // Direct keyword matching
        if (activityKeywords.includes(interest.toLowerCase())) {
          score += 15;
        }
        
        // Semantic matching for better personalization
        if (interest === 'fitness' && activity.focusArea.includes('health')) score += 20;
        if (interest === 'technology' && activity.focusArea.includes('learning')) score += 20;
        if (interest === 'mindfulness' && activity.focusArea.includes('mindfulness')) score += 20;
        if (interest === 'creativity' && activity.focusArea.includes('creativity')) score += 20;
        if (interest === 'career' && activity.focusArea.includes('productivity')) score += 20;
        if (interest === 'relationships' && activity.focusArea.includes('communication')) score += 20;
        if (interest === 'learning' && activity.focusArea.includes('learning')) score += 20;
        if (interest === 'entrepreneurship' && activity.focusArea.includes('productivity')) score += 20;
      });
    }

    // NEW: Goal alignment scoring
    if (user.primaryGoals && Array.isArray(user.primaryGoals)) {
      user.primaryGoals.forEach(goal => {
        // Map goals to activity focus areas for better recommendations
        if (goal === 'career growth' && activity.focusArea.includes('productivity')) score += 25;
        if (goal === 'health improvement' && activity.focusArea.includes('health')) score += 25;
        if (goal === 'skill development' && activity.focusArea.includes('learning')) score += 25;
        if (goal === 'mindfulness practice' && activity.focusArea.includes('mindfulness')) score += 25;
        if (goal === 'creativity boost' && activity.focusArea.includes('creativity')) score += 25;
        if (goal === 'better relationships' && activity.focusArea.includes('communication')) score += 25;
      });
    }

    // NEW: Time commitment alignment
    if (user.timeCommitment) {
      if (user.timeCommitment === '15-30 mins' && activity.estimatedDuration <= 7) score += 15;
      if (user.timeCommitment === '30-60 mins' && activity.estimatedDuration <= 14) score += 15;
      if (user.timeCommitment === '1+ hours' && activity.estimatedDuration > 14) score += 15;
    }

    // NEW: Experience level alignment
    if (user.experience) {
      if (user.experience === 'beginner' && activity.estimatedDuration <= 7) score += 10;
      if (user.experience === 'intermediate' && activity.estimatedDuration <= 21) score += 10;
      if (user.experience === 'experienced' && activity.estimatedDuration > 14) score += 10;
    }

    // Preference-based adjustments
    preferences.forEach(pref => {
      if (pref.preferenceType === 'challenge_category' && activity.focusArea === pref.preferenceValue) {
        score += pref.weight * 5;
      }
      if (pref.preferenceType === 'difficulty' && this.matchesDifficulty(activity, pref.preferenceValue)) {
        score += pref.weight * 8;
      }
    });

    // Ensure score is within bounds
    return Math.max(0, Math.min(100, score));
  }

  private generateRecommendationReasons(user: User, activity: Activity, preferences: UserPreference[]): string[] {
    const reasons: string[] = [];

    if (user.focusArea === activity.focusArea) {
      reasons.push(`Matches your focus area: ${activity.focusArea}`);
    }

    // NEW: Personality-based reasons
    if (user.personality && Array.isArray(user.personality)) {
      const personalityMatches: string[] = [];
      user.personality.forEach(trait => {
        if (trait === 'adventurous' && activity.focusArea.includes('learning')) {
          personalityMatches.push('appeals to your adventurous nature');
        }
        if (trait === 'organized' && activity.focusArea.includes('productivity')) {
          personalityMatches.push('suits your organized approach');
        }
        if (trait === 'social' && activity.focusArea.includes('communication')) {
          personalityMatches.push('matches your social personality');
        }
        if (trait === 'creative' && activity.focusArea.includes('creativity')) {
          personalityMatches.push('nurtures your creative side');
        }
        if (trait === 'analytical' && activity.focusArea.includes('learning')) {
          personalityMatches.push('fits your analytical mindset');
        }
        if (trait === 'ambitious' && activity.estimatedDuration > 14) {
          personalityMatches.push('challenges your ambitious goals');
        }
        if (trait === 'focused' && activity.focusArea.includes('mindfulness')) {
          personalityMatches.push('develops your natural focus');
        }
      });
      if (personalityMatches.length > 0) {
        reasons.push(`Perfect for you - ${personalityMatches[0]}`);
      }
    }

    // Enhanced interest-based reasons
    if (user.interests && user.interests.length > 0) {
      const interestMatches: string[] = [];
      user.interests.forEach(interest => {
        if (interest === 'fitness' && activity.focusArea.includes('health')) {
          interestMatches.push('fitness passion');
        }
        if (interest === 'technology' && activity.focusArea.includes('learning')) {
          interestMatches.push('tech interests');
        }
        if (interest === 'mindfulness' && activity.focusArea.includes('mindfulness')) {
          interestMatches.push('mindfulness practice');
        }
        if (interest === 'creativity' && activity.focusArea.includes('creativity')) {
          interestMatches.push('creative interests');
        }
        if (interest === 'career' && activity.focusArea.includes('productivity')) {
          interestMatches.push('career development goals');
        }
        if (interest === 'relationships' && activity.focusArea.includes('communication')) {
          interestMatches.push('relationship building interests');
        }
      });
      
      if (interestMatches.length > 0) {
        reasons.push(`Aligns with your ${interestMatches.slice(0, 2).join(' and ')}`);
      } else {
        // Fallback to keyword matching
        const activityKeywords = [activity.title.toLowerCase(), activity.description.toLowerCase()].join(' ');
        const matchingInterests = user.interests.filter(interest => 
          activityKeywords.includes(interest.toLowerCase())
        );
        if (matchingInterests.length > 0) {
          reasons.push(`Matches your interests: ${matchingInterests.slice(0, 2).join(', ')}`);
        }
      }
    }

    // NEW: Goal-based reasons
    if (user.primaryGoals && Array.isArray(user.primaryGoals)) {
      const goalMatches: string[] = [];
      user.primaryGoals.forEach(goal => {
        if (goal === 'career growth' && activity.focusArea.includes('productivity')) {
          goalMatches.push('career growth aspirations');
        }
        if (goal === 'health improvement' && activity.focusArea.includes('health')) {
          goalMatches.push('health improvement goals');
        }
        if (goal === 'skill development' && activity.focusArea.includes('learning')) {
          goalMatches.push('skill development objectives');
        }
        if (goal === 'mindfulness practice' && activity.focusArea.includes('mindfulness')) {
          goalMatches.push('mindfulness practice goals');
        }
        if (goal === 'creativity boost' && activity.focusArea.includes('creativity')) {
          goalMatches.push('creativity enhancement goals');
        }
      });
      if (goalMatches.length > 0) {
        reasons.push(`Supports your ${goalMatches[0]}`);
      }
    }

    const userLevel = user.level || 1;
    if (userLevel <= 2 && activity.estimatedDuration <= 7) {
      reasons.push('Perfect duration for building new habits');
    } else if (userLevel >= 3 && activity.estimatedDuration >= 7) {
      reasons.push('Challenging duration to push your growth');
    }

    // Time commitment alignment
    if (user.timeCommitment) {
      if (user.timeCommitment === '15-30 mins' && activity.estimatedDuration <= 7) {
        reasons.push("Fits your preferred short-session commitment");
      }
      if (user.timeCommitment === '30-60 mins' && activity.estimatedDuration <= 14) {
        reasons.push("Matches your medium-length commitment preference");
      }
      if (user.timeCommitment === '1+ hours' && activity.estimatedDuration > 14) {
        reasons.push("Suits your dedication to longer challenges");
      }
    }

    if (user.availableTimePerDay) {
      const estimatedDailyTime = (activity.estimatedDuration * 30) / activity.estimatedDuration;
      if (estimatedDailyTime <= user.availableTimePerDay) {
        reasons.push('Fits within your available daily time');
      }
    }

    if (reasons.length === 0) {
      reasons.push('Recommended based on your personalized profile');
    }

    return reasons.slice(0, 3); // Limit to top 3 reasons for readability
  }

  private matchesDifficulty(activity: Activity, difficulty: string): boolean {
    // Simple heuristic based on duration and milestone count
    const totalComplexity = activity.estimatedDuration * activity.totalMilestones;
    
    switch (difficulty) {
      case 'beginner':
        return totalComplexity <= 21; // 7 days * 3 milestones or similar
      case 'intermediate':
        return totalComplexity > 21 && totalComplexity <= 60;
      case 'advanced':
        return totalComplexity > 60;
      default:
        return false;
    }
  }

  private async updateUserPreferencesFromFeedback(userId: string, recommendationId: number, status: string): Promise<void> {
    try {
      // Get the recommendation details
      const recommendation = await db
        .select()
        .from(challengeRecommendations)
        .where(eq(challengeRecommendations.id, recommendationId))
        .limit(1);

      if (recommendation.length === 0) return;

      const rec = recommendation[0];
      
      // Get the activity details
      const activity = await this.getActivity(rec.activityId);
      if (!activity) return;

      // Update preferences based on feedback
      const weightAdjustment = status === 'accepted' ? 1 : -1;

      // Update focus area preference
      await this.updateUserPreference(
        userId, 
        'challenge_category', 
        activity.focusArea, 
        Math.max(1, Math.min(5, 3 + weightAdjustment))
      );

      // Update difficulty preference
      const difficulty = this.getDifficultyFromActivity(activity);
      await this.updateUserPreference(
        userId, 
        'difficulty', 
        difficulty, 
        Math.max(1, Math.min(5, 3 + weightAdjustment))
      );

    } catch (error) {
      console.error('Error updating preferences from feedback:', error);
    }
  }

  private getDifficultyFromActivity(activity: Activity): string {
    const totalComplexity = activity.estimatedDuration * activity.totalMilestones;
    
    if (totalComplexity <= 21) return 'beginner';
    if (totalComplexity <= 60) return 'intermediate';
    return 'advanced';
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

  // Activity history tracking implementation
  async logActivityAction(
    userId: string, 
    actionType: string, 
    actionDescription: string, 
    activityId?: number, 
    userActivityId?: number, 
    metadata?: any
  ): Promise<ActivityHistory> {
    const historyData: InsertActivityHistory = {
      userId,
      activityId: activityId || null,
      userActivityId: userActivityId || null,
      actionType: actionType as any,
      actionDescription,
      metadata: metadata || null,
    };

    const [history] = await db.insert(activityHistory).values(historyData).returning();
    return history;
  }

  async getActivityHistory(userId: string, limit: number = 50): Promise<ActivityHistory[]> {
    return await db
      .select()
      .from(activityHistory)
      .where(eq(activityHistory.userId, userId))
      .orderBy(desc(activityHistory.timestamp))
      .limit(limit);
  }

  // Partnership communication implementations
  async sendPartnershipMessage(messageData: InsertPartnershipMessage): Promise<PartnershipMessage> {
    const [message] = await db
      .insert(partnershipMessages)
      .values(messageData)
      .returning();

    // Update partnership last interaction
    await db
      .update(partnerships)
      .set({ lastInteractionAt: new Date() })
      .where(eq(partnerships.id, messageData.partnershipId));

    return message;
  }

  async getPartnershipMessages(partnershipId: number, limit: number = 50): Promise<PartnershipMessage[]> {
    return await db
      .select()
      .from(partnershipMessages)
      .where(eq(partnershipMessages.partnershipId, partnershipId))
      .orderBy(desc(partnershipMessages.createdAt))
      .limit(limit);
  }

  async markMessageAsRead(messageId: number): Promise<PartnershipMessage | undefined> {
    const [message] = await db
      .update(partnershipMessages)
      .set({ 
        isRead: true, 
        readAt: new Date() 
      })
      .where(eq(partnershipMessages.id, messageId))
      .returning();

    return message;
  }

  async getUnreadMessageCount(userId: string): Promise<number> {
    const result = await db
      .select({ count: partnershipMessages.id })
      .from(partnershipMessages)
      .where(
        and(
          eq(partnershipMessages.receiverId, userId),
          eq(partnershipMessages.isRead, false)
        )
      );

    return result.length;
  }

  async getPartnershipConversation(userId: string, partnerId: string): Promise<PartnershipMessage[]> {
    return await db
      .select()
      .from(partnershipMessages)
      .where(
        or(
          and(
            eq(partnershipMessages.senderId, userId),
            eq(partnershipMessages.receiverId, partnerId)
          ),
          and(
            eq(partnershipMessages.senderId, partnerId),
            eq(partnershipMessages.receiverId, userId)
          )
        )
      )
      .orderBy(desc(partnershipMessages.createdAt))
      .limit(100);
  }

  async logPartnershipActivity(activityData: InsertPartnershipActivity): Promise<PartnershipActivity> {
    const [activity] = await db
      .insert(partnershipActivities)
      .values(activityData)
      .returning();

    return activity;
  }

  async getPartnershipActivities(partnershipId: number, limit: number = 20): Promise<PartnershipActivity[]> {
    return await db
      .select()
      .from(partnershipActivities)
      .where(eq(partnershipActivities.partnershipId, partnershipId))
      .orderBy(desc(partnershipActivities.createdAt))
      .limit(limit);
  }

  async createPartnershipReminder(reminderData: InsertPartnershipReminder): Promise<PartnershipReminder> {
    const [reminder] = await db
      .insert(partnershipReminders)
      .values(reminderData)
      .returning();

    return reminder;
  }

  async getActiveReminders(userId: string): Promise<PartnershipReminder[]> {
    return await db
      .select()
      .from(partnershipReminders)
      .where(
        and(
          eq(partnershipReminders.targetUserId, userId),
          eq(partnershipReminders.isActive, true)
        )
      )
      .orderBy(partnershipReminders.scheduledAt);
  }

  async markReminderAsSent(reminderId: number): Promise<PartnershipReminder | undefined> {
    const [reminder] = await db
      .update(partnershipReminders)
      .set({ 
        sentAt: new Date(),
        isActive: false
      })
      .where(eq(partnershipReminders.id, reminderId))
      .returning();

    return reminder;
  }

  async sendMotivationalNudge(partnershipId: number, targetUserId: string, message: string): Promise<PartnershipMessage> {
    // Get partnership to determine sender
    const partnership = await db
      .select()
      .from(partnerships)
      .where(eq(partnerships.id, partnershipId))
      .limit(1);

    if (partnership.length === 0) {
      throw new Error('Partnership not found');
    }

    const senderId = partnership[0].user1Id === targetUserId ? partnership[0].user2Id : partnership[0].user1Id;

    return await this.sendPartnershipMessage({
      partnershipId,
      senderId,
      receiverId: targetUserId,
      messageType: 'motivation',
      content: message,
      metadata: { type: 'nudge', automated: true }
    });
  }

  async shareProgress(partnershipId: number, senderId: string, progressData: any): Promise<PartnershipMessage> {
    // Get partnership to determine receiver
    const partnership = await db
      .select()
      .from(partnerships)
      .where(eq(partnerships.id, partnershipId))
      .limit(1);

    if (partnership.length === 0) {
      throw new Error('Partnership not found');
    }

    const receiverId = partnership[0].user1Id === senderId ? partnership[0].user2Id : partnership[0].user1Id;

    return await this.sendPartnershipMessage({
      partnershipId,
      senderId,
      receiverId,
      messageType: 'progress_share',
      content: `Shared progress update: ${progressData.milestones || 0} milestones completed`,
      metadata: progressData
    });
  }

  async celebrateMilestone(partnershipId: number, senderId: string, milestoneData: any): Promise<PartnershipMessage> {
    // Get partnership to determine receiver
    const partnership = await db
      .select()
      .from(partnerships)
      .where(eq(partnerships.id, partnershipId))
      .limit(1);

    if (partnership.length === 0) {
      throw new Error('Partnership not found');
    }

    const receiverId = partnership[0].user1Id === senderId ? partnership[0].user2Id : partnership[0].user1Id;

    return await this.sendPartnershipMessage({
      partnershipId,
      senderId,
      receiverId,
      messageType: 'milestone_celebration',
      content: `🎉 Just completed: ${milestoneData.title}! ${milestoneData.xpReward}XP earned`,
      metadata: milestoneData
    });
  }

  // XP Management operations
  async awardXP(userId: string, xpAmount: number, reason?: string): Promise<User | undefined> {
    const user = await this.getUser(userId);
    if (!user) return undefined;

    const newXP = (user.naliXP || 0) + xpAmount;
    const newLevel = this.calculateLevel(newXP);

    const [updatedUser] = await db.update(users)
      .set({ 
        naliXP: newXP, 
        level: newLevel,
        updatedAt: new Date() 
      })
      .where(eq(users.id, userId))
      .returning();

    // Log activity history for XP award
    if (reason) {
      await this.logActivityHistory({
        userId,
        activityType: 'xp_earned',
        activityId: null,
        activityTitle: reason,
        description: `Earned ${xpAmount} XP: ${reason}`,
        xpEarned: xpAmount,
        timestamp: new Date()
      });
    }

    return updatedUser || undefined;
  }

  async getUserTotalXP(userId: string): Promise<number> {
    const user = await this.getUser(userId);
    return user?.naliXP || 0;
  }

  private calculateLevel(xp: number): number {
    // Calculate level based on XP (100 XP per level)
    return Math.floor(xp / 100) + 1;
  }

  // Leaderboard operations
  async getAllUsers(): Promise<User[]> {
    return await db.select().from(users).orderBy(desc(users.naliXP));
  }

  async getUserMilestones(userId: string): Promise<Milestone[]> {
    // Get user activities and their milestones using JOIN instead of ANY
    const userMilestones = await db
      .select()
      .from(milestones)
      .innerJoin(userActivity, eq(milestones.userActivityId, userActivity.id))
      .where(eq(userActivity.userId, userId));

    return userMilestones.map(row => row.milestones);
  }

  // ==================== GROUP FUNCTIONALITY IMPLEMENTATION ====================

  // Telegram Group Operations
  async createTelegramGroup(groupData: InsertTelegramGroup): Promise<TelegramGroup> {
    const [group] = await db.insert(telegramGroups).values(groupData).returning();
    return group;
  }

  async getTelegramGroup(id: number): Promise<TelegramGroup | undefined> {
    const [group] = await db.select().from(telegramGroups).where(eq(telegramGroups.id, id));
    return group || undefined;
  }

  async getTelegramGroupByTelegramId(telegramGroupId: string): Promise<TelegramGroup | undefined> {
    const [group] = await db.select().from(telegramGroups).where(eq(telegramGroups.telegramGroupId, telegramGroupId));
    return group || undefined;
  }

  async updateTelegramGroup(id: number, updates: Partial<TelegramGroup>): Promise<TelegramGroup | undefined> {
    const [group] = await db.update(telegramGroups).set({ ...updates, updatedAt: new Date() }).where(eq(telegramGroups.id, id)).returning();
    return group || undefined;
  }

  async getActiveGroups(): Promise<TelegramGroup[]> {
    return await db.select().from(telegramGroups).where(eq(telegramGroups.isActive, true));
  }

  // Group Member Operations
  async addGroupMember(memberData: InsertGroupMember): Promise<GroupMember> {
    const [member] = await db.insert(groupMembers).values(memberData).returning();
    return member;
  }

  async getGroupMember(groupId: number, userId: string): Promise<GroupMember | undefined> {
    const [member] = await db.select().from(groupMembers).where(and(eq(groupMembers.groupId, groupId), eq(groupMembers.userId, userId)));
    return member || undefined;
  }

  async getGroupMembers(groupId: number): Promise<GroupMember[]> {
    return await db.select().from(groupMembers).where(and(eq(groupMembers.groupId, groupId), eq(groupMembers.isActive, true)));
  }

  async getUserGroups(userId: string): Promise<GroupMember[]> {
    return await db.select().from(groupMembers).where(and(eq(groupMembers.userId, userId), eq(groupMembers.isActive, true)));
  }

  async updateGroupMember(id: number, updates: Partial<GroupMember>): Promise<GroupMember | undefined> {
    const [member] = await db.update(groupMembers).set(updates).where(eq(groupMembers.id, id)).returning();
    return member || undefined;
  }

  async removeGroupMember(groupId: number, userId: string): Promise<boolean> {
    const result = await db.update(groupMembers).set({ isActive: false }).where(and(eq(groupMembers.groupId, groupId), eq(groupMembers.userId, userId)));
    return result.rowCount > 0;
  }

  // Group Challenge Operations
  async createGroupChallenge(challengeData: InsertGroupChallenge): Promise<GroupChallenge> {
    const [challenge] = await db.insert(groupChallenges).values(challengeData).returning();
    return challenge;
  }

  async getGroupChallenge(id: number): Promise<GroupChallenge | undefined> {
    const [challenge] = await db.select().from(groupChallenges).where(eq(groupChallenges.id, id));
    return challenge || undefined;
  }

  async getActiveGroupChallenge(groupId: number): Promise<GroupChallenge | undefined> {
    const [challenge] = await db.select().from(groupChallenges).where(and(eq(groupChallenges.groupId, groupId), eq(groupChallenges.isActive, true))).orderBy(desc(groupChallenges.createdAt));
    return challenge || undefined;
  }

  async getGroupChallenges(groupId: number): Promise<GroupChallenge[]> {
    return await db.select().from(groupChallenges).where(eq(groupChallenges.groupId, groupId)).orderBy(desc(groupChallenges.createdAt));
  }

  async updateGroupChallenge(id: number, updates: Partial<GroupChallenge>): Promise<GroupChallenge | undefined> {
    const [challenge] = await db.update(groupChallenges).set(updates).where(eq(groupChallenges.id, id)).returning();
    return challenge || undefined;
  }

  // Group Challenge Participation
  async joinGroupChallenge(participantData: InsertGroupChallengeParticipant): Promise<GroupChallengeParticipant> {
    const [participant] = await db.insert(groupChallengeParticipants).values(participantData).returning();
    return participant;
  }

  async getGroupChallengeParticipants(challengeId: number): Promise<GroupChallengeParticipant[]> {
    return await db.select().from(groupChallengeParticipants).where(eq(groupChallengeParticipants.challengeId, challengeId));
  }

  async updateChallengeProgress(challengeId: number, userId: string, progress: number): Promise<GroupChallengeParticipant | undefined> {
    const [participant] = await db.update(groupChallengeParticipants).set({ currentProgress: progress }).where(and(eq(groupChallengeParticipants.challengeId, challengeId), eq(groupChallengeParticipants.userId, userId))).returning();
    return participant || undefined;
  }

  async completeChallengeForUser(challengeId: number, userId: string): Promise<GroupChallengeParticipant | undefined> {
    const [participant] = await db.update(groupChallengeParticipants).set({ isCompleted: true, completedAt: new Date() }).where(and(eq(groupChallengeParticipants.challengeId, challengeId), eq(groupChallengeParticipants.userId, userId))).returning();
    return participant || undefined;
  }

  // Group Leaderboard Operations
  async updateGroupLeaderboard(groupId: number, userId: string, metricType: string, value: number): Promise<GroupLeaderboard> {
    // First try to update existing entry
    const [existing] = await db.select().from(groupLeaderboards).where(and(eq(groupLeaderboards.groupId, groupId), eq(groupLeaderboards.userId, userId)));
    
    if (existing) {
      const [updated] = await db.update(groupLeaderboards).set({ value, lastUpdated: new Date() }).where(eq(groupLeaderboards.id, existing.id)).returning();
      return updated;
    } else {
      const [created] = await db.insert(groupLeaderboards).values({ groupId, userId, metricType: metricType as "activities" | "milestones" | "xp" | "streaks", value }).returning();
      return created;
    }
  }

  async getGroupLeaderboard(groupId: number, metricType: string, limit: number = 10): Promise<GroupLeaderboard[]> {
    return await db
      .select()
      .from(groupLeaderboards)
      .where(eq(groupLeaderboards.groupId, groupId))
      .orderBy(desc(groupLeaderboards.value))
      .limit(limit);
  }

  async getUserGroupRank(groupId: number, userId: string, metricType: string): Promise<number> {
    const results = await db.select().from(groupLeaderboards).where(eq(groupLeaderboards.groupId, groupId)).orderBy(desc(groupLeaderboards.value));
    const userIndex = results.findIndex(r => r.userId === userId);
    return userIndex >= 0 ? userIndex + 1 : 0;
  }

  // Group Milestone and Celebration Operations
  async createGroupMilestone(milestoneData: InsertGroupMilestone): Promise<GroupMilestone> {
    const [milestone] = await db.insert(groupMilestones).values(milestoneData).returning();
    return milestone;
  }

  async getGroupMilestones(groupId: number, limit: number = 50): Promise<GroupMilestone[]> {
    return await db.select().from(groupMilestones).where(eq(groupMilestones.groupId, groupId)).orderBy(desc(groupMilestones.timestamp)).limit(limit);
  }

  async getUserGroupMilestones(groupId: number, userId: string): Promise<GroupMilestone[]> {
    return await db.select().from(groupMilestones).where(and(eq(groupMilestones.groupId, groupId), eq(groupMilestones.userId, userId))).orderBy(desc(groupMilestones.timestamp));
  }

  // Group Notification Operations
  async createGroupNotification(notificationData: InsertGroupNotification): Promise<GroupNotification> {
    const [notification] = await db.insert(groupNotifications).values(notificationData).returning();
    return notification;
  }

  async getGroupNotifications(groupId: number, limit: number = 50): Promise<GroupNotification[]> {
    return await db.select().from(groupNotifications).where(eq(groupNotifications.groupId, groupId)).orderBy(desc(groupNotifications.createdAt)).limit(limit);
  }

  async getUserGroupNotifications(groupId: number, userId: string): Promise<GroupNotification[]> {
    return await db.select().from(groupNotifications).where(and(eq(groupNotifications.groupId, groupId), eq(groupNotifications.targetUserId, userId))).orderBy(desc(groupNotifications.createdAt));
  }

  async markGroupNotificationAsRead(id: number): Promise<GroupNotification | undefined> {
    const [notification] = await db.update(groupNotifications).set({ isRead: true }).where(eq(groupNotifications.id, id)).returning();
    return notification || undefined;
  }

  // Helper methods for group functionality
  async getRecentCompletedMilestones(userId: string, limit: number): Promise<Milestone[]> {
    // Get completed milestones through user activity completions - simplified version
    const completedMilestones = await db
      .select()
      .from(milestones)
      .innerJoin(userActivity, eq(milestones.userActivityId, userActivity.id))
      .where(and(eq(userActivity.userId, userId), eq(userActivity.status, 'completed')))
      .orderBy(desc(milestones.completedAt))
      .limit(limit);
    
    return completedMilestones.map(row => row.milestones);
  }

  async getRecentAchievements(userId: string, limit: number): Promise<Achievement[]> {
    const userAchievementsWithDetails = await db
      .select()
      .from(achievements)
      .innerJoin(userAchievements, eq(achievements.id, userAchievements.achievementId))
      .where(eq(userAchievements.userId, userId))
      .orderBy(desc(userAchievements.earnedAt))
      .limit(limit);
    
    return userAchievementsWithDetails.map(row => row.achievements);
  }

  async createUser(userData: any): Promise<User> {
    const [user] = await db.insert(users).values(userData).returning();
    return user;
  }

  // Group XP Tracking Methods
  async createUserGroupContribution(contribution: InsertUserGroupContribution): Promise<UserGroupContribution> {
    const [created] = await db.insert(userGroupContributions).values(contribution).returning();
    
    // Update user group stats
    await this.updateUserGroupStats(contribution.userId, contribution.groupId, {
      xpEarned: contribution.xpEarned || 0,
      contributionType: contribution.contributionType
    });
    
    return created;
  }

  async getUserGroupContributions(userId: string, groupId?: number): Promise<UserGroupContribution[]> {
    if (groupId) {
      return await db.select().from(userGroupContributions)
        .where(and(eq(userGroupContributions.userId, userId), eq(userGroupContributions.groupId, groupId)))
        .orderBy(desc(userGroupContributions.timestamp));
    }
    
    return await db.select().from(userGroupContributions)
      .where(eq(userGroupContributions.userId, userId))
      .orderBy(desc(userGroupContributions.timestamp));
  }

  async getUserGroupStats(userId: string): Promise<UserGroupStats[]> {
    return await db.select().from(userGroupStats)
      .where(eq(userGroupStats.userId, userId))
      .orderBy(desc(userGroupStats.totalXpEarned));
  }

  async updateUserGroupStats(userId: string, groupId: number, contributionData: { xpEarned: number, contributionType: string }): Promise<void> {
    const [existingStats] = await db.select().from(userGroupStats)
      .where(and(eq(userGroupStats.userId, userId), eq(userGroupStats.groupId, groupId)));
    
    if (existingStats) {
      // Update existing stats
      await db.update(userGroupStats)
        .set({
          totalXpEarned: existingStats.totalXpEarned + contributionData.xpEarned,
          totalContributions: existingStats.totalContributions + 1,
          lastContributionAt: new Date(),
          updatedAt: new Date(),
          contributionLevel: this.calculateContributionLevel(existingStats.totalContributions + 1)
        })
        .where(and(eq(userGroupStats.userId, userId), eq(userGroupStats.groupId, groupId)));
    } else {
      // Create new stats record
      await db.insert(userGroupStats).values({
        userId,
        groupId,
        totalXpEarned: contributionData.xpEarned,
        totalContributions: 1,
        rank: null,
        contributionLevel: 'newcomer',
        lastContributionAt: new Date(),
        updatedAt: new Date()
      });
    }
  }

  async getGroupContributionsLeaderboard(groupId: number, limit: number = 10): Promise<any[]> {
    const leaderboard = await db.select({
      userId: userGroupStats.userId,
      totalXpEarned: userGroupStats.totalXpEarned,
      totalContributions: userGroupStats.totalContributions,
      contributionLevel: userGroupStats.contributionLevel,
      lastContributionAt: userGroupStats.lastContributionAt,
      userName: users.firstName,
      userLastName: users.lastName,
      userUsername: users.username
    })
    .from(userGroupStats)
    .innerJoin(users, eq(userGroupStats.userId, users.id))
    .where(eq(userGroupStats.groupId, groupId))
    .orderBy(desc(userGroupStats.totalXpEarned))
    .limit(limit);
    
    return leaderboard;
  }

  async getUserGroupContributionSummary(userId: string): Promise<{ totalGroups: number, totalXP: number, totalContributions: number }> {
    const stats = await db.select({
      totalGroups: sql<number>`COUNT(*)`,
      totalXP: sql<number>`SUM(${userGroupStats.totalXpEarned})`,
      totalContributions: sql<number>`SUM(${userGroupStats.totalContributions})`
    })
    .from(userGroupStats)
    .where(eq(userGroupStats.userId, userId));
    
    const result = stats[0];
    return {
      totalGroups: result?.totalGroups || 0,
      totalXP: result?.totalXP || 0,
      totalContributions: result?.totalContributions || 0
    };
  }

  private calculateContributionLevel(totalContributions: number): 'newcomer' | 'contributor' | 'active' | 'champion' | 'legend' {
    if (totalContributions >= 100) return 'legend';
    if (totalContributions >= 50) return 'champion';
    if (totalContributions >= 20) return 'active';
    if (totalContributions >= 5) return 'contributor';
    return 'newcomer';
  }

  // XP System Operations
  async createXPAction(xpAction: any): Promise<any> {
    // For now, just log the XP action - in a full implementation, this would save to a database table
    console.log('XP Action created:', xpAction);
    return xpAction;
  }

  async trackUserAction(actionData: any): Promise<any> {
    // For now, just log the action - in a full implementation, this would save to a database table
    console.log('User action tracked:', actionData);
    return actionData;
  }

  async getUserDailyXPActions(userId: string, date: Date): Promise<Record<string, number>> {
    // For now, return empty object - in a full implementation, this would query a database table
    // This would count how many times each action was performed by the user today
    return {};
  }
}

export const storage = new DatabaseStorage();