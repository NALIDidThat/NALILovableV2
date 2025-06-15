import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { insertUserSchema, insertUserChallengeSchema, insertMilestoneCompletionSchema } from "@shared/schema";
import { z } from "zod";

export async function registerRoutes(app: Express): Promise<Server> {
  // User registration
  app.post("/api/auth/register", async (req, res) => {
    try {
      const userData = insertUserSchema.parse(req.body);
      
      // Check username availability
      const isAvailable = await storage.checkUsernameAvailability(userData.username);
      if (!isAvailable) {
        return res.status(400).json({ error: "Username already taken" });
      }

      const user = await storage.createUser(userData);
      res.json({ user });
    } catch (error) {
      console.error("Registration error:", error);
      res.status(400).json({ error: "Invalid user data" });
    }
  });

  // Check username availability
  app.get("/api/auth/check-username/:username", async (req, res) => {
    try {
      const { username } = req.params;
      const isAvailable = await storage.checkUsernameAvailability(username);
      res.json({ available: isAvailable });
    } catch (error) {
      console.error("Username check error:", error);
      res.status(500).json({ error: "Failed to check username" });
    }
  });

  // Get user by ID
  app.get("/api/users/:id", async (req, res) => {
    try {
      const userId = parseInt(req.params.id);
      if (isNaN(userId)) {
        return res.status(400).json({ error: "Invalid user ID" });
      }

      const user = await storage.getUser(userId);
      if (!user) {
        return res.status(404).json({ error: "User not found" });
      }

      res.json({ user });
    } catch (error) {
      console.error("Get user error:", error);
      res.status(500).json({ error: "Failed to get user" });
    }
  });

  // Get challenges by interest
  app.get("/api/challenges", async (req, res) => {
    try {
      const { interest } = req.query;
      
      if (interest && typeof interest === 'string') {
        const challenges = await storage.getChallengesByInterest(interest);
        res.json({ challenges });
      } else {
        const challenges = await storage.getAllChallenges();
        res.json({ challenges });
      }
    } catch (error) {
      console.error("Get challenges error:", error);
      res.status(500).json({ error: "Failed to get challenges" });
    }
  });

  // Start user challenge
  app.post("/api/user-challenges", async (req, res) => {
    try {
      const userChallengeData = insertUserChallengeSchema.parse(req.body);
      const userChallenge = await storage.createUserChallenge(userChallengeData);
      res.json({ userChallenge });
    } catch (error) {
      console.error("Create user challenge error:", error);
      res.status(400).json({ error: "Invalid challenge data" });
    }
  });

  // Get user's current challenge with details
  app.get("/api/user-challenges/user/:userId", async (req, res) => {
    try {
      const userId = parseInt(req.params.userId);
      if (isNaN(userId)) {
        return res.status(400).json({ error: "Invalid user ID" });
      }

      const userChallengeDetails = await storage.getUserChallengeWithDetails(userId);
      if (!userChallengeDetails) {
        return res.status(404).json({ error: "No active challenge found" });
      }

      res.json(userChallengeDetails);
    } catch (error) {
      console.error("Get user challenge error:", error);
      res.status(500).json({ error: "Failed to get user challenge" });
    }
  });

  // Complete a milestone
  app.post("/api/milestones/complete", async (req, res) => {
    try {
      const completionData = insertMilestoneCompletionSchema.parse(req.body);
      const completion = await storage.completeMilestone(completionData);
      
      // TODO: Send notification to accountability partner via Telegram bot
      
      res.json({ completion });
    } catch (error) {
      console.error("Complete milestone error:", error);
      res.status(400).json({ error: "Failed to complete milestone" });
    }
  });

  // Update accountability partner
  app.patch("/api/user-challenges/:id/partner", async (req, res) => {
    try {
      const userChallengeId = parseInt(req.params.id);
      const { partnerTelegramUsername } = req.body;

      if (isNaN(userChallengeId)) {
        return res.status(400).json({ error: "Invalid challenge ID" });
      }

      const updated = await storage.updateUserChallenge(userChallengeId, {
        partnerTelegramUsername,
      });

      if (!updated) {
        return res.status(404).json({ error: "Challenge not found" });
      }

      // TODO: Send invitation to partner via Telegram bot

      res.json({ userChallenge: updated });
    } catch (error) {
      console.error("Update partner error:", error);
      res.status(500).json({ error: "Failed to update partner" });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}
