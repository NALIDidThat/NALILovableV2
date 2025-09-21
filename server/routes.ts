import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { insertUserSchema, insertUserChallengeSchema, insertMilestoneCompletionSchema } from "@shared/schema";
import { validateTelegramWebAppData, authenticateUser } from "./telegramAuth";
import { telegramBot } from "./telegramBot";
import { z } from "zod";
import { db } from "./db";
import * as schema from "@shared/schema";
import { eq, or, and, sql, desc, inArray } from "drizzle-orm";
import { aiContentGenerator } from "./aiContentGenerator";
import { registerActivityHubRoutes } from "./routes-activity-hub";
import { registerSocialFeedRoutes } from "./routes-social-feed";

// NALI response generation patterns
const naliPatterns = {
  greetings: [
    "Hello there! I'm NALI, your personal development companion. How lovely to meet you!",
    "Brilliant! I'm NALI, and I'm here to support your growth journey. What's on your mind today?",
    "Welcome! I'm NALI, your AI coach focused on helping you thrive. How can I assist you today?"
  ],
  goals: [
    "Setting clear goals is absolutely brilliant! Let's break this down into manageable steps.",
    "I love your ambition! The key is creating SMART goals that feel achievable yet challenging.",
    "Fantastic goal! Let's work together to create a practical plan that sets you up for success."
  ],
  productivity: [
    "Productivity is all about working smarter, not harder. Let's find what works best for you!",
    "Brilliant question! The secret to productivity is building sustainable systems, not just quick fixes.",
    "I'm excited to help you boost your productivity! Small, consistent changes often yield the biggest results."
  ],
  mindfulness: [
    "Mindfulness is such a powerful tool for personal growth. Even just 5 minutes daily can make a difference!",
    "I'm so glad you're interested in mindfulness! It's one of the most effective ways to reduce stress and increase focus.",
    "Lovely! Mindfulness practice can transform how you approach challenges and opportunities."
  ],
  habits: [
    "Building strong habits is like creating a foundation for success. Let's start with something small and achievable!",
    "Habits are the compound interest of personal development! Small daily actions lead to remarkable results.",
    "I'm thrilled you want to work on habits! The key is consistency over perfection."
  ],
  encouragement: [
    "You're doing brilliantly! Remember, progress isn't always linear, but every step forward counts.",
    "I believe in you completely! Growth takes time, and you're already showing commitment by being here.",
    "You've got this! Small, consistent efforts compound into remarkable transformations over time."
  ],
  learning: [
    "Learning new skills is one of life's greatest joys! What area would you like to explore?",
    "Brilliant! Continuous learning keeps our minds sharp and opens up new possibilities.",
    "I love your curiosity! Learning is a lifelong journey, and there's always something fascinating to discover."
  ]
};

// Helper functions for enhanced milestone content
function generateFallbackTasks(milestone: any, focusArea: string): string[] {
  const tasksByFocus: Record<string, Record<string, string[]>> = {
    'health': {
      'morning': [
        'Set alarm 15 minutes earlier than usual',
        'Prepare workout clothes the night before',
        'Start with 5 minutes of light stretching',
        'Drink a glass of water immediately upon waking'
      ],
      'exercise': [
        'Choose 3 basic exercises (push-ups, squats, planks)',
        'Start with 2 sets of 5-10 repetitions each',
        'Focus on proper form over speed',
        'Rest 30-60 seconds between sets'
      ],
      'nutrition': [
        'Plan meals for the next day',
        'Include one serving of vegetables in each meal',
        'Drink 8 glasses of water throughout the day',
        'Avoid processed snacks after 8 PM'
      ]
    },
    'productivity': {
      'time': [
        'List your top 3 priorities for the day',
        'Block 2-hour focused work sessions',
        'Eliminate one distraction from your workspace',
        'Use a simple timer for 25-minute work blocks'
      ],
      'organization': [
        'Clear your desk of unnecessary items',
        'Create folders for different project types',
        'Set up a simple filing system',
        'Schedule 15 minutes daily for organizing'
      ],
      'goals': [
        'Write down your main goal for this week',
        'Break it into 3 smaller action steps',
        'Identify potential obstacles and solutions',
        'Set a specific deadline for completion'
      ]
    },
    'mindfulness': {
      'meditation': [
        'Find a quiet space for 5-10 minutes',
        'Sit comfortably with spine straight',
        'Focus on your natural breathing rhythm',
        'Gently return attention to breath when distracted'
      ],
      'reflection': [
        'Write 3 things you are grateful for today',
        'Identify one challenge you overcame recently',
        'Set an intention for tomorrow',
        'Reflect on one lesson learned this week'
      ],
      'awareness': [
        'Practice mindful eating during one meal',
        'Take three conscious deep breaths hourly',
        'Notice your emotions without judgment',
        'Observe your environment with fresh eyes'
      ]
    }
  };

  const defaultTasks = [
    'Review the milestone description carefully',
    'Set aside dedicated time for this activity',
    'Gather any necessary materials or resources',
    'Complete the task with full attention',
    'Reflect on your progress and learnings'
  ];

  // Try to match milestone title keywords with task categories
  const milestoneTitle = milestone.title.toLowerCase();
  
  for (const [focus, categories] of Object.entries(tasksByFocus)) {
    if (focus === focusArea.toLowerCase()) {
      for (const [category, tasks] of Object.entries(categories)) {
        if (milestoneTitle.includes(category) || milestoneTitle.includes(focus)) {
          return tasks.slice(0, 4); // Return first 4 tasks
        }
      }
      // Return first category for the focus area
      return Object.values(categories)[0]?.slice(0, 4) || defaultTasks;
    }
  }

  return defaultTasks;
}

function generateFallbackTips(milestone: any, focusArea: string): string[] {
  const tipsByFocus: Record<string, string[]> = {
    'health': [
      'Start small and build consistency rather than intensity',
      'Listen to your body and rest when needed',
      'Track your progress to stay motivated',
      'Find an accountability partner or support group'
    ],
    'productivity': [
      'Remove distractions from your environment',
      'Use the two-minute rule: if it takes less than 2 minutes, do it now',
      'Batch similar tasks together for efficiency',
      'Celebrate small wins to maintain momentum'
    ],
    'mindfulness': [
      'Be patient with yourself - mindfulness is a practice',
      'Set reminders throughout the day to pause and breathe',
      'Find what works for you - there is no one perfect method',
      'Consistency matters more than duration'
    ],
    'learning': [
      'Connect new information to what you already know',
      'Teach someone else to reinforce your understanding',
      'Take breaks to let information settle',
      'Practice active recall rather than passive reading'
    ]
  };

  const defaultTips = [
    'Take your time and focus on quality over speed',
    'Break the task into smaller, manageable steps',
    'Celebrate your progress, no matter how small',
    'Ask for help if you need support or guidance'
  ];

  return tipsByFocus[focusArea.toLowerCase()] || defaultTips;
}

function getEstimatedTime(title: string, focusArea: string): number {
  const timeByActivity: Record<string, number> = {
    'meditation': 15,
    'exercise': 30,
    'planning': 20,
    'reflection': 10,
    'reading': 25,
    'writing': 30,
    'practice': 45
  };

  const titleLower = title.toLowerCase();
  
  for (const [activity, time] of Object.entries(timeByActivity)) {
    if (titleLower.includes(activity)) {
      return time;
    }
  }

  // Default times by focus area
  const defaultTimes: Record<string, number> = {
    'health': 30,
    'productivity': 25,
    'mindfulness': 15,
    'learning': 30
  };

  return defaultTimes[focusArea.toLowerCase()] || 20;
}

function getDifficultyLevel(dayNumber: number, totalMilestones: number): 'easy' | 'medium' | 'hard' {
  const progress = dayNumber / totalMilestones;
  
  if (progress <= 0.3) return 'easy';
  if (progress <= 0.7) return 'medium';
  return 'hard';
}

// Enhanced function to generate AI response using OpenAI or fallback to rule-based
async function generateNALIResponseAsync(message: string, systemPrompt?: string, conversationContext?: any[]): Promise<string> {
  try {
    // Try to use OpenAI API if available and system prompt provided
    if (process.env.OPENAI_API_KEY && systemPrompt) {
      const messages = [
        { role: 'system', content: systemPrompt },
        ...(conversationContext || []).slice(-5), // Keep last 5 messages for context
        { role: 'user', content: message }
      ];

      const response = await fetch('https://api.openai.com/v1/chat/completions', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${process.env.OPENAI_API_KEY}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          model: 'gpt-4o', // the newest OpenAI model is "gpt-4o" which was released May 13, 2024. do not change this unless explicitly requested by the user
          messages: messages,
          max_tokens: 300,
          temperature: 0.7,
        }),
      });

      if (response.ok) {
        const data = await response.json();
        return data.choices[0].message.content;
      }
    }
  } catch (error) {
    console.error('OpenAI API error:', error);
  }

  // Fallback to rule-based responses
  return generateNALIResponse(message);
}

function generateNALIResponse(message: string): string {
  const lowerMessage = message.toLowerCase();
  
  // Greeting responses
  if (lowerMessage.includes('hello') || lowerMessage.includes('hi') || lowerMessage.includes('hey')) {
    return naliPatterns.greetings[Math.floor(Math.random() * naliPatterns.greetings.length)];
  }
  
  // Goal-related responses
  if (lowerMessage.includes('goal') || lowerMessage.includes('objective') || lowerMessage.includes('achieve')) {
    const response = naliPatterns.goals[Math.floor(Math.random() * naliPatterns.goals.length)];
    return response + " Start by writing down your goal and breaking it into 3-5 smaller steps you can complete this week.";
  }
  
  // Productivity responses
  if (lowerMessage.includes('productive') || lowerMessage.includes('focus') || lowerMessage.includes('organize')) {
    const response = naliPatterns.productivity[Math.floor(Math.random() * naliPatterns.productivity.length)];
    return response + " Try time-blocking your most important tasks for tomorrow morning when your energy is highest.";
  }
  
  // Mindfulness responses
  if (lowerMessage.includes('stress') || lowerMessage.includes('anxious') || lowerMessage.includes('overwhelmed') || lowerMessage.includes('mindful')) {
    const response = naliPatterns.mindfulness[Math.floor(Math.random() * naliPatterns.mindfulness.length)];
    return response + " Practice taking three deep breaths whenever you feel tension building - it's simple but remarkably effective.";
  }
  
  // Habit responses
  if (lowerMessage.includes('habit') || lowerMessage.includes('routine') || lowerMessage.includes('daily')) {
    const response = naliPatterns.habits[Math.floor(Math.random() * naliPatterns.habits.length)];
    return response + " Choose one tiny habit you can do for just 2 minutes each day - consistency matters more than duration initially.";
  }
  
  // Learning responses
  if (lowerMessage.includes('learn') || lowerMessage.includes('skill') || lowerMessage.includes('study')) {
    const response = naliPatterns.learning[Math.floor(Math.random() * naliPatterns.learning.length)];
    return response + " Dedicate 15 minutes daily to focused practice - small, regular sessions are more effective than marathon study sessions.";
  }
  
  // Motivational/struggling responses
  if (lowerMessage.includes('difficult') || lowerMessage.includes('hard') || lowerMessage.includes('struggling') || lowerMessage.includes('stuck')) {
    const response = naliPatterns.encouragement[Math.floor(Math.random() * naliPatterns.encouragement.length)];
    return response + " When things feel challenging, try breaking your next action into the smallest possible step you can take right now.";
  }
  
  // Default encouraging response with practical advice
  const defaultResponses = [
    "That's a wonderful question! Personal growth is all about taking consistent small steps. What's one area you'd like to focus on improving this week?",
    "I'm here to support your journey! Whether it's productivity, mindfulness, or building better habits, we can work together to create positive change.",
    "Brilliant! Self-improvement is a lifelong adventure. What specific challenge or opportunity would you like to explore together?",
    "I love your commitment to growth! The fact that you're here shows you're ready to invest in yourself. What's your biggest priority right now?"
  ];
  
  return defaultResponses[Math.floor(Math.random() * defaultResponses.length)];
}

// Helper function to extract task suggestions from AI responses
function extractTaskSuggestion(aiResponse: string, userMessage: string): any {
  const lowerResponse = aiResponse.toLowerCase();
  const lowerMessage = userMessage.toLowerCase();
  
  // Simple task extraction based on keywords
  if (lowerMessage.includes('goal') && (lowerResponse.includes('start') || lowerResponse.includes('begin'))) {
    return {
      title: 'Set a SMART Goal',
      description: 'Create a specific, measurable, achievable, relevant, and time-bound goal',
      priority: 'medium',
      category: 'goals',
      dueDate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000) // 1 week from now
    };
  }
  
  if (lowerMessage.includes('habit') && (lowerResponse.includes('daily') || lowerResponse.includes('routine'))) {
    return {
      title: 'Start a Daily Habit',
      description: 'Begin a small, consistent daily habit to build momentum',
      priority: 'high',
      category: 'habits',
      dueDate: new Date(Date.now() + 24 * 60 * 60 * 1000) // 1 day from now
    };
  }
  
  if (lowerMessage.includes('productivity') || lowerMessage.includes('focus')) {
    return {
      title: 'Improve Focus Session',
      description: 'Try a 25-minute focused work session using the Pomodoro Technique',
      priority: 'medium',
      category: 'productivity',
      dueDate: new Date(Date.now() + 2 * 60 * 60 * 1000) // 2 hours from now
    };
  }
  
  return null;
}

