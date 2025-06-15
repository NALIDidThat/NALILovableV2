import {
  users,
  challenges,
  userChallenges,
  milestones,
  milestoneCompletions,
  type User,
  type InsertUser,
  type Challenge,
  type InsertChallenge,
  type UserChallenge,
  type InsertUserChallenge,
  type Milestone,
  type InsertMilestone,
  type MilestoneCompletion,
  type InsertMilestoneCompletion,
} from "@shared/schema";

export interface IStorage {
  // User operations
  getUser(id: number): Promise<User | undefined>;
  getUserByUsername(username: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;
  checkUsernameAvailability(username: string): Promise<boolean>;

  // Challenge operations
  getChallenge(id: number): Promise<Challenge | undefined>;
  getChallengesByInterest(interest: string): Promise<Challenge[]>;
  createChallenge(challenge: InsertChallenge): Promise<Challenge>;
  getAllChallenges(): Promise<Challenge[]>;

  // User challenge operations
  getUserChallenge(userId: number): Promise<UserChallenge | undefined>;
  createUserChallenge(userChallenge: InsertUserChallenge): Promise<UserChallenge>;
  updateUserChallenge(id: number, updates: Partial<UserChallenge>): Promise<UserChallenge | undefined>;
  getUserChallengeWithDetails(userId: number): Promise<any>;

  // Milestone operations
  getMilestonesByChallenge(challengeId: number): Promise<Milestone[]>;
  createMilestone(milestone: InsertMilestone): Promise<Milestone>;
  completeMilestone(completion: InsertMilestoneCompletion): Promise<MilestoneCompletion>;
  getMilestoneCompletions(userChallengeId: number): Promise<MilestoneCompletion[]>;
}

export class MemStorage implements IStorage {
  private users: Map<number, User>;
  private challenges: Map<number, Challenge>;
  private userChallenges: Map<number, UserChallenge>;
  private milestones: Map<number, Milestone>;
  private milestoneCompletions: Map<number, MilestoneCompletion>;
  private currentUserId: number;
  private currentChallengeId: number;
  private currentUserChallengeId: number;
  private currentMilestoneId: number;
  private currentMilestoneCompletionId: number;

  constructor() {
    this.users = new Map();
    this.challenges = new Map();
    this.userChallenges = new Map();
    this.milestones = new Map();
    this.milestoneCompletions = new Map();
    this.currentUserId = 1;
    this.currentChallengeId = 1;
    this.currentUserChallengeId = 1;
    this.currentMilestoneId = 1;
    this.currentMilestoneCompletionId = 1;

    this.initializeDefaultChallenges();
  }

  private initializeDefaultChallenges() {
    // Personal Growth Challenge
    const personalChallenge: Challenge = {
      id: this.currentChallengeId++,
      title: "30-Day Personal Growth Journey",
      description: "Transform your mindset and build lasting habits for personal development",
      interest: "personal",
      milestones: [
        { id: 1, title: "Set Your Foundation", description: "Define your core values and long-term vision", dayOffset: 1, order: 1 },
        { id: 2, title: "Morning Routine", description: "Establish a consistent morning practice", dayOffset: 3, order: 2 },
        { id: 3, title: "Mindful Reflection", description: "Practice daily journaling and self-awareness", dayOffset: 5, order: 3 },
        { id: 4, title: "Community Connection", description: "Reach out and make a positive impact locally", dayOffset: 10, order: 4 },
        { id: 5, title: "Achievement Celebration", description: "Reflect on growth and plan next steps", dayOffset: 15, order: 5 }
      ],
      duration: 30,
      createdAt: new Date(),
    };

    // Career Development Challenge
    const careerChallenge: Challenge = {
      id: this.currentChallengeId++,
      title: "Professional Skills Accelerator",
      description: "Advance your career through targeted skill development and networking",
      interest: "career",
      milestones: [
        { id: 1, title: "Skills Assessment", description: "Identify key areas for professional growth", dayOffset: 1, order: 1 },
        { id: 2, title: "Learning Plan", description: "Create structured learning objectives", dayOffset: 3, order: 2 },
        { id: 3, title: "Network Building", description: "Connect with industry professionals", dayOffset: 7, order: 3 },
        { id: 4, title: "Project Application", description: "Apply new skills to real projects", dayOffset: 14, order: 4 },
        { id: 5, title: "Career Milestone", description: "Achieve a significant professional goal", dayOffset: 21, order: 5 }
      ],
      duration: 30,
      createdAt: new Date(),
    };

    // Community Impact Challenge
    const communityChallenge: Challenge = {
      id: this.currentChallengeId++,
      title: "Local Impact Initiative",
      description: "Make a meaningful difference in your local community",
      interest: "community",
      milestones: [
        { id: 1, title: "Community Research", description: "Identify local needs and opportunities", dayOffset: 1, order: 1 },
        { id: 2, title: "Action Planning", description: "Develop a concrete plan for impact", dayOffset: 3, order: 2 },
        { id: 3, title: "First Action", description: "Take your first step toward community impact", dayOffset: 7, order: 3 },
        { id: 4, title: "Collaboration", description: "Partner with local organizations", dayOffset: 14, order: 4 },
        { id: 5, title: "Impact Measurement", description: "Measure and celebrate your contribution", dayOffset: 21, order: 5 }
      ],
      duration: 30,
      createdAt: new Date(),
    };

    this.challenges.set(personalChallenge.id, personalChallenge);
    this.challenges.set(careerChallenge.id, careerChallenge);
    this.challenges.set(communityChallenge.id, communityChallenge);
  }

