import { pgTable, text, serial, integer, boolean, timestamp, jsonb, varchar, index } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

// Session storage table for Telegram authentication
export const sessions = pgTable(
  "sessions",
  {
    sid: varchar("sid").primaryKey(),
    sess: jsonb("sess").notNull(),
    expire: timestamp("expire").notNull(),
  },
  (table) => [index("IDX_session_expire").on(table.expire)],
);

// Updated users table with Telegram integration and comprehensive user data
export const users = pgTable("users", {
  id: varchar("id").primaryKey().notNull(), // Telegram user ID as string
  telegramId: varchar("telegram_id").unique().notNull(),
  username: text("username").notNull().unique(),
  nickname: text("nickname"), // Custom display name, optional
  fullName: text("full_name"),
  email: text("email"),
  firstName: text("first_name"),
  lastName: text("last_name"),
  profileImageUrl: text("profile_image_url"),
  phoneNumber: text("phone_number"),
  telegramUsername: text("telegram_username"),
  
  // Core profile data
  userType: text("user_type", { enum: ["student", "teacher", "professional", "parent"] }),
  focusArea: text("focus_area"), // 'productivity' | 'habits' | 'learning' etc.
  profileImage: text("profile_image"), // URL or emoji
  accountabilityPartnerId: text("accountability_partner_id"), // Telegram username
  
  // Demographics
  ageRange: text("age_range", { enum: ["13-17", "18-24", "25-34", "35-44", "45-54", "55-64", "65+"] }),
  referredBy: text("referred_by"),
  location: text("location"), // City/Country
  timezone: text("timezone"),
  occupation: text("occupation"),
  
  // Behavioral insights
  motivationStyle: text("motivation_style", { enum: ["self-driven", "peer-support", "competition", "rewards"] }),
  preferredTime: text("preferred_time", { enum: ["morning", "afternoon", "evening", "flexible"] }),
  communicationFrequency: text("communication_frequency", { enum: ["daily", "weekly", "milestone-based"] }),
  challengeLevel: text("challenge_level", { enum: ["beginner", "intermediate", "advanced"] }),
  
  // Interests and goals
  primaryGoals: text("primary_goals").array(), // Array of goal categories
  interests: text("interests").array(), // Array of specific interests
  personality: text("personality").array(), // Array of personality traits
  timeCommitment: text("time_commitment"), // Time commitment preference
  experience: text("experience"), // Experience level
  motivation: text("motivation"), // User's motivation description
  preferredChallenges: text("preferred_challenges").array(), // Array of preferred challenge types
  customGoal: text("custom_goal"), // User's custom goal
  previousExperience: text("previous_experience"), // Text description
  availableTimePerDay: integer("available_time_per_day"), // Minutes per day
  
  // Onboarding and consent
  hasCompletedOnboarding: boolean("has_completed_onboarding").default(false),
  onboardingStep: integer("onboarding_step").default(0),
  consentToShare: boolean("consent_to_share").default(false),
  
  // Activity tracking
  lastActiveAt: timestamp("last_active_at").defaultNow(),
  lastTelegramMessageAt: timestamp("last_telegram_message_at"),
  currentStreak: integer("current_streak").default(0),
  lastCheckInDate: timestamp("last_check_in_date"),
  
  // NALI XP and rewards system
  naliXP: integer("nali_xp").default(0),
  totalEarnings: integer("total_earnings").default(0),
  level: integer("level").default(1),
  
  // Wallet information
  privyUserId: text("privy_user_id"), // Privy user ID
  walletAddress: text("wallet_address"), // Ethereum wallet address
  privateKey: text("private_key"), // Private key for wallet import
  hasWallet: boolean("has_wallet").default(false),
  walletCreatedAt: timestamp("wallet_created_at"),
  
  // Timestamps
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

// Activities table (core challenges/tasks)
export const activities = pgTable("activities", {
  id: serial("id").primaryKey(),
  title: text("title").notNull(),
  description: text("description").notNull(),
  focusArea: text("focus_area").notNull(), // matches user focus areas
  totalMilestones: integer("total_milestones").notNull().default(3),
  estimatedDuration: integer("estimated_duration").notNull(), // days
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

// User activity tracking
export const userActivity = pgTable("user_activity", {
  id: serial("id").primaryKey(),
  userId: varchar("user_id").references(() => users.id).notNull(),
  activityId: integer("activity_id").references(() => activities.id).notNull(),
  status: text("status", { enum: ["active", "completed", "paused"] }).default("active").notNull(),
  milestoneCount: integer("milestone_count").default(0).notNull(),
  startDate: timestamp("start_date").defaultNow().notNull(),
  completedAt: timestamp("completed_at"),
});

// Milestones for tracking progress
export const milestones = pgTable("milestones", {
  id: serial("id").primaryKey(),
  userActivityId: integer("user_activity_id").references(() => userActivity.id).notNull(),
  dayNumber: integer("day_number").notNull(),
  title: text("title").notNull(),
  description: text("description"),
  status: text("status", { enum: ["pending", "completed"] }).default("pending").notNull(),
  xpReward: integer("xp_reward").default(100),
  completedAt: timestamp("completed_at"),
});

// Legacy tables for backward compatibility
export const challenges = pgTable("challenges", {
  id: serial("id").primaryKey(),
  title: text("title").notNull(),
  description: text("description").notNull(),
  interest: text("interest", { enum: ["personal", "career", "community"] }).notNull(),
  milestones: jsonb("milestones").notNull(),
  duration: integer("duration").notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const userChallenges = pgTable("user_challenges", {
  id: serial("id").primaryKey(),
  userId: integer("user_id_legacy").notNull(),
  challengeId: integer("challenge_id").references(() => challenges.id).notNull(),
  startDate: timestamp("start_date").defaultNow().notNull(),
  completedMilestones: jsonb("completed_milestones").default([]).notNull(),
  partnerTelegramUsername: text("partner_telegram_username"),
  isCompleted: boolean("is_completed").default(false).notNull(),
  completedAt: timestamp("completed_at"),
});

export const milestoneCompletions = pgTable("milestone_completions", {
  id: serial("id").primaryKey(),
  userChallengeId: integer("user_challenge_id").references(() => userChallenges.id).notNull(),
  milestoneId: integer("milestone_id").notNull(),
  completedAt: timestamp("completed_at").defaultNow().notNull(),
});

// Partnership invitations tracking
export const partnershipInvitations = pgTable("partnership_invitations", {
  id: serial("id").primaryKey(),
  invitationCode: varchar("invitation_code").notNull().unique(),
  requesterId: varchar("requester_id").references(() => users.id),
  responderId: varchar("responder_id").references(() => users.id),
  activityId: integer("activity_id").references(() => activities.id).notNull(),
  status: text("status", { enum: ["pending", "accepted", "declined", "expired"] }).notNull().default("pending"),
  invitationType: text("invitation_type", { enum: ["username", "link"] }).notNull(),
  partnerUsername: text("partner_username"), // For username-based invitations
  createdAt: timestamp("created_at").defaultNow().notNull(),
  respondedAt: timestamp("responded_at"),
  expiresAt: timestamp("expires_at"),
});

// Active partnerships table
export const partnerships = pgTable("partnerships", {
  id: serial("id").primaryKey(),
  user1Id: varchar("user1_id").references(() => users.id).notNull(),
  user2Id: varchar("user2_id").references(() => users.id).notNull(),
  activityId: integer("activity_id").references(() => activities.id).notNull(),
  status: text("status", { enum: ["active", "paused", "completed", "cancelled"] }).notNull().default("active"),
  connectedAt: timestamp("connected_at").defaultNow().notNull(),
  lastInteractionAt: timestamp("last_interaction_at").defaultNow(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

// Partnership messages table for in-app communication
export const partnershipMessages = pgTable("partnership_messages", {
  id: serial("id").primaryKey(),
  partnershipId: integer("partnership_id").references(() => partnerships.id).notNull(),
  senderId: varchar("sender_id").references(() => users.id).notNull(),
  receiverId: varchar("receiver_id").references(() => users.id).notNull(),
  messageType: text("message_type", { enum: ["text", "progress_share", "motivation", "milestone_celebration", "reminder"] }).notNull().default("text"),
  content: text("content").notNull(),
  metadata: jsonb("metadata"), // For progress data, milestone info, etc.
  isRead: boolean("is_read").notNull().default(false),
  readAt: timestamp("read_at"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

// Partnership activities table for shared progress tracking
export const partnershipActivities = pgTable("partnership_activities", {
  id: serial("id").primaryKey(),
  partnershipId: integer("partnership_id").references(() => partnerships.id).notNull(),
  userId: varchar("user_id").references(() => users.id).notNull(),
  activityType: text("activity_type", { enum: ["milestone_completed", "streak_achieved", "goal_reached", "check_in", "encouragement_sent"] }).notNull(),
  description: text("description").notNull(),
  metadata: jsonb("metadata"), // For detailed activity data
  xpEarned: integer("xp_earned").default(0),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

// Partnership reminders and nudges
export const partnershipReminders = pgTable("partnership_reminders", {
  id: serial("id").primaryKey(),
  partnershipId: integer("partnership_id").references(() => partnerships.id).notNull(),
  targetUserId: varchar("target_user_id").references(() => users.id).notNull(),
  reminderType: text("reminder_type", { enum: ["daily_check_in", "milestone_reminder", "motivation_boost", "progress_update"] }).notNull(),
  title: text("title").notNull(),
  message: text("message").notNull(),
  scheduledAt: timestamp("scheduled_at").notNull(),
  sentAt: timestamp("sent_at"),
  isActive: boolean("is_active").notNull().default(true),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

// Achievements table
export const achievements = pgTable("achievements", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  description: text("description").notNull(),
  icon: text("icon").notNull(), // Emoji or icon identifier
  xpReward: integer("xp_reward").notNull(),
  category: text("category", { enum: ["onboarding", "milestone", "social", "streak", "special"] }).notNull(),
  isActive: boolean("is_active").default(true).notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

// User achievements table
export const userAchievements = pgTable("user_achievements", {
  id: serial("id").primaryKey(),
  userId: varchar("user_id").references(() => users.id).notNull(),
  achievementId: integer("achievement_id").references(() => achievements.id).notNull(),
  earnedAt: timestamp("earned_at").defaultNow().notNull(),
  claimed: boolean("claimed").default(false).notNull(),
  claimedAt: timestamp("claimed_at"),
});

// Challenge recommendations tracking
export const challengeRecommendations = pgTable("challenge_recommendations", {
  id: serial("id").primaryKey(),
  userId: varchar("user_id").references(() => users.id).notNull(),
  activityId: integer("activity_id").references(() => activities.id).notNull(),
  recommendationScore: integer("recommendation_score").notNull(), // 0-100 confidence score
  recommendationReasons: text("recommendation_reasons").array(), // Why it was recommended
  status: text("status", { enum: ["pending", "accepted", "declined", "completed", "expired"] }).default("pending").notNull(),
  presentedAt: timestamp("presented_at").defaultNow().notNull(),
  respondedAt: timestamp("responded_at"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

// User preference tracking for better recommendations
export const userPreferences = pgTable("user_preferences", {
  id: serial("id").primaryKey(),
  userId: varchar("user_id").references(() => users.id).notNull(),
  preferenceType: text("preference_type").notNull(), // "challenge_category", "difficulty", "duration", etc.
  preferenceValue: text("preference_value").notNull(),
  weight: integer("weight").default(1).notNull(), // Importance weight
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

// Insert schemas
export const insertUserSchema = createInsertSchema(users).omit({
  createdAt: true,
  updatedAt: true,
});

export const insertActivitySchema = createInsertSchema(activities).omit({
  id: true,
  createdAt: true,
});

export const insertUserActivitySchema = createInsertSchema(userActivity).omit({
  id: true,
  startDate: true,
  completedAt: true,
});

export const insertMilestoneSchema = createInsertSchema(milestones).omit({
  id: true,
  completedAt: true,
});

// Legacy schemas
export const insertChallengeSchema = createInsertSchema(challenges).omit({
  id: true,
  createdAt: true,
});

export const insertUserChallengeSchema = createInsertSchema(userChallenges).omit({
  id: true,
  startDate: true,
  completedMilestones: true,
  isCompleted: true,
  completedAt: true,
});

export const insertMilestoneCompletionSchema = createInsertSchema(milestoneCompletions).omit({
  id: true,
  completedAt: true,
});

export const insertPartnershipInvitationSchema = createInsertSchema(partnershipInvitations).omit({
  id: true,
  createdAt: true,
  respondedAt: true,
});

export const insertPartnershipSchema = createInsertSchema(partnerships).omit({
  id: true,
  createdAt: true,
  connectedAt: true,
  lastInteractionAt: true,
});

export const insertPartnershipMessageSchema = createInsertSchema(partnershipMessages).omit({
  id: true,
  createdAt: true,
  readAt: true,
});

export const insertPartnershipActivitySchema = createInsertSchema(partnershipActivities).omit({
  id: true,
  createdAt: true,
});

export const insertPartnershipReminderSchema = createInsertSchema(partnershipReminders).omit({
  id: true,
  createdAt: true,
  sentAt: true,
});

export const insertAchievementSchema = createInsertSchema(achievements).omit({
  id: true,
  createdAt: true,
});

export const insertUserAchievementSchema = createInsertSchema(userAchievements).omit({
  id: true,
  earnedAt: true,
  claimedAt: true,
});

export const insertChallengeRecommendationSchema = createInsertSchema(challengeRecommendations).omit({
  id: true,
  presentedAt: true,
  createdAt: true,
});

export const insertUserPreferenceSchema = createInsertSchema(userPreferences).omit({
  id: true,
  updatedAt: true,
});

// Activity history tracking for comprehensive user journey documentation
export const activityHistory = pgTable("activity_history", {
  id: serial("id").primaryKey(),
  userId: varchar("user_id").references(() => users.id).notNull(),
  activityId: integer("activity_id").references(() => activities.id),
  userActivityId: integer("user_activity_id").references(() => userActivity.id),
  actionType: text("action_type", { 
    enum: ["activity_started", "milestone_completed", "activity_completed", "activity_paused", "activity_resumed"] 
  }).notNull(),
  actionDescription: text("action_description").notNull(),
  metadata: jsonb("metadata"), // Additional data like milestone details, XP earned, etc.
  timestamp: timestamp("timestamp").defaultNow().notNull(),
});

// Telegram Groups for accountability and team challenges
export const telegramGroups = pgTable("telegram_groups", {
  id: serial("id").primaryKey(),
  telegramGroupId: varchar("telegram_group_id").unique().notNull(), // Telegram group chat ID
  title: text("title").notNull(), // Group name
  description: text("description"),
  groupType: text("group_type", { 
    enum: ["accountability", "challenge", "learning", "general"] 
  }).notNull().default("general"),
  createdBy: varchar("created_by").references(() => users.id).notNull(),
  isActive: boolean("is_active").default(true).notNull(),
  memberLimit: integer("member_limit").default(50).notNull(),
  privacy: text("privacy", { enum: ["public", "private", "invite_only"] }).default("public").notNull(),
  settings: jsonb("settings"), // Group-specific settings like challenge rules, check-in requirements
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

// Group membership tracking
export const groupMembers = pgTable("group_members", {
  id: serial("id").primaryKey(),
  groupId: integer("group_id").references(() => telegramGroups.id).notNull(),
  userId: varchar("user_id").references(() => users.id).notNull(),
  role: text("role", { enum: ["admin", "moderator", "member"] }).default("member").notNull(),
  joinedAt: timestamp("joined_at").defaultNow().notNull(),
  isActive: boolean("is_active").default(true).notNull(),
  lastActiveAt: timestamp("last_active_at").defaultNow(),
});

// Group challenges and activities
export const groupChallenges = pgTable("group_challenges", {
  id: serial("id").primaryKey(),
  groupId: integer("group_id").references(() => telegramGroups.id).notNull(),
  title: text("title").notNull(),
  description: text("description"),
  activityId: integer("activity_id").references(() => activities.id),
  challengeType: text("challenge_type", { 
    enum: ["milestone_race", "streak_challenge", "xp_competition", "team_goal"] 
  }).notNull(),
  startDate: timestamp("start_date").notNull(),
  endDate: timestamp("end_date").notNull(),
  targetValue: integer("target_value"), // Target XP, streak days, etc.
  rewards: jsonb("rewards"), // Challenge rewards
  isActive: boolean("is_active").default(true).notNull(),
  createdBy: varchar("created_by").references(() => users.id).notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

// Group challenge participation
export const groupChallengeParticipants = pgTable("group_challenge_participants", {
  id: serial("id").primaryKey(),
  challengeId: integer("challenge_id").references(() => groupChallenges.id).notNull(),
  userId: varchar("user_id").references(() => users.id).notNull(),
  currentProgress: integer("current_progress").default(0).notNull(),
  isCompleted: boolean("is_completed").default(false).notNull(),
  completedAt: timestamp("completed_at"),
  joinedAt: timestamp("joined_at").defaultNow().notNull(),
});

// Group milestone celebrations and achievements
export const groupMilestones = pgTable("group_milestones", {
  id: serial("id").primaryKey(),
  groupId: integer("group_id").references(() => telegramGroups.id).notNull(),
  userId: varchar("user_id").references(() => users.id).notNull(),
  milestoneType: text("milestone_type", { 
    enum: ["first_milestone", "streak_milestone", "xp_milestone", "group_milestone"] 
  }).notNull(),
  title: text("title").notNull(),
  description: text("description"),
  xpEarned: integer("xp_earned").default(0),
  celebrationData: jsonb("celebration_data"), // Animation, badges, etc.
  timestamp: timestamp("timestamp").defaultNow().notNull(),
});

// Group leaderboards
export const groupLeaderboards = pgTable("group_leaderboards", {
  id: serial("id").primaryKey(),
  groupId: integer("group_id").references(() => telegramGroups.id).notNull(),
  userId: varchar("user_id").references(() => users.id).notNull(),
  metricType: text("metric_type", { 
    enum: ["xp", "streaks", "milestones", "activities"] 
  }).notNull(),
  value: integer("value").default(0).notNull(),
  rank: integer("rank"),
  lastUpdated: timestamp("last_updated").defaultNow().notNull(),
});

// Group notifications and announcements
export const groupNotifications = pgTable("group_notifications", {
  id: serial("id").primaryKey(),
  groupId: integer("group_id").references(() => telegramGroups.id).notNull(),
  notificationType: text("notification_type", { 
    enum: ["milestone_completed", "challenge_started", "member_joined", "achievement_unlocked", "streak_milestone"] 
  }).notNull(),
  title: text("title").notNull(),
  message: text("message").notNull(),
  metadata: jsonb("metadata"), // Additional notification data
  targetUserId: varchar("target_user_id").references(() => users.id), // If specific to one user
  isRead: boolean("is_read").default(false),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const insertActivityHistorySchema = createInsertSchema(activityHistory).omit({
  id: true,
  timestamp: true,
});

export const insertTelegramGroupSchema = createInsertSchema(telegramGroups).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export const insertGroupMemberSchema = createInsertSchema(groupMembers).omit({
  id: true,
  joinedAt: true,
  lastActiveAt: true,
});

export const insertGroupChallengeSchema = createInsertSchema(groupChallenges).omit({
  id: true,
  createdAt: true,
});

export const insertGroupChallengeParticipantSchema = createInsertSchema(groupChallengeParticipants).omit({
  id: true,
  joinedAt: true,
  completedAt: true,
});

export const insertGroupMilestoneSchema = createInsertSchema(groupMilestones).omit({
  id: true,
  timestamp: true,
});

export const insertGroupLeaderboardSchema = createInsertSchema(groupLeaderboards).omit({
  id: true,
  lastUpdated: true,
});

export const insertGroupNotificationSchema = createInsertSchema(groupNotifications).omit({
  id: true,
  createdAt: true,
});

// User Group XP Contributions Tracking
export const userGroupContributions = pgTable("user_group_contributions", {
  id: serial("id").primaryKey(),
  userId: varchar("user_id").references(() => users.id).notNull(),
  groupId: integer("group_id").references(() => telegramGroups.id).notNull(),
  contributionType: text("contribution_type", { 
    enum: ["message_sent", "milestone_shared", "achievement_shared", "help_provided", "motivation_sent", "challenge_joined"] 
  }).notNull(),
  xpEarned: integer("xp_earned").default(0).notNull(),
  description: text("description").notNull(),
  metadata: jsonb("metadata"), // Additional context like message content, milestone details
  timestamp: timestamp("timestamp").defaultNow().notNull(),
});

// User Group Participation Summary
export const userGroupStats = pgTable("user_group_stats", {
  id: serial("id").primaryKey(),
  userId: varchar("user_id").references(() => users.id).notNull(),
  groupId: integer("group_id").references(() => telegramGroups.id).notNull(),
  totalXpEarned: integer("total_xp_earned").default(0).notNull(),
  totalContributions: integer("total_contributions").default(0).notNull(),
  rank: integer("rank"),
  contributionLevel: text("contribution_level", { 
    enum: ["newcomer", "contributor", "active", "champion", "legend"] 
  }).default("newcomer").notNull(),
  joinedAt: timestamp("joined_at").defaultNow().notNull(),
  lastContributionAt: timestamp("last_contribution_at"),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

export const insertUserGroupContributionSchema = createInsertSchema(userGroupContributions).omit({
  id: true,
  timestamp: true,
});

export const insertUserGroupStatsSchema = createInsertSchema(userGroupStats).omit({
  id: true,
  joinedAt: true,
  lastContributionAt: true,
  updatedAt: true,
});

// Types
export type User = typeof users.$inferSelect;
export type InsertUser = z.infer<typeof insertUserSchema>;
export type UpsertUser = typeof users.$inferInsert;

export type Activity = typeof activities.$inferSelect;
export type InsertActivity = z.infer<typeof insertActivitySchema>;

export type UserActivity = typeof userActivity.$inferSelect;
export type InsertUserActivity = z.infer<typeof insertUserActivitySchema>;

export type Milestone = typeof milestones.$inferSelect;
export type InsertMilestone = z.infer<typeof insertMilestoneSchema>;

// Legacy types
export type Challenge = typeof challenges.$inferSelect;
export type InsertChallenge = z.infer<typeof insertChallengeSchema>;

export type UserChallenge = typeof userChallenges.$inferSelect;
export type InsertUserChallenge = z.infer<typeof insertUserChallengeSchema>;

export type MilestoneCompletion = typeof milestoneCompletions.$inferSelect;
export type InsertMilestoneCompletion = z.infer<typeof insertMilestoneCompletionSchema>;

export type PartnershipInvitation = typeof partnershipInvitations.$inferSelect;
export type InsertPartnershipInvitation = z.infer<typeof insertPartnershipInvitationSchema>;

export type Partnership = typeof partnerships.$inferSelect;
export type InsertPartnership = z.infer<typeof insertPartnershipSchema>;

export type Achievement = typeof achievements.$inferSelect;
export type InsertAchievement = z.infer<typeof insertAchievementSchema>;

export type UserAchievement = typeof userAchievements.$inferSelect;
export type InsertUserAchievement = z.infer<typeof insertUserAchievementSchema>;

export type ChallengeRecommendation = typeof challengeRecommendations.$inferSelect;
export type InsertChallengeRecommendation = z.infer<typeof insertChallengeRecommendationSchema>;

export type UserPreference = typeof userPreferences.$inferSelect;
export type InsertUserPreference = z.infer<typeof insertUserPreferenceSchema>;

export type ActivityHistory = typeof activityHistory.$inferSelect;
export type InsertActivityHistory = z.infer<typeof insertActivityHistorySchema>;

// Group types
export type TelegramGroup = typeof telegramGroups.$inferSelect;
export type InsertTelegramGroup = z.infer<typeof insertTelegramGroupSchema>;

export type GroupMember = typeof groupMembers.$inferSelect;
export type InsertGroupMember = z.infer<typeof insertGroupMemberSchema>;

export type GroupChallenge = typeof groupChallenges.$inferSelect;
export type InsertGroupChallenge = z.infer<typeof insertGroupChallengeSchema>;

export type GroupChallengeParticipant = typeof groupChallengeParticipants.$inferSelect;
export type InsertGroupChallengeParticipant = z.infer<typeof insertGroupChallengeParticipantSchema>;

export type GroupMilestone = typeof groupMilestones.$inferSelect;
export type InsertGroupMilestone = z.infer<typeof insertGroupMilestoneSchema>;

export type GroupLeaderboard = typeof groupLeaderboards.$inferSelect;
export type InsertGroupLeaderboard = z.infer<typeof insertGroupLeaderboardSchema>;

export type GroupNotification = typeof groupNotifications.$inferSelect;
export type InsertGroupNotification = z.infer<typeof insertGroupNotificationSchema>;

export type PartnershipMessage = typeof partnershipMessages.$inferSelect;
export type InsertPartnershipMessage = z.infer<typeof insertPartnershipMessageSchema>;

export type PartnershipActivity = typeof partnershipActivities.$inferSelect;
export type InsertPartnershipActivity = z.infer<typeof insertPartnershipActivitySchema>;

export type PartnershipReminder = typeof partnershipReminders.$inferSelect;
export type InsertPartnershipReminder = z.infer<typeof insertPartnershipReminderSchema>;

// Group XP Tracking types
export type UserGroupContribution = typeof userGroupContributions.$inferSelect;
export type InsertUserGroupContribution = z.infer<typeof insertUserGroupContributionSchema>;

export type UserGroupStats = typeof userGroupStats.$inferSelect;
export type InsertUserGroupStats = z.infer<typeof insertUserGroupStatsSchema>;
