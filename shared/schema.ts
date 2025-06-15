import { pgTable, text, serial, integer, boolean, timestamp, jsonb } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

export const users = pgTable("users", {
  id: serial("id").primaryKey(),
  fullName: text("full_name").notNull(),
  username: text("username").notNull().unique(),
  solanaWallet: text("solana_wallet").notNull(),
  city: text("city").notNull(),
  country: text("country").notNull(),
  telegramUsername: text("telegram_username").notNull(),
  userType: text("user_type", { enum: ["student", "professional"] }).notNull(),
  interest: text("interest", { enum: ["personal", "career", "community"] }).notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const challenges = pgTable("challenges", {
  id: serial("id").primaryKey(),
  title: text("title").notNull(),
  description: text("description").notNull(),
  interest: text("interest", { enum: ["personal", "career", "community"] }).notNull(),
  milestones: jsonb("milestones").notNull(), // Array of milestone objects
  duration: integer("duration").notNull(), // Duration in days
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const userChallenges = pgTable("user_challenges", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").references(() => users.id).notNull(),
  challengeId: integer("challenge_id").references(() => challenges.id).notNull(),
  startDate: timestamp("start_date").defaultNow().notNull(),
  completedMilestones: jsonb("completed_milestones").default([]).notNull(), // Array of completed milestone IDs
  partnerTelegramUsername: text("partner_telegram_username"),
  isCompleted: boolean("is_completed").default(false).notNull(),
  completedAt: timestamp("completed_at"),
});

export const milestones = pgTable("milestones", {
  id: serial("id").primaryKey(),
  challengeId: integer("challenge_id").references(() => challenges.id).notNull(),
  title: text("title").notNull(),
  description: text("description").notNull(),
  dayOffset: integer("day_offset").notNull(), // Day relative to challenge start
  order: integer("order").notNull(),
});

export const milestoneCompletions = pgTable("milestone_completions", {
  id: serial("id").primaryKey(),
  userChallengeId: integer("user_challenge_id").references(() => userChallenges.id).notNull(),
  milestoneId: integer("milestone_id").references(() => milestones.id).notNull(),
  completedAt: timestamp("completed_at").defaultNow().notNull(),
});

// Insert schemas
export const insertUserSchema = createInsertSchema(users).omit({
  id: true,
  createdAt: true,
});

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

export const insertMilestoneSchema = createInsertSchema(milestones).omit({
  id: true,
});

export const insertMilestoneCompletionSchema = createInsertSchema(milestoneCompletions).omit({
  id: true,
  completedAt: true,
});

// Types
export type User = typeof users.$inferSelect;
export type InsertUser = z.infer<typeof insertUserSchema>;

export type Challenge = typeof challenges.$inferSelect;
export type InsertChallenge = z.infer<typeof insertChallengeSchema>;

export type UserChallenge = typeof userChallenges.$inferSelect;
export type InsertUserChallenge = z.infer<typeof insertUserChallengeSchema>;

export type Milestone = typeof milestones.$inferSelect;
export type InsertMilestone = z.infer<typeof insertMilestoneSchema>;

export type MilestoneCompletion = typeof milestoneCompletions.$inferSelect;
export type InsertMilestoneCompletion = z.infer<typeof insertMilestoneCompletionSchema>;
