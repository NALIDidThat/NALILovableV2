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
    this.botToken = process.env.TELEGRAM_BOT_TOKEN!;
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
          text: text,
          reply_markup: replyMarkup,
          parse_mode: 'HTML',
        }),
      });

      if (!response.ok) {
        const errorData = await response.text();
        console.error('Telegram API response:', errorData);
        throw new Error(`Telegram API error: ${response.status} - ${errorData}`);
      }

      return await response.json();
    } catch (error) {
      console.error('Failed to send Telegram message:', error);
      throw error;
    }
  }

  async sendAccountabilityPartnerInvitation(
    requesterName: string,
    requesterUsername: string,
    partnerUsername: string,
    activityTitle: string,
    invitationId: string
  ) {
    try {
      // First, try to find the partner by username
      const partner = await this.findUserByUsername(partnerUsername);
      
      if (!partner || partner.telegramId === 0) {
        // Create invitation link for users who haven't started the bot
        const invitationCode = Math.random().toString(36).substring(2, 15);
        
        // Find the requester user ID
        const requester = await storage.getUserByUsername(requesterUsername);
        
        await storage.createPartnershipInvitation({
          requesterId: requester?.id || '',
          invitationCode: invitationCode,
          activityId: 1,
          invitationType: 'username',
          partnerUsername: partnerUsername,
          status: 'pending',
        });

        const botUsername = process.env.TELEGRAM_BOT_USERNAME || 'NALIAccountabilityBot';
        const inviteLink = `https://t.me/${botUsername}?start=invite_${invitationCode}`;
        
        return { 
          success: true, 
          inviteLink,
          message: `Share this invitation link with @${partnerUsername}: ${inviteLink}`,
          requiresManualShare: true
        };
      }

      // Always use invitation links instead of direct messages to avoid "chat not found" errors
      const invitationCode = Math.random().toString(36).substring(2, 15);
      
      // Find the requester user ID
      const requester = await storage.getUserByUsername(requesterUsername);
      
      // Only create invitation if we have a valid requester
      if (!requester?.id) {
        return {
          success: false,
          error: `Requester @${requesterUsername} not found. They need to register first.`
        };
      }

      await storage.createPartnershipInvitation({
        requesterId: requester.id,
        invitationCode: invitationCode,
        activityId: 1,
        invitationType: 'username',
        partnerUsername: partnerUsername,
        status: 'pending',
      });

      const botUsername = process.env.TELEGRAM_BOT_USERNAME || 'NALIAccountabilityBot';
      const inviteLink = `https://t.me/${botUsername}?start=invite_${invitationCode}`;
      
      return { 
        success: true, 
        inviteLink,
        message: `Share this invitation link with @${partnerUsername}: ${inviteLink}`,
        requiresManualShare: true
      };
    } catch (error) {
      console.error('Failed to send accountability partner invitation:', error);
      return { success: false, error: error instanceof Error ? error.message : 'Unknown error occurred' };
    }
  }

  async findUserByUsername(username: string) {
    // Remove @ symbol if present
    const cleanUsername = username.replace('@', '');
    
    try {
      const user = await storage.getUserByUsername(cleanUsername);
      
      if (user && user.telegramId) {
        return {
          telegramId: parseInt(user.telegramId),
          username: user.username,
          fullName: user.fullName || user.firstName
        };
      }
      
      // If user not found by username, create a placeholder for invitation
      // The user will need to start the bot first to receive messages
      return {
        telegramId: 0, // Will be updated when user starts bot
        username: cleanUsername,
        fullName: cleanUsername
      };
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
      console.error('Error handling Telegram webhook update:', error);
    }
  }

  private async handleCallbackQuery(callbackQuery: TelegramCallbackQuery) {
    const { data, from, message } = callbackQuery;
    
    // Handle onboarding flow
    if (data === 'start_onboarding') {
      await this.startOnboardingFlow(from, message.chat.id);
    } else if (data === 'skip_onboarding') {
      await this.skipOnboarding(from, message.chat.id);
    } else if (data.startsWith('focus_')) {
      const focusArea = data.replace('focus_', '');
      await this.handleFocusAreaSelection(from, message.chat.id, focusArea);
    } else if (data.startsWith('level_')) {
      const level = data.replace('level_', '');
      await this.handleLevelSelection(from, message.chat.id, level);
    } else if (data.startsWith('time_')) {
      const timeCommitment = data.replace('time_', '');
      await this.handleTimeCommitmentSelection(from, message.chat.id, timeCommitment);
    } else if (data === 'complete_onboarding') {
      await this.completeOnboarding(from, message.chat.id);
    } else if (data.startsWith('accept_') || data.startsWith('decline_')) {
      const action = data.startsWith('accept_') ? 'accept' : 'decline';
      const invitationId = data.replace(`${action}_`, '');
      
      await this.handlePartnershipResponse(
        from.id.toString(),
        from.username || from.first_name,
        invitationId,
        action,
        message.chat.id
      );
    }

    // Answer the callback query to remove the loading state
    await fetch(`${this.baseUrl}/answerCallbackQuery`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        callback_query_id: callbackQuery.id,
      }),
    });
  }

  private async handleMessage(message: TelegramMessage) {
    const { from, text, chat } = message;
    
    if (text?.startsWith('/start')) {
      await this.handleStartCommand(from, chat.id, text);
    }
  }

  private async handleStartCommand(from: any, chatId: number, messageText?: string) {
    // Check if this is an invitation link
    if (messageText && messageText.includes(' ') && messageText.split(' ')[1]?.startsWith('invite_')) {
      const inviteCode = messageText.split(' ')[1].replace('invite_', '');
      return this.handleInvitationLink(from, chatId, inviteCode);
    }

    // Check if user already exists
    const existingUser = await storage.getUserByTelegramId(from.id.toString());
    
    if (existingUser && existingUser.hasCompletedOnboarding) {
      const returningMessage = `Welcome back, ${existingUser.firstName}! 🎯

Your NALI journey continues. Use the commands below or visit the app:
• /profile - View your profile
• /progress - Check your milestones
• /partner - Find accountability partners

🚀 Ready to tackle your goals today?`;

      const keyboard = {
        inline_keyboard: [
          [
            { text: "📱 Open NALI App", url: process.env.FRONTEND_URL || "https://nali.fun" }
          ]
        ]
      };

      return this.sendMessage(chatId, returningMessage, keyboard);
    }

    const welcomeMessage = `👋 Welcome to NALI, ${from.first_name}!

I'm your AI accountability companion. Let's set up your profile right here in Telegram.

This will take just 2 minutes and will personalize your experience.

Ready to get started?`;

    const keyboard = {
      inline_keyboard: [
        [
          { text: "🚀 Start Setup", callback_data: "start_onboarding" },
          { text: "⏭️ Skip for Now", callback_data: "skip_onboarding" }
        ]
      ]
    };

    await this.sendMessage(chatId, welcomeMessage, keyboard);
    
    // Store or update user's Telegram ID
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
        userType: 'student',
        hasCompletedOnboarding: false,
        consentToShare: false,
      });
    } catch (error) {
      console.error('Error updating user from Telegram start command:', error);
    }
  }

  private async handleInvitationLink(from: any, chatId: number, inviteCode: string) {
    try {
      // Decode invitation data
      const invitationData = JSON.parse(Buffer.from(inviteCode, 'base64url').toString());
      const { requesterName, requesterId, activityTitle, activityId } = invitationData;

      const invitationMessage = `🤝 **Accountability Partner Invitation**

**${requesterName}** wants you to be their accountability partner!

📋 **Activity:** ${activityTitle}
🎯 **Goal:** Support each other in staying consistent with this activity

Would you like to accept this partnership?`;

      const keyboard = {
        inline_keyboard: [
          [
            { text: "✅ Accept Partnership", callback_data: `accept_${requesterId}_${activityId}` },
            { text: "❌ Decline", callback_data: `decline_${requesterId}_${activityId}` }
          ]
        ]
      };

      await this.sendMessage(chatId, invitationMessage, keyboard);
    } catch (error) {
      console.error("Error handling invitation link:", error);
      await this.sendMessage(chatId, "❌ Invalid invitation link. Please ask your partner to send a new invitation.");
    }
  }

  private async handlePartnershipResponse(
    responderId: string,
    responderUsername: string,
    invitationId: string,
    action: 'accept' | 'decline',
    chatId: number
  ) {
    try {
      // Find the invitation details (you'd store this when creating the invitation)
      // For now, we'll parse the invitation ID to get the requester info
      const [requesterId, activityId] = invitationId.split('_');
      
      const requester = await storage.getUser(requesterId);
      const responder = await storage.getUser(responderId);
      
      if (!requester || !responder) {
        await this.sendMessage(chatId, '❌ Unable to process the invitation. Please try again.');
        return;
      }

      if (action === 'accept') {
        // Update both users with accountability partner information
        await storage.updateUser(requesterId, {
          accountabilityPartnerId: responderUsername,
          consentToShare: true,
        });
        
        await storage.updateUser(responderId, {
          accountabilityPartnerId: requester.username,
          consentToShare: true,
        });

        // Create partnership record
        await storage.createPartnership({
          user1Id: requesterId,
          user2Id: responderId,
          activityId: parseInt(activityId) || 1,
          status: 'active',
        });

        // Get requester's weekly progress data
        const weeklyProgress = await storage.getUserWeeklyProgress(requesterId);
        
        let progressMessage = `🎉 Great! You're now accountability partners with ${requester.fullName || requester.username}!

Here's their progress from the past week:`;

        if (weeklyProgress) {
          const { user, activity, progress, startDate, lastActive } = weeklyProgress;
          
          progressMessage += `

📊 <b>${activity.title}</b>
👤 Partner: ${user.name}
📅 Started: ${new Date(startDate).toLocaleDateString()}
🎯 Progress: ${progress.completedMilestones}/${progress.totalMilestones} milestones (${progress.completionPercentage}%)
🔥 Current streak: ${progress.currentStreak} days
📈 This week: ${progress.weeklyCompletedCount} milestones completed`;

          if (progress.weeklyMilestones.length > 0) {
            progressMessage += `

<b>Recent achievements:</b>`;
            progress.weeklyMilestones.forEach((milestone: any) => {
              const date = new Date(milestone.completedAt).toLocaleDateString();
              progressMessage += `\n• ${milestone.title} (${date})`;
            });
          }

          progressMessage += `

💪 Last active: ${new Date(lastActive).toLocaleDateString()}`;
        } else {
          progressMessage += `\n\n${requester.fullName || requester.username} hasn't started their activity yet, but you'll be notified when they begin making progress!`;
        }

        progressMessage += `\n\nYou'll receive updates about each other's progress and can support each other's journey.`;

        await this.sendMessage(chatId, progressMessage);

        // Notify the requester with responder's progress
        if (requester.telegramId) {
          const responderProgress = await storage.getUserWeeklyProgress(responderId);
          
          let requesterMessage = `🎉 Awesome! ${responder.fullName || responder.username} accepted your accountability partner invitation!`;

          if (responderProgress) {
            const { user, activity, progress, startDate, lastActive } = responderProgress;
            
            requesterMessage += `

Here's their progress from the past week:

📊 <b>${activity.title}</b>
👤 Partner: ${user.name}
📅 Started: ${new Date(startDate).toLocaleDateString()}
🎯 Progress: ${progress.completedMilestones}/${progress.totalMilestones} milestones (${progress.completionPercentage}%)
🔥 Current streak: ${progress.currentStreak} days
📈 This week: ${progress.weeklyCompletedCount} milestones completed`;

            if (progress.weeklyMilestones.length > 0) {
              requesterMessage += `

<b>Recent achievements:</b>`;
              progress.weeklyMilestones.forEach((milestone: any) => {
                const date = new Date(milestone.completedAt).toLocaleDateString();
                requesterMessage += `\n• ${milestone.title} (${date})`;
              });
            }

            requesterMessage += `

💪 Last active: ${new Date(lastActive).toLocaleDateString()}`;
          } else {
            requesterMessage += `\n\n${responder.fullName || responder.username} hasn't started their activity yet, but you'll be notified when they begin making progress!`;
          }

          requesterMessage += `\n\nYou're now connected and will receive updates about each other's progress.`;

          await this.sendMessage(parseInt(requester.telegramId), requesterMessage);
        }
      } else {
        // Notify the responder
        await this.sendMessage(chatId, 
          `You declined the accountability partner invitation from ${requester.fullName || requester.username}.`);

        // Notify the requester
        if (requester.telegramId) {
          await this.sendMessage(parseInt(requester.telegramId), 
            `${responder.fullName || responder.username} declined your accountability partner invitation. You can try inviting someone else!`);
        }
      }
    } catch (error) {
      console.error('Error handling partnership response:', error);
      await this.sendMessage(chatId, '❌ An error occurred while processing your response. Please try again.');
    }
  }

  async sendMilestoneNotification(
    userId: string,
    milestoneTitle: string,
    activityTitle: string,
    isCompletion: boolean = true
  ) {
    try {
      const user = await storage.getUser(userId);
      if (!user || !user.telegramId) return;

      // Get user's progress for personalized messaging
      const userProgress = await storage.getUserWeeklyProgress(userId);
      const streakText = userProgress?.progress?.currentStreak ? 
        `🔥 Current streak: ${userProgress.progress.currentStreak} days` : '';

      const message = isCompletion 
        ? `🎉 <b>Milestone Completed!</b>

<b>${milestoneTitle}</b>
Activity: ${activityTitle}
${streakText}

Great job staying on track! Keep up the momentum! 💪`
        : `📅 <b>Milestone Reminder</b>

<b>${milestoneTitle}</b>
Activity: ${activityTitle}

Don't forget to complete today's milestone! Your accountability partner is counting on you! 🤝`;

      await this.sendMessage(parseInt(user.telegramId), message);

      // Notify accountability partner with enhanced context
      const partnership = await storage.getUserPartnership(userId);
      if (partnership) {
        const partnerId = partnership.user1Id === userId ? partnership.user2Id : partnership.user1Id;
        const partner = await storage.getUser(partnerId);
        
        if (partner && partner.telegramId) {
          const partnerProgress = await storage.getUserWeeklyProgress(partnerId);
          const userProgressText = userProgress?.progress ? 
            `Progress: ${userProgress.progress.completedMilestones}/${userProgress.progress.totalMilestones} milestones` : '';

          const partnerMessage = isCompletion
            ? `🎉 Your accountability partner <b>${user.fullName || user.username}</b> just completed:

<b>${milestoneTitle}</b>
Activity: ${activityTitle}
${userProgressText}
${streakText}

Send them some encouragement! 👏`
            : `📢 Your accountability partner <b>${user.fullName || user.username}</b> has a milestone due:

<b>${milestoneTitle}</b>
Activity: ${activityTitle}

Maybe check in with them! 🤝`;

          await this.sendMessage(parseInt(partner.telegramId), partnerMessage);
        }
      }
    } catch (error) {
      console.error('Error sending milestone notification:', error);
    }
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

You can always update your preferences later in the app.

🚀 Ready to start your NALI journey?`;

    const keyboard = {
      inline_keyboard: [
        [
          { text: "📱 Open NALI App", url: process.env.FRONTEND_URL || "https://nali.fun" }
        ]
      ]
    };

    await this.sendMessage(chatId, message, keyboard);
    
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
    await storage.updateUser(from.id.toString(), { challengeLevel: level });
  }

  private async handleTimeCommitmentSelection(from: any, chatId: number, timeCommitment: string) {
    const message = `Perfect! Your profile is all set up! 🎉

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
        ],
        [
          { text: "📱 Open NALI App", url: process.env.FRONTEND_URL || "https://nali.fun" }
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
    const message = `🎊 Welcome to NALI, ${from.first_name}!

Your account is ready and I'll keep you motivated on your journey.

**Next Steps:**
• Check out activities in the app
• Set your first milestone
• Find an accountability partner

Let's build great habits together! 💪`;

    const keyboard = {
      inline_keyboard: [
        [
          { text: "🚀 Start First Activity", url: process.env.FRONTEND_URL || "https://nali.fun" }
        ]
      ]
    };

    await this.sendMessage(chatId, message, keyboard);
    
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

      return await response.json();
    } catch (error) {
      console.error('Failed to set webhook:', error);
      throw error;
    }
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

You can always update your preferences later in the app.

🚀 Ready to start your NALI journey?`;

    const keyboard = {
      inline_keyboard: [
        [
          { text: "📱 Open NALI App", url: process.env.FRONTEND_URL || "https://nali.fun" }
        ]
      ]
    };

    await this.sendMessage(chatId, message, keyboard);
    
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
    await storage.updateUser(from.id.toString(), { challengeLevel: level });
  }

  private async handleTimeCommitmentSelection(from: any, chatId: number, timeCommitment: string) {
    const message = `Perfect! Your profile is all set up! 🎉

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
        ],
        [
          { text: "📱 Open NALI App", url: process.env.FRONTEND_URL || "https://nali.fun" }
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
    const message = `🎊 Welcome to NALI, ${from.first_name}!

Your account is ready and I'll keep you motivated on your journey.

**Next Steps:**
• Check out activities in the app
• Set your first milestone
• Find an accountability partner

Let's build great habits together! 💪`;

    const keyboard = {
      inline_keyboard: [
        [
          { text: "🚀 Start First Activity", url: process.env.FRONTEND_URL || "https://nali.fun" }
        ]
      ]
    };

    await this.sendMessage(chatId, message, keyboard);
    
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
}

export const telegramBot = new TelegramBotService();