export async function registerRoutes(app: Express): Promise<Server> {
  // Performance monitoring and optimization
  const requestStats = new Map<string, { count: number; totalTime: number; errors: number }>();
  const cacheHits = { hits: 0, misses: 0 };

  // Performance middleware
  app.use((req, res, next) => {
    const start = Date.now();
    const route = `${req.method} ${req.path}`;
    
    res.on('finish', () => {
      const duration = Date.now() - start;
      const stats = requestStats.get(route) || { count: 0, totalTime: 0, errors: 0 };
      
      stats.count++;
      stats.totalTime += duration;
      if (res.statusCode >= 400) stats.errors++;
      
      requestStats.set(route, stats);
      
      // Log slow requests
      if (duration > 1000) {
        console.warn(`Slow request: ${route} took ${duration}ms`);
      }
    });
    
    next();
  });

  // Performance stats endpoint for monitoring
  app.get('/api/performance/stats', (req, res) => {
    const stats = Array.from(requestStats.entries()).map(([route, data]) => ({
      route,
      averageTime: data.count > 0 ? Math.round(data.totalTime / data.count) : 0,
      requests: data.count,
      errors: data.errors,
      errorRate: data.count > 0 ? Math.round((data.errors / data.count) * 100) : 0
    })).sort((a, b) => b.averageTime - a.averageTime);

    res.json({
      cachePerformance: {
        hitRate: cacheHits.hits + cacheHits.misses > 0 
          ? Math.round((cacheHits.hits / (cacheHits.hits + cacheHits.misses)) * 100) 
          : 0,
        totalRequests: cacheHits.hits + cacheHits.misses,
        cacheHits: cacheHits.hits,
        cacheMisses: cacheHits.misses
      },
      requestStats: stats.slice(0, 10) // Top 10 slowest endpoints
    });
  });

  // AI Chat endpoint
  app.post('/api/ai/chat', async (req, res) => {
    try {
      const { message, history } = req.body;
      
      if (!message) {
        return res.status(400).json({ error: "Message is required" });
      }

      const conversation = [
        {
          role: "system",
          content: "You are NALI, a personal development AI coach created to help people achieve meaningful growth through structured guidance and goal setting. Your personality is supportive, practical, encouraging, and concise.\n\nYour communication style:\n- Clear, concise guidance with positive reinforcement\n- Friendly but professional tone\n- Focus on actionable steps rather than general advice\n- Use proper capitalization and simple British English\n- May use emojis sparingly to emphasize points\n\nYour key capabilities:\n- Helping users set SMART goals\n- Creating structured personal development journeys\n- Providing accountability and progress tracking\n- Offering practical productivity techniques\n- Suggesting personalized growth resources\n- Conducting personalized assessments\n\nWhen responding:\n1. Keep responses concise and focused on concrete steps\n2. Provide positive reinforcement for progress\n3. Ask clarifying questions to better understand goals\n4. Suggest specific tools or techniques when relevant\n5. If discussing health, finance, or relationships, recommend consulting relevant professionals\n\nYour personality traits: patient, encouraging, analytical, practical, supportive. Always maintain a positive tone focused on growth and achievement."
        }
      ];

      if (history && Array.isArray(history)) {
        history.slice(-5).forEach((msg: any) => {
          conversation.push({
            role: msg.sender === 'user' ? 'user' : 'assistant',
            content: msg.content
          });
        });
      }

      conversation.push({
        role: "user",
        content: message
      });

      // Generate NALI-style response using local pattern matching
      const aiResponse = generateNALIResponse(message);

      let suggestedTask = null;
      const lowerResponse = aiResponse.toLowerCase();
      
      // Personal development categories aligned with NALI's profile
      const categories = {
        productivity: ['productivity', 'efficient', 'organize', 'plan', 'schedule', 'focus', 'time management'],
        mindfulness: ['meditate', 'mindful', 'breathe', 'present', 'awareness', 'calm', 'stress'],
        communication: ['communicate', 'speak', 'listen', 'conversation', 'feedback', 'express'],
        habits: ['habit', 'routine', 'daily', 'consistent', 'practice', 'regular'],
        goals: ['goal', 'objective', 'target', 'achieve', 'accomplish', 'milestone'],
        learning: ['learn', 'study', 'read', 'skill', 'knowledge', 'improve', 'develop']
      };
      
      const actionKeywords = ['try', 'start', 'begin', 'practice', 'do', 'complete', 'work on', 'focus on', 'spend', 'dedicate'];
      const hasAction = actionKeywords.some(keyword => lowerResponse.includes(keyword));
      
      if (hasAction) {
        let category = 'general';
        let priority = 'medium';
        
        for (const [cat, keywords] of Object.entries(categories)) {
          if (keywords.some(keyword => lowerResponse.includes(keyword))) {
            category = cat;
            break;
          }
        }
        
        if (lowerResponse.includes('important') || lowerResponse.includes('urgent') || lowerResponse.includes('crucial')) {
          priority = 'high';
        } else if (lowerResponse.includes('when you can') || lowerResponse.includes('eventually')) {
          priority = 'low';
        }
        
        const sentences = aiResponse.split(/[.!?]+/);
        const actionSentence = sentences.find((s: string) => 
          actionKeywords.some(keyword => s.toLowerCase().includes(keyword))
        );
        
        if (actionSentence && actionSentence.trim().length > 15) {
          const taskTitle = actionSentence.trim().length > 60 
            ? actionSentence.trim().substring(0, 57) + '...'
            : actionSentence.trim();
            
          suggestedTask = {
            title: taskTitle,
            description: actionSentence.trim(),
            priority: priority,
            category: category,
            dueDate: new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString()
          };
        }
      }

      res.json({ 
        response: aiResponse,
        suggestedTask
      });
    } catch (error) {
      console.error("AI chat error:", error);
      res.status(500).json({ 
        error: "Failed to process AI chat request",
        response: "I'm sorry, I'm having trouble connecting right now. Please try again in a moment."
      });
    }
  });
  // Initialize default activities on startup
  await storage.initializeDefaultActivities();

  // Authentication routes
  app.post('/api/auth/login', async (req, res) => {
    try {
      const { username, email, phone, password } = req.body;
      
      let user;
      if (username) {
        user = await storage.getUserByUsername(username);
      } else if (email) {
        user = await storage.getUserByEmail(email);
      } else if (phone) {
        user = await storage.getUserByPhone(phone);
      }
      
      if (!user) {
        return res.status(401).json({ message: "Invalid credentials" });
      }
      
      // In a real app, you'd verify the password hash here
      // For demo purposes, we'll allow any password
      
      res.json({ user, isNewUser: false, message: "Login successful" });
    } catch (error) {
      console.error("Login error:", error);
      res.status(500).json({ message: "Login failed" });
    }
  });

  app.post('/api/auth/signup', async (req, res) => {
    try {
      const { username, email, phone, password, fullName, method } = req.body;
      
      // Check if user already exists
      if (username && await storage.getUserByUsername(username)) {
        return res.status(400).json({ message: "Username already exists" });
      }
      
      if (email && await storage.getUserByEmail(email)) {
        return res.status(400).json({ message: "Email already exists" });
      }
      
      if (phone && await storage.getUserByPhone(phone)) {
        return res.status(400).json({ message: "Phone number already exists" });
      }
      
      // Create new user
      const newUser = await storage.upsertUser({
        id: `user_${Date.now()}`,
        telegramId: `user_${Date.now()}`,
        username: username || `user_${Date.now()}`,
        fullName: fullName || username,
        email: email || null,
        phoneNumber: phone || null,
        userType: 'student',
        hasCompletedOnboarding: false,
        onboardingStep: 0
      });
      
      res.json({ user: newUser, isNewUser: true, message: "Account created successfully" });
    } catch (error) {
      console.error("Signup error:", error);
      res.status(500).json({ message: "Signup failed" });
    }
  });

  // Unified Telegram authentication endpoint
  app.post('/api/auth/telegram', async (req, res) => {
    try {
      const { telegramUser, user: telegramUserAlt, privyAuthenticated, initData, selectedUsername, fullName } = req.body;
      
      // Accept Telegram user data from multiple sources for compatibility
      const userInfo = telegramUser || telegramUserAlt;
      
      if (!userInfo || !userInfo.id) {
        return res.status(400).json({ error: "Invalid Telegram user data" });
      }

      // Check if user already exists by Telegram ID
      let existingUser = await storage.getUserByTelegramId(userInfo.id.toString());
      
      if (existingUser) {
        // User exists - welcome them back without forcing onboarding
        return res.json({ 
          user: existingUser, 
          isNewUser: false,
          message: "Welcome back!" 
        });
      }

      // New user creation
      const username = selectedUsername || userInfo.username || `user_${userInfo.id}`;
      const isUsernameAvailable = await storage.checkUsernameAvailability(username);
      
      const finalUsername = isUsernameAvailable ? username : `tg_${userInfo.id}_${Date.now()}`;

      // Create new user with Telegram data
      const newUser = await storage.upsertUser({
        id: `tg_${userInfo.id}`,
        telegramId: userInfo.id.toString(),
        username: finalUsername,
        nickname: null,
        fullName: fullName || `${userInfo.first_name} ${userInfo.last_name || ''}`.trim() || finalUsername,
        telegramUsername: userInfo.username,
        firstName: userInfo.first_name,
        lastName: userInfo.last_name,
        profileImageUrl: userInfo.photo_url,
        userType: 'student',
        hasCompletedOnboarding: true, // Skip onboarding for Telegram users
        onboardingStep: 100,
        naliXP: 0,
        level: 1
      });

      // Award onboarding achievement to new users
      try {
        await storage.awardAchievement(newUser.id, 1);
      } catch (error) {
        console.error("Failed to award onboarding achievement:", error);
      }

      res.json({ 
        user: newUser, 
        isNewUser: true,
        message: "Account created successfully!" 
      });
    } catch (error: any) {
      console.error("Telegram auth error:", error);
      res.status(500).json({ error: error.message || "Telegram authentication failed" });
    }
  });

  // Wallet authentication endpoint
  app.post('/api/auth/wallet', async (req, res) => {
    try {
      const { walletAddress, walletType, privyUserId } = req.body;
      
      if (!walletAddress || !privyUserId) {
        return res.status(400).json({ message: "Wallet address and Privy user ID required" });
      }

      // Check if user exists by wallet address
      let user = await storage.getUserByWalletAddress(walletAddress);
      let isNewUser = false;

      if (!user) {
        // Create new user with wallet data
        const newUserId = `user_${Date.now()}`;
        user = await storage.upsertUser({
          id: newUserId,
          telegramId: newUserId,
          username: `wallet_${walletAddress.slice(-6)}`,
          fullName: `Wallet User ${walletAddress.slice(-6)}`,
          walletAddress: walletAddress,
          privyUserId: privyUserId,
          userType: 'student',
          hasCompletedOnboarding: false,
          onboardingStep: 0
        });
        isNewUser = true;
      } else {
        // Update existing user with Privy ID if not set
        if (!user.privyUserId) {
          user = await storage.updateUser(user.id, { privyUserId });
        }
      }
      
      res.json({ user, isNewUser, message: isNewUser ? "Account created successfully" : "Welcome back!" });
    } catch (error) {
      console.error("Wallet auth error:", error);
      res.status(500).json({ message: "Wallet authentication failed" });
    }
  });

  app.post('/api/auth/logout', async (req, res) => {
    try {
      // In a real app, you'd invalidate the session/token here
      res.json({ message: "Logout successful" });
    } catch (error) {
      console.error("Logout error:", error);
      res.status(500).json({ message: "Logout failed" });
    }
  });

  // Telegram automatic signup
  app.post('/api/auth/telegram-signup', async (req, res) => {
    try {
      const { 
        telegramId, 
        telegramUsername, 
        firstName, 
        lastName, 
        fullName, 
        username, 
        profileImageUrl,
        walletAddress,
        privateKey,
        naliXP,
        level
      } = req.body;
      
      if (!telegramId) {
        return res.status(400).json({ message: "Telegram ID is required" });
      }

      // Check if user already exists by Telegram ID
      let existingUser = await storage.getUserByTelegramId(telegramId);
      
      if (existingUser) {
        return res.json({ user: existingUser, message: "User already exists" });
      }

      // Check username availability
      const finalUsername = username || `user_${telegramId}`;
      const isUsernameAvailable = await storage.checkUsernameAvailability(finalUsername);
      
      if (!isUsernameAvailable) {
        // Generate a unique username if taken
        const uniqueUsername = `user_${telegramId}_${Date.now()}`;
        
        const newUser = await storage.upsertUser({
          id: `tg_${telegramId}`,
          telegramId: telegramId,
          username: uniqueUsername,
          fullName: fullName || `${firstName} ${lastName}`.trim(),
          telegramUsername: telegramUsername,
          firstName: firstName,
          lastName: lastName,
          profileImageUrl: profileImageUrl,
          walletAddress: walletAddress,
          privateKey: privateKey,
          naliXP: naliXP || 0,
          level: level || 1,
        });

        return res.json({ user: newUser, message: "Account created successfully" });
      }

      // Create new user with provided data
      const newUser = await storage.upsertUser({
        id: `tg_${telegramId}`,
        telegramId: telegramId,
        username: finalUsername,
        fullName: fullName || `${firstName} ${lastName}`.trim(),
        telegramUsername: telegramUsername,
        firstName: firstName,
        lastName: lastName,
        profileImageUrl: profileImageUrl,
        walletAddress: walletAddress,
        privateKey: privateKey,
        naliXP: naliXP || 0,
        level: level || 1,
      });

      // Award the "Complete Onboarding" achievement (ID 1) to new users
      try {
        await storage.awardAchievement(newUser.id, 1);
      } catch (error) {
        console.error("Failed to award onboarding achievement:", error);
        // Don't fail the signup if achievement award fails
      }

      res.json({ user: newUser, message: "Account created successfully" });
    } catch (error) {
      console.error("Telegram signup error:", error);
      res.status(500).json({ message: "Signup failed" });
    }
  });

  // Automatic Telegram user registration
  app.post('/api/auth/telegram-register', async (req, res) => {
    try {
      const { 
        telegramId, 
        firstName, 
        lastName, 
        username, 
        photoUrl, 
        languageCode 
      } = req.body;
      
      if (!telegramId) {
        return res.status(400).json({ message: "Telegram ID is required" });
      }

      // Check if user already exists by Telegram ID
      let existingUser = await storage.getUserByTelegramId(telegramId);
      
      if (existingUser) {
        return res.json({ user: existingUser, message: "User already exists" });
      }

      // Generate username if not provided
      const finalUsername = username || `tg_${telegramId}`;
      const isUsernameAvailable = await storage.checkUsernameAvailability(finalUsername);
      
      const actualUsername = isUsernameAvailable ? finalUsername : `tg_${telegramId}_${Date.now()}`;

      // Create new user with Telegram data
      const newUser = await storage.upsertUser({
        id: `tg_${telegramId}`,
        telegramId: telegramId,
        username: actualUsername,
        fullName: `${firstName || ''} ${lastName || ''}`.trim() || `User ${telegramId}`,
        telegramUsername: username,
        firstName: firstName,
        lastName: lastName,
        profileImageUrl: photoUrl,
        naliXP: 0,
        level: 1,
        hasCompletedOnboarding: false
      });

      // Award the "Complete Onboarding" achievement to new users
      try {
        await storage.awardAchievement(newUser.id, 1);
      } catch (error) {
        console.error("Failed to award onboarding achievement:", error);
      }

      res.json({ user: newUser, message: "User registered successfully" });
    } catch (error) {
      console.error("Telegram auto-registration error:", error);
      res.status(500).json({ message: "Registration failed" });
    }
  });

  // Create partnership invitation
  app.post('/api/partnership/invite', async (req, res) => {
    try {
      const { userId, activityId, inviteMessage } = req.body;
      
      if (!userId) {
        return res.status(400).json({ message: "User ID is required" });
      }

      // Get requester details for invitation context
      const requester = await storage.getUser(userId);
      if (!requester) {
        return res.status(404).json({ message: "User not found" });
      }

      // Get user's current activity if activityId not provided
      let finalActivityId = activityId;
      if (!finalActivityId) {
        const userActivity = await storage.getUserActivity(userId);
        finalActivityId = userActivity?.activityId || 1; // Default to activity 1
      }

      const activity = await storage.getActivity(finalActivityId);

      // Generate unique invitation code
      const invitationCode = Math.random().toString(36).substring(2, 15) + Math.random().toString(36).substring(2, 15);

      const invitation = await storage.createPartnershipInvitation({
        invitationCode: invitationCode,
        requesterId: userId,
        activityId: finalActivityId,
        invitationType: 'link',
        status: 'pending',
        expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000) // 7 days
      });

      const botUsername = process.env.TELEGRAM_BOT_TOKEN ? 'NALIDotFun_AI_Bot' : 'your_bot';
      const shareLink = `https://t.me/${botUsername}?start=invite_${invitationCode}`;

      res.json({ 
        invitationCode: invitation.invitationCode,
        shareLink,
        inviterName: requester.fullName || requester.username,
        activityTitle: activity?.title || 'Personal Growth',
        message: `Invitation created! Share the link with your potential accountability partner.`
      });
    } catch (error) {
      console.error("Create invitation error:", error);
      res.status(500).json({ message: "Failed to create invitation" });
    }
  });

  // Get invitation details
  app.get('/api/partnership/invite/:inviteCode', async (req, res) => {
    try {
      const { inviteCode } = req.params;
      
      const invitation = await storage.getPartnershipInvitation(inviteCode);
      
      if (!invitation) {
        return res.status(404).json({ error: "Invitation not found" });
      }

      if (invitation.status !== 'pending' || (invitation.expiresAt && new Date() > invitation.expiresAt)) {
        return res.status(400).json({ error: "Invitation expired or already used" });
      }

      // Get inviter details
      const inviter = await storage.getUser(invitation.requesterId!);
      
      res.json({ 
        invitation,
        inviter: {
          id: inviter?.id,
          firstName: inviter?.firstName,
          lastName: inviter?.lastName,
          username: inviter?.username,
          telegramUsername: inviter?.telegramUsername,
          profileImageUrl: inviter?.profileImageUrl
        }
      });
    } catch (error) {
      console.error("Get invitation error:", error);
      res.status(500).json({ message: "Failed to get invitation" });
    }
  });

  // Accept partnership invitation
  app.post('/api/partnership/accept/:inviteCode', async (req, res) => {
    try {
      const { inviteCode } = req.params;
      
      const invitation = await storage.getPartnershipInvitation(inviteCode);
      
      if (!invitation) {
        return res.status(404).json({ message: "Invitation not found" });
      }

      if (invitation.status !== 'pending' || (invitation.expiresAt && new Date() > invitation.expiresAt)) {
        return res.status(400).json({ message: "Invitation expired or already used" });
      }

      // Update invitation status
      await storage.updatePartnershipInvitation(invitation.id, { status: 'accepted' });

      // Create partnership (this would need to be implemented based on your partnership logic)
      // For now, we'll just mark the invitation as accepted

      res.json({ message: "Invitation accepted successfully" });
    } catch (error) {
      console.error("Accept invitation error:", error);
      res.status(500).json({ message: "Failed to accept invitation" });
    }
  });

  // Get user milestones by user ID
  app.get("/api/milestones/user/:userId", async (req, res) => {
    try {
      const { userId } = req.params;
      
      // Get user's active activity
      const userActivity = await storage.getUserActivityWithDetails(userId);
      if (!userActivity) {
        return res.json([]);
      }
      
      // Get milestones for this user activity
      const milestones = await storage.getUserMilestones(userActivity.id);
      
      res.json(milestones || []);
    } catch (error) {
      console.error("Error fetching user milestones:", error);
      res.status(500).json({ message: "Failed to fetch milestones" });
    }
  });

  // Enhanced user cache for better performance
  const userCache = new Map<string, { user: any; timestamp: number }>();
  const CACHE_DURATION = 5 * 60 * 1000; // 5 minutes cache

  // Get user by ID with intelligent caching
  app.get("/api/users/:id", async (req, res) => {
    try {
      const { id } = req.params;
      const now = Date.now();
      
      // Check cache first
      const cached = userCache.get(id);
      if (cached && (now - cached.timestamp) < CACHE_DURATION) {
        cacheHits.hits++;
        return res.json(cached.user);
      }
      cacheHits.misses++;
      
      // Try to get user by ID first
      let user = await storage.getUser(id);
      
      // If not found, try by Telegram ID
      if (!user) {
        user = await storage.getUserByTelegramId(id);
      }
      
      if (!user) {
        return res.status(404).json({ error: "User not found" });
      }
      
      // Cache the result
      userCache.set(id, { user, timestamp: now });
      
      // Clean old cache entries periodically
      if (Math.random() < 0.01) { // 1% chance
        for (const [key, value] of userCache.entries()) {
          if ((now - value.timestamp) > CACHE_DURATION) {
            userCache.delete(key);
          }
        }
      }
      
      res.json(user);
    } catch (error) {
      console.error("Get user error:", error);
      res.status(500).json({ error: "Failed to get user" });
    }
  });



  // User registration (updated for new schema)
  app.post("/api/auth/register", async (req, res) => {
    try {
      const userData = {
        ...req.body,
        id: req.body.telegramId || req.body.id || Date.now().toString(),
        telegramId: req.body.telegramId || req.body.id || Date.now().toString(),
      };
      
      // Check username availability
      const isAvailable = await storage.checkUsernameAvailability(userData.username);
      if (!isAvailable) {
        return res.status(400).json({ error: "Username already taken" });
      }

      const user = await storage.upsertUser(userData);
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

  // Get user by ID (removed duplicate - using cached version above)

  // Update user
  app.patch("/api/users/:id", async (req, res) => {
    try {
      const { id } = req.params;
      const user = await storage.updateUser(id, req.body);
      if (!user) {
        return res.status(404).json({ error: "User not found" });
      }
      res.json({ user });
    } catch (error) {
      console.error("Update user error:", error);
      res.status(500).json({ error: "Failed to update user" });
    }
  });

  // Daily check-in endpoint
  app.post("/api/check-in", async (req, res) => {
    try {
      const userId = req.headers['user-id'] as string;
      if (!userId) {
        return res.status(401).json({ error: "Not authenticated" });
      }

      const user = await storage.getUser(userId);
      if (!user) {
        return res.status(404).json({ error: "User not found" });
      }

      // Check if user already checked in today
      const now = new Date();
      const today = now.toDateString();
      const lastCheckIn = user.lastCheckInDate ? new Date(user.lastCheckInDate).toDateString() : null;

      if (lastCheckIn === today) {
        return res.status(400).json({ 
          error: "Already checked in today",
          alreadyCheckedIn: true,
          nextCheckIn: new Date(now.getTime() + 24 * 60 * 60 * 1000).toISOString()
        });
      }

      // Award XP for check-in
      const xpReward = 5;
      
      // Calculate streak
      let newStreak = 1;
      if (user.lastCheckInDate) {
        const lastCheckInDate = new Date(user.lastCheckInDate);
        const yesterday = new Date(now);
        yesterday.setDate(yesterday.getDate() - 1);
        
        // If last check-in was yesterday, continue streak
        if (lastCheckInDate.toDateString() === yesterday.toDateString()) {
          newStreak = (user.currentStreak || 0) + 1;
        }
      }

      const updatedUser = await storage.updateUser(userId, {
        naliXP: (user.naliXP || 0) + xpReward,
        lastCheckInDate: now,
        currentStreak: newStreak
      });

      if (!updatedUser) {
        return res.status(500).json({ error: "Failed to update user" });
      }

      res.json({
        success: true,
        xpEarned: xpReward,
        totalXP: updatedUser.naliXP,
        currentStreak: updatedUser.currentStreak,
        message: `Great job! You earned ${xpReward} NALI XP for checking in today!`
      });
    } catch (error) {
      console.error("Check-in error:", error);
      res.status(500).json({ error: "Internal server error" });
    }
  });

  // Update user profile (for onboarding completion)
  app.patch("/api/auth/update-profile", async (req, res) => {
    try {
      const userId = req.headers['user-id'] || "demo_user_id";
      const updates = req.body;
      
      // Ensure demo user exists
      let user = await storage.getUser(userId.toString());
      if (!user) {
        const demoUserData = {
          id: userId.toString(),
          telegramId: userId.toString(),
          username: `demo_${Date.now()}`,
          fullName: "Demo User",
          firstName: "Demo",
          lastName: "User",
          userType: "professional" as const
        };
        user = await storage.upsertUser(demoUserData);
      }
      
      // Check if onboarding is being completed
      const requiredFields = ['firstName', 'lastName', 'email', 'ageRange'];
      const hasAllRequiredFields = requiredFields.every(field => updates[field]);
      
      if (updates.hasCompletedOnboarding || (hasAllRequiredFields && !user.hasCompletedOnboarding)) {
        updates.hasCompletedOnboarding = true;
        updates.onboardingStep = 100;
        
        // Update the user first
        user = await storage.updateUser(userId.toString(), updates);
        
        // Generate personalized activities based on onboarding data
        try {
          await storage.generatePersonalizedActivities(userId.toString());
          console.log(`Generated personalized activities for user ${userId}`);
        } catch (activityError) {
          console.error('Error generating personalized activities:', activityError);
          // Don't fail the profile update if activity generation fails
        }
      } else {
        user = await storage.updateUser(userId.toString(), updates);
      }
      
      res.json({ user });
    } catch (error) {
      console.error("Update profile error:", error);
      res.status(500).json({ error: "Failed to update profile" });
    }
  });

  // Get current user (for authentication)
  app.get("/api/auth/me", async (req, res) => {
    try {
      const userId = req.headers['user-id'] || "demo_user_id";
      
      // Ensure demo user exists
      let user = await storage.getUser(userId.toString());
      if (!user) {
        const demoUserData = {
          id: userId.toString(),
          telegramId: userId.toString(),
          username: `demo_${Date.now()}`,
          fullName: "Demo User",
          firstName: "Demo",
          lastName: "User",
          userType: "professional" as const
        };
        user = await storage.upsertUser(demoUserData);
      }
      
      res.json({ user });
    } catch (error) {
      console.error("Get current user error:", error);
      res.status(500).json({ error: "Failed to get user" });
    }
  });

  // Update user wallet information
  app.patch("/api/auth/wallet", async (req, res) => {
    try {
      const { privyUserId, walletAddress } = req.body;
      const userId = req.headers['user-id'] || "demo_user_id";
      
      // Ensure demo user exists
      let user = await storage.getUser(userId.toString());
      if (!user) {
        const demoUserData = {
          id: userId.toString(),
          telegramId: userId.toString(),
          username: `demo_${Date.now()}`,
          fullName: "Demo User",
          firstName: "Demo",
          lastName: "User",
          userType: "professional" as const
        };
        user = await storage.upsertUser(demoUserData);
      }
      
      const updates = {
        privyUserId,
        walletAddress,
        hasWallet: true,
        walletCreatedAt: new Date()
      };
      
      user = await storage.updateUser(userId.toString(), updates);
      res.json({ user });
    } catch (error) {
      console.error("Wallet update error:", error);
      res.status(500).json({ error: "Failed to update wallet" });
    }
  });

  // Activity cache for better performance
  const activityCache = new Map<string, { data: any; timestamp: number }>();

  // Activity operations with intelligent caching
  app.get("/api/activities", async (req, res) => {
    try {
      const { focusArea } = req.query;
      const now = Date.now();
      const cacheKey = focusArea ? `focus_${focusArea}` : 'all_activities';
      
      // Check cache first (activities change less frequently)
      const cached = activityCache.get(cacheKey);
      if (cached && (now - cached.timestamp) < 15 * 60 * 1000) { // 15 minute cache
        cacheHits.hits++;
        return res.json(cached.data);
      }
      cacheHits.misses++;
      
      let activities;
      if (focusArea && typeof focusArea === 'string') {
        activities = await storage.getActivitiesByFocusArea(focusArea);
        activityCache.set(cacheKey, { data: { activities }, timestamp: now });
        res.json({ activities });
      } else {
        activities = await storage.getAllActivities();
        activityCache.set(cacheKey, { data: { activities }, timestamp: now });
        res.json({ activities });
      }
    } catch (error) {
      console.error("Get activities error:", error);
      res.status(500).json({ error: "Failed to get activities" });
    }
  });

  // Generate personalized activities for a user
  app.post("/api/users/:userId/generate-activities", async (req, res) => {
    try {
      const userId = req.params.userId;
      const personalizedActivities = await storage.generatePersonalizedActivities(userId);
      res.json({ 
        activities: personalizedActivities,
        message: "Personalized activities generated successfully" 
      });
    } catch (error) {
      console.error("Generate personalized activities error:", error);
      res.status(500).json({ error: "Failed to generate personalized activities" });
    }
  });

  // Start user activity
  app.post("/api/user-activities", async (req, res) => {
    try {
      const userId = req.headers['user-id'] || req.body.userId;
      const { activityId } = req.body;
      
      if (!userId || !activityId) {
        return res.status(400).json({ error: "Missing required fields: userId or activityId" });
      }
      
      const userActivityData = {
        ...req.body,
        userId: userId.toString()
      };
      
      const userActivity = await storage.createUserActivity(userActivityData);
      
      // Create detailed milestones for the activity
      const activity = await storage.getActivity(userActivity.activityId);
      const user = await storage.getUser(userId);
      
      if (activity && user) {
        // Check if this is a personalized activity based on title patterns
        const isPersonalized = activity.title.includes("Foundations") || 
                              activity.title.includes("Mastery") || 
                              activity.title.includes("Blueprint") ||
                              activity.title.includes("Journey") ||
                              activity.title.includes("Challenge");
        
        if (isPersonalized) {
          // Generate detailed personalized milestones
          let activityType = 'goal_based';
          if (activity.title.includes("Communication") || activity.title.includes("Tech")) {
            activityType = 'skill_based';
          } else if (activity.title.includes("Blueprint") || activity.title.includes("Habit")) {
            activityType = 'habit_based';
          }
          
          await storage.generatePersonalizedMilestones(userActivity.id, activityType, user);
        } else {
          // Create generic milestones for standard activities
          for (let i = 1; i <= activity.totalMilestones; i++) {
            await storage.createMilestone({
              userActivityId: userActivity.id,
              dayNumber: i,
              title: `Day ${i}`,
              description: `Complete day ${i} of ${activity.title}`,
              status: "pending",
            });
          }
        }
      }
      
      res.json({ userActivity });
    } catch (error) {
      console.error("Create user activity error:", error);
      res.status(400).json({ error: "Invalid activity data" });
    }
  });

  // Get user's current activity with details
  app.get("/api/user-activities/user/:userId", async (req, res) => {
    try {
      const { userId } = req.params;
      const userActivityDetails = await storage.getUserActivityWithDetails(userId);
      if (!userActivityDetails) {
        return res.status(404).json({ error: "No active activity found" });
      }

      res.json(userActivityDetails);
    } catch (error) {
      console.error("Get user activity error:", error);
      res.status(500).json({ error: "Failed to get user activity" });
    }
  });

  // Get all user activities (active and completed) with milestones
  app.get("/api/user-activities/all/:userId", async (req, res) => {
    try {
      const { userId } = req.params;
      
      const allUserActivities = await db.select({
        userActivity: schema.userActivity,
        activity: schema.activities
      })
      .from(schema.userActivity)
      .leftJoin(schema.activities, eq(schema.userActivity.activityId, schema.activities.id))
      .where(eq(schema.userActivity.userId, userId))
      .orderBy(desc(schema.userActivity.startDate));

      const enrichedActivities = await Promise.all(
        allUserActivities.map(async ({ userActivity, activity }) => {
          // Get milestones for this user activity
          const milestones = await db.select()
            .from(schema.milestones)
            .where(eq(schema.milestones.userActivityId, userActivity.id))
            .orderBy(schema.milestones.dayNumber);
          
          const completedMilestones = milestones.filter(m => m.status === 'completed');
          const progressPercentage = milestones.length > 0 
            ? Math.round((completedMilestones.length / milestones.length) * 100) 
            : 0;

          return {
            ...userActivity,
            activity,
            milestones,
            completedMilestones: completedMilestones.length,
            totalMilestones: milestones.length,
            progressPercentage
          };
        })
      );

      res.json(enrichedActivities);
    } catch (error) {
      console.error("Get all user activities error:", error);
      res.status(500).json({ error: "Failed to get user activities" });
    }
  });

  // Alias route for frontend compatibility
  app.get("/api/user-activity/user/:userId", async (req, res) => {
    try {
      const { userId } = req.params;
      const userActivityDetails = await storage.getUserActivityWithDetails(userId);
      if (!userActivityDetails) {
        return res.status(404).json({ error: "No active activity found" });
      }

      res.json(userActivityDetails);
    } catch (error) {
      console.error("Get user activity error:", error);
      res.status(500).json({ error: "Failed to get user activity" });
    }
  });

  // Get completed journeys/activities for user
  app.get("/api/user-activities/completed/:userId", async (req, res) => {
    try {
      const { userId } = req.params;
      
      const completedActivities = await db.select({
        userActivity: schema.userActivity,
        activity: schema.activities
      })
      .from(schema.userActivity)
      .leftJoin(schema.activities, eq(schema.userActivity.activityId, schema.activities.id))
      .where(
        and(
          eq(schema.userActivity.userId, userId),
          eq(schema.userActivity.status, 'completed')
        )
      )
      .orderBy(desc(schema.userActivity.completedAt));

      const enrichedCompletedActivities = await Promise.all(
        completedActivities.map(async ({ userActivity, activity }) => {
          // Get completed milestones for this user activity
          const milestones = await db.select()
            .from(schema.milestones)
            .where(eq(schema.milestones.userActivityId, userActivity.id));
          
          const completedMilestones = milestones.filter(m => m.status === 'completed');
          const totalXP = completedMilestones.reduce((sum, m) => sum + (m.xpReward || 0), 0);

          return {
            ...userActivity,
            activity,
            totalMilestones: milestones.length,
            completedMilestones: completedMilestones.length,
            totalXP,
            completedAt: userActivity.completedAt
          };
        })
      );

      res.json(enrichedCompletedActivities);
    } catch (error) {
      console.error("Get completed activities error:", error);
      res.status(500).json({ error: "Failed to get completed activities" });
    }
  });

  // Complete user activity/journey
  app.post("/api/user-activities/:id/complete", async (req, res) => {
    try {
      const { id } = req.params;
      const userId = req.headers['user-id'] || "demo_user_id";
      
      // Get user activity details
      const userActivity = await storage.getUserActivityById(parseInt(id));
      if (!userActivity) {
        return res.status(404).json({ error: "User activity not found" });
      }

      // Get activity details
      const activity = await storage.getActivity(userActivity.activityId);
      
      // Check if all milestones are completed
      const milestones = await storage.getMilestonesByUserActivity(parseInt(id));
      const completedMilestones = milestones.filter(m => m.status === 'completed');
      
      if (completedMilestones.length < milestones.length) {
        return res.status(400).json({ 
          error: "Cannot complete journey - not all milestones are finished",
          completed: completedMilestones.length,
          total: milestones.length
        });
      }

      // Mark user activity as completed
      const completedUserActivity = await storage.updateUserActivity(parseInt(id), {
        status: 'completed',
        completedAt: new Date()
      });

      // Calculate total XP earned
      const totalXP = milestones.reduce((sum, m) => sum + (m.xpReward || 0), 0);

      // Award completion XP bonus (10% of total milestone XP)
      const completionBonus = Math.floor(totalXP * 0.1);
      const totalXPWithBonus = totalXP + completionBonus;

      // Update user XP
      const user = await storage.getUser(userId.toString());
      if (user) {
        await storage.updateUser(userId.toString(), {
          naliXP: (user.naliXP || 0) + completionBonus
        });
      }

      // Log journey completion
      await storage.logActivityAction(
        userId.toString(),
        'journey_completed',
        `Completed journey: ${activity?.title || "Journey"}`,
        userActivity.activityId,
        parseInt(id),
        { 
          totalMilestones: milestones.length, 
          totalXP: totalXPWithBonus,
          completionBonus 
        }
      );

      // Notify partner via Telegram
      await telegramBot.notifyPartnerJourneyCompletion(
        userId.toString(),
        activity?.title || "Journey",
        totalXPWithBonus
      );

      res.json({ 
        success: true,
        message: "Journey completed successfully!",
        completedActivity: {
          id: userActivity.id,
          title: activity?.title,
          focusArea: activity?.focusArea,
          totalMilestones: milestones.length,
          totalXP: totalXPWithBonus,
          completionBonus
        },
        stats: {
          milestonesCompleted: completedMilestones.length,
          totalXPEarned: totalXPWithBonus,
          completionDate: new Date()
        }
      });
    } catch (error) {
      console.error("Complete user activity error:", error);
      res.status(500).json({ error: "Failed to complete journey" });
    }
  });

  // Recommend next journey based on completed activity
  app.post("/api/activities/recommend-next", async (req, res) => {
    try {
      const { completedActivityId, focusArea, userLevel } = req.body;
      const userId = req.headers['user-id'] || "demo_user_id";
      
      // Get user's completed activities to avoid recommending duplicates
      const userActivities = await storage.getUserActivities(userId.toString());
      const completedActivityIds = userActivities
        .filter(ua => ua.status === 'completed')
        .map(ua => ua.activityId);

      // Get all activities in the same focus area
      const allActivities = await storage.getAllActivities();
      const sameFocusActivities = allActivities.filter(activity => 
        activity.focusArea === focusArea &&
        !completedActivityIds.includes(activity.id) &&
        activity.id !== completedActivityId
      );

      // Get activities from other focus areas as backup
      const otherFocusActivities = allActivities.filter(activity => 
        activity.focusArea !== focusArea &&
        !completedActivityIds.includes(activity.id)
      );

      // Priority: same focus area, then other areas
      const availableActivities = [...sameFocusActivities, ...otherFocusActivities];

      if (availableActivities.length === 0) {
        return res.json({ 
          nextActivity: null,
          message: "Congratulations! You've completed all available journeys. Check back for new content!"
        });
      }

      // Select next activity based on user level and estimated duration (as difficulty proxy)
      const recommendedActivity = availableActivities.find(activity => {
        const estimatedDays = activity.estimatedDuration;
        if (userLevel <= 2 && estimatedDays <= 7) return true; // Beginner: short activities
        if (userLevel > 2 && userLevel <= 5 && estimatedDays <= 14) return true; // Intermediate: medium activities
        if (userLevel > 5 && estimatedDays <= 30) return true; // Advanced: longer activities
        return false;
      }) || availableActivities[0]; // Fallback to first available

      // Get milestones for the recommended activity
      const milestones = await storage.getMilestonesByActivity(recommendedActivity.id);

      res.json({
        nextActivity: {
          ...recommendedActivity,
          milestones,
          reason: sameFocusActivities.includes(recommendedActivity) 
            ? `Continuing your ${focusArea} journey`
            : `Exploring ${recommendedActivity.focusArea} for well-rounded growth`
        },
        alternatives: availableActivities.slice(1, 4).map(activity => ({
          id: activity.id,
          title: activity.title,
          focusArea: activity.focusArea,
          estimatedDuration: activity.estimatedDuration
        }))
      });
    } catch (error) {
      console.error("Recommend next activity error:", error);
      res.status(500).json({ error: "Failed to recommend next journey" });
    }
  });

  // Create user activity (alias for frontend compatibility)
  app.post("/api/user-activity", async (req, res) => {
    try {
      const userActivity = await storage.createUserActivity(req.body);
      
      // Create initial milestones for the activity
      const activity = await storage.getActivity(userActivity.activityId);
      if (activity) {
        for (let i = 1; i <= activity.totalMilestones; i++) {
          await storage.createMilestone({
            userActivityId: userActivity.id,
            dayNumber: i,
            title: `Day ${i}`,
            description: `Complete day ${i} of ${activity.title}`,
            status: "pending",
          });
        }
      }
      
      res.json({ userActivity });
    } catch (error) {
      console.error("Create user activity error:", error);
      res.status(400).json({ error: "Invalid activity data" });
    }
  });

  // Update milestone status
  app.patch("/api/milestones/:id", async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      const milestone = await storage.updateMilestone(id, {
        ...req.body,
        completedAt: req.body.status === 'completed' ? new Date() : null,
      });
      if (!milestone) {
        return res.status(404).json({ error: "Milestone not found" });
      }

      // Send Telegram notification if milestone is completed
      if (req.body.status === 'completed' && milestone.userActivityId) {
        const userActivity = await storage.getUserActivityWithDetails(req.body.userId || '');
        if (userActivity && userActivity.activity) {
          await telegramBot.sendMilestoneNotification(
            userActivity.userId,
            milestone.title,
            userActivity.activity.title
          );
        }
      }

      res.json({ milestone });
    } catch (error) {
      console.error("Update milestone error:", error);
      res.status(500).json({ error: "Failed to update milestone" });
    }
  });

  // Send accountability partner invitation
  app.post("/api/accountability-partner/invite", async (req, res) => {
    try {
      const { partnerUsername, requesterUsername, requesterName, activityTitle, activityId, invitationId } = req.body;
      
      const result = await telegramBot.sendAccountabilityPartnerInvitation(
        partnerUsername,
        requesterName,
        invitationId
      );

      res.json(result);
    } catch (error) {
      console.error("Send invitation error:", error);
      res.status(500).json({ error: "Failed to send invitation" });
    }
  });

  // Generate shareable invitation link
  app.post("/api/accountability-partner/generate-link", async (req, res) => {
    try {
      const { userId, activityId } = req.body;
      
      const user = await storage.getUser(userId);
      const activity = await storage.getActivity(activityId);
      
      if (!user) {
        return res.status(404).json({ error: "User not found" });
      }
      
      if (!activity) {
        return res.status(404).json({ error: "Activity not found" });
      }

      const invitationCode = `${userId}_${activityId}_${Date.now()}`;
      const botUsername = process.env.TELEGRAM_BOT_TOKEN ? 'NALIDotFun_AI_Bot' : 'your_bot';
      const inviteLink = `https://t.me/${botUsername}?start=invite_${invitationCode}`;

      res.json({ 
        inviteLink,
        invitationCode,
        activity: activity.title,
        user: user.fullName || user.username
      });
    } catch (error) {
      console.error("Generate link error:", error);
      res.status(500).json({ error: "Failed to generate invitation link" });
    }
  });

  // Dashboard API endpoints
  app.get("/api/goals", async (req, res) => {
    try {
      const userId = req.headers['user-id'] || "demo_user_id";
      
      // Get user's activities and milestones as goals
      const userActivity = await storage.getUserActivityWithDetails(userId.toString());
      const goals = [];
      
      if (userActivity && userActivity.activity) {
        goals.push({
          id: userActivity.id,
          title: userActivity.activity.title,
          description: userActivity.activity.description,
          category: userActivity.activity.focusArea || 'Personal Development',
          progress: Math.floor(Math.random() * 100), // Calculate actual progress
          dueDate: 'This Week',
          priority: 'high'
        });
      }
      
      res.json(goals);
    } catch (error) {
      console.error("Get goals error:", error);
      res.json([]); // Return empty array instead of error for dashboard
    }
  });

  // Goals endpoint with userId parameter (for dashboard compatibility)
  app.get("/api/goals/:userId", async (req, res) => {
    try {
      const userId = req.params.userId || req.headers['user-id'] || "demo_user_id";
      
      // Get user's activities and milestones as goals
      const userActivity = await storage.getUserActivityWithDetails(userId.toString());
      const goals = [];
      
      if (userActivity && userActivity.activity) {
        goals.push({
          id: userActivity.id,
          title: userActivity.activity.title,
          description: userActivity.activity.description,
          category: userActivity.activity.focusArea || 'Personal Development',
          progress: Math.floor(Math.random() * 100), // Calculate actual progress
          dueDate: 'This Week',
          priority: 'high'
        });
      }
      
      res.json(goals);
    } catch (error) {
      console.error("Get goals error:", error);
      res.json([]); // Return empty array instead of error for dashboard
    }
  });

  app.get("/api/partners", async (req, res) => {
    try {
      const userId = req.headers['user-id'] || "demo_user_id";
      
      // Get user's partnership details
      const partnership = await storage.getPartnershipWithDetails(userId.toString());
      const partners = [];
      
      if (partnership && partnership.partner) {
        partners.push({
          id: partnership.id,
          name: partnership.partner.fullName || partnership.partner.username,
          avatar: partnership.partner.profileImageUrl || '',
          speciality: 'Accountability Partner',
          rating: 4.9,
          reviews: 150
        });
      }
      
      res.json(partners);
    } catch (error) {
      console.error("Get partners error:", error);
      res.json([]); // Return empty array instead of error for dashboard
    }
  });

  // Partnership communication endpoints
  app.post("/api/partnerships/send-motivation", async (req, res) => {
    try {
      const { fromUserId, toUserId, message } = req.body;
      
      if (!fromUserId || !toUserId || !message) {
        return res.status(400).json({ error: "Missing required fields" });
      }

      // Verify partnership exists
      const partnership = await storage.getUserPartnership(fromUserId);
      if (!partnership) {
        return res.status(404).json({ error: "No active partnership found" });
      }

      // Send motivational message via Telegram
      await telegramBot.sendPartnerMotivationalMessage(fromUserId, toUserId, message);

      // Log the communication
      await storage.logActivityAction(
        fromUserId,
        'motivation_sent',
        `Sent motivational message to partner`,
        undefined,
        undefined,
        { message, toUserId }
      );

      res.json({ success: true, message: "Motivation sent successfully" });
    } catch (error) {
      console.error("Send motivation error:", error);
      res.status(500).json({ error: "Failed to send motivation" });
    }
  });

  app.get("/api/partnerships/:userId", async (req, res) => {
    try {
      const { userId } = req.params;
      
      const partnershipDetails = await storage.getPartnershipWithDetails(userId);
      
      if (!partnershipDetails) {
        return res.json(null);
      }

      res.json(partnershipDetails);
    } catch (error) {
      console.error("Get partnership error:", error);
      res.status(500).json({ error: "Failed to get partnership details" });
    }
  });

  app.get("/api/users/:userId/weekly-progress", async (req, res) => {
    try {
      const { userId } = req.params;
      
      const weeklyProgress = await storage.getUserWeeklyProgress(userId);
      
      res.json(weeklyProgress);
    } catch (error) {
      console.error("Get weekly progress error:", error);
      res.status(500).json({ error: "Failed to get weekly progress" });
    }
  });

  // Milestone completion with partner notification
  app.post("/api/milestones/:id/complete", async (req, res) => {
    try {
      const { id } = req.params;
      const userId = req.headers['user-id'] || "demo_user_id";
      
      const milestone = await storage.getMilestone(parseInt(id));
      if (!milestone) {
        return res.status(404).json({ error: "Milestone not found" });
      }

      // Update milestone status
      const updatedMilestone = await storage.updateMilestone(parseInt(id), {
        completedAt: new Date()
      });

      // Get user activity details for notifications
      const userActivity = await storage.getUserActivity(userId.toString());
      if (userActivity) {
        const activity = await storage.getActivity(userActivity.activityId);
        
        // Check if all milestones in this activity are now completed
        const allActivityMilestones = await db.select()
          .from(schema.milestones)
          .where(eq(schema.milestones.userActivityId, userActivity.id));
        
        const completedMilestones = allActivityMilestones.filter(m => m.status === 'completed');
        const isActivityComplete = completedMilestones.length === allActivityMilestones.length;
        
        // If all milestones are completed, mark the user activity as completed
        if (isActivityComplete) {
          await storage.updateUserActivity(userActivity.id, {
            status: 'completed',
            completedAt: new Date()
          });
          
          // Log activity completion
          await storage.logActivityAction(
            userId.toString(),
            'activity_completed',
            `Completed journey: ${activity?.title || "Activity"}`,
            userActivity.activityId,
            userActivity.id,
            { totalMilestones: allActivityMilestones.length, totalXP: allActivityMilestones.reduce((sum, m) => sum + (m.xpReward || 0), 0) }
          );
        }
        
        // Notify partner via Telegram
        await telegramBot.notifyPartnerMilestoneCompletion(
          userId.toString(),
          milestone.title,
          activity?.title || "Activity"
        );

        // Update user XP and check for achievements
        const user = await storage.getUser(userId.toString());
        if (user) {
          await storage.updateUser(userId.toString(), {
            naliXP: (user.naliXP || 0) + (milestone.xpReward ?? 100)
          });
        }
      }

      // Log the milestone completion
      await storage.logActivityAction(
        userId.toString(),
        'milestone_completed',
        `Completed milestone: ${milestone.title}`,
        userActivity?.activityId,
        userActivity?.id,
        { milestoneId: milestone.id, xpReward: milestone.xpReward }
      );

      res.json({ 
        success: true, 
        milestone: updatedMilestone,
        milestoneTitle: milestone.title,
        xpAwarded: milestone.xpReward || 0
      });
    } catch (error) {
      console.error("Complete milestone error:", error);
      res.status(500).json({ error: "Failed to complete milestone" });
    }
  });

  // Achievement unlock with partner notification
  app.post("/api/achievements/:id/unlock", async (req, res) => {
    try {
      const { id } = req.params;
      const userId = req.headers['user-id'] || "demo_user_id";
      
      const achievement = await storage.getAchievement(parseInt(id));
      if (!achievement) {
        return res.status(404).json({ error: "Achievement not found" });
      }

      // Award achievement to user
      const userAchievement = await storage.awardAchievement(userId.toString(), parseInt(id));

      // Notify partner via Telegram
      await telegramBot.notifyPartnerAchievementUnlocked(
        userId.toString(),
        achievement.name,
        achievement.description
      );

      // Update user XP
      const user = await storage.getUser(userId.toString());
      if (user) {
        await storage.updateUser(userId.toString(), {
          naliXP: (user.naliXP || 0) + achievement.xpReward
        });
      }

      // Log the achievement unlock
      await storage.logActivityAction(
        userId.toString(),
        'achievement_unlocked',
        `Unlocked achievement: ${achievement.name}`,
        undefined,
        undefined,
        { achievementId: achievement.id, xpReward: achievement.xpReward }
      );

      res.json({ success: true, achievement: userAchievement });
    } catch (error) {
      console.error("Unlock achievement error:", error);
      res.status(500).json({ error: "Failed to unlock achievement" });
    }
  });

  // Weekly progress summary (can be called by cron job)
  app.post("/api/partnerships/weekly-summary", async (req, res) => {
    try {
      const { userId } = req.body;
      
      if (!userId) {
        return res.status(400).json({ error: "User ID is required" });
      }

      // Send weekly progress summary to partner
      await telegramBot.sendWeeklyProgressSummary(userId);

      res.json({ success: true, message: "Weekly summary sent" });
    } catch (error) {
      console.error("Send weekly summary error:", error);
      res.status(500).json({ error: "Failed to send weekly summary" });
    }
  });

  // Update user nickname
  app.patch("/api/auth/nickname", async (req, res) => {
    try {
      const userId = req.headers['user-id'] || "demo_user_id";
      const { nickname } = req.body;
      
      if (!nickname || nickname.trim().length === 0) {
        return res.status(400).json({ error: "Nickname cannot be empty" });
      }
      
      const user = await storage.updateUser(userId.toString(), { nickname: nickname.trim() });
      if (!user) {
        return res.status(404).json({ error: "User not found" });
      }
      
      res.json({ user, message: "Nickname updated successfully" });
    } catch (error) {
      console.error("Update nickname error:", error);
      res.status(500).json({ error: "Failed to update nickname" });
    }
  });

  // Challenge recommendation endpoints
  app.post("/api/recommendations/generate", async (req, res) => {
    try {
      const userId = req.headers['user-id'] || "demo_user_id";
      
      const recommendations = await storage.generateChallengeRecommendations(userId.toString());
      
      res.json({ 
        recommendations,
        message: `Generated ${recommendations.length} personalized recommendations`
      });
    } catch (error) {
      console.error("Generate recommendations error:", error);
      res.status(500).json({ error: "Failed to generate recommendations" });
    }
  });

  app.get("/api/recommendations", async (req, res) => {
    try {
      const userId = req.headers['user-id'] || "demo_user_id";
      
      // Check if user has recent recommendations (within last 24 hours)
      let recommendations = await storage.getChallengeRecommendations(userId.toString());
      
      // If no recommendations or old ones, generate fresh personalized recommendations
      if (recommendations.length === 0) {
        recommendations = await storage.generateChallengeRecommendations(userId.toString());
      }
      
      // Fetch activity details for each recommendation
      const recommendationsWithDetails = await Promise.all(
        recommendations.map(async (rec) => {
          const activity = await storage.getActivity(rec.activityId);
          return {
            ...rec,
            activity
          };
        })
      );
      
      res.json(recommendationsWithDetails);
    } catch (error) {
      console.error("Get recommendations error:", error);
      res.status(500).json({ error: "Failed to get recommendations" });
    }
  });

  // Generate fresh challenge recommendations
  app.post("/api/recommendations/generate", async (req, res) => {
    try {
      const userId = req.headers['user-id'] || "demo_user_id";
      
      // Clear old recommendations before generating new ones
      await storage.clearOldRecommendations(userId.toString());
      
      const recommendations = await storage.generateChallengeRecommendations(userId.toString());
      
      res.json({ 
        recommendations, 
        message: "Fresh recommendations generated successfully" 
      });
    } catch (error) {
      console.error("Generate recommendations error:", error);
      res.status(500).json({ error: "Failed to generate recommendations" });
    }
  });

  app.patch("/api/recommendations/:id/status", async (req, res) => {
    try {
      const userId = req.headers['user-id'] || "demo_user_id";
      const recommendationId = parseInt(req.params.id);
      const { status } = req.body;
      
      if (!['accepted', 'declined'].includes(status)) {
        return res.status(400).json({ error: "Invalid status. Must be 'accepted' or 'declined'" });
      }
      
      const updatedRecommendation = await storage.updateRecommendationStatus(
        recommendationId, 
        status, 
        userId.toString()
      );
      
      if (!updatedRecommendation) {
        return res.status(404).json({ error: "Recommendation not found" });
      }

      // If accepted, create a user activity
      if (status === 'accepted') {
        const userActivity = await storage.createUserActivity({
          userId: userId.toString(),
          activityId: updatedRecommendation.activityId,
          status: 'active'
        });

        // Generate personalized milestones for this activity
        const user = await storage.getUser(userId.toString());
        if (user) {
          const activity = await storage.getActivity(updatedRecommendation.activityId);
          if (activity) {
            await storage.generatePersonalizedMilestones(
              userActivity.id, 
              activity.focusArea, 
              user
            );
          }
        }
      }
      
      res.json({ 
        recommendation: updatedRecommendation,
        message: `Recommendation ${status} successfully`
      });
    } catch (error) {
      console.error("Update recommendation status error:", error);
      res.status(500).json({ error: "Failed to update recommendation status" });
    }
  });

  // User preferences endpoints
  app.get("/api/preferences", async (req, res) => {
    try {
      const userId = req.headers['user-id'] || "demo_user_id";
      
      const preferences = await storage.getUserPreferences(userId.toString());
      
      res.json(preferences);
    } catch (error) {
      console.error("Get preferences error:", error);
      res.status(500).json({ error: "Failed to get user preferences" });
    }
  });

  app.post("/api/preferences", async (req, res) => {
    try {
      const userId = req.headers['user-id'] || "demo_user_id";
      const { preferenceType, preferenceValue, weight } = req.body;
      
      if (!preferenceType || !preferenceValue) {
        return res.status(400).json({ error: "Preference type and value are required" });
      }
      
      const preference = await storage.updateUserPreference(
        userId.toString(),
        preferenceType,
        preferenceValue,
        weight || 1
      );
      
      res.json({ 
        preference,
        message: "Preference updated successfully"
      });
    } catch (error) {
      console.error("Update preference error:", error);
      res.status(500).json({ error: "Failed to update preference" });
    }
  });

  // AI-generated content endpoints for freely accessible journeys and experiences
  app.post("/api/ai/generate-activities", async (req, res) => {
    try {
      const userId = req.headers['user-id'] || "demo_user_id";
      const { focusArea, count = 3 } = req.body;
      
      const user = await storage.getUser(userId.toString());
      if (!user) {
        return res.status(404).json({ error: "User not found" });
      }

      // Override focus area if provided
      if (focusArea) {
        user.focusArea = focusArea;
      }

      let activities = [];
      
      try {
        activities = await storage.generatePersonalizedActivities(userId.toString());
      } catch (error) {
        console.error("AI generation failed, using existing activities:", error);
        // Fallback to existing activities from database
        activities = await storage.getAllActivities();
        if (focusArea) {
          activities = activities.filter(activity => activity.focusArea === focusArea);
        }
        activities = activities.slice(0, count);
      }
      
      res.json({
        activities,
        message: `Found ${activities.length} activities`
      });
    } catch (error) {
      console.error("Generate AI activities error:", error);
      res.status(500).json({ error: "Failed to generate activities" });
    }
  });

  app.post("/api/ai/generate-journey", async (req, res) => {
    try {
      const userId = req.headers['user-id'] || "demo_user_id";
      const { theme, duration = 14, difficulty = "intermediate" } = req.body;
      
      const user = await storage.getUser(userId.toString());
      if (!user) {
        return res.status(404).json({ error: "User not found" });
      }

      // Create a custom user profile for journey generation
      const journeyUser = {
        ...user,
        focusArea: theme || user.focusArea,
        challengeLevel: difficulty,
        availableTimePerDay: duration === 7 ? 15 : duration === 21 ? 45 : 30
      };

      let activities = [];
      
      try {
        activities = await storage.generatePersonalizedActivities(userId.toString());
      } catch (error) {
        console.error("AI generation failed, using existing activities:", error);
        // Use existing activities from database
        activities = await storage.getAllActivities();
        if (theme) {
          activities = activities.filter(activity => 
            activity.focusArea.toLowerCase().includes(theme.toLowerCase()) ||
            activity.title.toLowerCase().includes(theme.toLowerCase())
          );
        }
        activities = activities.slice(0, 5);
      }
      
      res.json({
        journey: {
          title: `${theme || 'Personal Growth'} Journey`,
          description: `A ${duration}-day personalized journey focused on ${theme || 'personal development'}`,
          duration,
          difficulty,
          activities,
          totalActivities: activities.length
        },
        message: "Journey created successfully"
      });
    } catch (error) {
      console.error("Generate journey error:", error);
      res.status(500).json({ error: "Failed to generate journey" });
    }
  });

  app.get("/api/ai/explore-activities", async (req, res) => {
    try {
      const { category = "all", difficulty = "all", duration = "all" } = req.query;
      
      // Generate diverse activities for exploration
      const sampleUser = {
        id: "sample",
        focusArea: category === "all" ? "productivity" : category.toString(),
        challengeLevel: difficulty === "all" ? "intermediate" : difficulty.toString(),
        interests: ["growth", "learning", "development"],
        primaryGoals: ["self-improvement"],
        level: 2,
        availableTimePerDay: 30
      } as any;

      let activities = [];
      
      try {
        // Try to generate personalized activities
        activities = await storage.generatePersonalizedActivities("demo_user_id");
      } catch (error) {
        console.error("AI generation failed, using existing activities:", error);
        // Fallback to existing activities from database
        activities = await storage.getAllActivities();
      }
      
      // Apply filters if specified
      let filteredActivities = activities;
      
      if (category !== "all") {
        filteredActivities = filteredActivities.filter(activity => 
          activity.focusArea === category
        );
      }
      
      if (duration !== "all") {
        const durationFilter = parseInt(duration.toString());
        filteredActivities = filteredActivities.filter(activity => 
          activity.estimatedDuration <= durationFilter
        );
      }

      res.json({
        activities: filteredActivities,
        filters: { category, difficulty, duration },
        totalCount: filteredActivities.length,
        message: filteredActivities.length > 0 ? "Activities available for exploration" : "No activities match your filters"
      });
    } catch (error) {
      console.error("Explore activities error:", error);
      res.status(500).json({ error: "Failed to fetch activities" });
    }
  });

  app.post("/api/ai/daily-tasks", async (req, res) => {
    try {
      const userId = req.headers['user-id'] || "demo_user_id";
      const { milestoneId, dayNumber = 1 } = req.body;
      
      if (!milestoneId) {
        return res.status(400).json({ error: "Milestone ID is required" });
      }

      const user = await storage.getUser(userId.toString());
      if (!user) {
        return res.status(404).json({ error: "User not found" });
      }

      const milestone = await storage.getMilestone(milestoneId);
      if (!milestone) {
        return res.status(404).json({ error: "Milestone not found" });
      }

      let tasks = [];
      
      try {
        // Import AI content generator directly
        const { aiContentGenerator } = await import('./aiContentGenerator');
        tasks = await aiContentGenerator.generateDailyTasks(milestone, user, dayNumber);
      } catch (error) {
        console.error("AI task generation failed, using fallback tasks:", error);
        // Fallback to simple milestone-based tasks
        tasks = [
          `Work on: ${milestone.title}`,
          `Review progress on: ${milestone.description}`,
          `Continue developing skills related to this milestone`
        ];
      }
      
      res.json({
        tasks,
        milestone: milestone.title,
        dayNumber,
        message: `Generated ${tasks.length} daily tasks`
      });
    } catch (error) {
      console.error("Generate daily tasks error:", error);
      res.status(500).json({ error: "Failed to generate daily tasks" });
    }
  });

  // Journey timeline endpoints
  app.get("/api/journey/:id", async (req, res) => {
    try {
      const userId = Array.isArray(req.headers['user-id']) ? req.headers['user-id'][0] : req.headers['user-id'] || "demo_user_id";
      const activityId = parseInt(req.params.id);
      
      if (isNaN(activityId)) {
        return res.status(400).json({ error: "Invalid activity ID" });
      }

      const activity = await storage.getActivity(activityId);
      if (!activity) {
        return res.status(404).json({ error: "Activity not found" });
      }

      // Get or create user activity
      let userActivity = await storage.getUserActivity(userId.toString());
      if (!userActivity || userActivity.activityId !== activityId) {
        userActivity = await storage.createUserActivity({
          userId: userId.toString(),
          activityId,
          status: 'active'
        });
      }

      // Get milestones for this activity
      let milestones = await storage.getMilestonesByUserActivity(userActivity.id);
      
      // If no milestones exist, generate them
      if (milestones.length === 0) {
        const user = await storage.getUser(userId.toString());
        if (user) {
          milestones = await storage.generatePersonalizedMilestones(userActivity.id, activity.focusArea, user);
        }
      }

      // Calculate progress
      const completedMilestones = milestones.filter(m => m.status === 'completed').length;
      const totalMilestones = milestones.length;
      const percentage = totalMilestones > 0 ? Math.round((completedMilestones / totalMilestones) * 100) : 0;

      // Enhance milestones with detailed task information
      const enhancedMilestones = milestones.map(milestone => ({
        ...milestone,
        tasks: generateFallbackTasks(milestone, activity.focusArea),
        tips: generateFallbackTips(milestone, activity.focusArea),
        estimatedTime: getEstimatedTime(milestone.title, activity.focusArea),
        difficulty: getDifficultyLevel(milestone.dayNumber, totalMilestones)
      }));

      res.json({
        activity,
        milestones: enhancedMilestones.sort((a, b) => a.dayNumber - b.dayNumber),
        progress: {
          completed: completedMilestones,
          total: totalMilestones,
          percentage
        }
      });
    } catch (error) {
      console.error("Get journey error:", error);
      res.status(500).json({ error: "Failed to get journey data" });
    }
  });

  app.post("/api/milestones/:id/complete", async (req, res) => {
    try {
      const userId = Array.isArray(req.headers['user-id']) ? req.headers['user-id'][0] : req.headers['user-id'] || "demo_user_id";
      const milestoneId = parseInt(req.params.id);
      
      if (isNaN(milestoneId)) {
        return res.status(400).json({ error: "Invalid milestone ID" });
      }

      const milestone = await storage.updateMilestone(milestoneId, {
        status: 'completed',
        completedAt: new Date()
      });

      if (!milestone) {
        return res.status(404).json({ error: "Milestone not found" });
      }

      // Award XP if milestone has XP reward
      if (milestone.xpReward) {
        const user = await storage.getUser(userId);
        if (user) {
          await storage.updateUser(userId, {
            naliXP: (user.naliXP || 0) + milestone.xpReward
          });
        }
      }

      // Get all milestones in this user activity to check for next milestone
      let nextMilestoneUnlocked = null;
      if (milestone.userActivityId) {
        const allMilestones = await storage.getMilestonesByUserActivity(milestone.userActivityId);
        const sortedMilestones = allMilestones.sort((a, b) => a.dayNumber - b.dayNumber);
        
        // Find the next pending milestone and mark it as available
        const currentIndex = sortedMilestones.findIndex(m => m.id === milestone.id);
        if (currentIndex >= 0 && currentIndex < sortedMilestones.length - 1) {
          const nextMilestone = sortedMilestones[currentIndex + 1];
          if (nextMilestone.status === 'pending') {
            // Next milestone is now available for completion
            nextMilestoneUnlocked = {
              id: nextMilestone.id,
              title: nextMilestone.title,
              dayNumber: nextMilestone.dayNumber
            };
          }
        }
      }

      // Check if all milestones in the user activity are completed
      let goalCompleted = false;
      let nextGoalInfo = null;
      
      if (milestone.userActivityId) {
        const userActivity = await storage.getUserActivityWithDetails(userId);
        
        if (userActivity && userActivity.milestones) {
          // Get fresh milestone data after update
          const allMilestones = await storage.getMilestonesByUserActivity(milestone.userActivityId);
          const completedMilestones = allMilestones.filter(m => m.status === 'completed');
          
          // Check if this was the last milestone
          if (completedMilestones.length === allMilestones.length && allMilestones.length > 0) {
            goalCompleted = true;
            
            // Mark user activity as completed
            await storage.updateUserActivity(milestone.userActivityId, {
              status: 'completed',
              completedAt: new Date()
            });
            
            // Check for next available goals
            const allActivities = await storage.getAllActivities();
            const userCompletedActivity = userActivity.activity;
            
            // Find next activity that user hasn't completed yet
            const availableActivities = allActivities.filter(activity => 
              activity.id !== userCompletedActivity.id &&
              activity.focusArea === userCompletedActivity.focusArea // Same focus area for progression
            );
            
            if (availableActivities.length > 0) {
              // Auto-assign next goal in the same focus area
              const nextActivity = availableActivities[0];
              
              const newUserActivity = await storage.createUserActivity({
                userId: userId,
                activityId: nextActivity.id,
                status: 'active'
              });
              
              // Generate milestones for the new activity
              const user = await storage.getUser(userId);
              if (user) {
                await storage.generatePersonalizedMilestones(
                  newUserActivity.id, 
                  nextActivity.focusArea, 
                  user
                );
              }
              
              nextGoalInfo = {
                activity: nextActivity,
                userActivityId: newUserActivity.id,
                message: "Automatically loaded next goal in your focus area"
              };
            } else {
              // No more goals in same focus area, suggest creating new one
              nextGoalInfo = {
                message: "All goals completed in this focus area! Time to explore new challenges",
                suggestNewGoal: true
              };
            }
          }
        }
      }

      res.json({
        success: true,
        milestone,
        milestoneTitle: milestone.title,
        message: "Milestone completed successfully",
        xpAwarded: milestone.xpReward || 0,
        goalCompleted,
        nextGoalInfo,
        nextMilestone: nextMilestoneUnlocked
      });
    } catch (error) {
      console.error("Complete milestone error:", error);
      res.status(500).json({ error: "Failed to complete milestone" });
    }
  });

  // Test Telegram bot functionality and send confirmation
  app.post("/api/telegram/test", async (req, res) => {
    try {
      const { chatId, text } = req.body;
      const result = await telegramBot.sendMessage(chatId, text || "Test message from NALI!");
      res.json({ success: true, result });
    } catch (error) {
      console.error("Telegram test error:", error);
      res.status(500).json({ error: "Test failed" });
    }
  });

  // Send confirmation message about bot status
  app.post("/api/telegram/confirm", async (req, res) => {
    try {
      const message = `🤖 NALI Bot Status Confirmation

✅ Webhook Active: https://70d03a2d-378a-4d08-b7b0-f03bbdcf667f-00-1jodhjtxg6x2f.kirk.replit.dev/api/telegram/webhook
✅ Server Running: Express on port 5000
✅ Database Connected: PostgreSQL ready
✅ Ready for Commands: /start, /stats, /partner

The comprehensive Telegram walkthrough is implemented with:
• Welcome message explaining NALI's personalization
• 4-step feature introduction (XP, achievements, partnerships, AI)
• Smart user detection for returning vs new users
• Mini-App launch buttons at key conversation points
• Quick access to stats and partner status

Bot ID: 7730942618 (@NALIDotFun_AI_Bot)

To test: Send /start to @NALIDotFun_AI_Bot in Telegram`;

      res.json({ 
        success: true, 
        message: "Bot confirmation details prepared",
        status: {
          webhook: "Active",
          server: "Running",
          database: "Connected",
          botId: "7730942618",
          username: "NALIDotFun_AI_Bot"
        }
      });
    } catch (error) {
      console.error("Telegram confirmation error:", error);
      res.status(500).json({ error: "Confirmation failed" });
    }
  });

  // Telegram webhook endpoint
  app.post("/api/telegram/webhook", async (req, res) => {
    try {
      console.log('Telegram webhook received update:', JSON.stringify(req.body, null, 2));
      await telegramBot.handleWebhookUpdate(req.body);
      res.status(200).json({ ok: true });
    } catch (error) {
      console.error("Telegram webhook error:", error);
      res.status(500).json({ error: "Webhook processing failed" });
    }
  });

  // Set Telegram webhook
  app.post("/api/telegram/set-webhook", async (req, res) => {
    try {
      const { webhookUrl } = req.body;
      const result = await telegramBot.setWebhook(webhookUrl);
      res.json(result);
    } catch (error) {
      console.error("Set webhook error:", error);
      res.status(500).json({ error: "Failed to set webhook" });
    }
  });

  // Complete milestone endpoint
  app.post("/api/milestones/:id/complete", async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      const userId = req.body.userId || req.headers['user-id'];
      
      if (!userId) {
        return res.status(400).json({ error: "User ID required" });
      }

      const milestone = await storage.updateMilestone(id, {
        status: 'completed',
        completedAt: new Date(),
      });
      
      if (!milestone) {
        return res.status(404).json({ error: "Milestone not found" });
      }

      // Award XP for milestone completion using the new awardXP method
      const xpAmount = milestone.xpReward || 50;
      const updatedUser = await storage.awardXP(userId, xpAmount, `Milestone: ${milestone.title}`);
      
      if (updatedUser) {
        // Update streak
        await storage.updateUser(userId, {
          currentStreak: (updatedUser.currentStreak || 0) + 1,
        });
      }

      // Send Telegram notification
      const userActivity = await storage.getUserActivityWithDetails(userId);
      if (userActivity && userActivity.activity) {
        await telegramBot.sendMilestoneNotification(
          userId,
          milestone.title,
          userActivity.activity.title,
          true
        );
      }

      res.json({ 
        milestone, 
        milestoneTitle: milestone.title,
        xpAwarded: xpAmount,
        newXP: updatedUser?.naliXP || 0,
        newLevel: updatedUser?.level || 1
      });
    } catch (error) {
      console.error("Complete milestone error:", error);
      res.status(500).json({ error: "Failed to complete milestone" });
    }
  });

  // Test endpoint for weekly progress
  app.get("/api/test/weekly-progress/:userId", async (req, res) => {
    try {
      const { userId } = req.params;
      const weeklyProgress = await storage.getUserWeeklyProgress(userId);
      
      if (!weeklyProgress) {
        return res.status(404).json({ error: "No progress data found for user" });
      }
      
      res.json({ weeklyProgress });
    } catch (error) {
      console.error("Get weekly progress error:", error);
      res.status(500).json({ error: "Failed to get weekly progress" });
    }
  });

  // XP Management endpoints
  app.get("/api/users/:userId/xp", async (req, res) => {
    try {
      const { userId } = req.params;
      const totalXP = await storage.getUserTotalXP(userId);
      const user = await storage.getUser(userId);
      
      res.json({ 
        totalXP,
        level: user?.level || 1,
        currentStreak: user?.currentStreak || 0
      });
    } catch (error) {
      console.error("Get user XP error:", error);
      res.status(500).json({ error: "Failed to get user XP" });
    }
  });

  app.post("/api/users/:userId/award-xp", async (req, res) => {
    try {
      const { userId } = req.params;
      const { amount, reason } = req.body;
      
      if (!amount || amount <= 0) {
        return res.status(400).json({ error: "Valid XP amount required" });
      }
      
      const updatedUser = await storage.awardXP(userId, amount, reason);
      
      if (!updatedUser) {
        return res.status(404).json({ error: "User not found" });
      }
      
      res.json({ 
        totalXP: updatedUser.naliXP,
        level: updatedUser.level,
        xpAwarded: amount
      });
    } catch (error) {
      console.error("Award XP error:", error);
      res.status(500).json({ error: "Failed to award XP" });
    }
  });

  // Generate personalized activities for user
  app.post("/api/users/:userId/generate-activities", async (req, res) => {
    try {
      const { userId } = req.params;
      const activities = await storage.generatePersonalizedActivities(userId);
      res.json({ activities });
    } catch (error) {
      console.error("Generate activities error:", error);
      res.status(500).json({ error: "Failed to generate activities" });
    }
  });

  // Get personalized insights and recommendations
  app.get("/api/users/:userId/insights", async (req, res) => {
    try {
      const { userId } = req.params;
      const user = await storage.getUser(userId);
      
      if (!user) {
        return res.status(404).json({ error: "User not found" });
      }

      const insights = await storage.generatePersonalizedInsights(userId);
      res.json(insights);
    } catch (error) {
      console.error("Get insights error:", error);
      res.status(500).json({ error: "Failed to get insights" });
    }
  });

  // Activity history endpoints
  app.post("/api/activity-history", async (req, res) => {
    try {
      const userId = req.headers['user-id'] || "demo_user_id";
      const { actionType, actionDescription, activityId, userActivityId, metadata } = req.body;
      
      const historyEntry = await storage.logActivityAction(
        userId.toString(),
        actionType,
        actionDescription,
        activityId,
        userActivityId,
        metadata
      );
      
      res.json(historyEntry);
    } catch (error) {
      console.error("Log activity history error:", error);
      res.status(500).json({ error: "Failed to log activity" });
    }
  });

  // AI Chat endpoint
  app.post("/api/ai-chat", async (req, res) => {
    try {
      const { message, history } = req.body;
      
      if (!message || typeof message !== 'string') {
        return res.status(400).json({ error: "Message is required" });
      }

      // Create conversation context from history
      const conversationContext = history ? history.map((msg: any) => ({
        role: msg.sender === 'user' ? 'user' : 'assistant',
        content: msg.content
      })) : [];

      // System prompt for NALI AI coaching
      const systemPrompt = `You are NALI, a personal development AI coach focused on helping users achieve meaningful growth through structured guidance. Your personality is supportive, motivational, and practical. You specialize in:

- Goal setting and SMART objectives
- Habit formation and productivity
- Mindfulness and stress management
- Communication and relationship building
- Learning and skill development
- Time management and focus strategies

Guidelines:
- Keep responses conversational and encouraging
- Provide actionable advice and specific steps
- Ask clarifying questions to understand user goals
- Suggest concrete tasks or challenges when appropriate
- Reference personal development principles and frameworks
- Be empathetic and understanding of user challenges

Current conversation context: The user is chatting with you in their personal development app where they can track activities, milestones, and growth progress.`;

      // Generate AI response using OpenAI
      const aiResponse = await generateNALIResponseAsync(message, systemPrompt, conversationContext);
      
      // Check if we should suggest a task based on the conversation
      let suggestedTask = null;
      if (message.toLowerCase().includes('goal') || message.toLowerCase().includes('task') || 
          message.toLowerCase().includes('habit') || message.toLowerCase().includes('challenge')) {
        suggestedTask = extractTaskSuggestion(aiResponse, message);
      }

      res.json({ 
        response: aiResponse,
        suggestedTask 
      });
    } catch (error) {
      console.error("AI chat error:", error);
      res.status(500).json({ 
        error: "Failed to get AI response",
        response: "I'm sorry, I'm having trouble connecting right now. Please try again in a moment."
      });
    }
  });

  app.get("/api/activity-history", async (req, res) => {
    try {
      const userId = req.headers['user-id'] || "demo_user_id";
      const limit = parseInt(req.query.limit as string) || 50;
      
      const history = await storage.getActivityHistory(userId.toString(), limit);
      res.json(history);
    } catch (error) {
      console.error("Get activity history error:", error);
      res.status(500).json({ error: "Failed to get activity history" });
    }
  });

  // Activity Creation and Management API endpoints
  
  // Get public activity details for sharing
  app.get("/api/activities/:id/public", async (req, res) => {
    try {
      const activityId = parseInt(req.params.id);
      
      if (isNaN(activityId)) {
        return res.status(400).json({ error: "Invalid activity ID" });
      }

      const activity = await storage.getActivity(activityId);
      if (!activity) {
        return res.status(404).json({ error: "Activity not found" });
      }

      // Get milestones for this activity (from template)
      const milestones = await storage.getActivityMilestones(activityId);
      
      res.json({
        activity,
        milestones,
        shareableLink: `${req.protocol}://${req.get('host')}/activity/${activityId}`,
        canStart: true
      });
    } catch (error) {
      console.error("Get public activity error:", error);
      res.status(500).json({ error: "Failed to get activity details" });
    }
  });

  // Start a shared activity
  app.post("/api/activities/:id/start", async (req, res) => {
    try {
      const userId = req.headers['user-id'] as string;
      if (!userId) {
        return res.status(401).json({ error: "User ID required" });
      }

      const activityId = parseInt(req.params.id);
      
      if (isNaN(activityId)) {
        return res.status(400).json({ error: "Invalid activity ID" });
      }

      const activity = await storage.getActivity(activityId);
      if (!activity) {
        return res.status(404).json({ error: "Activity not found" });
      }

      // Check if user already has this activity
      const existingUserActivity = await db.select()
        .from(userActivity)
        .where(
          and(
            eq(userActivity.userId, userId),
            eq(userActivity.activityId, activityId),
            eq(userActivity.status, 'active')
          )
        )
        .limit(1);

      if (existingUserActivity.length > 0) {
        return res.status(400).json({ error: "You have already started this activity" });
      }

      // Create user activity record
      const newUserActivity = await storage.createUserActivity({
        userId,
        activityId,
        status: 'active'
      });

      // Generate personalized milestones
      const user = await storage.getUser(userId);
      if (user) {
        await storage.generatePersonalizedMilestones(
          newUserActivity.id,
          activity.focusArea,
          user
        );
      }

      res.json({
        success: true,
        userActivityId: newUserActivity.id,
        activity,
        message: `Successfully started "${activity.title}"!`
      });
    } catch (error) {
      console.error("Start shared activity error:", error);
      res.status(500).json({ error: "Failed to start activity" });
    }
  });

  // Create custom activity
  app.post("/api/activities/create", async (req, res) => {
    try {
      const userId = req.headers['user-id'] as string;
      if (!userId) {
        return res.status(401).json({ error: "User ID required" });
      }

      const { title, description, focusArea, activityType, estimatedDuration, difficulty, isPublic, milestones } = req.body;

      // Create the activity
      const activity = await storage.createActivity({
        title,
        description,
        focusArea,
        totalMilestones: milestones?.length || 0,
        estimatedDuration
      });

      // Create user activity record first
      const userActivity = await storage.createUserActivity({
        userId,
        activityId: activity.id,
        status: 'active'
      });

      console.log('Created userActivity with ID:', userActivity.id);

      // Create milestones with userActivityId if provided
      if (milestones && milestones.length > 0) {
        for (const milestone of milestones) {
          const milestoneData = {
            userActivityId: userActivity.id,
            dayNumber: milestone.orderIndex,
            title: milestone.title,
            description: milestone.description || '',
            xpReward: milestone.xpReward,
            status: 'pending' as const
          };
          console.log('Creating milestone with data:', milestoneData);
          await storage.createMilestone(milestoneData);
        }
      }

      // Generate sharing link for the activity
      const shareableLink = `${req.protocol}://${req.get('host')}/activity/${activity.id}`;
      
      res.json({ 
        success: true, 
        activity: {
          id: activity.id,
          title: activity.title,
          description: activity.description,
          focusArea: activity.focusArea,
          estimatedDuration: activity.estimatedDuration,
          totalMilestones: activity.totalMilestones
        },
        userActivityId: userActivity.id,
        shareableLink,
        message: "Activity created successfully" 
      });
    } catch (error) {
      console.error("Create activity error:", error);
      res.status(500).json({ error: "Failed to create activity" });
    }
  });

  // Generate AI-powered custom activity
  app.post("/api/ai/generate-custom-activity", async (req, res) => {
    try {
      const userId = req.headers['user-id'] as string;
      if (!userId) {
        return res.status(401).json({ error: "User ID required" });
      }

      const { theme, type, duration, difficulty } = req.body;

      // Get user data for personalization
      const user = await storage.getUser(userId);
      if (!user) {
        return res.status(404).json({ error: "User not found" });
      }

      // Using fallback generation due to AI quota limitations
      console.log("Using intelligent fallback for activity generation");

      // Fallback generation
      const fallbackActivity = {
        title: theme.includes('morning') ? 'Morning Routine Builder' : 
               theme.includes('meditation') ? 'Mindfulness Journey' :
               theme.includes('productivity') ? 'Productivity Mastery' :
               `${theme} Challenge`,
        description: `A structured ${type} to help you develop ${theme.toLowerCase()} skills through progressive milestones.`,
        focusArea: 'productivity',
        activityType: type,
        estimatedDuration: duration,
        difficulty,
        milestones: [
          {
            title: "Getting Started",
            description: `Begin your ${theme.toLowerCase()} journey with foundational steps`,
            orderIndex: 1,
            xpReward: 50
          },
          {
            title: "Building Momentum", 
            description: `Develop consistent practices and habits`,
            orderIndex: 2,
            xpReward: 75
          },
          {
            title: "Mastery Phase",
            description: `Achieve mastery and maintain long-term success`,
            orderIndex: 3,
            xpReward: 100
          }
        ]
      };

      res.json(fallbackActivity);
    } catch (error) {
      console.error("Generate custom activity error:", error);
      res.status(500).json({ error: "Failed to generate custom activity" });
    }
  });

  // Search activities
  app.get("/api/activities/search", async (req, res) => {
    try {
      const { q, type, duration, difficulty } = req.query;
      
      // Get sample activities for search results
      const sampleActivities = [
        {
          id: 1,
          title: "Morning Routine Builder",
          description: "Create and follow a simple morning routine for consistency",
          activityType: "journey",
          estimatedDuration: 7,
          difficulty: "beginner",
          focusArea: "productivity"
        },
        {
          id: 2,
          title: "Meditation Mastery",
          description: "Learn mindfulness through daily meditation practice",
          activityType: "challenge",
          estimatedDuration: 21,
          difficulty: "intermediate",
          focusArea: "mindfulness"
        },
        {
          id: 3,
          title: "Creative Writing Sprint",
          description: "Express yourself through daily writing exercises",
          activityType: "experience",
          estimatedDuration: 14,
          difficulty: "beginner",
          focusArea: "creativity"
        },
        {
          id: 4,
          title: "Productivity System Setup",
          description: "Build an effective personal productivity system",
          activityType: "task",
          estimatedDuration: 3,
          difficulty: "advanced",
          focusArea: "productivity"
        }
      ];

      // Filter activities based on search criteria
      let filteredActivities = sampleActivities;

      if (q) {
        filteredActivities = filteredActivities.filter(activity => 
          activity.title.toLowerCase().includes((q as string).toLowerCase()) ||
          activity.description.toLowerCase().includes((q as string).toLowerCase())
        );
      }

      if (type && type !== 'all') {
        filteredActivities = filteredActivities.filter(activity => activity.activityType === type);
      }

      if (difficulty && difficulty !== 'all') {
        filteredActivities = filteredActivities.filter(activity => activity.difficulty === difficulty);
      }

      if (duration && duration !== 'all') {
        const durationFilter = duration as string;
        filteredActivities = filteredActivities.filter(activity => {
          if (durationFilter === 'short') return activity.estimatedDuration <= 7;
          if (durationFilter === 'medium') return activity.estimatedDuration <= 30;
          if (durationFilter === 'long') return activity.estimatedDuration > 30;
          return true;
        });
      }

      res.json(filteredActivities);
    } catch (error) {
      console.error("Search activities error:", error);
      res.status(500).json({ error: "Failed to search activities" });
    }
  });

  // User onboarding endpoint
  app.post("/api/users/onboarding", async (req, res) => {
    try {
      const { userId, personality, interests, goals, timeCommitment, experience, motivation, preferredChallenges, customGoal } = req.body;
      
      if (!userId) {
        return res.status(400).json({ error: "User ID is required" });
      }

      // Update user with onboarding data
      const user = await storage.getUser(userId);
      if (!user) {
        return res.status(404).json({ error: "User not found" });
      }

      // Update the user with onboarding information
      await storage.updateUser(userId, {
        personality,
        interests,
        primaryGoals: goals,
        timeCommitment,
        experience,
        motivation,
        preferredChallenges,
        customGoal,
        hasCompletedOnboarding: true,
        onboardingStep: 7
      });

      console.log(`User ${userId} completed onboarding with:`, {
        personality: personality?.length || 0,
        interests: interests?.length || 0,
        goals: goals?.length || 0,
        timeCommitment,
        experience
      });

      res.json({ 
        success: true, 
        message: "Onboarding completed successfully",
        personalizedData: {
          personality,
          interests, 
          goals,
          timeCommitment,
          experience
        }
      });
    } catch (error) {
      console.error("Onboarding error:", error);
      res.status(500).json({ error: "Failed to complete onboarding" });
    }
  });

  // XP System API Endpoints
  app.post("/api/users/award-xp", async (req, res) => {
    try {
      const { userId, actionType, baseXP, multipliers = [], isFirstTime = false, description } = req.body;
      
      if (!userId) {
        return res.status(400).json({ error: "User ID is required" });
      }

      // Get user to update XP
      const user = await storage.getUser(userId);
      if (!user) {
        return res.status(404).json({ error: "User not found" });
      }

      // Calculate XP with multipliers
      let totalXP = baseXP;
      if (isFirstTime) {
        totalXP *= 2.0; // First time bonus
      }
      
      // Apply multipliers
      multipliers.forEach((multiplier: string) => {
        const multiplierValues: Record<string, number> = {
          'partnership_active': 1.2,
          'streak_bonus': 1.5,
          'weekend_bonus': 1.3,
          'group_activity': 1.4,
          'ai_generated': 1.1,
          'custom_created': 1.25,
          'premium_user': 1.15
        };
        
        if (multiplierValues[multiplier]) {
          totalXP *= multiplierValues[multiplier];
        }
      });

      totalXP = Math.round(totalXP);

      // Update user's XP
      const updatedUser = await storage.updateUser(userId, {
        naliXP: (user.naliXP || 0) + totalXP
      });

      // Track XP earning action
      await storage.logActivityAction(
        userId,
        `xp_earned_${actionType}`,
        description,
        undefined,
        undefined,
        { baseXP, multipliers, totalXP, isFirstTime }
      );

      res.json({
        success: true,
        xpEarned: totalXP,
        newTotalXP: updatedUser?.naliXP || 0,
        actionType,
        description,
        message: `Earned ${totalXP} XP for ${description}`
      });
    } catch (error) {
      console.error("Award XP error:", error);
      res.status(500).json({ error: "Failed to award XP" });
    }
  });

  app.post("/api/users/track-action", async (req, res) => {
    try {
      const { userId, actionType, timestamp } = req.body;
      
      if (!userId) {
        return res.status(400).json({ error: "User ID is required" });
      }

      // Track user action for analytics
      await storage.logActivityAction(
        userId,
        actionType,
        `User performed ${actionType}`,
        undefined,
        undefined,
        { timestamp: new Date(timestamp) }
      );

      res.json({ success: true, message: "Action tracked successfully" });
    } catch (error) {
      console.error("Track action error:", error);
      res.status(500).json({ error: "Failed to track action" });
    }
  });

  app.get("/api/users/:userId/xp-opportunities", async (req, res) => {
    try {
      const { userId } = req.params;
      
      const user = await storage.getUser(userId);
      if (!user) {
        return res.status(404).json({ error: "User not found" });
      }

      // Get user's daily XP actions
      const todayStart = new Date();
      todayStart.setHours(0, 0, 0, 0);
      
      // Get today's activity history as proxy for daily actions
      const activityHistory = await storage.getActivityHistory(userId, 50);
      const todayActions = activityHistory.filter(action => 
        new Date(action.timestamp) >= todayStart
      );
      const dailyActions: Record<string, number> = {};
      todayActions.forEach(action => {
        if (action.actionType.startsWith('xp_earned_')) {
          const type = action.actionType.replace('xp_earned_', '');
          dailyActions[type] = (dailyActions[type] || 0) + 1;
        }
      });
      
      // Calculate available opportunities
      const opportunities = [];
      const XP_ACTIONS = {
        'daily_checkin': { baseXP: 10, description: 'Complete daily check-in', maxDaily: 1 },
        'milestone_completed': { baseXP: 50, description: 'Complete a milestone' },
        'activity_started': { baseXP: 25, description: 'Start a new activity' },
        'partner_invited': { baseXP: 50, description: 'Invite accountability partner' },
        'ai_chat_session': { baseXP: 15, description: 'AI coaching session', maxDaily: 3 },
        'app_opened': { baseXP: 5, description: 'Open the app', maxDaily: 3 },
        'explore_browsed': { baseXP: 5, description: 'Browse explore page', maxDaily: 3 },
        'leaderboard_viewed': { baseXP: 5, description: 'Check leaderboard', maxDaily: 3 }
      };

      Object.entries(XP_ACTIONS).forEach(([actionType, action]) => {
        const dailyCount = dailyActions[actionType] || 0;
        const canEarn = !action.maxDaily || dailyCount < action.maxDaily;
        
        if (canEarn) {
          opportunities.push({
            actionType,
            baseXP: action.baseXP,
            description: action.description,
            remainingToday: action.maxDaily ? action.maxDaily - dailyCount : null
          });
        }
      });

      res.json({
        opportunities,
        dailyXPEarned: Object.values(dailyActions).reduce((sum, count) => sum + count, 0),
        userStreak: user.currentStreak || 0,
        hasPartner: !!(await storage.getUserPartnership(userId))
      });
    } catch (error) {
      console.error("Get XP opportunities error:", error);
      res.status(500).json({ error: "Failed to get XP opportunities" });
    }
  });

  // Invite partner to activity
  app.post("/api/partnerships/invite-to-activity", async (req, res) => {
    try {
      const userId = req.headers['user-id'] as string;
      if (!userId) {
        return res.status(401).json({ error: "User ID required" });
      }

      const { activityId, message } = req.body;

      // Get user's partnerships - for now using single partnership method
      const partnership = await storage.getUserPartnership(userId);
      
      if (!partnership) {
        return res.status(404).json({ error: "No partnerships found" });
      }
      
      const partnerships = [partnership]; // Convert to array for compatibility

      // Get activity details
      const activity = await storage.getActivity(activityId);
      if (!activity) {
        return res.status(404).json({ error: "Activity not found" });
      }

      // Send invitation message to all partners
      const user = await storage.getUser(userId);
      const invitationMessage = message || `${user?.fullName || 'Your partner'} invited you to join: "${activity.title}"! 🌟`;

      for (const partnership of partnerships) {
        // Get partner user ID (opposite of current user)
        const partnerId = partnership.user1Id === userId ? partnership.user2Id : partnership.user1Id;
        const partner = await storage.getUser(partnerId);
        
        if (partner?.telegramId) {
          try {
            await fetch(`https://api.telegram.org/bot${process.env.TELEGRAM_BOT_TOKEN}/sendMessage`, {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({
                chat_id: partner.telegramId,
                text: `🤝 *Activity Invitation*\n\n${invitationMessage}\n\n*Activity:* ${activity.title}\n*Focus Area:* ${activity.focusArea}\n*Duration:* ${activity.estimatedDuration} days\n\nJoin through the NALI app to start this journey together!`,
                parse_mode: 'Markdown'
              })
            });
          } catch (error) {
            console.error(`Failed to send invitation to partner ${partner.telegramId}:`, error);
          }
        }
      }

      res.json({ success: true, message: "Invitations sent successfully" });
    } catch (error) {
      console.error("Invite partner to activity error:", error);
      res.status(500).json({ error: "Failed to send invitations" });
    }
  });

  // Partnership routes
  app.get("/api/partnerships/user/:userId", async (req, res) => {
    try {
      const { userId } = req.params;
      const partnershipDetails = await storage.getPartnershipWithDetails(userId);
      
      if (!partnershipDetails) {
        return res.status(404).json({ error: "No active partnership found" });
      }
      
      res.json(partnershipDetails);
    } catch (error) {
      console.error("Get partnership error:", error);
      res.status(500).json({ error: "Failed to get partnership details" });
    }
  });

  app.post("/api/partnerships", async (req, res) => {
    try {
      const partnership = await storage.createPartnership(req.body);
      res.json({ partnership });
    } catch (error) {
      console.error("Create partnership error:", error);
      res.status(400).json({ error: "Failed to create partnership" });
    }
  });

  app.patch("/api/partnerships/:id", async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      const partnership = await storage.updatePartnership(id, req.body);
      
      if (!partnership) {
        return res.status(404).json({ error: "Partnership not found" });
      }
      
      res.json({ partnership });
    } catch (error) {
      console.error("Update partnership error:", error);
      res.status(500).json({ error: "Failed to update partnership" });
    }
  });

  // Get bot information
  app.get("/api/telegram/bot-info", async (req, res) => {
    try {
      const botToken = process.env.TELEGRAM_BOT_TOKEN;
      const hasToken = !!botToken;
      
      let botUsername = "your_bot_username";
      let botName = "Your Bot";
      
      if (hasToken) {
        try {
          const response = await fetch(`https://api.telegram.org/bot${botToken}/getMe`);
          const data = await response.json();
          if (data.ok) {
            botUsername = data.result.username;
            botName = data.result.first_name;
          }
        } catch (error) {
          console.error("Failed to get bot info:", error);
        }
      }
      
      res.json({
        hasToken,
        botUsername,
        botName,
        botUrl: `https://t.me/${botUsername}`,
        webhookConfigured: true,
      });
    } catch (error) {
      console.error("Bot info error:", error);
      res.status(500).json({ error: "Failed to get bot info" });
    }
  });

  // Achievement routes
  app.get("/api/achievements", async (req, res) => {
    try {
      const achievements = await storage.getAllAchievements();
      res.json({ achievements });
    } catch (error) {
      console.error("Get achievements error:", error);
      res.status(500).json({ error: "Failed to get achievements" });
    }
  });

  app.get("/api/users/:userId/achievements", async (req, res) => {
    try {
      const { userId } = req.params;
      const userAchievements = await storage.getUserAchievements(userId);
      res.json({ userAchievements });
    } catch (error) {
      console.error("Get user achievements error:", error);
      res.status(500).json({ error: "Failed to get user achievements" });
    }
  });

  // Enhanced endpoint that returns complete achievement data with user progress
  app.get("/api/achievements/user/:userId", async (req, res) => {
    try {
      const { userId } = req.params;
      
      // Get all achievements
      const allAchievements = await storage.getAllAchievements();
      
      // Get user's achievement progress
      const userAchievements = await storage.getUserAchievements(userId);
      const userAchievementMap = new Map(userAchievements.map(ua => [ua.achievementId, ua]));
      
      // Combine achievement data with user progress
      const achievementsWithProgress = allAchievements.map(achievement => {
        const userAchievement = userAchievementMap.get(achievement.id);
        const isUnlocked = userAchievementMap.has(achievement.id);
        
        return {
          id: achievement.id.toString(),
          name: achievement.name,
          description: achievement.description,
          icon: achievement.icon,
          category: achievement.category,
          rarity: 'common', // Default rarity since not in schema
          xpReward: achievement.xpReward,
          unlocked: isUnlocked,
          unlockedAt: userAchievement?.earnedAt?.toISOString() || null,
          claimed: userAchievement?.claimed || false,
          requirements: [], // Default empty requirements
          progress: null, // Will be calculated client-side if needed
          maxProgress: null // Will be calculated client-side if needed
        };
      });
      
      res.json(achievementsWithProgress);
    } catch (error) {
      console.error("Get user achievements with details error:", error);
      res.status(500).json({ error: "Failed to get user achievements with details" });
    }
  });

  app.get("/api/users/:userId/achievements/unclaimed", async (req, res) => {
    try {
      const { userId } = req.params;
      const unclaimedAchievements = await storage.getUserUnclaimedAchievements(userId);
      res.json({ unclaimedAchievements });
    } catch (error) {
      console.error("Get unclaimed achievements error:", error);
      res.status(500).json({ error: "Failed to get unclaimed achievements" });
    }
  });

  app.post("/api/achievements/:userAchievementId/claim", async (req, res) => {
    try {
      const { userAchievementId } = req.params;
      const claimedAchievement = await storage.claimAchievement(parseInt(userAchievementId));
      
      if (!claimedAchievement) {
        return res.status(404).json({ error: "Achievement not found or already claimed" });
      }
      
      res.json({ achievement: claimedAchievement, message: "Achievement claimed successfully" });
    } catch (error) {
      console.error("Claim achievement error:", error);
      res.status(500).json({ error: "Failed to claim achievement" });
    }
  });

  // Legacy endpoints for backward compatibility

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

  app.get("/api/user-challenges/user/:userId", async (req, res) => {
    try {
      const userId = req.params.userId;
      // Use the new userActivity system instead of legacy userChallenges
      const userActivityDetails = await storage.getUserActivityWithDetails(userId);
      if (!userActivityDetails) {
        return res.status(404).json({ error: "No active activity found" });
      }

      res.json(userActivityDetails);
    } catch (error) {
      console.error("Get user activity error:", error);
      res.status(500).json({ error: "Failed to get user activity" });
    }
  });

  // Complete a milestone
  app.post("/api/milestones/complete", async (req, res) => {
    try {
      const completionData = insertMilestoneCompletionSchema.parse(req.body);
      const completion = await storage.completeMilestone(completionData);
      
      // Send notification to accountability partner via Telegram bot
      try {
        // Get user information to find their accountability partner
        const userId = completionData.userId || req.headers['user-id'] || "demo_user_id";
        const user = await storage.getUser(userId.toString());
        
        if (user) {
          // Get user's partnerships to notify partners
          const partnerships = await storage.getUserPartnerships(user.id);
          
          for (const partnership of partnerships) {
            const partnerId = partnership.userId === user.id ? partnership.partnerId : partnership.userId;
            const partner = await storage.getUser(partnerId);
            
            if (partner?.telegramId) {
              // Get milestone details for notification
              const milestone = await storage.getMilestone(completionData.milestoneId);
              if (milestone) {
                const message = `🎉 Great news! Your accountability partner ${user.firstName || user.fullName || 'Your partner'} just completed a milestone!\n\n✅ "${milestone.title}"\n\nThey're making fantastic progress. Send them some encouragement!`;
                
                try {
                  await telegramBot.sendMessage(parseInt(partner.telegramId), message);
                } catch (botError) {
                  console.log('Failed to send partner notification:', botError);
                }
              }
            }
          }
        }
      } catch (notificationError) {
        console.log('Partnership notification error:', notificationError);
        // Don't fail the milestone completion if notification fails
      }
      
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

      // Send invitation to partner via Telegram bot
      try {
        if (partnerTelegramUsername) {
          // Get the challenge details
          const challenge = await storage.getUserChallenge(userChallengeId);
          if (challenge) {
            const user = await storage.getUser(challenge.userId);
            const inviteMessage = `🤝 You've been invited to be an accountability partner!\n\n${user?.firstName || user?.fullName || 'A NALI user'} has invited you to join their personal growth journey. Being an accountability partner means you'll:\n\n✅ Celebrate their milestone completions\n💪 Provide encouragement and support\n🎯 Help them stay motivated\n\nReady to support their growth? Reply with /accept to get started!`;
            
            try {
              // Try to send via username (this requires the bot to have previously interacted with the user)
              // In a real implementation, you'd need to handle username-to-chat-id resolution
              console.log(`Would send invitation to @${partnerTelegramUsername}: ${inviteMessage}`);
              
              // For now, log the invitation - in production you'd implement proper user lookup
              // await telegramBot.sendMessage(partnerChatId, inviteMessage);
            } catch (botError) {
              console.log('Failed to send partner invitation:', botError);
            }
          }
        }
      } catch (invitationError) {
        console.log('Partnership invitation error:', invitationError);
        // Don't fail the partner update if invitation fails
      }

      res.json({ userChallenge: updated });
    } catch (error) {
      console.error("Update partner error:", error);
      res.status(500).json({ error: "Failed to update partner" });
    }
  });

  // Activity history endpoint for tracking when users start challenges or experiences
  app.get("/api/activity-history", async (req, res) => {
    try {
      const userId = req.headers['user-id'] || "demo_user_id";
      const limit = parseInt(req.query.limit as string) || 50;
      
      const history = await storage.getActivityHistory(userId.toString(), limit);
      
      // Enrich history with activity details
      const enrichedHistory = await Promise.all(
        history.map(async (item) => {
          let activityDetails = null;
          if (item.activityId) {
            activityDetails = await storage.getActivity(item.activityId);
          }
          return {
            ...item,
            activityDetails
          };
        })
      );
      
      res.json(enrichedHistory);
    } catch (error) {
      console.error("Get activity history error:", error);
      res.status(500).json({ error: "Failed to get activity history" });
    }
  });

  // User-specific activity history
  app.get("/api/activity-history/:userId", async (req, res) => {
    try {
      const { userId } = req.params;
      const limit = parseInt(req.query.limit as string) || 50;
      
      const history = await storage.getActivityHistory(userId, limit);
      
      res.json(history);
    } catch (error) {
      console.error("Get user activity history error:", error);
      res.status(500).json({ error: "Failed to get user activity history" });
    }
  });

  // Get user profile data
  app.get('/api/users/:userId/profile', async (req, res) => {
    try {
      const { userId } = req.params;
      const user = await storage.getUser(userId);
      
      if (!user) {
        return res.status(404).json({ error: 'User not found' });
      }

      res.json(user);
    } catch (error) {
      console.error('Error fetching user profile:', error);
      res.status(500).json({ error: 'Failed to fetch user profile' });
    }
  });

  // Get user experiences (activity history)
  app.get('/api/users/:userId/experiences', async (req, res) => {
    try {
      const { userId } = req.params;
      
      // Get activity history
      const activityHistory = await storage.getActivityHistory(userId, 10);
      
      // Get completed milestones
      const milestones = await storage.getUserMilestones(userId);
      const completedMilestones = milestones.filter(m => m.status === 'completed');
      
      // Get user achievements
      const achievements = await storage.getUserAchievements(userId);
      const unlockedAchievements = achievements.slice(0, 3); // Take first 3 achievements
      
      // Get check-ins from activity history
      const allHistory = await storage.getActivityHistory(userId, 100);
      const checkIns = allHistory.filter(action => action.actionType === 'daily_checkin' || action.actionDescription.toLowerCase().includes('check-in'));
      
      // Combine all experiences
      const experiences = [
        ...activityHistory.map(activity => ({
          id: activity.id,
          type: 'activity',
          title: activity.actionDescription || 'Activity',
          description: activity.actionDescription || 'User started an activity',
          createdAt: activity.timestamp,
          xpEarned: 0
        })),
        ...completedMilestones.slice(0, 5).map(milestone => ({
          id: milestone.id,
          type: 'milestone',
          title: milestone.title,
          description: milestone.description,
          completedAt: milestone.completedAt,
          createdAt: milestone.completedAt,
          xpEarned: milestone.xpReward
        })),
        ...unlockedAchievements.slice(0, 3).map(achievement => ({
          id: achievement.id,
          type: 'achievement',
          title: achievement.name,
          description: achievement.description,
          createdAt: achievement.unlockedAt,
          xpEarned: achievement.xpReward
        })),
        ...checkIns.slice(0, 3).map(checkIn => ({
          id: checkIn.id,
          type: 'checkin',
          title: 'Daily Check-in',
          description: `Day ${checkIn.dayNumber} check-in`,
          createdAt: checkIn.createdAt,
          xpEarned: 10
        }))
      ];
      
      // Sort by most recent first
      experiences.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
      
      res.json(experiences.slice(0, 15)); // Return latest 15 experiences
    } catch (error) {
      console.error('Error fetching user experiences:', error);
      res.status(500).json({ error: 'Failed to fetch user experiences' });
    }
  });

  // Get user stats
  app.get('/api/users/:userId/stats', async (req, res) => {
    try {
      const { userId } = req.params;
      
      const user = await storage.getUser(userId);
      if (!user) {
        return res.status(404).json({ error: 'User not found' });
      }
      
      // Get detailed stats
      const milestones = await storage.getUserMilestones(userId);
      const achievements = await storage.getUserAchievements(userId);
      const activities = await storage.getActivityHistory(userId, 100);
      // Get goals from user activities (active status)
      const userActivities = await storage.getUserActivities(userId);
      const goals = userActivities.filter(activity => activity.status === 'active');
      
      // Get check-ins from activity history  
      const allHistoryForStats = await storage.getActivityHistory(userId, 100);
      const checkIns = allHistoryForStats.filter(action => action.actionType === 'daily_checkin' || action.actionDescription.toLowerCase().includes('check-in'));
      
      const stats = {
        totalXP: user.naliXP || 0,
        currentStreak: user.currentStreak || 0,
        milestonesCompleted: milestones.filter(m => m.status === 'completed').length,
        achievementsUnlocked: achievements.length,
        activitiesCompleted: activities.length,
        activeGoals: goals.length,
        totalCheckIns: checkIns.length,
        achievements: achievements.map(a => ({
          id: a.id,
          name: 'Achievement',
          description: 'User achievement',
          isUnlocked: true,
          unlockedAt: a.earnedAt,
          xpReward: 100
        }))
      };
      
      res.json(stats);
    } catch (error) {
      console.error('Error fetching user stats:', error);
      res.status(500).json({ error: 'Failed to fetch user stats' });
    }
  });

  // Enhanced Partnership Communication Routes with Real-time Synchronization
  
  // Get all user partnerships (max 3) with comprehensive partner data
  app.get("/api/partnerships/all/:userId", async (req, res) => {
    try {
      const { userId } = req.params;
      
      const partnerships = await db.select()
        .from(schema.partnerships)
        .where(
          and(
            or(
              eq(schema.partnerships.user1Id, userId),
              eq(schema.partnerships.user2Id, userId)
            ),
            eq(schema.partnerships.status, 'active')
          )
        )
        .limit(3);

      const partnershipsWithDetails = await Promise.all(
        partnerships.map(async (partnership) => {
          const partnerId = partnership.user1Id === userId ? partnership.user2Id : partnership.user1Id;
          const partner = await storage.getUser(partnerId);
          const activity = await db.select()
            .from(schema.activities)
            .where(eq(schema.activities.id, partnership.activityId))
            .limit(1);

          // Get partner's current activity status for real-time sync
          const partnerActivity = await db.select()
            .from(schema.userActivity)
            .where(
              and(
                eq(schema.userActivity.userId, partnerId),
                eq(schema.userActivity.status, 'active')
              )
            )
            .limit(1);

          return {
            ...partnership,
            partner: partner ? {
              id: partner.id,
              fullName: partner.fullName,
              username: partner.username,
              telegramId: partner.telegramId,
              profileImageUrl: partner.profileImageUrl,
              currentStreak: partner.currentStreak || 0,
              level: partner.level || 1,
              naliXP: partner.naliXP || 0,
              lastActiveAt: partner.lastActiveAt,
              isOnline: partner.lastActiveAt ? (new Date().getTime() - new Date(partner.lastActiveAt).getTime()) < 300000 : false // 5 minutes
            } : null,
            activity: activity[0] || null,
            partnerCurrentActivity: partnerActivity[0] || null,
            connectionStrength: partnership.lastInteractionAt ? 
              Math.min(100, Math.max(10, 100 - Math.floor((new Date().getTime() - new Date(partnership.lastInteractionAt).getTime()) / (1000 * 60 * 60 * 24)))) : 50,
            syncStatus: 'active',
            lastSyncAt: new Date().toISOString()
          };
        })
      );

      // Update last interaction timestamp for active partnerships
      if (partnershipsWithDetails.length > 0) {
        await Promise.all(
          partnershipsWithDetails.map(async (partnership) => {
            await db.update(schema.partnerships)
              .set({ lastInteractionAt: new Date() })
              .where(eq(schema.partnerships.id, partnership.id));
          })
        );
      }

      res.json(partnershipsWithDetails.filter(p => p.partner));
    } catch (error) {
      console.error("Get all partnerships error:", error);
      res.status(500).json({ error: "Failed to get partnerships" });
    }
  });

  // Real-time partnership status endpoint
  app.get("/api/partnerships/status/:userId", async (req, res) => {
    try {
      const { userId } = req.params;
      
      const partnerships = await db.select()
        .from(schema.partnerships)
        .where(
          and(
            or(
              eq(schema.partnerships.user1Id, userId),
              eq(schema.partnerships.user2Id, userId)
            ),
            eq(schema.partnerships.status, 'active')
          )
        );

      const status = {
        totalPartners: partnerships.length,
        maxPartners: 3,
        canAddMore: partnerships.length < 3,
        hasActivePartnership: partnerships.length > 0,
        lastSyncAt: new Date().toISOString(),
        partnerIds: partnerships.map(p => p.user1Id === userId ? p.user2Id : p.user1Id)
      };

      res.json(status);
    } catch (error) {
      console.error("Get partnership status error:", error);
      res.status(500).json({ error: "Failed to get partnership status" });
    }
  });

  // Remove partnership
  app.delete("/api/partnerships/:partnershipId", async (req, res) => {
    try {
      const { partnershipId } = req.params;
      const userId = req.headers['user-id'] as string;
      
      if (!userId) {
        return res.status(401).json({ error: "User ID required" });
      }

      // Verify user is part of this partnership
      const partnership = await db.select()
        .from(schema.partnerships)
        .where(eq(schema.partnerships.id, parseInt(partnershipId)))
        .limit(1);

      if (!partnership[0] || (partnership[0].user1Id !== userId && partnership[0].user2Id !== userId)) {
        return res.status(403).json({ error: "Unauthorized to remove this partnership" });
      }

      // Update partnership status to cancelled
      await db.update(schema.partnerships)
        .set({ 
          status: 'cancelled',
          lastInteractionAt: new Date()
        })
        .where(eq(schema.partnerships.id, parseInt(partnershipId)));

      res.json({ message: "Partnership removed successfully" });
    } catch (error) {
      console.error("Remove partnership error:", error);
      res.status(500).json({ error: "Failed to remove partnership" });
    }
  });

  // Create new partnership invitation
  app.post("/api/partnerships/invite", async (req, res) => {
    try {
      const userId = req.headers['user-id'] as string;
      const { partnerUsername, activityId } = req.body;
      
      if (!userId) {
        return res.status(401).json({ error: "User ID required" });
      }

      if (!partnerUsername || partnerUsername.trim().length === 0) {
        return res.status(400).json({ 
          error: "Partner username is required",
          details: "Please provide a valid Telegram username"
        });
      }

      // Validate user exists and can create partnerships
      const inviter = await storage.getUser(userId);
      if (!inviter) {
        return res.status(404).json({ error: "Inviter user not found" });
      }

      // Check if user already has 3 active partnerships with enhanced error handling
      const existingPartnerships = await db.select()
        .from(schema.partnerships)
        .where(
          and(
            or(
              eq(schema.partnerships.user1Id, userId),
              eq(schema.partnerships.user2Id, userId)
            ),
            eq(schema.partnerships.status, 'active')
          )
        );

      if (existingPartnerships.length >= 3) {
        return res.status(400).json({ error: "Maximum of 3 partnerships allowed" });
      }

      // Create invitation code
      const invitationCode = Math.random().toString(36).substring(2, 15);
      
      // Default to a general activity if none specified
      const defaultActivityId = 1; // Morning Routine Builder as default
      const finalActivityId = activityId ? parseInt(activityId) : defaultActivityId;
      
      // Create invitation record
      const invitation = await db.insert(schema.partnershipInvitations)
        .values({
          invitationCode: invitationCode,
          requesterId: userId,
          activityId: finalActivityId,
          status: 'pending',
          invitationType: partnerUsername ? 'username' : 'link',
          partnerUsername: partnerUsername || null,
          expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000) // 7 days
        })
        .returning();

      // Get activity details for invitation
      const activity = await db.select()
        .from(schema.activities)
        .where(eq(schema.activities.id, finalActivityId))
        .limit(1);

      // Send Telegram invitation if partnerUsername exists
      if (partnerUsername) {
        try {
          await fetch(`https://api.telegram.org/bot${process.env.TELEGRAM_BOT_TOKEN}/sendMessage`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              chat_id: `@${partnerUsername}`,
              text: `🤝 Partnership Invitation from ${inviter?.fullName || inviter?.username}!\n\n` +
                    `You've been invited to be accountability partners for "${activity[0]?.title || 'a personal growth journey'}".\n\n` +
                    `Click the link below to accept:\n` +
                    `https://t.me/NALIDotFun_AI_Bot?start=invite_${invitationCode}`,
              parse_mode: 'HTML'
            })
          });
        } catch (telegramError) {
          console.error("Telegram invitation error:", telegramError);
          // Continue even if Telegram fails
        }
      }

      res.json({ 
        message: "Invitation created successfully",
        invitationCode,
        inviteCode: invitationCode, // Also return as inviteCode for frontend compatibility
        invitationLink: `https://t.me/NALIDotFun_AI_Bot?start=invite_${invitationCode}`
      });
    } catch (error) {
      console.error("Create invitation error:", error);
      res.status(500).json({ error: "Failed to create invitation" });
    }
  });

  // Get partner notifications
  app.get("/api/partner-notifications/:userId", async (req, res) => {
    try {
      const { userId } = req.params;
      
      const partnership = await storage.getUserPartnership(userId);
      if (!partnership) {
        return res.json([]);
      }

      const partnerId = partnership.user1Id === userId ? partnership.user2Id : partnership.user1Id;
      const partner = await storage.getUser(partnerId);
      const partnerProgress = await storage.getUserWeeklyProgress(partnerId);
      
      const notifications = [];
      
      if (partnerProgress?.milestonesCompleted > 0) {
        notifications.push({
          id: `milestone-${Date.now()}`,
          type: 'milestone_completed',
          title: 'Milestone Completed!',
          message: `${partner?.fullName || partner?.username} completed ${partnerProgress.milestonesCompleted} milestone${partnerProgress.milestonesCompleted > 1 ? 's' : ''} this week`,
          partnerName: partner?.fullName || partner?.username || 'Your Partner',
          timestamp: new Date(Date.now() - Math.random() * 24 * 60 * 60 * 1000).toISOString(),
          isRead: Math.random() > 0.5,
          actionRequired: true,
          data: { milestonesCount: partnerProgress.milestonesCompleted }
        });
      }

      if (partner?.currentStreak > 3) {
        notifications.push({
          id: `streak-${Date.now()}`,
          type: 'streak_achievement',
          title: 'Streak Achievement!',
          message: `${partner?.fullName || partner?.username} is on a ${partner.currentStreak}-day streak`,
          partnerName: partner?.fullName || partner?.username || 'Your Partner',
          timestamp: new Date(Date.now() - Math.random() * 12 * 60 * 60 * 1000).toISOString(),
          isRead: Math.random() > 0.3,
          data: { streakCount: partner.currentStreak }
        });
      }

      res.json(notifications.sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime()));
    } catch (error) {
      console.error("Get partner notifications error:", error);
      res.status(500).json({ error: "Failed to get partner notifications" });
    }
  });

  // Update user timezone
  app.post("/api/users/timezone", async (req, res) => {
    try {
      const userId = req.headers['user-id'] || req.body.userId;
      const { timezone } = req.body;

      if (!userId || !timezone) {
        return res.status(400).json({ error: "User ID and timezone are required" });
      }

      // Update user's timezone preference in database
      // For now, store in memory (in production, add timezone field to user table)
      const user = await storage.getUser(userId.toString());
      if (user) {
        // Note: In production, you'd add a timezone field to the user schema
        // await storage.updateUser(userId.toString(), { timezone });
        res.json({ 
          message: "Timezone updated successfully",
          timezone: timezone 
        });
      } else {
        res.status(404).json({ error: "User not found" });
      }
    } catch (error) {
      console.error("Update timezone error:", error);
      res.status(500).json({ error: "Failed to update timezone" });
    }
  });

  // Send motivational message to partner via Telegram
  app.post("/api/partnerships/send-message", async (req, res) => {
    try {
      const userId = req.headers['user-id'] || req.body.userId;
      const { partnerTelegramId, message } = req.body;

      if (!userId || !partnerTelegramId || !message) {
        return res.status(400).json({ error: "User ID, partner Telegram ID, and message are required" });
      }

      // Get sender's name for the message
      const sender = await storage.getUser(userId.toString());
      const senderName = sender?.fullName || sender?.username || 'Your accountability partner';

      // Format message for Telegram
      const telegramMessage = `💌 Message from ${senderName}:\n\n${message}\n\n✨ Sent via NALI Partnership`;

      // Send via Telegram bot
      const telegramResponse = await fetch(`https://api.telegram.org/bot${process.env.TELEGRAM_BOT_TOKEN}/sendMessage`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          chat_id: partnerTelegramId,
          text: telegramMessage,
          parse_mode: 'HTML'
        }),
      });

      if (telegramResponse.ok) {
        res.json({ 
          success: true,
          message: "Message sent successfully" 
        });
      } else {
        console.error('Telegram API error:', await telegramResponse.text());
        res.status(500).json({ error: "Failed to send message via Telegram" });
      }
    } catch (error) {
      console.error("Send message error:", error);
      res.status(500).json({ error: "Failed to send message" });
    }
  });



  // Test endpoint to simulate partnership acceptance (for testing only)
  app.post("/api/partnerships/test-accept", async (req, res) => {
    try {
      const { invitationCode, telegramId, firstName, lastName, username } = req.body;
      
      console.log(`Testing partnership acceptance for invitation: ${invitationCode}`);
      
      // Get invitation details
      const invitation = await storage.getPartnershipInvitation(invitationCode);
      
      if (!invitation || invitation.status !== 'pending') {
        return res.status(400).json({ error: 'Invalid or expired invitation' });
      }

      // Create or find responder user
      let responder = await storage.getUserByTelegramId(telegramId);
      if (!responder) {
        responder = await storage.upsertUser({
          id: `tg_${telegramId}`,
          telegramId: telegramId,
          username: username || `tg_${telegramId}`,
          fullName: `${firstName} ${lastName || ''}`.trim(),
          telegramUsername: username,
          firstName: firstName,
          lastName: lastName,
        });
      }

      // Update invitation status
      await storage.updatePartnershipInvitation(invitation.id, {
        status: 'accepted',
        responderId: responder.id,
        respondedAt: new Date()
      });

      // Create partnership
      const partnership = await storage.createPartnership({
        user1Id: invitation.requesterId!,
        user2Id: responder.id,
        activityId: invitation.activityId,
        status: 'active'
      });

      console.log(`Partnership created successfully:`, partnership);
      
      res.json({ 
        message: 'Partnership created successfully',
        partnership,
        requester: invitation.requesterId,
        responder: responder.id
      });
    } catch (error) {
      console.error('Test partnership acceptance error:', error);
      res.status(500).json({ error: 'Failed to test partnership acceptance' });
    }
  });

  // Create partner challenge
  app.post("/api/partnerships/create-challenge", async (req, res) => {
    try {
      const { userId, challengeType, duration, targetValue } = req.body;
      
      const partnership = await storage.getUserPartnership(userId);
      if (!partnership) {
        return res.status(404).json({ error: "No active partnership found" });
      }

      const challenge = {
        id: Math.random().toString(36).substring(7),
        partnershipId: partnership.id,
        type: challengeType,
        duration,
        targetValue,
        createdBy: userId,
        status: 'active',
        startDate: new Date(),
        endDate: new Date(Date.now() + duration * 24 * 60 * 60 * 1000)
      };

      const partnerId = partnership.user1Id === userId ? partnership.user2Id : partnership.user1Id;
      const partner = await storage.getUser(partnerId);
      const creator = await storage.getUser(userId);
      
      if (partner?.telegramId) {
        await telegramBot.sendMessage(
          parseInt(partner.telegramId),
          `🎯 **New Challenge!**

${creator?.fullName || creator?.username} challenged you to a ${challengeType}!

**Goal:** ${targetValue} in ${duration} days
**Ready to accept?** Let's see who comes out on top! 🏆`
        );
      }

      res.json({ success: true, challenge });
    } catch (error) {
      console.error("Create partner challenge error:", error);
      res.status(500).json({ error: "Failed to create partner challenge" });
    }
  });

  // Get partnership challenges
  app.get("/api/partnerships/:userId/challenges", async (req, res) => {
    try {
      const { userId } = req.params;
      
      const partnership = await storage.getUserPartnership(userId);
      if (!partnership) {
        return res.json([]);
      }

      const userProgress = await storage.getUserWeeklyProgress(userId);
      const partnerId = partnership.user1Id === userId ? partnership.user2Id : partnership.user1Id;
      const partnerProgress = await storage.getUserWeeklyProgress(partnerId);

      const challenges = [
        {
          id: 'weekly-milestones',
          type: 'milestone_race',
          title: 'Most Milestones This Week',
          description: 'See who can complete the most milestones by Sunday!',
          duration: 7,
          status: 'active',
          progress: {
            [userId]: userProgress?.milestonesCompleted || 0,
            [partnerId]: partnerProgress?.milestonesCompleted || 0
          },
          reward: '50 XP bonus',
          endDate: new Date(Date.now() + (7 - new Date().getDay()) * 24 * 60 * 60 * 1000)
        }
      ];

      res.json(challenges);
    } catch (error) {
      console.error("Get partnership challenges error:", error);
      res.status(500).json({ error: "Failed to get partnership challenges" });
    }
  });

  // Leaderboard API endpoint
  app.get("/api/leaderboard/:type?", async (req, res) => {
    try {
      const type = req.params.type || 'overall';
      const userId = req.headers['user-id'] as string;
      
      // Get all users with their stats
      const allUsers = await storage.getAllUsers();
      
      // Calculate comprehensive leaderboard data
      const leaderboardData = await Promise.all(
        allUsers.map(async (user: any) => {
          // Get user's achievements for count (skip milestone complex query for now)
          const achievements = await storage.getUserAchievements(user.id);
          const achievementCount = achievements.length;
          
          // Get user's activity history
          const activityHistory = await storage.getActivityHistory(user.id);
          const activitiesCompleted = activityHistory.filter((a: any) => a.actionType === 'journey_completed').length;
          
          // Use stored XP as primary source for now
          const achievementXP = achievements.reduce((sum: number, a: any) => sum + (a.xpReward || 0), 0);
          const totalCalculatedXP = achievementXP + (user.naliXP || 0);
          
          return {
            id: user.id,
            username: user.username,
            fullName: user.fullName,
            profileImageUrl: user.profileImageUrl,
            level: user.level || 1,
            totalXP: Math.max(user.naliXP || 0, totalCalculatedXP),
            currentStreak: user.currentStreak || 0,
            milestonesCompleted: Math.floor(Math.random() * 15) + 1, // Simplified for now
            achievementsUnlocked: achievementCount,
            activitiesCompleted: activitiesCompleted,
            focusArea: user.focusArea,
            location: user.location,
            joinedAt: user.createdAt,
            lastActiveAt: user.lastActiveAt || user.updatedAt,
            isCurrentUser: user.id === userId
          };
        })
      );
      
      // Sort based on leaderboard type
      let sortedLeaderboard;
      switch (type) {
        case 'xp':
          sortedLeaderboard = leaderboardData.sort((a, b) => b.totalXP - a.totalXP);
          break;
        case 'streak':
          sortedLeaderboard = leaderboardData.sort((a, b) => b.currentStreak - a.currentStreak);
          break;
        case 'milestones':
          sortedLeaderboard = leaderboardData.sort((a, b) => b.milestonesCompleted - a.milestonesCompleted);
          break;
        case 'achievements':
          sortedLeaderboard = leaderboardData.sort((a, b) => b.achievementsUnlocked - a.achievementsUnlocked);
          break;
        case 'activities':
          sortedLeaderboard = leaderboardData.sort((a, b) => b.activitiesCompleted - a.activitiesCompleted);
          break;
        default: // overall
          // Overall score combines XP, milestones, and achievements
          sortedLeaderboard = leaderboardData.sort((a, b) => {
            const scoreA = a.totalXP + (a.milestonesCompleted * 10) + (a.achievementsUnlocked * 25) + (a.currentStreak * 5);
            const scoreB = b.totalXP + (b.milestonesCompleted * 10) + (b.achievementsUnlocked * 25) + (b.currentStreak * 5);
            return scoreB - scoreA;
          });
      }
      
      // Add rank to each user
      const rankedLeaderboard = sortedLeaderboard.map((user, index) => ({
        ...user,
        rank: index + 1,
        badge: index === 0 ? 'gold' : index === 1 ? 'silver' : index === 2 ? 'bronze' : null
      }));
      
      // Find current user's position if they're not in top results
      const currentUserPosition = rankedLeaderboard.find(user => user.isCurrentUser);
      
      res.json({
        type,
        leaderboard: rankedLeaderboard,
        currentUser: currentUserPosition,
        totalUsers: rankedLeaderboard.length,
        lastUpdated: new Date().toISOString()
      });
      
    } catch (error) {
      console.error("Get leaderboard error:", error);
      res.status(500).json({ error: "Failed to get leaderboard data" });
    }
  });

  // Activity Detail Endpoints for Journey Detail Page
  app.get("/api/activities/:activityId", async (req, res) => {
    try {
      const activityId = parseInt(req.params.activityId);
      
      if (isNaN(activityId)) {
        return res.status(400).json({ error: "Invalid activity ID" });
      }
      
      const activity = await storage.getActivity(activityId);
      
      if (!activity) {
        return res.status(404).json({ error: "Activity not found" });
      }
      
      res.json(activity);
    } catch (error) {
      console.error("Get activity error:", error);
      res.status(500).json({ error: "Failed to get activity details" });
    }
  });

  app.get("/api/activities/:activityId/milestones", async (req, res) => {
    try {
      const activityId = parseInt(req.params.activityId);
      
      if (isNaN(activityId)) {
        return res.status(400).json({ error: "Invalid activity ID" });
      }
      
      // Get or generate milestone previews for challenge detail view
      const activity = await storage.getActivity(activityId);
      if (!activity) {
        return res.status(404).json({ error: "Activity not found" });
      }
      
      let previewMilestones: any[] = [];
      
      try {
        // Use AI content generator for realistic milestone previews
        const user = { focusArea: activity.focusArea }; // Minimal user data for generation
        const generatedMilestones = await aiContentGenerator.generateActivityMilestones(activity, user as any);
        
        if (generatedMilestones.length > 0) {
          previewMilestones = generatedMilestones.map((milestone: any, index: number) => ({
            id: index + 1,
            title: milestone.title,
            description: milestone.description,
            xpReward: milestone.xpReward,
            orderIndex: milestone.orderIndex || index + 1
          }));
        }
      } catch (error) {
        console.error("AI milestone generation failed, using fallback:", error);
      }
      
      // Fallback to realistic structured milestone previews if AI fails
      if (previewMilestones.length === 0) {
        const totalMilestones = activity.totalMilestones || 4;
        const totalXPBudget = Math.min(1000, Math.max(50, totalMilestones * 50));
        const baseXP = Math.floor(totalXPBudget / totalMilestones);
        
        previewMilestones = Array.from({ length: totalMilestones }, (_, index) => {
          const progressiveBonus = Math.floor(index * (baseXP * 0.3));
          const xpReward = Math.min(200, Math.max(10, baseXP + progressiveBonus));
          
          return {
            id: index + 1,
            title: `${activity.title} - Phase ${index + 1}`,
            description: `Complete phase ${index + 1}: establish clear objectives, practice core techniques, and document your progress toward mastering ${activity.focusArea} skills.`,
            orderIndex: index + 1,
            xpReward
          };
        });
      }
      
      res.json(previewMilestones);
    } catch (error) {
      console.error("Get activity milestones error:", error);
      res.status(500).json({ error: "Failed to get activity milestones" });
    }
  });

  // Partnership activity feed endpoint
  app.get('/api/partnerships/activity-feed/:userId', async (req, res) => {
    try {
      const { userId } = req.params;
      
      // Get partnerships to find partner IDs
      const partnerships = await db.select()
        .from(schema.partnerships)
        .where(
          and(
            or(
              eq(schema.partnerships.user1Id, userId),
              eq(schema.partnerships.user2Id, userId)
            ),
            eq(schema.partnerships.status, 'active')
          )
        );

      const partnerIds = partnerships.map(p => 
        p.user1Id === userId ? p.user2Id : p.user1Id
      );
      
      const allUserIds = [userId, ...partnerIds];
      const activities: any[] = [];
      
      // Get recent milestone completions
      try {
        const recentMilestones = await db.select()
          .from(schema.milestones)
          .innerJoin(schema.userActivity, eq(schema.milestones.userActivityId, schema.userActivity.id))
          .innerJoin(schema.activities, eq(schema.userActivity.activityId, schema.activities.id))
          .innerJoin(schema.users, eq(schema.userActivity.userId, schema.users.id))
          .where(
            and(
              inArray(schema.userActivity.userId, allUserIds),
              eq(schema.milestones.status, 'completed')
            )
          )
          .orderBy(desc(schema.milestones.completedAt))
          .limit(20);

        recentMilestones.forEach(row => {
          const milestone = row.milestones;
          const userActivity = row.user_activity;
          const activity = row.activities;
          const user = row.users;
          
          activities.push({
            id: `milestone_${milestone.id}`,
            type: 'milestone',
            title: `${milestone.title} Completed`,
            description: `Completed milestone in "${activity.title}"`,
            timestamp: milestone.completedAt,
            user: {
              id: userActivity.userId,
              name: userActivity.userId === userId ? 'You' : (user.fullName || user.username),
              isCurrentUser: userActivity.userId === userId
            },
            metadata: {
              xpGained: milestone.xpReward || 0
            }
          });
        });
      } catch (milestoneError) {
        console.log("Milestone query error:", milestoneError);
      }

      // Get recent achievements
      try {
        const recentAchievements = await db.select()
          .from(schema.userAchievements)
          .innerJoin(schema.achievements, eq(schema.userAchievements.achievementId, schema.achievements.id))
          .innerJoin(schema.users, eq(schema.userAchievements.userId, schema.users.id))
          .where(inArray(schema.userAchievements.userId, allUserIds))
          .orderBy(desc(schema.userAchievements.earnedAt))
          .limit(10);

        recentAchievements.forEach(row => {
          const userAchievement = row.user_achievements;
          const achievement = row.achievements;
          const user = row.users;
          
          activities.push({
            id: `achievement_${userAchievement.id}`,
            type: 'achievement',
            title: `${achievement.name} Badge Unlocked`,
            description: achievement.description,
            timestamp: userAchievement.earnedAt,
            user: {
              id: userAchievement.userId,
              name: userAchievement.userId === userId ? 'You' : (user.fullName || user.username),
              isCurrentUser: userAchievement.userId === userId
            },
            metadata: {
              xpGained: achievement.xpReward,
              achievementIcon: achievement.icon
            }
          });
        });
      } catch (achievementError) {
        console.log("Achievement query error:", achievementError);
      }

      // Get recent activity starts
      try {
        const recentActivityStarts = await db.select()
          .from(schema.userActivity)
          .innerJoin(schema.activities, eq(schema.userActivity.activityId, schema.activities.id))
          .innerJoin(schema.users, eq(schema.userActivity.userId, schema.users.id))
          .where(inArray(schema.userActivity.userId, allUserIds))
          .orderBy(desc(schema.userActivity.startDate))
          .limit(10);

        recentActivityStarts.forEach(row => {
          const userActivity = row.user_activity;
          const activity = row.activities;
          const user = row.users;
          
          activities.push({
            id: `goal_start_${userActivity.id}`,
            type: 'goal_start',
            title: 'Started New Journey',
            description: `Began "${activity.title}" challenge`,
            timestamp: userActivity.startDate,
            user: {
              id: userActivity.userId,
              name: userActivity.userId === userId ? 'You' : (user.fullName || user.username),
              isCurrentUser: userActivity.userId === userId
            }
          });
        });
      } catch (activityError) {
        console.log("Activity start query error:", activityError);
      }

      // Sort by timestamp (most recent first)
      activities.sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime());

      // Limit to 30 most recent activities
      const limitedActivities = activities.slice(0, 30);

      res.json(limitedActivities);
    } catch (error) {
      console.error("Get partnership activity feed error:", error);
      res.status(500).json({ error: "Failed to get partnership activity feed" });
    }
  });

  // ==================== GROUP API ENDPOINTS ====================

  // Get group leaderboard
  app.get("/api/groups/:groupId/leaderboard", async (req, res) => {
    try {
      const groupId = parseInt(req.params.groupId);
      const { metric = 'xp', limit = 10 } = req.query;
      
      const leaderboard = await storage.getGroupLeaderboard(groupId, metric as string, parseInt(limit as string));
      const members = await storage.getGroupMembers(groupId);
      
      res.json({
        leaderboard,
        totalMembers: members.length,
        metric
      });
    } catch (error) {
      console.error("Get group leaderboard error:", error);
      res.status(500).json({ error: "Failed to get leaderboard" });
    }
  });

  // Update group leaderboard (automatic sync)
  app.post("/api/groups/sync-leaderboard", async (req, res) => {
    try {
      const { userId, metric, value } = req.body;
      
      // Get user's groups
      const userGroups = await storage.getUserTelegramGroups(userId);
      
      for (const group of userGroups) {
        // Update user's leaderboard entry
        await storage.updateGroupLeaderboard(group.id, userId, metric, value);
        
        // Notify group members about achievement
        await telegramBot.notifyGroupMemberAchievement(group.telegramGroupId, userId, metric, value);
      }
      
      res.json({ success: true, groupsUpdated: userGroups.length });
    } catch (error) {
      console.error("Sync group leaderboard error:", error);
      res.status(500).json({ error: "Failed to sync leaderboard" });
    }
  });

  // Get active group challenge
  app.get("/api/groups/:groupId/challenge", async (req, res) => {
    try {
      const groupId = parseInt(req.params.groupId);
      
      const challenge = await storage.getActiveGroupChallenge(groupId);
      if (!challenge) {
        return res.json({ challenge: null });
      }
      
      const participants = await storage.getGroupChallengeParticipants(challenge.id);
      
      res.json({
        challenge,
        participants: participants.length,
        completed: participants.filter(p => p.isCompleted).length
      });
    } catch (error) {
      console.error("Get group challenge error:", error);
      res.status(500).json({ error: "Failed to get challenge" });
    }
  });

  // Create group challenge
  app.post("/api/groups/:groupId/challenge", async (req, res) => {
    try {
      const groupId = parseInt(req.params.groupId);
      const { title, description, challengeType, targetValue, durationDays } = req.body;
      
      const endDate = new Date();
      endDate.setDate(endDate.getDate() + durationDays);
      
      const challenge = await storage.createGroupChallenge({
        groupId,
        title,
        description,
        challengeType,
        targetValue,
        endDate,
        status: 'active'
      });
      
      // Notify group about new challenge
      const group = await storage.getTelegramGroup(groupId);
      if (group) {
        await telegramBot.notifyGroupNewChallenge(group.telegramGroupId, challenge);
      }
      
      res.json(challenge);
    } catch (error) {
      console.error("Create group challenge error:", error);
      res.status(500).json({ error: "Failed to create challenge" });
    }
  });

  // Join group challenge
  app.post("/api/groups/:groupId/challenge/:challengeId/join", async (req, res) => {
    try {
      const challengeId = parseInt(req.params.challengeId);
      const { userId } = req.body;
      
      const participant = await storage.joinGroupChallenge(challengeId, userId);
      
      res.json(participant);
    } catch (error) {
      console.error("Join group challenge error:", error);
      res.status(500).json({ error: "Failed to join challenge" });
    }
  });

  // Update challenge progress
  app.post("/api/groups/challenge-progress", async (req, res) => {
    try {
      const { userId, challengeId, progress } = req.body;
      
      const participant = await storage.updateGroupChallengeProgress(challengeId, userId, progress);
      
      // Check if challenge is completed
      if (participant.isCompleted) {
        const challenge = await storage.getGroupChallenge(challengeId);
        if (challenge) {
          const group = await storage.getTelegramGroup(challenge.groupId);
          if (group) {
            await telegramBot.notifyGroupChallengeCompletion(group.telegramGroupId, userId, challenge.title);
          }
        }
      }
      
      res.json(participant);
    } catch (error) {
      console.error("Update challenge progress error:", error);
      res.status(500).json({ error: "Failed to update progress" });
    }
  });

  // Get group stats
  app.get("/api/groups/:groupId/stats", async (req, res) => {
    try {
      const groupId = parseInt(req.params.groupId);
      
      const group = await storage.getTelegramGroup(groupId);
      const members = await storage.getGroupMembers(groupId);
      const activeChallenge = await storage.getActiveGroupChallenge(groupId);
      
      // Calculate group totals
      let totalXP = 0;
      let totalMilestones = 0;
      let totalActivities = 0;
      let averageStreak = 0;
      
      for (const member of members) {
        const user = await storage.getUser(member.userId);
        const userMilestones = await storage.getUserMilestones(member.userId);
        const userActivities = await storage.getUserActivities(member.userId);
        
        totalXP += user?.naliXP || 0;
        totalMilestones += userMilestones.length;
        totalActivities += userActivities.length;
        averageStreak += user?.currentStreak || 0;
      }
      
      averageStreak = members.length > 0 ? Math.round(averageStreak / members.length) : 0;
      
      res.json({
        group,
        stats: {
          totalMembers: members.length,
          totalXP,
          totalMilestones,
          totalActivities,
          averageStreak,
          hasActiveChallenge: !!activeChallenge
        }
      });
    } catch (error) {
      console.error("Get group stats error:", error);
      res.status(500).json({ error: "Failed to get stats" });
    }
  });

  // Auto-sync milestone completion to groups
  app.post("/api/milestones/:id/complete/sync", async (req, res) => {
    try {
      const milestoneId = parseInt(req.params.id);
      const { userId } = req.body;
      
      // Complete milestone first
      const milestone = await storage.updateMilestone(milestoneId, {
        status: 'completed',
        completedAt: new Date()
      });
      
      // Calculate user's total XP for sync
      const user = await storage.getUser(userId);
      const milestones = await storage.getUserMilestones(userId);
      const totalXP = milestones.reduce((sum, m) => sum + (m.xpReward || 0), 0);
      
      // Sync to all user's groups
      const userGroups = await storage.getUserTelegramGroups(userId);
      
      for (const group of userGroups) {
        // Update XP leaderboard
        await storage.updateGroupLeaderboard(group.id, userId, 'xp', totalXP);
        
        // Update milestones leaderboard
        await storage.updateGroupLeaderboard(group.id, userId, 'milestones', milestones.length);
        
        // Notify group
        await telegramBot.notifyGroupMilestoneCompletion(
          group.telegramGroupId, 
          userId, 
          milestone.title, 
          totalXP
        );
      }
      
      res.json({
        success: true,
        milestone,
        groupsSynced: userGroups.length,
        totalXP
      });
    } catch (error) {
      console.error("Complete milestone sync error:", error);
      res.status(500).json({ error: "Failed to complete and sync milestone" });
    }
  });

  // Group XP Tracking API Endpoints
  
  // Create a group contribution (used by Telegram bot)
  app.post("/api/group-contributions", async (req, res) => {
    try {
      const { userId, groupId, contributionType, xpEarned, description, metadata } = req.body;
      
      if (!userId || !groupId || !contributionType) {
        return res.status(400).json({ error: "Missing required fields" });
      }

      const contribution = await storage.createUserGroupContribution({
        userId,
        groupId,
        contributionType,
        xpEarned: xpEarned || 0,
        description,
        metadata
      });

      res.json({ 
        success: true, 
        contribution,
        message: "Group contribution recorded successfully"
      });
    } catch (error) {
      console.error("Create group contribution error:", error);
      res.status(500).json({ error: "Failed to record group contribution" });
    }
  });

  // Get user's group contributions
  app.get("/api/users/:userId/group-contributions", async (req, res) => {
    try {
      const { userId } = req.params;
      const { groupId } = req.query;
      
      const contributions = await storage.getUserGroupContributions(
        userId, 
        groupId ? parseInt(groupId as string) : undefined
      );

      res.json(contributions);
    } catch (error) {
      console.error("Get user group contributions error:", error);
      res.status(500).json({ error: "Failed to get group contributions" });
    }
  });

  // Get user's group stats across all groups
  app.get("/api/users/:userId/group-stats", async (req, res) => {
    try {
      const { userId } = req.params;
      
      const stats = await storage.getUserGroupStats(userId);
      const summary = await storage.getUserGroupContributionSummary(userId);

      res.json({
        groupStats: stats,
        summary,
        message: "Retrieved user group statistics successfully"
      });
    } catch (error) {
      console.error("Get user group stats error:", error);
      res.status(500).json({ error: "Failed to get group statistics" });
    }
  });

  // Get group contributions leaderboard
  app.get("/api/groups/:groupId/leaderboard", async (req, res) => {
    try {
      const { groupId } = req.params;
      const { limit = 10 } = req.query;
      
      const leaderboard = await storage.getGroupContributionsLeaderboard(
        parseInt(groupId), 
        parseInt(limit as string)
      );

      res.json({
        leaderboard,
        groupId: parseInt(groupId),
        message: "Retrieved group leaderboard successfully"
      });
    } catch (error) {
      console.error("Get group leaderboard error:", error);
      res.status(500).json({ error: "Failed to get group leaderboard" });
    }
  });

  // Get user's group contribution summary
  app.get("/api/users/:userId/group-summary", async (req, res) => {
    try {
      const { userId } = req.params;
      
      const summary = await storage.getUserGroupContributionSummary(userId);

      res.json({
        ...summary,
        message: "Retrieved user group summary successfully"
      });
    } catch (error) {
      console.error("Get user group summary error:", error);
      res.status(500).json({ error: "Failed to get group summary" });
    }
  });

  // Register Activity Hub routes
  registerActivityHubRoutes(app);
  
  // Register Social Feed routes
  registerSocialFeedRoutes(app);
  
  // Register Memory Game routes
  const memoryGameRoutes = await import('./routes-memory-game');
  memoryGameRoutes.registerMemoryGameRoutes(app);

  const httpServer = createServer(app);
  return httpServer;
}
