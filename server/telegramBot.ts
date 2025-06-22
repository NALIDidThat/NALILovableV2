import { storage } from './storage';

interface TelegramMessage {
  message_id: number;
  from: {
    id: number;
    first_name: string;
    last_name?: string;
    username?: string;
  };
  chat: {
    id: number;
    type: string;
  };
  text: string;
  date: number;
}

interface TelegramCallbackQuery {
  id: string;
  from: {
    id: number;
    first_name: string;
    username?: string;
  };
  message: TelegramMessage;
  data: string;
}

interface TelegramUpdate {
  update_id: number;
  message?: TelegramMessage;
  callback_query?: TelegramCallbackQuery;
}

class TelegramBotService {
  private botToken: string;
  private baseUrl: string;

  constructor() {
    this.botToken = process.env.TELEGRAM_BOT_TOKEN || '';
    this.baseUrl = `https://api.telegram.org/bot${this.botToken}`;
  }

  async sendMessage(chatId: number, text: string, replyMarkup?: any) {
    try {
      const response = await fetch(`${this.baseUrl}/sendMessage`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          chat_id: chatId,
          text,
          parse_mode: 'Markdown',
          reply_markup: replyMarkup,
        }),
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      return await response.json();
    } catch (error) {
      console.error('Error sending Telegram message:', error);
      throw error;
    }
  }

  async sendAccountabilityPartnerInvitation(
    chatId: number,
    partnerName: string,
    inviteCode: string
  ) {
    const message = `🤝 You've been invited to be accountability partners with ${partnerName}!

Accountability partners help each other stay motivated and track progress together.

Use this code to connect: \`${inviteCode}\`

Ready to accept this partnership?`;

    const keyboard = {
      inline_keyboard: [
        [
          { text: "✅ Accept Partnership", callback_data: `accept_partner_${inviteCode}` },
          { text: "❌ Decline", callback_data: `decline_partner_${inviteCode}` }
        ]
      ]
    };

    return this.sendMessage(chatId, message, keyboard);
  }

  async findUserByUsername(username: string) {
    try {
      return await storage.getUserByTelegramUsername(username);
    } catch (error) {
      console.error('Error finding user by username:', error);
      return null;
    }
  }

  async handleWebhookUpdate(update: TelegramUpdate) {
    try {
      if (update.callback_query) {
        await this.handleCallbackQuery(update.callback_query);
      } else if (update.message) {
        await this.handleMessage(update.message);
      }
    } catch (error) {
      console.error('Error handling Telegram update:', error);
    }
  }

  private async handleCallbackQuery(callbackQuery: TelegramCallbackQuery) {
    const { data } = callbackQuery;
    const { from } = callbackQuery;
    const chatId = callbackQuery.message.chat.id;

    if (data === 'start_onboarding') {
      await this.startOnboardingFlow(from, chatId);
    } else if (data === 'skip_onboarding') {
      await this.skipOnboarding(from, chatId);
    } else if (data.startsWith('focus_')) {
      const focusArea = data.replace('focus_', '');
      await this.handleFocusAreaSelection(from, chatId, focusArea);
    } else if (data.startsWith('level_')) {
      const level = data.replace('level_', '');
      await this.handleLevelSelection(from, chatId, level);
    } else if (data.startsWith('time_')) {
      const timeCommitment = data.replace('time_', '');
      await this.handleTimeCommitmentSelection(from, chatId, timeCommitment);
    } else if (data === 'complete_onboarding') {
      await this.completeOnboarding(from, chatId);
    } else if (data.startsWith('accept_partner_')) {
      const inviteCode = data.replace('accept_partner_', '');
      await this.handlePartnershipResponse(from, chatId, inviteCode, true);
    } else if (data.startsWith('decline_partner_')) {
      const inviteCode = data.replace('decline_partner_', '');
      await this.handlePartnershipResponse(from, chatId, inviteCode, false);
    }

    // Answer callback query to remove loading state
    await fetch(`${this.baseUrl}/answerCallbackQuery`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ callback_query_id: callbackQuery.id })
    });
  }

  private async handleMessage(message: TelegramMessage) {
    const { text, from, chat } = message;
    const chatId = chat.id;

    if (text.startsWith('/start')) {
      const args = text.split(' ');
      if (args.length > 1) {
        // Handle invitation link
        const inviteCode = args[1];
        await this.handleInvitationLink(from, chatId, inviteCode);
      } else {
        await this.handleStartCommand(from, chatId);
      }
    } else if (text === '/partner') {
      const keyboard = {
        inline_keyboard: [
          [
            { text: "🔍 Find Partner", callback_data: "find_partner" },
            { text: "📊 View Stats", callback_data: "partner_stats" }
          ]
        ]
      };

      const message = `🤝 **Accountability Partners**

Find someone to share your journey and stay motivated together!

Partners can:
• Track each other's progress
• Send encouragement
• Share milestone celebrations
• Keep each other accountable

What would you like to do?`;

      return this.sendMessage(chatId, message, keyboard);
    } else {
      // Handle regular messages with NALI response
      const response = this.generateNALIResponse(text);
      return this.sendMessage(chatId, response);
    }
  }

  private generateNALIResponse(message: string): string {
    const responses = [
      "That's interesting! How does this relate to your current goals?",
      "I'm here to help you stay focused. What's your next milestone?",
      "Great question! Let's channel this energy into your activities.",
      "I believe in your potential! What action can you take today?",
      "Every step forward counts. How can I support your progress?"
    ];
    
    return responses[Math.floor(Math.random() * responses.length)];
  }

  private async handleStartCommand(from: any, chatId: number, messageText?: string) {
    // Check if user already exists
    const existingUser = await storage.getUserById(from.id.toString());
    
    if (existingUser) {
      const returningMessage = `Welcome back, ${from.first_name}! 👋

Here's what you can do:
• /activities - Browse new challenges
• /progress - Check your milestones
• /partner - Find accountability partners

Ready to tackle your goals today?`;

      return this.sendMessage(chatId, returningMessage);
    }

    const welcomeMessage = `👋 Welcome to NALI, ${from.first_name}!

I'm your AI-powered personal development companion. I'll help you:

✨ **Set meaningful goals**
🎯 **Track your progress** 
🏆 **Celebrate milestones**
🤝 **Connect with accountability partners**

Ready to start your growth journey?`;

    const keyboard = {
      inline_keyboard: [
        [
          { text: "🚀 Let's Begin!", callback_data: "start_onboarding" },
          { text: "⏭️ Skip Setup", callback_data: "skip_onboarding" }
        ]
      ]
    };

    await this.sendMessage(chatId, welcomeMessage, keyboard);
  }

  private async handleInvitationLink(from: any, chatId: number, inviteCode: string) {
    // Handle partnership invitation
    const message = `🤝 You've been invited to join as an accountability partner!

Invitation code: \`${inviteCode}\`

Would you like to accept this partnership?`;

    const keyboard = {
      inline_keyboard: [
        [
          { text: "✅ Accept", callback_data: `accept_partner_${inviteCode}` },
          { text: "❌ Decline", callback_data: `decline_partner_${inviteCode}` }
        ]
      ]
    };

    await this.sendMessage(chatId, message, keyboard);
  }

  private async handlePartnershipResponse(
    from: any,
    chatId: number,
    inviteCode: string,
    accepted: boolean
  ) {
    if (accepted) {
      const message = `🎉 Partnership accepted! You're now connected as accountability partners.

You'll receive updates about each other's progress and can send encouragement messages.

Ready to start supporting each other's goals?`;

      await this.sendMessage(chatId, message);
    } else {
      const message = `Partnership invitation declined. You can always find new accountability partners later using /partner.`;
      
      await this.sendMessage(chatId, message);
    }
  }

  async sendMilestoneNotification(
    chatId: number,
    milestoneName: string,
    activityName: string,
    progress: number
  ) {
    const message = `🎊 **Milestone Achieved!**

**${milestoneName}** in *${activityName}*

Progress: ${progress}% complete

Keep up the amazing work! What's your next target?`;

    return this.sendMessage(chatId, message);
  }

  private async startOnboardingFlow(from: any, chatId: number) {
    const message = `Great choice! Let's personalize your NALI experience.

**Step 1/3: What's your main focus area?**

This helps me recommend the right activities for you.`;

    const keyboard = {
      inline_keyboard: [
        [
          { text: "🎯 Productivity", callback_data: "focus_productivity" },
          { text: "📚 Learning", callback_data: "focus_learning" }
        ],
        [
          { text: "💪 Habits", callback_data: "focus_habits" },
          { text: "🧠 Mindfulness", callback_data: "focus_mindfulness" }
        ]
      ]
    };

    await this.sendMessage(chatId, message, keyboard);
    
    // Create user account
    await this.createUserAccount(from);
  }

  private async skipOnboarding(from: any, chatId: number) {
    const message = `No problem! I've created your account with default settings.

You can always update your preferences later.

🚀 Ready to start your NALI journey?

💡 **Tip:** Look for the "Launch NALI" button at the bottom left of your screen to open your personalized dashboard!`;

    await this.sendMessage(chatId, message);
    
    // Create user account with defaults
    await this.createUserAccount(from, { hasCompletedOnboarding: true });
  }

  private async handleFocusAreaSelection(from: any, chatId: number, focusArea: string) {
    const message = `Perfect! I'll focus on **${focusArea}** activities for you.

**Step 2/3: What's your experience level?**`;

    const keyboard = {
      inline_keyboard: [
        [
          { text: "🌱 Beginner", callback_data: "level_beginner" },
          { text: "⚡ Intermediate", callback_data: "level_intermediate" }
        ],
        [
          { text: "🚀 Advanced", callback_data: "level_advanced" }
        ]
      ]
    };

    await this.sendMessage(chatId, message, keyboard);
    
    // Update user with focus area
    await storage.updateUser(from.id.toString(), { focusArea });
  }

  private async handleLevelSelection(from: any, chatId: number, level: string) {
    const message = `Got it! I'll match you with **${level}** level challenges.

**Step 3/3: How much time can you commit daily?**`;

    const keyboard = {
      inline_keyboard: [
        [
          { text: "⏰ 15 mins", callback_data: "time_15" },
          { text: "⏱️ 30 mins", callback_data: "time_30" }
        ],
        [
          { text: "🕐 1 hour", callback_data: "time_60" },
          { text: "⏳ 2+ hours", callback_data: "time_120" }
        ]
      ]
    };

    await this.sendMessage(chatId, message, keyboard);
    
    // Update user with challenge level
    const validLevel = level as "beginner" | "intermediate" | "advanced";
    await storage.updateUser(from.id.toString(), { challengeLevel: validLevel });
  }

  private async handleTimeCommitmentSelection(from: any, chatId: number, timeCommitment: string) {
    const message = `Perfect! Your profile is all set up!

**Your NALI Profile:**
• Focus: Your selected focus area
• Level: Your selected level  
• Daily Time: ${timeCommitment} minutes

I'll send you personalized milestone notifications and help you stay accountable.

Ready to start your first activity?`;

    const keyboard = {
      inline_keyboard: [
        [
          { text: "✅ Complete Setup", callback_data: "complete_onboarding" }
        ]
      ]
    };

    await this.sendMessage(chatId, message, keyboard);
    
    // Update user with time commitment
    await storage.updateUser(from.id.toString(), { 
      availableTimePerDay: parseInt(timeCommitment),
      preferredTime: 'flexible'
    });
  }

  private async completeOnboarding(from: any, chatId: number) {
    const message = `Welcome to NALI, ${from.first_name}!

Your account is ready and I'll keep you motivated on your journey.

**Next Steps:**
• Check out activities
• Set your first milestone
• Find an accountability partner

💡 **Ready to begin?** Tap the "Launch NALI" button at the bottom left of your screen to access your personalized dashboard!

Let's build great habits together!`;

    await this.sendMessage(chatId, message);
    
    // Mark onboarding as complete
    await storage.updateUser(from.id.toString(), { 
      hasCompletedOnboarding: true,
      onboardingStep: 3
    });
  }

  private async createUserAccount(from: any, overrides: any = {}) {
    try {
      const telegramId = from.id.toString();
      const username = from.username || `user_${from.id}`;
      
      await storage.upsertUser({
        id: telegramId,
        telegramId: telegramId,
        username: username,
        fullName: `${from.first_name} ${from.last_name || ''}`.trim(),
        firstName: from.first_name,
        lastName: from.last_name || null,
        telegramUsername: from.username || null,
        userType: 'student',
        focusArea: 'productivity',
        challengeLevel: 'beginner',
        availableTimePerDay: 30,
        hasCompletedOnboarding: false,
        onboardingStep: 0,
        consentToShare: false,
        motivationStyle: 'self-driven',
        preferredTime: 'flexible',
        ...overrides
      });
    } catch (error) {
      console.error('Error creating user account from Telegram:', error);
    }
  }

  async setWebhook(webhookUrl: string) {
    try {
      const response = await fetch(`${this.baseUrl}/setWebhook`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          url: webhookUrl,
        }),
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const result = await response.json();
      console.log('Telegram webhook set successfully');
      return result;
    } catch (error) {
      console.error('Error setting Telegram webhook:', error);
      throw error;
    }
  }
}

export const telegramBot = new TelegramBotService();