  async getUser(id: number): Promise<User | undefined> {
    return this.users.get(id);
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    return Array.from(this.users.values()).find(user => user.username === username);
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const id = this.currentUserId++;
    const user: User = {
      ...insertUser,
      id,
      createdAt: new Date(),
    };
    this.users.set(id, user);
    return user;
  }

  async checkUsernameAvailability(username: string): Promise<boolean> {
    const existingUser = await this.getUserByUsername(username);
    return !existingUser;
  }

  async getChallenge(id: number): Promise<Challenge | undefined> {
    return this.challenges.get(id);
  }

  async getChallengesByInterest(interest: string): Promise<Challenge[]> {
    return Array.from(this.challenges.values()).filter(challenge => challenge.interest === interest);
  }

  async createChallenge(insertChallenge: InsertChallenge): Promise<Challenge> {
    const id = this.currentChallengeId++;
    const challenge: Challenge = {
      ...insertChallenge,
      id,
      createdAt: new Date(),
    };
    this.challenges.set(id, challenge);
    return challenge;
  }

  async getAllChallenges(): Promise<Challenge[]> {
    return Array.from(this.challenges.values());
  }

  async getUserChallenge(userId: number): Promise<UserChallenge | undefined> {
    return Array.from(this.userChallenges.values()).find(uc => uc.userId === userId);
  }

  async createUserChallenge(insertUserChallenge: InsertUserChallenge): Promise<UserChallenge> {
    const id = this.currentUserChallengeId++;
    const userChallenge: UserChallenge = {
      ...insertUserChallenge,
      id,
      startDate: new Date(),
      completedMilestones: [],
      isCompleted: false,
      completedAt: null,
      partnerTelegramUsername: insertUserChallenge.partnerTelegramUsername || null,
    };
    this.userChallenges.set(id, userChallenge);
    return userChallenge;
  }

  async updateUserChallenge(id: number, updates: Partial<UserChallenge>): Promise<UserChallenge | undefined> {
    const userChallenge = this.userChallenges.get(id);
    if (!userChallenge) return undefined;

    const updated = { ...userChallenge, ...updates };
    this.userChallenges.set(id, updated);
    return updated;
  }

  async getUserChallengeWithDetails(userId: number): Promise<any> {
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
    return Array.from(this.milestones.values()).filter(m => m.challengeId === challengeId);
  }

  async createMilestone(insertMilestone: InsertMilestone): Promise<Milestone> {
    const id = this.currentMilestoneId++;
    const milestone: Milestone = {
      ...insertMilestone,
      id,
    };
    this.milestones.set(id, milestone);
    return milestone;
  }

  async completeMilestone(insertCompletion: InsertMilestoneCompletion): Promise<MilestoneCompletion> {
    const id = this.currentMilestoneCompletionId++;
    const completion: MilestoneCompletion = {
      ...insertCompletion,
      id,
      completedAt: new Date(),
    };
    this.milestoneCompletions.set(id, completion);
    return completion;
  }

  async getMilestoneCompletions(userChallengeId: number): Promise<MilestoneCompletion[]> {
    return Array.from(this.milestoneCompletions.values()).filter(mc => mc.userChallengeId === userChallengeId);
  }
}

export const storage = new MemStorage();
