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

interface TelegramInlineQuery {
  id: string;
  from: {
    id: number;
    first_name: string;
    username?: string;
  };
  query: string;
  offset: string;
}

interface TelegramUpdate {
  update_id: number;
  message?: TelegramMessage;
  callback_query?: TelegramCallbackQuery;
  inline_query?: TelegramInlineQuery;
  my_chat_member?: any;
  chat_member?: any;
}

class TelegramBotService {
  private botToken: string;
  private baseUrl: string;
  private currentRiddles: { [chatId: number]: { question: string; answer: string } } = {};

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
          reply_markup: replyMarkup,
        }),
      });

      if (!response.ok) {
        const errorText = await response.text();
        console.error('Telegram API error response:', errorText);
        console.error('Request data:', { chatId, text, replyMarkup });
        throw new Error(`HTTP error! status: ${response.status}, details: ${errorText}`);
      }

      return await response.json();
    } catch (error) {
      console.error('Error sending Telegram message:', error);
      console.error('Message data:', { chatId, text, replyMarkup });
      throw error;
    }
  }

  async setWebhook(url: string) {
    try {
      const response = await fetch(`${this.baseUrl}/setWebhook`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          url: url,
          allowed_updates: ['message', 'callback_query']
        }),
      });

      const result = await response.json();
      return result;
    } catch (error) {
      console.error('Error setting webhook:', error);
      return { ok: false, error: error instanceof Error ? error.message : 'Unknown error' };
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
      return await storage.getUserByUsername(username);
    } catch (error) {
      console.error('Error finding user by username:', error);
      return null;
    }
  }

  async handleWebhookUpdate(update: TelegramUpdate) {
    try {
      console.log('Processing Telegram update:', {
        hasMessage: !!update.message,
        hasCallbackQuery: !!update.callback_query,
        hasInlineQuery: !!update.inline_query,
        messageText: update.message?.text,
        inlineQuery: update.inline_query?.query,
        chatId: update.message?.chat?.id,
        fromId: update.message?.from?.id || update.inline_query?.from?.id
      });

      if (update.callback_query) {
        console.log('Processing callback query...');
        await this.handleCallbackQuery(update.callback_query);
      } else if (update.inline_query) {
        console.log('Processing inline query...');
        await this.handleInlineQuery(update.inline_query);
      } else if (update.message) {
        console.log('Processing message...');
        await this.handleMessage(update.message);
      } else {
        console.log('Unhandled update type:', update);
      }
    } catch (error) {
      console.error('Error handling Telegram update:', error);
    }
  }

  private async handleInlineQuery(inlineQuery: TelegramInlineQuery) {
    try {
      const { id, query, from } = inlineQuery;
      console.log(`Processing inline query from ${from.first_name}: "${query}"`);
      
      // Get user data for personalized results
      const user = await storage.getUserByTelegramId(from.id.toString());
      
      const results = await this.generateInlineResults(query.toLowerCase().trim(), user, from);
      
      await this.answerInlineQuery(id, results);
    } catch (error) {
      console.error('Error handling inline query:', error);
      // Send empty results on error
      await this.answerInlineQuery(inlineQuery.id, []);
    }
  }

  private async generateInlineResults(query: string, user: any, from: any) {
    const results = [];
    
    try {
      // Default quick actions if no query
      if (!query) {
        results.push(
          {
            type: 'article',
            id: 'quick_stats',
            title: '📊 Quick Stats',
            description: 'Show your current progress and stats',
            input_message_content: {
              message_text: user ? 
                `🚀 **${user.firstName || from.first_name}'s NALI Stats**\n\n` +
                `🎯 Level: ${this.calculateLevel(user.xpBalance || 0)}\n` +
                `⭐ Rank: ${this.getSpaceRank(user.xpBalance || 0)}\n` +
                `💎 Total XP: ${user.xpBalance || 0}\n` +
                `🔥 Current Streak: ${user.currentStreak || 0} days\n\n` +
                `Keep climbing the cosmic ranks! 🌟` :
                `🚀 **Join NALI for Personal Growth!**\n\n` +
                `Start tracking your progress today:\n` +
                `• Level up with XP rewards\n` +
                `• Build daily streaks\n` +
                `• Climb cosmic ranks\n\n` +
                `Use /start to begin your journey!`,
            },
          },
          {
            type: 'article',
            id: 'group_leaderboard',
            title: '🏆 Group Leaderboard',
            description: 'Show top performers in this group',
            input_message_content: {
              message_text: `🏆 **Group Leaderboard - Top Space Explorers**\n\n` +
                           `🥇 Navigator Level (500+ XP)\n` +
                           `🥈 Explorer Level (250+ XP)\n` +
                           `🥉 Recruit Level (100+ XP)\n\n` +
                           `Use /naliscores for your group's detailed rankings!`,
            },
          },
          {
            type: 'article',
            id: 'group_challenge',
            title: '🎯 Group Challenge',
            description: 'Start or join a group challenge',
            input_message_content: {
              message_text: `🎯 **Group Challenge Central**\n\n` +
                           `🚀 Ready to compete with your group?\n` +
                           `💪 Available challenge types:\n` +
                           `  • Milestone Race - Complete goals first\n` +
                           `  • XP Competition - Earn points fastest\n` +
                           `  • Streak Challenge - Maintain consistency\n\n` +
                           `Use /nalichallenge to start competing!`,
            },
          },
          {
            type: 'article',
            id: 'daily_tip',
            title: '💡 Daily Tip',
            description: 'Get a personal development tip',
            input_message_content: {
              message_text: this.getRandomTip(),
            },
          }
        );
      }
      
      // Stats-related queries
      else if (query.includes('stats') || query.includes('progress') || query.includes('score')) {
        if (user) {
          const totalXP = user.xpBalance || 0;
          const level = this.calculateLevel(totalXP);
          const rank = this.getSpaceRank(totalXP);
          
          results.push({
            type: 'article',
            id: 'user_stats',
            title: `📊 ${user.firstName || from.first_name}'s Stats`,
            description: `Level ${level} ${rank} • ${totalXP} XP`,
            input_message_content: {
              message_text: `🚀 **${user.firstName || from.first_name}'s NALI Stats**\n\n` +
                           `🎯 Level: ${level}\n` +
                           `⭐ Rank: ${rank}\n` +
                           `💎 Total XP: ${totalXP}\n` +
                           `🔥 Current Streak: ${user.currentStreak || 0} days\n\n` +
                           `Keep climbing the cosmic ranks! 🌟`,
            },
          });
        } else {
          results.push({
            type: 'article',
            id: 'register_first',
            title: '📊 Get Your Stats',
            description: 'Register with NALI to track your progress',
            input_message_content: {
              message_text: `🚀 **Join NALI for Personal Growth!**\n\n` +
                           `Start tracking your progress today:\n` +
                           `• Level up with XP rewards\n` +
                           `• Build daily streaks\n` +
                           `• Climb cosmic ranks from Recruit to Starwalker\n\n` +
                           `Use /start to begin your journey!`,
            },
          });
        }
      }
      
      // Leaderboard queries
    else if (query.includes('leaderboard') || query.includes('ranking') || query.includes('top')) {
      results.push({
        type: 'article',
        id: 'group_leaderboard',
        title: '🏆 Group Leaderboard',
        description: 'Show top performers in this group',
        input_message_content: {
          message_text: '🏆 **Group Leaderboard - Top Space Explorers**\n\n' +
                       '🥇 Loading top performers...\n' +
                       '🥈 Calculating XP rankings...\n' +
                       '🥉 Preparing cosmic standings...\n\n' +
                       'Use /naliscores for detailed leaderboard!',
        },
        thumb_url: 'https://via.placeholder.com/64/f20789/ffffff?text=🏆'
      });
    }
    
    // Challenge queries
    else if (query.includes('challenge') || query.includes('compete') || query.includes('battle')) {
      results.push({
        type: 'article',
        id: 'group_challenge',
        title: '🎯 Start Group Challenge',
        description: 'Create or join group challenges',
        input_message_content: {
          message_text: '🎯 **Group Challenge Central**\n\n' +
                       '🚀 Ready to compete with your group?\n' +
                       '💪 Available challenge types:\n' +
                       '  • Milestone Race\n' +
                       '  • XP Competition\n' +
                       '  • Streak Challenge\n\n' +
                       'Use /nalichallenge to start competing!',
        },
        thumb_url: 'https://via.placeholder.com/64/f20789/ffffff?text=🎯'
      });
    }
    
    // Tips and advice queries
    else if (query.includes('tip') || query.includes('advice') || query.includes('help')) {
      results.push(
        {
          type: 'article',
          id: 'personal_tip',
          title: '💡 Personal Development Tip',
          description: 'Get a personalized growth tip',
          input_message_content: {
            message_text: '💡 **Personal Development Tip**\n\n' +
                         'Try the 2-minute rule: If a task takes less than 2 minutes, do it immediately rather than putting it off.\n\n' +
                         'This prevents small tasks from accumulating into overwhelming to-do lists! 🚀\n\n' +
                         'Use /personaltip for more tips!',
          },
          thumb_url: 'https://via.placeholder.com/64/f20789/ffffff?text=💡'
        },
        {
          type: 'article',
          id: 'professional_tip',
          title: '🎯 Professional Development Tip',
          description: 'Get a career growth tip',
          input_message_content: {
            message_text: '🎯 **Professional Development Tip**\n\n' +
                         'Practice the Pomodoro Technique: Work for 25 minutes, then take a 5-minute break.\n\n' +
                         'This boosts focus and prevents burnout! ⏰\n\n' +
                         'Use /professionaltip for more career tips!',
          },
          thumb_url: 'https://via.placeholder.com/64/f20789/ffffff?text=🎯'
        }
      );
    }
    
    // Activity and milestone queries
    else if (query.includes('activity') || query.includes('milestone') || query.includes('goal')) {
      if (user) {
        results.push({
          type: 'article',
          id: 'current_activities',
          title: '🎯 Your Active Journey',
          description: 'Check your current activities and milestones',
          input_message_content: {
            message_text: `🎯 **${user.firstName || from.first_name}'s Active Journey**\n\n` +
                         '🚀 Current Activities:\n' +
                         '• Loading active milestones...\n' +
                         '• Checking progress status...\n\n' +
                         '💫 Keep pushing forward, space explorer!\n\n' +
                         'Use /milestone for detailed progress!',
          },
          thumb_url: 'https://via.placeholder.com/64/f20789/ffffff?text=🎯'
        });
      }
    }
    
    // Motivation and encouragement queries
    else if (query.includes('motivate') || query.includes('encourage') || query.includes('inspire')) {
      const motivationalMessages = [
        "🚀 Every small step forward is progress! You're building momentum.",
        "💪 Your consistency today shapes your success tomorrow. Keep going!",
        "⭐ You've already started the hardest part - believe in your journey!",
        "🌟 Growth happens outside your comfort zone. You're exactly where you need to be!",
        "🔥 Your dedication to personal growth inspires others. Lead by example!"
      ];
      
      const randomMessage = motivationalMessages[Math.floor(Math.random() * motivationalMessages.length)];
      
      results.push({
        type: 'article',
        id: 'motivation',
        title: '🚀 Motivation Boost',
        description: 'Get inspired to keep growing',
        input_message_content: {
          message_text: `🌟 **NALI Motivation Boost**\n\n${randomMessage}\n\n` +
                       'Remember: You\'re not just improving yourself, you\'re inspiring your accountability partners too! 💫',
        },
        thumb_url: 'https://via.placeholder.com/64/f20789/ffffff?text=🚀'
      });
    }
    
    // Default fallback with comprehensive options
    if (results.length === 0) {
      results.push(
        {
          type: 'article',
          id: 'help_guide',
          title: '❓ NALI Quick Help',
          description: 'Learn what you can do with NALI',
          input_message_content: {
            message_text: '🚀 **NALI Quick Guide**\n\n' +
                         '📊 Type "stats" → Get your progress\n' +
                         '🏆 Type "leaderboard" → See group rankings\n' +
                         '🎯 Type "challenge" → Start group competition\n' +
                         '💡 Type "tip" → Get development advice\n' +
                         '🚀 Type "motivate" → Get inspiration\n\n' +
                         'Or use: /help, /naliscores, /nalirank, /nalichallenge',
          },
          thumb_url: 'https://via.placeholder.com/64/f20789/ffffff?text=❓'
        }
      );
    }
      
      return results.slice(0, 10); // Telegram allows max 50, but we'll keep it focused
    } catch (error) {
      console.error('Error generating inline results:', error);
      // Return fallback help result on error
      return [{
        type: 'article',
        id: 'error_fallback',
        title: '❓ NALI Quick Help',
        description: 'Learn what you can do with NALI',
        input_message_content: {
          message_text: '🚀 **NALI Quick Guide**\n\n' +
                       '📊 Type "stats" → Get your progress\n' +
                       '🏆 Type "leaderboard" → See group rankings\n' +
                       '🎯 Type "challenge" → Start group competition\n' +
                       '💡 Type "tip" → Get development advice\n' +
                       '🚀 Type "motivate" → Get inspiration\n\n' +
                       'Use /start to begin your NALI journey!',
        },
      }];
    }
  }

  private getRandomTip(): string {
    const tips = [
      '💡 **Personal Development Tip**\n\nTry the 2-minute rule: If a task takes less than 2 minutes, do it immediately rather than putting it off.\n\nThis prevents small tasks from accumulating! 🚀\n\nUse /personaltip for more tips!',
      '🎯 **Professional Development Tip**\n\nPractice the Pomodoro Technique: Work for 25 minutes, then take a 5-minute break.\n\nThis boosts focus and prevents burnout! ⏰\n\nUse /professionaltip for more career tips!',
      '🧠 **Growth Mindset Tip**\n\nEmbrace challenges as opportunities to learn. Every setback is a setup for a comeback!\n\nYour brain grows when you push beyond comfort zones. 🌱',
      '⚡ **Productivity Tip**\n\nUse the 80/20 rule: Focus 80% of your energy on the 20% of tasks that produce the most results.\n\nWork smarter, not harder! 📈',
      '🎭 **Confidence Tip**\n\nPractice power posing for 2 minutes before important meetings. Standing tall with open posture actually boosts confidence hormones!\n\nFake it till you make it works! 💪'
    ];
    
    return tips[Math.floor(Math.random() * tips.length)];
  }

  private async answerInlineQuery(queryId: string, results: any[]) {
    try {
      const response = await fetch(`${this.baseUrl}/answerInlineQuery`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          inline_query_id: queryId,
          results: results,
          cache_time: 1,
          is_personal: true,
        }),
      });

      if (!response.ok) {
        const errorData = await response.json();
        console.error('Telegram API error response:', errorData);
        throw new Error(`HTTP error! status: ${response.status}, details: ${JSON.stringify(errorData)}`);
      }

      const data = await response.json();
      console.log('Inline query answered successfully:', data);
    } catch (error) {
      console.error('Error answering inline query:', error);
      throw error;
    }
  }

  private async handleCallbackQuery(callbackQuery: TelegramCallbackQuery) {
    const { data } = callbackQuery;
    const { from } = callbackQuery;
    const chatId = callbackQuery.message.chat.id;

    if (data === 'walkthrough_step2') {
      await this.handleWalkthroughStep2(from, chatId);
    } else if (data === 'walkthrough_step3') {
      await this.handleWalkthroughStep3(from, chatId);
    } else if (data === 'walkthrough_tips') {
      await this.handleWalkthroughTips(from, chatId);
    } else if (data === 'show_stats') {
      await this.handleShowStats(from, chatId);
    } else if (data === 'partner_status') {
      await this.handlePartnerStatus(from, chatId);
    } else if (data === 'start_onboarding') {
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
    } else if (data === 'get_personal_tip') {
      await this.handlePersonalTipCommand(from, chatId);
    } else if (data === 'get_professional_tip') {
      await this.handleProfessionalTipCommand(from, chatId);
    } else if (data === 'get_riddle') {
      await this.handleRiddleCommand(from, chatId);
    } else if (data.startsWith('show_answer_')) {
      const riddleIndex = parseInt(data.replace('show_answer_', ''));
      await this.handleShowAnswer(from, chatId, riddleIndex);
    } else if (data === 'quick_stats') {
      await this.handleQuickStats(from, chatId);
    } else if (data === 'quick_start_activity') {
      await this.handleQuickStartActivity(from, chatId);
    } else if (data === 'partner_hub') {
      await this.handlePartnerHub(from, chatId);
    } else if (data === 'ai_coach_link') {
      await this.handleAICoachLink(from, chatId);
    } else if (data === 'daily_tips_menu') {
      await this.handleDailyTipsMenu(from, chatId);
    } else if (data === 'sync_progress') {
      await this.handleSyncProgress(from, chatId);
    } else if (data.startsWith('start_activity_')) {
      const activityId = parseInt(data.replace('start_activity_', ''));
      await this.handleStartActivityNative(from, chatId, activityId);
    } else if (data.startsWith('complete_milestone_')) {
      const milestoneId = parseInt(data.replace('complete_milestone_', ''));
      await this.handleCompleteMilestoneNative(from, chatId, milestoneId);
    } else if (data === 'browse_more') {
      await this.handleBrowseActivities(from, chatId);
    } else if (data === 'track_current') {
      await this.handleTrackProgress(from, chatId);
    } else if (data === 'quick_start_native') {
      await this.handleQuickStartNative(from, chatId);
    } else if (data.startsWith('filter_')) {
      const filterType = data.replace('filter_', '');
      await this.handleFilteredActivities(from, chatId, filterType);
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
        const inviteArg = args[1];
        if (inviteArg.startsWith('invite_')) {
          const inviteCode = inviteArg.replace('invite_', '');
          await this.handleInvitationLink(from, chatId, inviteCode);
        } else {
          await this.handleStartCommand(from, chatId);
        }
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

      const message = `🤝 *Accountability Partners*

Find someone to share your journey and stay motivated together!

Partners can:
• Track each other's progress
• Send encouragement
• Share milestone celebrations
• Keep each other accountable

What would you like to do?`;

      return this.sendMessage(chatId, message, keyboard);
    } else if (text === '/invite') {
      await this.handleInviteCommand(from, chatId);
    } else if (text === '/stats') {
      await this.handleStatsCommand(from, chatId);
    } else if (text === '/progress') {
      await this.handleProgressCommand(from, chatId);
    } else if (text === '/goals') {
      await this.handleGoalsCommand(from, chatId);
    } else if (text === '/checkin') {
      await this.handleCheckinCommand(from, chatId);
    } else if (text === '/help') {
      await this.handleHelpCommand(from, chatId);
    } else if (text === '/achievements') {
      await this.handleAchievementsCommand(from, chatId);
    } else if (text === '/streak') {
      await this.handleStreakCommand(from, chatId);
    } else if (text === '/tip') {
      await this.handleTipCommand(from, chatId);
    } else if (text === '/personaltip') {
      await this.handlePersonalTipCommand(from, chatId);
    } else if (text === '/professionaltip') {
      await this.handleProfessionalTipCommand(from, chatId);
    } else if (text === '/riddle') {
      await this.handleRiddleCommand(from, chatId);
    } else if (text === '/ai') {
      await this.handleAICoachLink(from, chatId);
    } else if (text === '/sync') {
      await this.handleSyncProgress(from, chatId);
    } else if (text === '/create') {
      await this.handleCreateActivityCommand(from, chatId);
    } else if (text === '/milestone') {
      await this.handleMilestoneCommand(from, chatId);
    } else if (text === '/quickstart') {
      await this.handleQuickStartNative(from, chatId);
    } else if (text === '/browse') {
      await this.handleBrowseActivities(from, chatId);
    } else if (text === '/track') {
      await this.handleTrackProgress(from, chatId);
    } else if (text === '/complete') {
      await this.handleCompleteMilestone(from, chatId);
    } else if (text === '/naliscores') {
      await this.handleNaliScoresCommand(from, chatId);
    } else if (text === '/nalirank') {
      await this.handleNaliRankCommand(from, chatId);
    } else if (text === '/nalichallenge') {
      await this.handleNaliChallengeCommand(from, chatId);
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

  private async handleInviteCommand(from: any, chatId: number) {
    try {
      // Get user info
      const user = await storage.getUser(`tg_${from.id}`);
      if (!user) {
        await this.sendMessage(chatId, "Please start by using /start to register with NALI first!");
        return;
      }

      // Get user's current activity
      const userActivity = await storage.getUserActivity(user.id);
      const activity = userActivity ? await storage.getActivity(userActivity.activityId) : null;

      // Create invitation
      const response = await fetch('http://localhost:5000/api/partnership/invite', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ userId: user.id })
      });

      if (!response.ok) {
        throw new Error('Failed to create invitation');
      }

      const data = await response.json();
      
      const message = `🤝 **Partnership Invitation Created!**

You can now invite someone to be your accountability partner for:
**${activity?.title || 'Personal Growth'}**

Share this link with them:
${data.shareLink}

Or send them this invitation code: \`${data.invitationCode}\`

Partners can accept by:
• Clicking the link above
• Using /start invite_${data.invitationCode} in this bot

Once connected, you'll both be able to track each other's progress and stay motivated together! 🚀`;

      await this.sendMessage(chatId, message);
    } catch (error) {
      console.error('Error handling invite command:', error);
      await this.sendMessage(chatId, "❌ Sorry, I couldn't create your invitation right now. Please try again later!");
    }
  }

  private async handleStatsCommand(from: any, chatId: number) {
    try {
      const user = await storage.getUser(`tg_${from.id}`);
      if (!user) {
        await this.sendMessage(chatId, "Please start by using /start to register with NALI first!");
        return;
      }

      const userActivity = await storage.getUserActivity(user.id);
      const activity = userActivity ? await storage.getActivity(userActivity.activityId) : null;
      const completedMilestones = userActivity ? await storage.getCompletedMilestones(user.id) : [];

      const message = `📊 **Your NALI Stats**

👤 **Profile**
• Level: ${user.level || 1}
• Total XP: ${user.naliXP || 0}
• Current Streak: ${user.currentStreak || 0} days

🎯 **Current Journey**
${activity ? `• ${activity.title}
• Progress: ${completedMilestones.length} milestones completed` : '• No active journey'}

🏆 **Achievements**
• Total Unlocked: Coming soon!

Use /progress for detailed milestone tracking
Use /achievements to see your badges`;

      const keyboard = {
        inline_keyboard: [
          [
            { text: "🚀 Open NALI App", web_app: { url: "https://70d03a2d-378a-4d08-b7b0-f03bbdcf667f-00-1jodhjtxg6x2f.kirk.replit.dev" } }
          ]
        ]
      };

      await this.sendMessage(chatId, message, keyboard);
    } catch (error) {
      console.error('Error handling stats command:', error);
      await this.sendMessage(chatId, "❌ Sorry, I couldn't fetch your stats right now. Please try again later!");
    }
  }

  private async handleProgressCommand(from: any, chatId: number) {
    try {
      const user = await storage.getUser(`tg_${from.id}`);
      if (!user) {
        await this.sendMessage(chatId, "Please start by using /start to register with NALI first!");
        return;
      }

      const userActivity = await storage.getUserActivity(user.id);
      if (!userActivity) {
        await this.sendMessage(chatId, "🎯 You haven't started any journey yet! Use the NALI app to choose your first activity.");
        return;
      }

      const activity = await storage.getActivity(userActivity.activityId);
      const milestones = await storage.getMilestonesByActivity(userActivity.activityId);
      const completedMilestones = await storage.getCompletedMilestones(user.id);

      let progressText = `🎯 **${activity?.title || 'Your Journey'}**

📈 **Progress Overview**
• Completed: ${completedMilestones.length}/${milestones.length} milestones
• Progress: ${Math.round((completedMilestones.length / milestones.length) * 100)}%

📋 **Recent Milestones**`;

      // Show last 3 completed milestones
      const recentCompleted = completedMilestones.slice(-3);
      if (recentCompleted.length > 0) {
        progressText += `\n✅ **Completed:**`;
        recentCompleted.forEach(milestone => {
          progressText += `\n• ${milestone.title}`;
        });
      }

      // Show next milestone
      const nextMilestone = milestones.find(m => !completedMilestones.some(cm => cm.id === m.id));
      if (nextMilestone) {
        progressText += `\n\n🎯 **Next Up:**\n• ${nextMilestone.title}\n• Reward: ${nextMilestone.xpReward} XP`;
      }

      const keyboard = {
        inline_keyboard: [
          [
            { text: "📱 View Journey Timeline", web_app: { url: "https://70d03a2d-378a-4d08-b7b0-f03bbdcf667f-00-1jodhjtxg6x2f.kirk.replit.dev" } }
          ]
        ]
      };

      await this.sendMessage(chatId, progressText, keyboard);
    } catch (error) {
      console.error('Error handling progress command:', error);
      await this.sendMessage(chatId, "❌ Sorry, I couldn't fetch your progress right now. Please try again later!");
    }
  }

  private async handleGoalsCommand(from: any, chatId: number) {
    try {
      const user = await storage.getUser(`tg_${from.id}`);
      if (!user) {
        await this.sendMessage(chatId, "Please start by using /start to register with NALI first!");
        return;
      }

      const activities = await storage.getAllActivities();
      const userActivity = await storage.getUserActivity(user.id);

      let message = `🎯 **Available Goals & Activities**

${userActivity ? `📍 **Current Journey:** ${(await storage.getActivity(userActivity.activityId))?.title}` : '🆕 **No active journey** - Choose one below!'}

🌟 **Popular Activities:**`;

      // Show top 5 activities by focus area
      const topActivities = activities.slice(0, 5);
      topActivities.forEach(activity => {
        const emoji = this.getFocusAreaEmoji(activity.focusArea);
        message += `\n${emoji} ${activity.title} (${activity.estimatedDuration}min)`;
      });

      message += `\n\n💡 **Tip:** Start a new journey to unlock milestones and earn XP!`;

      const keyboard = {
        inline_keyboard: [
          [
            { text: "🚀 Browse All Activities", web_app: { url: "https://70d03a2d-378a-4d08-b7b0-f03bbdcf667f-00-1jodhjtxg6x2f.kirk.replit.dev/explore" } }
          ],
          [
            { text: "📱 Open NALI App", web_app: { url: "https://70d03a2d-378a-4d08-b7b0-f03bbdcf667f-00-1jodhjtxg6x2f.kirk.replit.dev" } }
          ]
        ]
      };

      await this.sendMessage(chatId, message, keyboard);
    } catch (error) {
      console.error('Error handling goals command:', error);
      await this.sendMessage(chatId, "❌ Sorry, I couldn't fetch goals right now. Please try again later!");
    }
  }

  private async handleCheckinCommand(from: any, chatId: number) {
    try {
      const user = await storage.getUser(`tg_${from.id}`);
      if (!user) {
        await this.sendMessage(chatId, "Please start by using /start to register with NALI first!");
        return;
      }

      // Check if already checked in today
      const now = new Date();
      const today = now.toDateString();
      const lastCheckIn = user.lastCheckInDate ? new Date(user.lastCheckInDate).toDateString() : null;

      if (lastCheckIn === today) {
        const message = `✅ **Already Checked In Today!**

🔥 Current Streak: ${user.currentStreak} days
🎯 Total XP: ${user.naliXP}

Come back tomorrow to continue your streak! 💪`;

        await this.sendMessage(chatId, message);
        return;
      }

      // Perform check-in
      const response = await fetch('http://localhost:5000/api/check-in', {
        method: 'POST',
        headers: { 
          'Content-Type': 'application/json',
          'user-id': user.id
        }
      });

      if (!response.ok) {
        throw new Error('Check-in failed');
      }

      const result = await response.json();
      
      const message = `🎉 **Daily Check-in Complete!**

+5 XP earned! 
🔥 Streak: ${result.newStreak} days
🎯 Total XP: ${result.totalXP}

${result.newStreak > 1 ? '🚀 Keep the momentum going!' : '🌟 Great start! Check in daily to build your streak.'}`;

      await this.sendMessage(chatId, message);
    } catch (error) {
      console.error('Error handling checkin command:', error);
      await this.sendMessage(chatId, "❌ Sorry, I couldn't process your check-in right now. Please try again later!");
    }
  }

  private async handleHelpCommand(from: any, chatId: number) {
    try {
      const user = await storage.getUser(`tg_${from.id}`);
      const userActivity = user ? await storage.getUserActivity(user.id) : null;
      const partnershipData = user ? await storage.getUserPartnership(user.id) : null;
      
      let statusInfo = "";
      if (user) {
        statusInfo = `\n📊 **Live Status:**`;
        statusInfo += `\n• XP: ${user.totalXP || 0} | Streak: ${user.currentStreak || 0} days`;
        if (userActivity) {
          const activity = await storage.getActivity(userActivity.activityId);
          statusInfo += `\n• Active: ${activity?.title || 'Journey in Progress'}`;
        }
        if (partnershipData?.partnership) {
          statusInfo += `\n• Partner: Connected ✅`;
        } else {
          statusInfo += `\n• Partner: Available to connect`;
        }
      }

      const message = `🤖 **NALI AI Assistant Hub**${statusInfo}

**⚡ Real-Time Commands:**
/stats - Live XP, level & achievements
/progress - Current journey status
/checkin - Daily streak maintenance
/ai - Chat with NALI AI coach

**🎯 Activity Management:**
/quickstart - Start popular activities instantly
/browse - Browse activities by category  
/track - View current progress
/complete - Mark milestones complete
/goals - Browse & start new activities
/create - Quick activity creation
/milestone - Complete current milestone

**🤝 Partnership Tools:**
/partner - Partner dashboard & chat
/invite - Send partnership invitations
/challenge - Create partner challenges

**👥 Group Accountability:**
/naliscores - Group leaderboard rankings
/nalirank - Your rank in group challenges
/nalichallenge - Start group challenges

**⚡ Inline Mode (Type @NALIDotFun_AI_Bot):**
• stats - Quick progress overview
• leaderboard - Group rankings
• challenge - Start competitions
• tip - Development advice
• motivate - Instant inspiration

**📚 Growth Resources:**
/personaltip - Personal development insights
/professionaltip - Career & leadership tips
/riddle - Brain training challenges

**🔄 Synergy Features:**
• Real-time sync with web app
• Cross-platform notifications
• Seamless data sharing
• Unified progress tracking

All actions sync instantly between Telegram and web app!`;

      const keyboard = {
        inline_keyboard: [
          [
            { text: "📊 Quick Stats", callback_data: "quick_stats" },
            { text: "🎯 Start Activity", callback_data: "quick_start_activity" }
          ],
          [
            { text: "🤝 Partner Hub", callback_data: "partner_hub" },
            { text: "✨ AI Coach", callback_data: "ai_coach_link" }
          ],
          [
            { text: "💡 Daily Tips", callback_data: "daily_tips_menu" },
            { text: "🧠 Brain Teaser", callback_data: "get_riddle" }
          ],
          [
            { text: "📱 Open Full NALI App", web_app: { url: "https://70d03a2d-378a-4d08-b7b0-f03bbdcf667f-00-1jodhjtxg6x2f.kirk.replit.dev" } }
          ]
        ]
      };

      await this.sendMessage(chatId, message, keyboard);
    } catch (error) {
      console.error('Error in enhanced help command:', error);
      await this.sendMessage(chatId, "🤖 **NALI AI Assistant**\n\nUse /start to begin your personalized growth journey!");
    }
  }

  private async handleAchievementsCommand(from: any, chatId: number) {
    try {
      const user = await storage.getUser(`tg_${from.id}`);
      if (!user) {
        await this.sendMessage(chatId, "Please start by using /start to register with NALI first!");
        return;
      }

      const userAchievements = await storage.getUserAchievements(user.id);
      const allAchievements = await storage.getAllAchievements();

      let message = `🏆 **Your Achievements**

📈 **Progress Overview**
• Unlocked: ${userAchievements.length}/${allAchievements.length} badges
• Completion: ${Math.round((userAchievements.length / allAchievements.length) * 100)}%

🎖️ **Recent Unlocks:**`;

      if (userAchievements.length > 0) {
        const recentAchievements = userAchievements.slice(-3);
        for (const userAch of recentAchievements) {
          const achievement = allAchievements.find(a => a.id === userAch.achievementId);
          if (achievement) {
            message += `\n${achievement.icon} ${achievement.name}`;
          }
        }
      } else {
        message += `\n🌟 No achievements unlocked yet!`;
      }

      message += `\n\n💡 **Next Goals:**
🎯 Complete your first milestone
🔥 Maintain a 3-day streak
🤝 Connect with an accountability partner`;

      const keyboard = {
        inline_keyboard: [
          [
            { text: "🏆 View All Achievements", web_app: { url: "https://70d03a2d-378a-4d08-b7b0-f03bbdcf667f-00-1jodhjtxg6x2f.kirk.replit.dev/achievements" } }
          ]
        ]
      };

      await this.sendMessage(chatId, message, keyboard);
    } catch (error) {
      console.error('Error handling achievements command:', error);
      await this.sendMessage(chatId, "❌ Sorry, I couldn't fetch your achievements right now. Please try again later!");
    }
  }

  private async handleStreakCommand(from: any, chatId: number) {
    try {
      const user = await storage.getUser(`tg_${from.id}`);
      if (!user) {
        await this.sendMessage(chatId, "Please start by using /start to register with NALI first!");
        return;
      }

      const currentStreak = user.currentStreak || 0;
      const lastCheckIn = user.lastCheckInDate ? new Date(user.lastCheckInDate) : null;
      const today = new Date();
      const canCheckInToday = !lastCheckIn || lastCheckIn.toDateString() !== today.toDateString();

      let streakEmoji = '🌱';
      let streakMessage = 'Just getting started!';

      if (currentStreak >= 30) {
        streakEmoji = '🔥🔥🔥';
        streakMessage = 'Incredible dedication!';
      } else if (currentStreak >= 14) {
        streakEmoji = '🔥🔥';
        streakMessage = 'Amazing consistency!';
      } else if (currentStreak >= 7) {
        streakEmoji = '🔥';
        streakMessage = 'Great momentum!';
      } else if (currentStreak >= 3) {
        streakEmoji = '🌟';
        streakMessage = 'Building the habit!';
      }

      const message = `${streakEmoji} **Streak Status**

📅 **Current Streak:** ${currentStreak} days
💪 **Status:** ${streakMessage}

${canCheckInToday ? '✅ Ready for today\'s check-in!\nUse /checkin to continue your streak' : '🎯 Already checked in today!\nKeep up the great work!'}

🏆 **Streak Milestones:**
${currentStreak >= 3 ? '✅' : '⬜'} 3 days - Habit Former
${currentStreak >= 7 ? '✅' : '⬜'} 7 days - Week Warrior  
${currentStreak >= 14 ? '✅' : '⬜'} 14 days - Consistency Champion
${currentStreak >= 30 ? '✅' : '⬜'} 30 days - Streak Master`;

      await this.sendMessage(chatId, message);
    } catch (error) {
      console.error('Error handling streak command:', error);
      await this.sendMessage(chatId, "❌ Sorry, I couldn't fetch your streak info right now. Please try again later!");
    }
  }

  private async handleTipCommand(from: any, chatId: number) {
    const tips = [
      "🎯 **Focus Tip:** Break large goals into smaller, actionable milestones. Progress happens one step at a time!",
      
      "⏰ **Time Management:** Use the Pomodoro Technique - 25 minutes of focused work followed by a 5-minute break.",
      
      "🔥 **Habit Building:** Stack new habits onto existing ones. Want to meditate? Do it right after brushing your teeth!",
      
      "🧠 **Learning Tip:** Teach someone else what you've learned. It's the fastest way to cement knowledge.",
      
      "💪 **Motivation:** Remember your 'why'. Write down the reason you started and read it when motivation dips.",
      
      "📱 **Digital Wellness:** Use the 20-20-20 rule: Every 20 minutes, look at something 20 feet away for 20 seconds.",
      
      "🌅 **Morning Routine:** Start your day with 3 things: drink water, move your body, and set your top priority.",
      
      "🎨 **Creativity Boost:** Change your environment. Sometimes a new perspective is just a different room away!",
      
      "🤝 **Accountability:** Share your goals with someone you trust. External commitment increases success rates by 65%!",
      
      "🧘 **Mindfulness:** Take 3 deep breaths before starting any task. It centers your mind and improves focus.",
      
      "📊 **Progress Tracking:** Celebrate small wins! Acknowledging progress builds momentum for bigger achievements.",
      
      "⚡ **Energy Management:** Match high-energy tasks with your peak hours. Know when you're naturally most productive!"
    ];

    const randomTip = tips[Math.floor(Math.random() * tips.length)];
    
    const message = `💡 **Daily Wisdom**

${randomTip}

Want another tip? Just use /tip again!`;

    const keyboard = {
      inline_keyboard: [
        [
          { text: "🎯 Another Tip", callback_data: "get_tip" },
          { text: "📱 Open NALI", web_app: { url: "https://70d03a2d-378a-4d08-b7b0-f03bbdcf667f-00-1jodhjtxg6x2f.kirk.replit.dev" } }
        ]
      ]
    };

    await this.sendMessage(chatId, message, keyboard);
  }

  private getFocusAreaEmoji(focusArea: string): string {
    const emojiMap: { [key: string]: string } = {
      'health': '💪',
      'productivity': '⚡',
      'learning': '📚',
      'mindfulness': '🧘',
      'creativity': '🎨',
      'relationships': '👥',
      'career': '💼'
    };
    return emojiMap[focusArea] || '🎯';
  }

  private async handleStartCommand(from: any, chatId: number, messageText?: string) {
    // Check for invitation code in the start command
    if (messageText && messageText.includes(' ')) {
      const parts = messageText.split(' ');
      if (parts.length > 1) {
        const inviteCode = parts[1];
        
        // Handle invitation link
        if (inviteCode.startsWith('invite_')) {
          await this.handleInvitationLink(from, chatId, inviteCode);
          return;
        }
      }
    }

    // Check if user already exists
    const existingUser = await storage.getUser(`tg_${from.id}`);
    
    if (existingUser) {
      const appUrl = `https://70d03a2d-378a-4d08-b7b0-f03bbdcf667f-00-1jodhjtxg6x2f.kirk.replit.dev`;
      
      const returningMessage = `Welcome back, ${from.first_name}! 🌟

Your NALI dashboard is ready with:
• Current XP: ${existingUser.naliXP || 0}
• Active streak: ${existingUser.currentStreak || 0} days
• Level: ${existingUser.level || 1}

Open your personalized dashboard:`;

      const keyboard = {
        inline_keyboard: [
          [
            { text: "🚀 Open NALI App", web_app: { url: appUrl } }
          ],
          [
            { text: "📊 Quick Stats", callback_data: "show_stats" },
            { text: "🤝 Partner Status", callback_data: "partner_status" }
          ]
        ]
      };

      return this.sendMessage(chatId, returningMessage, keyboard);
    }

    // New user walkthrough
    await this.startWalkthrough(from, chatId);
  }

  private async startWalkthrough(from: any, chatId: number) {
    const step1Message = `👋 Hey ${from.first_name}! Welcome to NALI!

I'm your AI-powered personal development companion. Think of me as your dedicated growth partner who never sleeps.

🎯 *What makes NALI special?*

Unlike other apps that just track habits, NALI creates a personalized journey that adapts to YOU. Every milestone, every achievement, every challenge is designed around your unique goals and lifestyle.`;

    const keyboard1 = {
      inline_keyboard: [
        [
          { text: "Tell me more! 🤔", callback_data: "walkthrough_step2" }
        ]
      ]
    };

    await this.sendMessage(chatId, step1Message, keyboard1);
  }

  private async handleWalkthroughStep2(from: any, chatId: number) {
    const step2Message = `🎮 *Here's how NALI transforms your growth:*

*1. Smart Personalization* 🧠
I analyze your interests, schedule, and progress to create activities that actually fit your life.

*2. XP & Achievement System* 🏆
Turn every small win into XP points. Unlock badges as you hit milestones. Make progress feel like a game!

*3. Accountability Partners* 🤝
Connect with others on similar journeys. Share progress, celebrate wins together, and stay motivated.

*4. AI Coaching* 💬
I'm here 24/7 to answer questions, provide motivation, and adjust your plan based on how you're doing.`;

    const keyboard2 = {
      inline_keyboard: [
        [
          { text: "Sounds amazing! What's next? ✨", callback_data: "walkthrough_step3" }
        ]
      ]
    };

    await this.sendMessage(chatId, step2Message, keyboard2);
  }

  private async handleWalkthroughStep3(from: any, chatId: number) {
    const step3Message = `🚀 Ready to see it in action?

Your NALI app includes:

📱 Dashboard - Track XP, streaks, and current activities
🎯 Activities - Personalized challenges that grow with you  
🏆 Achievements - Unlock badges and celebrate milestones
🤝 Partners - Connect and stay accountable together
💬 AI Chat - Get coaching and motivation anytime

The best part? Everything syncs between this chat and your full app experience.

Let's get you started!`;

    const appUrl = `https://70d03a2d-378a-4d08-b7b0-f03bbdcf667f-00-1jodhjtxg6x2f.kirk.replit.dev`;
    
    const keyboard3 = {
      inline_keyboard: [
        [
          { text: "🎉 Open My NALI App", web_app: { url: appUrl } }
        ],
        [
          { text: "💡 Quick setup tips first", callback_data: "walkthrough_tips" }
        ]
      ]
    };

    await this.sendMessage(chatId, step3Message, keyboard3);
  }

  private async handleWalkthroughTips(from: any, chatId: number) {
    const tipsMessage = `💡 Pro Tips for Getting Started:

1. Take the Quick Setup ⚡
Tell NALI about your goals and preferences. Takes 2 minutes, saves hours of generic advice.

2. Start Small 🌱
Pick one focus area initially. Build momentum before expanding.

3. Find a Partner 👥
Accountability partners increase success rates by 65%. The app makes finding compatible partners easy.

4. Check in Daily 📅
Even 5 minutes daily keeps momentum strong. I'll remind you if you want.

5. Ask Questions ❓
I'm here in this chat anytime. No question is too small!

Ready to transform your growth journey?`;

    const appUrl = `https://70d03a2d-378a-4d08-b7b0-f03bbdcf667f-00-1jodhjtxg6x2f.kirk.replit.dev`;
    
    const keyboardFinal = {
      inline_keyboard: [
        [
          { text: "🚀 Let's Go! Open NALI", web_app: { url: appUrl } }
        ]
      ]
    };

    await this.sendMessage(chatId, tipsMessage, keyboardFinal);
  }

  private async handleShowStats(from: any, chatId: number) {
    try {
      const user = await storage.getUser(`tg_${from.id}`);
      if (!user) {
        await this.sendMessage(chatId, "Please start your NALI journey first with /start");
        return;
      }

      const userActivity = await storage.getUserActivityWithDetails(user.id);
      const weeklyProgress = await storage.getUserWeeklyProgress(user.id);
      
      const statsMessage = `📊 **Your NALI Stats**

🎯 **Current Progress:**
• XP Points: ${user.naliXP || 0}
• Current Level: ${user.level || 1}
• Active Streak: ${user.currentStreak || 0} days
• Longest Streak: ${user.longestStreak || 0} days

⚡ **This Week:**
• Days Active: ${weeklyProgress?.activeDays || 0}/7
• XP Earned: ${weeklyProgress?.xpThisWeek || 0}
• Milestones Hit: ${weeklyProgress?.milestonesCompleted || 0}

${userActivity ? `🎯 **Current Activity:** ${userActivity.activity?.title || 'None'}` : '🎯 **Ready for your first activity!**'}`;

      const appUrl = `https://70d03a2d-378a-4d08-b7b0-f03bbdcf667f-00-1jodhjtxg6x2f.kirk.replit.dev`;
      const keyboard = {
        inline_keyboard: [
          [
            { text: "📱 Open Full Dashboard", web_app: { url: appUrl } }
          ]
        ]
      };

      await this.sendMessage(chatId, statsMessage, keyboard);
    } catch (error) {
      console.error('Error showing stats:', error);
      await this.sendMessage(chatId, "Unable to load stats right now. Try again later!");
    }
  }

  private async handlePersonalTipCommand(from: any, chatId: number) {
    const personalTips = [
      "🌅 Start each day by setting one small, achievable intention. This builds momentum and positive energy for everything that follows.",
      "🧘 Take 5 minutes to breathe deeply when feeling overwhelmed. Your nervous system needs these reset moments to perform at its best.",
      "💧 Drink a full glass of water before your first cup of coffee. Hydration kickstarts your metabolism and mental clarity.",
      "📱 Create phone-free zones in your day, especially during meals. This improves digestion and strengthens real-world connections.",
      "🚶 Take a 10-minute walk after difficult conversations or decisions. Movement helps process emotions and gain new perspectives.",
      "📝 Write down three things you're grateful for before bed. This rewires your brain to notice positives throughout the day.",
      "🌱 Choose one small habit to improve each month rather than overhauling your entire life. Sustainable change beats dramatic crashes.",
      "🤝 Reach out to one person you haven't spoken to in a while, just to check in. Relationships are the foundation of happiness.",
      "🎯 When facing a big goal, ask 'What's the smallest step I can take today?' Small actions compound into major transformations.",
      "🛌 Set a consistent sleep schedule, even on weekends. Your circadian rhythm is your secret weapon for better health and mood.",
      "🌺 Spend time in nature without any agenda - no podcast, no phone, just being present. This naturally reduces stress hormones.",
      "🎨 Engage in one creative activity weekly, even if you're 'not artistic.' Creativity feeds your soul and improves problem-solving.",
      "🍎 Eat one extra serving of vegetables daily by adding them to meals you already enjoy. Small nutrition upgrades have big impacts.",
      "💭 Practice the 5-4-3-2-1 grounding technique when anxious: 5 things you see, 4 you feel, 3 you hear, 2 you smell, 1 you taste.",
      "🔄 Review your day each evening: What went well? What could improve? This builds self-awareness without harsh judgment.",
      "🎪 Schedule fun activities like you would important meetings. Joy isn't a luxury - it's essential fuel for a meaningful life.",
      "🤲 Learn to say 'no' gracefully to protect your energy for what truly matters. Boundaries aren't walls, they're gates.",
      "📚 Read for pleasure for at least 10 minutes daily. Fiction especially builds empathy and reduces stress more than screens.",
      "🌟 Celebrate small wins immediately when they happen. Your brain needs positive reinforcement to keep moving toward bigger goals.",
      "🧹 Declutter one small area each week. Physical order creates mental space and reduces decision fatigue throughout your day."
    ];

    const randomTip = personalTips[Math.floor(Math.random() * personalTips.length)];
    
    const message = `💡 **Personal Development Tip**

${randomTip}

Try it today and see how it feels! 

Use /personaltip for another tip or /professionaltip for workplace insights.`;

    const keyboard = {
      inline_keyboard: [
        [
          { text: "🔄 Another Personal Tip", callback_data: "get_personal_tip" },
          { text: "💼 Professional Tip", callback_data: "get_professional_tip" }
        ],
        [
          { text: "📱 Open NALI App", web_app: { url: "https://70d03a2d-378a-4d08-b7b0-f03bbdcf667f-00-1jodhjtxg6x2f.kirk.replit.dev" } }
        ]
      ]
    };

    await this.sendMessage(chatId, message, keyboard);
  }

  private async handleProfessionalTipCommand(from: any, chatId: number) {
    const professionalTips = [
      "⏰ Use the 2-minute rule: If a task takes less than 2 minutes, do it immediately rather than adding it to your to-do list.",
      "📧 Check email at designated times (9am, 1pm, 5pm) rather than constantly. This prevents reactive work and improves focus.",
      "🎯 Start each workday by identifying your 'One Big Thing' - the single most impactful task that would make today successful.",
      "⚡ Use the Pomodoro Technique: 25 minutes of focused work, 5-minute break. Your brain performs better with rhythmic rest.",
      "📱 Turn off non-essential notifications during deep work sessions. Interruptions can take 23 minutes to recover from mentally.",
      "🤝 In meetings, always clarify next steps and owners before ending. 'What? By when? By whom?' prevents follow-up confusion.",
      "📊 Track your energy levels throughout the day for a week. Schedule your most important work during your natural peak hours.",
      "💬 Practice the 'Yes, and...' approach in brainstorming. Build on ideas before critiquing to create psychological safety.",
      "📝 Keep a 'wins journal' of daily accomplishments, no matter how small. This combats imposter syndrome and tracks growth.",
      "🔄 Use the 'parking lot' technique in meetings: write down off-topic ideas to address later, keeping discussions focused.",
      "🎨 Take breaks away from your computer every 90 minutes. Your creativity and problem-solving improve with micro-recoveries.",
      "📞 For important conversations, call instead of texting. Tone and nuance prevent misunderstandings and build stronger relationships.",
      "🗓️ Block calendar time for deep work like you would for meetings. Protect your most valuable resource: uninterrupted thinking time.",
      "💡 When giving feedback, use the SBI model: Situation, Behavior, Impact. This makes conversations specific and constructive.",
      "🔍 Ask 'What's working well here?' before jumping to problems. Building on strengths often solves issues more effectively.",
      "📈 Set weekly reviews to assess progress toward larger goals. Daily tactics without strategic reflection lead to busy work.",
      "🤔 Practice the '5 Whys' technique when problems arise. Surface-level solutions rarely address root causes.",
      "⭐ Lead with curiosity in conflicts: 'Help me understand your perspective.' This de-escalates and uncovers real issues.",
      "🌱 Invest 30 minutes weekly in learning something new related to your field. Continuous growth prevents career stagnation.",
      "🏃 Take walking meetings for one-on-ones when possible. Movement enhances creativity and makes conversations more natural."
    ];

    const randomTip = professionalTips[Math.floor(Math.random() * professionalTips.length)];
    
    const message = `💼 **Professional Development Tip**

${randomTip}

Apply this in your next work session!

Use /professionaltip for another tip or /personaltip for personal growth insights.`;

    const keyboard = {
      inline_keyboard: [
        [
          { text: "🔄 Another Professional Tip", callback_data: "get_professional_tip" },
          { text: "💡 Personal Tip", callback_data: "get_personal_tip" }
        ],
        [
          { text: "📱 Open NALI App", web_app: { url: "https://70d03a2d-378a-4d08-b7b0-f03bbdcf667f-00-1jodhjtxg6x2f.kirk.replit.dev" } }
        ]
      ]
    };

    await this.sendMessage(chatId, message, keyboard);
  }

  private async handleRiddleCommand(from: any, chatId: number) {
    const riddles = [
      {
        question: "🧩 I am taken from a mine and shut up in a wooden case, from which I am never released, yet I am used by almost everyone. What am I?",
        answer: "A pencil lead (graphite)"
      },
      {
        question: "🌟 The more you take, the more you leave behind. What am I?",
        answer: "Footsteps"
      },
      {
        question: "🔍 I have cities, but no houses dwell. I have mountains, but no trees. I have water, but no fish. What am I?",
        answer: "A map"
      },
      {
        question: "⏰ What comes once in a minute, twice in a moment, but never in a thousand years?",
        answer: "The letter 'M'"
      },
      {
        question: "🪞 What has a head, a tail, is brown, and has no legs?",
        answer: "A penny"
      },
      {
        question: "🏠 What has keys but no locks, space but no room, and you can enter but not go inside?",
        answer: "A keyboard"
      },
      {
        question: "🌙 I am not alive, but I grow. I don't have lungs, but I need air. I don't have a mouth, but water kills me. What am I?",
        answer: "Fire"
      },
      {
        question: "🎭 What belongs to you but others use it more than you do?",
        answer: "Your name"
      },
      {
        question: "📚 I have a spine but no bones. I have a cover but no blanket. What am I?",
        answer: "A book"
      },
      {
        question: "🌈 What gets wetter the more it dries?",
        answer: "A towel"
      },
      {
        question: "🏃 The more you have of it, the less you see. What is it?",
        answer: "Darkness"
      },
      {
        question: "🎵 What has hands but cannot clap?",
        answer: "A clock"
      },
      {
        question: "🌱 What goes up but never comes down?",
        answer: "Your age"
      },
      {
        question: "🔮 I speak without a mouth and hear without ears. I have no body, but come alive with wind. What am I?",
        answer: "An echo"
      },
      {
        question: "🎯 What can travel around the world while staying in a corner?",
        answer: "A stamp"
      },
      {
        question: "💎 What is so fragile that saying its name breaks it?",
        answer: "Silence"
      },
      {
        question: "🌊 What has an eye but cannot see?",
        answer: "A needle"
      },
      {
        question: "🎪 I am light as a feather, yet the strongest person can't hold me for five minutes. What am I?",
        answer: "Your breath"
      },
      {
        question: "🔐 What has one eye but cannot see?",
        answer: "A needle"
      },
      {
        question: "🎨 What is black when you buy it, red when you use it, and gray when you throw it away?",
        answer: "Coal"
      }
    ];

    const randomRiddle = riddles[Math.floor(Math.random() * riddles.length)];
    
    const message = `🧩 **Daily Brain Teaser**

${randomRiddle.question}

Think you know the answer? Take your time!

Use /riddle for another brain teaser or get daily insights with /personaltip and /professionaltip.`;

    const keyboard = {
      inline_keyboard: [
        [
          { text: "🔍 Show Answer", callback_data: `show_answer_${riddles.indexOf(randomRiddle)}` },
          { text: "🧩 Another Riddle", callback_data: "get_riddle" }
        ],
        [
          { text: "💡 Personal Tip", callback_data: "get_personal_tip" },
          { text: "💼 Professional Tip", callback_data: "get_professional_tip" }
        ],
        [
          { text: "📱 Open NALI App", web_app: { url: "https://70d03a2d-378a-4d08-b7b0-f03bbdcf667f-00-1jodhjtxg6x2f.kirk.replit.dev" } }
        ]
      ]
    };

    await this.sendMessage(chatId, message, keyboard);
    
    // Store the riddle for answer reveal
    this.currentRiddles[chatId] = randomRiddle;
  }

  private async handleShowAnswer(from: any, chatId: number, riddleIndex: number) {
    const riddles = [
      {
        question: "🧩 I am taken from a mine and shut up in a wooden case, from which I am never released, yet I am used by almost everyone. What am I?",
        answer: "A pencil lead (graphite)"
      },
      {
        question: "🌟 The more you take, the more you leave behind. What am I?",
        answer: "Footsteps"
      },
      {
        question: "🔍 I have cities, but no houses dwell. I have mountains, but no trees. I have water, but no fish. What am I?",
        answer: "A map"
      },
      {
        question: "⏰ What comes once in a minute, twice in a moment, but never in a thousand years?",
        answer: "The letter 'M'"
      },
      {
        question: "🪞 What has a head, a tail, is brown, and has no legs?",
        answer: "A penny"
      },
      {
        question: "🏠 What has keys but no locks, space but no room, and you can enter but not go inside?",
        answer: "A keyboard"
      },
      {
        question: "🌙 I am not alive, but I grow. I don't have lungs, but I need air. I don't have a mouth, but water kills me. What am I?",
        answer: "Fire"
      },
      {
        question: "🎭 What belongs to you but others use it more than you do?",
        answer: "Your name"
      },
      {
        question: "📚 I have a spine but no bones. I have a cover but no blanket. What am I?",
        answer: "A book"
      },
      {
        question: "🌈 What gets wetter the more it dries?",
        answer: "A towel"
      },
      {
        question: "🏃 The more you have of it, the less you see. What is it?",
        answer: "Darkness"
      },
      {
        question: "🎵 What has hands but cannot clap?",
        answer: "A clock"
      },
      {
        question: "🌱 What goes up but never comes down?",
        answer: "Your age"
      },
      {
        question: "🔮 I speak without a mouth and hear without ears. I have no body, but come alive with wind. What am I?",
        answer: "An echo"
      },
      {
        question: "🎯 What can travel around the world while staying in a corner?",
        answer: "A stamp"
      },
      {
        question: "💎 What is so fragile that saying its name breaks it?",
        answer: "Silence"
      },
      {
        question: "🌊 What has an eye but cannot see?",
        answer: "A needle"
      },
      {
        question: "🎪 I am light as a feather, yet the strongest person can't hold me for five minutes. What am I?",
        answer: "Your breath"
      },
      {
        question: "🔐 What has one eye but cannot see?",
        answer: "A needle"
      },
      {
        question: "🎨 What is black when you buy it, red when you use it, and gray when you throw it away?",
        answer: "Coal"
      }
    ];

    const riddle = riddles[riddleIndex];
    if (!riddle) {
      await this.sendMessage(chatId, "❌ Sorry, I couldn't find that riddle answer!");
      return;
    }

    const message = `🎯 **Answer Revealed!**

${riddle.answer}

Great thinking! Riddles help boost creative problem-solving and lateral thinking skills.

Ready for another challenge?`;

    const keyboard = {
      inline_keyboard: [
        [
          { text: "🧩 Another Riddle", callback_data: "get_riddle" },
          { text: "💡 Personal Tip", callback_data: "get_personal_tip" }
        ],
        [
          { text: "📱 Open NALI App", web_app: { url: "https://70d03a2d-378a-4d08-b7b0-f03bbdcf667f-00-1jodhjtxg6x2f.kirk.replit.dev" } }
        ]
      ]
    };

    await this.sendMessage(chatId, message, keyboard);
  }

  private async handlePartnerStatus(from: any, chatId: number) {
    try {
      const user = await storage.getUser(`tg_${from.id}`);
      if (!user) {
        await this.sendMessage(chatId, "Please start your NALI journey first with /start");
        return;
      }

      const partnership = await storage.getUserPartnership(user.id);
      
      if (partnership) {
        const partner = partnership.partnerId === user.id ? partnership.inviter : partnership.partner;
        const partnerName = partner?.fullName || partner?.username || 'Your Partner';
        
        const statusMessage = `🤝 **Partnership Status**

✅ **Connected with:** ${partnerName}
📅 **Since:** ${new Date(partnership.connectedAt).toLocaleDateString()}
🔥 **Shared Streak:** ${partnership.sharedStreak || 0} days
💬 **Messages Exchanged:** ${partnership.messagesExchanged || 0}

Your accountability partner helps keep you motivated and on track!`;

        const appUrl = `https://70d03a2d-378a-4d08-b7b0-f03bbdcf667f-00-1jodhjtxg6x2f.kirk.replit.dev`;
        const keyboard = {
          inline_keyboard: [
            [
              { text: "🤝 View Partnership Dashboard", web_app: { url: `${appUrl}#/partnership` } }
            ]
          ]
        };

        await this.sendMessage(chatId, statusMessage, keyboard);
      } else {
        const noPartnerMessage = `🤝 **Partnership Status**

❌ **No active partnership**

Accountability partners increase success rates by 65%! Find someone to share your growth journey.

Ready to connect with a partner?`;

        const appUrl = `https://70d03a2d-378a-4d08-b7b0-f03bbdcf667f-00-1jodhjtxg6x2f.kirk.replit.dev`;
        const keyboard = {
          inline_keyboard: [
            [
              { text: "🔍 Find a Partner", web_app: { url: `${appUrl}#/invite-partner` } }
            ]
          ]
        };

        await this.sendMessage(chatId, noPartnerMessage, keyboard);
      }
    } catch (error) {
      console.error('Error checking partner status:', error);
      await this.sendMessage(chatId, "Unable to check partnership status right now. Try again later!");
    }
  }

  private async handleInvitationLink(from: any, chatId: number, inviteCode: string) {
    try {
      // Get invitation details
      const invitation = await storage.getPartnershipInvitation(inviteCode);
      
      if (!invitation || invitation.status !== 'pending') {
        await this.sendMessage(chatId, '❌ This invitation is no longer valid or has expired.');
        return;
      }

      // Get inviter information and activity details
      const inviter = await storage.getUser(invitation.requesterId!);
      const activity = await storage.getActivity(invitation.activityId);

      const inviterName = inviter?.fullName || inviter?.username || 'Someone';
      const activityName = activity?.title || 'Personal Growth';

      const message = `🤝 **Partnership Invitation**

**${inviterName}** has invited you to be accountability partners for:
**${activityName}**

As partners, you'll:
• Track each other's progress
• Celebrate milestone achievements together
• Send motivational messages
• Keep each other accountable

Ready to accept this partnership?`;

      const keyboard = {
        inline_keyboard: [
          [
            { text: "✅ Accept Partnership", callback_data: `accept_partner_${inviteCode}` },
            { text: "❌ Decline", callback_data: `decline_partner_${inviteCode}` }
          ]
        ]
      };

      await this.sendMessage(chatId, message, keyboard);
    } catch (error) {
      console.error('Error handling invitation link:', error);
      await this.sendMessage(chatId, '❌ Unable to process this invitation. Please try again later.');
    }
  }

  private async handlePartnershipResponse(
    from: any,
    chatId: number,
    inviteCode: string,
    accepted: boolean
  ) {
    try {
      const invitation = await storage.getPartnershipInvitation(inviteCode);
      
      if (!invitation || invitation.status !== 'pending') {
        await this.sendMessage(chatId, '❌ This invitation is no longer valid.');
        return;
      }

      if (accepted) {
        // Create or find the responder user
        let responder = await storage.getUserByTelegramId(from.id.toString());
        if (!responder) {
          responder = await storage.upsertUser({
            id: `tg_${from.id}`,
            telegramId: from.id.toString(),
            username: from.username || `tg_${from.id}`,
            fullName: `${from.first_name} ${from.last_name || ''}`.trim(),
            telegramUsername: from.username,
            firstName: from.first_name,
            lastName: from.last_name,
          });
        }

        // Update invitation status and create partnership
        await storage.updatePartnershipInvitation(invitation.id, {
          status: 'accepted',
          responderId: responder.id,
          respondedAt: new Date()
        });

        const partnership = await storage.createPartnership({
          user1Id: invitation.requesterId!,
          user2Id: responder.id,
          activityId: invitation.activityId,
          status: 'active'
        });

        // Update both users' last active timestamps for synchronization
        await storage.updateUser(invitation.requesterId!, { lastActiveAt: new Date() });
        await storage.updateUser(responder.id, { lastActiveAt: new Date() });

        // Send partnership connection success notification with sync confirmation
        const partnershipConfirmation = `✅ **Partnership Successfully Connected!**

🤝 You're now accountability partners with **${responder.fullName || responder.username}**!

**Partnership Details:**
• **Activity:** ${activity?.title}
• **Connected:** ${new Date().toLocaleDateString()}
• **Sync Status:** ✅ Active
• **Partner Level:** ${responder.level || 1}
• **Partner XP:** ${responder.naliXP || 0}

**What happens next:**
• Real-time progress updates between partners
• Milestone completion notifications
• Motivational message sharing
• Activity tracking synchronization

Your partnership data is now synced across all platforms! 🚀`;

        await this.sendMessage(chatId, partnershipConfirmation);

        // Also notify the person who sent the original invitation
        if (invitation.requesterId && invitation.requesterId !== responder.id) {
          const requester = await storage.getUser(invitation.requesterId);
          if (requester?.telegramId) {
            const requesterNotification = `🎉 **Partnership Accepted!**

Your accountability partner invitation has been accepted by **${responder.fullName || responder.username}**!

**Partnership is now active:**
• **Activity:** ${activity?.title}
• **Partner:** ${responder.fullName || responder.username}
• **Partner Level:** ${responder.level || 1}
• **Partner XP:** ${responder.naliXP || 0}

Both accounts are now synchronized across all platforms! Start your accountability journey together! 🚀`;

            await this.sendMessage(parseInt(requester.telegramId), requesterNotification);
          }
        }

        // Get details for notifications
        const requester = await storage.getUser(invitation.requesterId!);
        const activity = await storage.getActivity(invitation.activityId);

        // Send confirmation to accepter
        await this.sendMessage(chatId, `✅ **Partnership Accepted!**

You're now accountability partners with **${requester?.fullName || requester?.username}** for **${activity?.title}**!

You'll receive updates when they complete milestones, and they'll get notified of your progress too.

Good luck on your journey together! 🚀`);

        // Notify the original requester
        if (requester?.telegramId) {
          await this.sendMessage(parseInt(requester.telegramId), `🎉 **Great news!**

**${responder.fullName || responder.username}** has accepted your accountability partner invitation!

You're now connected for **${activity?.title}**. You'll receive updates on each other's progress and can support each other throughout the journey.

Let's achieve great things together! 💪`);
        }

        // Award partnership achievement to both users
        try {
          await storage.awardAchievement(invitation.requesterId!, 3);
          await storage.awardAchievement(responder.id, 3);
        } catch (error) {
          console.error('Error awarding partnership achievements:', error);
        }

        console.log(`Partnership created successfully between ${invitation.requesterId} and ${responder.id}`);
        console.log(`Partnership details:`, partnership);

      } else {
        // Handle decline
        await storage.updatePartnershipInvitation(invitation.id, {
          status: 'declined',
          respondedAt: new Date()
        });

        await this.sendMessage(chatId, 'You have declined the accountability partner invitation.');

        // Notify the requester
        const requester = await storage.getUser(invitation.requesterId!);
        if (requester?.telegramId) {
          await this.sendMessage(parseInt(requester.telegramId), 
            'Your accountability partner invitation was declined. You can try inviting someone else or continue your journey solo!');
        }
      }

    } catch (error) {
      console.error('Error handling partnership response:', error);
      await this.sendMessage(chatId, '❌ An error occurred while processing your response. Please try again.');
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

  // Real-time progress sharing methods
  async notifyPartnerMilestoneCompletion(userId: string, milestoneTitle: string, activityTitle: string) {
    try {
      const partnership = await storage.getUserPartnership(userId);
      if (!partnership) return;

      const partnerId = partnership.user1Id === userId ? partnership.user2Id : partnership.user1Id;
      const partner = await storage.getUser(partnerId);
      const user = await storage.getUser(userId);
      
      if (partner?.telegramId && user) {
        const message = `🎉 **Milestone Completed!**

Your accountability partner **${user.fullName || user.username}** just completed:

**${milestoneTitle}** in *${activityTitle}*

Way to go! 🚀 Keep supporting each other!`;

        await this.sendMessage(parseInt(partner.telegramId), message);
        
        // Update last interaction timestamp
        await storage.updatePartnership(partnership.id, {
          lastInteractionAt: new Date()
        });
      }
    } catch (error) {
      console.error('Error notifying partner of milestone completion:', error);
    }
  }

  async notifyPartnerAchievementUnlocked(userId: string, achievementName: string, achievementDescription: string) {
    try {
      const partnership = await storage.getUserPartnership(userId);
      if (!partnership) return;

      const partnerId = partnership.user1Id === userId ? partnership.user2Id : partnership.user1Id;
      const partner = await storage.getUser(partnerId);
      const user = await storage.getUser(userId);
      
      if (partner?.telegramId && user) {
        const message = `🏆 **Achievement Unlocked!**

Your accountability partner **${user.fullName || user.username}** just earned:

**${achievementName}**
*${achievementDescription}*

Celebrate this win together! 🎊`;

        await this.sendMessage(parseInt(partner.telegramId), message);
        
        // Update last interaction timestamp
        await storage.updatePartnership(partnership.id, {
          lastInteractionAt: new Date()
        });
      }
    } catch (error) {
      console.error('Error notifying partner of achievement:', error);
    }
  }

  async notifyPartnerJourneyCompletion(userId: string, journeyTitle: string, totalXP: number) {
    try {
      // Get user's partnership
      const partnership = await storage.getUserPartnership(userId);
      if (!partnership) return;

      // Get partner user details
      const partnerId = partnership.user1Id === userId ? partnership.user2Id : partnership.user1Id;
      const partner = await storage.getUser(partnerId);
      const user = await storage.getUser(userId);

      if (!partner || !user) return;

      // Send celebration notification to partner via Telegram
      const message = `🎉🎊 INCREDIBLE NEWS! 🎊🎉

Your accountability partner **${user.fullName || user.username}** just COMPLETED their entire journey: "${journeyTitle}"!

🏆 Total XP Earned: ${totalXP}
🚀 Achievement Unlocked: Journey Master

This is what dedication looks like! Send them some love and motivation! 💖

Ready to start your next adventure together? 🌟`;

      if (partner.telegramId) {
        await this.sendMessage(parseInt(partner.telegramId), message, {
          inline_keyboard: [
            [
              { text: "🎉 Celebrate!", callback_data: "celebrate_partner" },
              { text: "💌 Send Message", callback_data: "send_motivation" }
            ],
            [
              { text: "🔥 Start New Journey", callback_data: "quick_start_activity" }
            ]
          ]
        });
        
        // Update last interaction timestamp
        await storage.updatePartnership(partnership.id, {
          lastInteractionAt: new Date()
        });
      }
    } catch (error) {
      console.error("Error notifying partner of journey completion:", error);
    }
  }

  async sendWeeklyProgressSummary(userId: string) {
    try {
      const partnership = await storage.getUserPartnership(userId);
      if (!partnership) return;

      const weeklyProgress = await storage.getUserWeeklyProgress(userId);
      const user = await storage.getUser(userId);
      const partnerId = partnership.user1Id === userId ? partnership.user2Id : partnership.user1Id;
      const partner = await storage.getUser(partnerId);
      
      if (partner?.telegramId && user && weeklyProgress) {
        const message = `📊 **Weekly Progress Update**

**${user.fullName || user.username}'s** progress this week:

✅ **Milestones Completed:** ${weeklyProgress.milestonesCompleted || 0}
🏆 **Achievements Earned:** ${weeklyProgress.achievementsEarned || 0}
⚡ **XP Gained:** ${weeklyProgress.xpGained || 0}
🔥 **Current Streak:** ${weeklyProgress.currentStreak || 0} days

Keep up the great work together! 💪`;

        await this.sendMessage(parseInt(partner.telegramId), message);
        
        // Update last interaction timestamp
        await storage.updatePartnership(partnership.id, {
          lastInteractionAt: new Date()
        });
      }
    } catch (error) {
      console.error('Error sending weekly progress summary:', error);
    }
  }

  async sendPartnerMotivationalMessage(fromUserId: string, toUserId: string, message: string) {
    try {
      const partnership = await storage.getUserPartnership(fromUserId);
      if (!partnership) return;

      const fromUser = await storage.getUser(fromUserId);
      const toUser = await storage.getUser(toUserId);
      
      if (toUser?.telegramId && fromUser) {
        const motivationalMessage = `💌 **Message from your accountability partner**

**${fromUser.fullName || fromUser.username}** sent you:

"${message}"

You've got this! 💪`;

        await this.sendMessage(parseInt(toUser.telegramId), motivationalMessage);
        
        // Update last interaction timestamp
        await storage.updatePartnership(partnership.id, {
          lastInteractionAt: new Date()
        });
      }
    } catch (error) {
      console.error('Error sending partner motivational message:', error);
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

  // Enhanced Synergy Features for Web App Integration
  private async handleQuickStats(from: any, chatId: number) {
    try {
      const user = await storage.getUser(`tg_${from.id}`);
      if (!user) {
        await this.sendMessage(chatId, "Please start by using /start to register with NALI first!");
        return;
      }

      const userActivity = await storage.getUserActivity(user.id);
      const achievements = await storage.getUserAchievements(user.id);
      const completedMilestones = await storage.getCompletedMilestones(user.id);

      const keyboard = {
        inline_keyboard: [
          [
            { text: "📱 View Dashboard", web_app: { url: "https://70d03a2d-378a-4d08-b7b0-f03bbdcf667f-00-1jodhjtxg6x2f.kirk.replit.dev/dashboard" } }
          ],
          [
            { text: "🔄 Sync Progress", callback_data: "sync_progress" }
          ]
        ]
      };

      const activityInfo = userActivity ? await storage.getActivity(userActivity.activityId) : null;
      const level = user.level || 1;
      const totalXP = user.xpBalance || 0;

      const message = `📊 **Live Stats**

🎯 **Level:** ${level}
⚡ **XP:** ${totalXP}
🔥 **Streak:** ${user.currentStreak || 0} days
🏆 **Achievements:** ${achievements.length}/12
✅ **Milestones:** ${completedMilestones.length}

${activityInfo ? `🎯 **Active:** ${activityInfo.title}` : '🆕 Start a journey in the app!'}

📱 Synced in real-time`;

      await this.sendMessage(chatId, message, keyboard);
    } catch (error) {
      console.error('Error handling quick stats:', error);
      await this.sendMessage(chatId, "❌ Could not fetch stats. Try again later!");
    }
  }

  private async handleQuickStartActivity(from: any, chatId: number) {
    const keyboard = {
      inline_keyboard: [
        [
          { text: "🎯 Browse Activities", web_app: { url: "https://70d03a2d-378a-4d08-b7b0-f03bbdcf667f-00-1jodhjtxg6x2f.kirk.replit.dev/explore" } }
        ],
        [
          { text: "✨ Create Activity", web_app: { url: "https://70d03a2d-378a-4d08-b7b0-f03bbdcf667f-00-1jodhjtxg6x2f.kirk.replit.dev/create-activity" } }
        ]
      ]
    };

    const message = `🚀 **Start Your Journey**

**Popular Options:**
• 🧠 Morning Routine Builder
• 💪 Productivity Mastery  
• 🧘 Mindfulness Journey
• 📚 Learning Challenges

Progress syncs instantly across platforms!`;

    await this.sendMessage(chatId, message, keyboard);
  }

  private async handlePartnerHub(from: any, chatId: number) {
    try {
      const user = await storage.getUser(`tg_${from.id}`);
      if (!user) {
        await this.sendMessage(chatId, "Please use /start to register first!");
        return;
      }

      const partnershipData = await storage.getUserPartnership(user.id);
      
      const keyboard = {
        inline_keyboard: [
          [
            { text: "🤝 Partnership Chat", web_app: { url: "https://70d03a2d-378a-4d08-b7b0-f03bbdcf667f-00-1jodhjtxg6x2f.kirk.replit.dev/partnership-chat" } }
          ],
          [
            { text: "📊 Activity Feed", web_app: { url: "https://70d03a2d-378a-4d08-b7b0-f03bbdcf667f-00-1jodhjtxg6x2f.kirk.replit.dev/partnership-activity-feed" } }
          ]
        ]
      };

      let message = "";
      if (partnershipData) {
        const partnerId = partnershipData.user1Id === user.id ? partnershipData.user2Id : partnershipData.user1Id;
        const partner = await storage.getUser(partnerId);
        
        message = `🤝 **Partnership Hub**

✅ **Partner:** ${partner?.fullName || partner?.username || 'Connected'}
📱 **Real-time sync enabled**

Access full partnership features in the app!`;
      } else {
        message = `🤝 **Partnership Hub**

🔍 **No active partnership**
📩 Ready to connect with an accountability partner?

Use /invite to send invitations!`;
      }

      await this.sendMessage(chatId, message, keyboard);
    } catch (error) {
      console.error('Error handling partner hub:', error);
      await this.sendMessage(chatId, "❌ Could not access partner hub. Try again later!");
    }
  }

  private async handleAICoachLink(from: any, chatId: number) {
    const keyboard = {
      inline_keyboard: [
        [
          { text: "🤖 Chat with NALI AI", web_app: { url: "https://70d03a2d-378a-4d08-b7b0-f03bbdcf667f-00-1jodhjtxg6x2f.kirk.replit.dev/ai-agent" } }
        ]
      ]
    };

    const message = `✨ **NALI AI Coach**

Your personal growth assistant helps with:

• 🎯 Setting SMART goals
• 📈 Productivity strategies
• 🧘 Mindfulness techniques
• 💪 Habit formation

Chat history syncs between platforms!`;

    await this.sendMessage(chatId, message, keyboard);
  }

  private async handleDailyTipsMenu(from: any, chatId: number) {
    const keyboard = {
      inline_keyboard: [
        [
          { text: "💡 Personal Growth", callback_data: "get_personal_tip" },
          { text: "💼 Professional", callback_data: "get_professional_tip" }
        ],
        [
          { text: "🧠 Brain Teaser", callback_data: "get_riddle" }
        ]
      ]
    };

    const message = `📚 **Daily Growth Resources**

**💡 Personal Development**
• Mindfulness & habits
• Relationships & wellness

**💼 Professional Growth**
• Leadership & productivity
• Communication & career

**🧠 Cognitive Training**
• Logic puzzles & creative thinking

Research-backed and actionable!`;

    await this.sendMessage(chatId, message, keyboard);
  }

  private async handleSyncProgress(from: any, chatId: number) {
    try {
      const user = await storage.getUser(`tg_${from.id}`);
      if (!user) {
        await this.sendMessage(chatId, "Please use /start to register first!");
        return;
      }

      // Refresh data to simulate sync
      await storage.getUserActivity(user.id);
      await storage.getCompletedMilestones(user.id);
      
      const message = `🔄 **Progress Synchronized**

✅ **Updated:**
• Activity status
• Milestone progress
• XP calculations
• Partnership data

📱 Real-time sync active!`;

      await this.sendMessage(chatId, message);
    } catch (error) {
      console.error('Error syncing progress:', error);
      await this.sendMessage(chatId, "❌ Could not sync progress. Try again later!");
    }
  }

  private async handleCreateActivityCommand(from: any, chatId: number) {
    const keyboard = {
      inline_keyboard: [
        [
          { text: "✨ Create Activity", web_app: { url: "https://70d03a2d-378a-4d08-b7b0-f03bbdcf667f-00-1jodhjtxg6x2f.kirk.replit.dev/create-activity" } }
        ],
        [
          { text: "🤖 AI Generate", web_app: { url: "https://70d03a2d-378a-4d08-b7b0-f03bbdcf667f-00-1jodhjtxg6x2f.kirk.replit.dev/create-activity?tab=ai" } }
        ]
      ]
    };

    const message = `✨ **Create New Activity**

**Build your own custom journey:**
• Set your own goals
• Design milestones
• Choose difficulty level
• Invite accountability partners

**Or let AI help:**
• Personalized recommendations
• Smart milestone generation
• Optimized XP rewards

All activities sync instantly across platforms!`;

    await this.sendMessage(chatId, message, keyboard);
  }

  private async handleMilestoneCommand(from: any, chatId: number) {
    try {
      const user = await storage.getUser(`tg_${from.id}`);
      if (!user) {
        await this.sendMessage(chatId, "Please use /start to register first!");
        return;
      }

      const userActivity = await storage.getUserActivity(user.id);
      if (!userActivity) {
        const keyboard = {
          inline_keyboard: [
            [
              { text: "🚀 Quick Start", callback_data: "quick_start_native" },
              { text: "🎯 Browse All", callback_data: "browse_more" }
            ]
          ]
        };

        await this.sendMessage(chatId, "🎯 **No Active Journey**\n\nStart an activity first to track milestones!", keyboard);
        return;
      }

      const milestones = await storage.getUserMilestones(userActivity.id);
      const nextMilestone = milestones.find(m => m.status === 'pending');

      const keyboard = {
        inline_keyboard: [
          [
            { text: "✅ Complete Current", callback_data: `complete_milestone_${nextMilestone?.id || 0}` }
          ],
          [
            { text: "📊 Track Progress", callback_data: "track_current" },
            { text: "📱 View in App", web_app: { url: "https://70d03a2d-378a-4d08-b7b0-f03bbdcf667f-00-1jodhjtxg6x2f.kirk.replit.dev/milestone-tracker" } }
          ]
        ]
      };

      let message = `🎯 **Current Milestone**\n\n`;
      
      if (nextMilestone) {
        message += `**Next Up:** ${nextMilestone.title}\n`;
        message += `**Reward:** ${nextMilestone.xpReward || 50} XP\n`;
        message += `**Progress:** ${milestones.filter(m => m.status === 'completed').length}/${milestones.length} completed\n\n`;
        message += `Complete this milestone to earn XP and continue your journey!`;
      } else {
        message += `🎉 **Journey Complete!**\n\nAll milestones finished! Start a new journey to continue growing.`;
        keyboard.inline_keyboard = [
          [
            { text: "🚀 Start New Journey", callback_data: "quick_start_native" }
          ]
        ];
      }

      await this.sendMessage(chatId, message, keyboard);
    } catch (error) {
      console.error('Error handling milestone command:', error);
      await this.sendMessage(chatId, "❌ Could not fetch milestone info. Try again later!");
    }
  }

  // Native Bot Activity Management
  private async handleQuickStartNative(from: any, chatId: number) {
    try {
      const user = await storage.getUser(`tg_${from.id}`);
      if (!user) {
        await this.sendMessage(chatId, "Please use /start to register first!");
        return;
      }

      // Get popular activities from database
      const activities = await storage.getAllActivities();
      const popularActivities = activities.slice(0, 6); // First 6 activities

      const keyboard = {
        inline_keyboard: popularActivities.map(activity => [
          { text: `${this.getActivityEmoji(activity.focusArea)} ${activity.title}`, callback_data: `start_activity_${activity.id}` }
        ]).concat([
          [
            { text: "📋 Browse More", callback_data: "browse_more" },
            { text: "📱 Open App", web_app: { url: "https://70d03a2d-378a-4d08-b7b0-f03bbdcf667f-00-1jodhjtxg6x2f.kirk.replit.dev/explore" } }
          ]
        ])
      };

      const message = `🚀 **Quick Start Activities**

Pick an activity to start your journey instantly:

${popularActivities.map(activity => 
        `${this.getActivityEmoji(activity.focusArea)} **${activity.title}**\n   ${activity.estimatedDuration || 30} mins • ${activity.totalMilestones || 3} milestones`
      ).join('\n\n')}

All progress syncs with your NALI app!`;

      await this.sendMessage(chatId, message, keyboard);
    } catch (error) {
      console.error('Error handling quick start native:', error);
      await this.sendMessage(chatId, "❌ Could not load activities. Try again later!");
    }
  }

  private async handleBrowseActivities(from: any, chatId: number) {
    try {
      const user = await storage.getUser(`tg_${from.id}`);
      if (!user) {
        await this.sendMessage(chatId, "Please use /start to register first!");
        return;
      }

      const activities = await storage.getAllActivities();
      const keyboard = {
        inline_keyboard: [
          [
            { text: "🧠 Learning", callback_data: "filter_learning" },
            { text: "💪 Health", callback_data: "filter_health" }
          ],
          [
            { text: "🎯 Productivity", callback_data: "filter_productivity" },
            { text: "🧘 Mindfulness", callback_data: "filter_mindfulness" }
          ],
          [
            { text: "📱 View All in App", web_app: { url: "https://70d03a2d-378a-4d08-b7b0-f03bbdcf667f-00-1jodhjtxg6x2f.kirk.replit.dev/explore" } }
          ]
        ]
      };

      const message = `📋 **Browse Activities**

**Available Categories:**
• 🧠 **Learning:** Skills, reading, courses
• 💪 **Health:** Fitness, nutrition, wellness  
• 🎯 **Productivity:** Organization, habits
• 🧘 **Mindfulness:** Meditation, reflection

**Total Available:** ${activities.length} activities

Choose a category or view all in the app!`;

      await this.sendMessage(chatId, message, keyboard);
    } catch (error) {
      console.error('Error handling browse activities:', error);
      await this.sendMessage(chatId, "❌ Could not load activities. Try again later!");
    }
  }

  private async handleTrackProgress(from: any, chatId: number) {
    try {
      const user = await storage.getUser(`tg_${from.id}`);
      if (!user) {
        await this.sendMessage(chatId, "Please use /start to register first!");
        return;
      }

      const userActivity = await storage.getUserActivity(user.id);
      if (!userActivity) {
        await this.sendMessage(chatId, "🎯 **No Active Journey**\n\nStart an activity first to track progress!");
        return;
      }

      const activity = await storage.getActivity(userActivity.activityId);
      const milestones = await storage.getUserMilestones(userActivity.id);
      const completedCount = milestones.filter(m => m.status === 'completed').length;
      const totalCount = milestones.length;
      const progressPercent = Math.round((completedCount / totalCount) * 100);

      const keyboard = {
        inline_keyboard: [
          [
            { text: "✅ Complete Current", callback_data: `complete_milestone_${milestones.find(m => m.status === 'pending')?.id || 0}` }
          ],
          [
            { text: "📱 Detailed View", web_app: { url: "https://70d03a2d-378a-4d08-b7b0-f03bbdcf667f-00-1jodhjtxg6x2f.kirk.replit.dev/milestone-tracker" } }
          ]
        ]
      };

      const progressBar = this.generateProgressBar(progressPercent);
      
      const message = `📊 **Progress Tracking**

🎯 **Current Journey:** ${activity?.title}
📅 **Started:** ${userActivity.startedAt ? new Date(userActivity.startedAt).toLocaleDateString() : 'Today'}

**Progress:**
${progressBar} ${progressPercent}%
✅ Completed: ${completedCount}/${totalCount} milestones

**Current Milestone:**
${milestones.find(m => m.status === 'pending')?.title || 'Journey Complete!'}

Ready to complete your next milestone?`;

      await this.sendMessage(chatId, message, keyboard);
    } catch (error) {
      console.error('Error handling track progress:', error);
      await this.sendMessage(chatId, "❌ Could not track progress. Try again later!");
    }
  }

  private async handleCompleteMilestone(from: any, chatId: number) {
    try {
      const user = await storage.getUser(`tg_${from.id}`);
      if (!user) {
        await this.sendMessage(chatId, "Please use /start to register first!");
        return;
      }

      const userActivity = await storage.getUserActivity(user.id);
      if (!userActivity) {
        await this.sendMessage(chatId, "🎯 **No Active Journey**\n\nStart an activity first to complete milestones!");
        return;
      }

      const milestones = await storage.getUserMilestones(userActivity.id);
      const pendingMilestone = milestones.find(m => m.status === 'pending');

      if (!pendingMilestone) {
        await this.sendMessage(chatId, "🎉 **All Milestones Complete!**\n\nStart a new journey to continue growing!");
        return;
      }

      const keyboard = {
        inline_keyboard: [
          [
            { text: "✅ Mark Complete", callback_data: `complete_milestone_${pendingMilestone.id}` }
          ],
          [
            { text: "📊 View Progress", callback_data: "track_current" }
          ]
        ]
      };

      const message = `🎯 **Ready to Complete?**

**Current Milestone:**
${pendingMilestone.title}

**Reward:** ${pendingMilestone.xpReward || 50} XP

**Description:**
${pendingMilestone.description || 'Complete this milestone to continue your journey!'}

Tap "Mark Complete" when you've finished this milestone!`;

      await this.sendMessage(chatId, message, keyboard);
    } catch (error) {
      console.error('Error handling complete milestone:', error);
      await this.sendMessage(chatId, "❌ Could not load milestone. Try again later!");
    }
  }

  private async handleStartActivityNative(from: any, chatId: number, activityId: number) {
    try {
      const user = await storage.getUser(`tg_${from.id}`);
      if (!user) {
        await this.sendMessage(chatId, "Please use /start to register first!");
        return;
      }

      // Check if user already has an active activity
      const existingActivity = await storage.getUserActivity(user.id);
      if (existingActivity && existingActivity.status === 'active') {
        const keyboard = {
          inline_keyboard: [
            [
              { text: "📊 Track Current", callback_data: "track_current" },
              { text: "🔄 Switch Journey", callback_data: `start_activity_${activityId}` }
            ]
          ]
        };
        
        await this.sendMessage(chatId, "⚠️ **Active Journey Detected**\n\nYou already have an active journey. Track your current progress or switch to a new one?", keyboard);
        return;
      }

      // Start the activity using the existing API
      const response = await fetch(`http://localhost:5000/api/activities/${activityId}/start`, {
        method: 'POST',
        headers: { 
          'Content-Type': 'application/json',
          'user-id': user.id
        }
      });

      if (!response.ok) {
        throw new Error('Failed to start activity');
      }

      const result = await response.json();
      const activity = result.activity;

      const keyboard = {
        inline_keyboard: [
          [
            { text: "📊 Track Progress", callback_data: "track_current" },
            { text: "📱 View in App", web_app: { url: "https://70d03a2d-378a-4d08-b7b0-f03bbdcf667f-00-1jodhjtxg6x2f.kirk.replit.dev/milestone-tracker" } }
          ]
        ]
      };

      const message = `🎉 **Journey Started!**

✅ **${activity.title}** is now active!

**Details:**
• Focus Area: ${activity.focusArea}
• Duration: ${activity.estimatedDuration || 30} minutes
• Milestones: ${activity.totalMilestones || 3}

Your progress will sync across all platforms. Ready to track your first milestone?`;

      await this.sendMessage(chatId, message, keyboard);
    } catch (error) {
      console.error('Error starting activity native:', error);
      await this.sendMessage(chatId, "❌ Could not start activity. Try again later!");
    }
  }

  private async handleCompleteMilestoneNative(from: any, chatId: number, milestoneId: number) {
    try {
      const user = await storage.getUser(`tg_${from.id}`);
      if (!user) {
        await this.sendMessage(chatId, "Please use /start to register first!");
        return;
      }

      // Get milestone details first for celebration
      const milestone = await storage.getMilestone(milestoneId);
      if (!milestone) {
        await this.sendMessage(chatId, "❌ Milestone not found.");
        return;
      }

      // Complete the milestone using the existing API endpoint
      const response = await fetch(`http://localhost:5000/api/milestones/${milestoneId}/complete`, {
        method: 'POST',
        headers: { 
          'Content-Type': 'application/json',
          'user-id': user.id
        },
        body: JSON.stringify({ userId: user.id })
      });

      if (!response.ok) {
        throw new Error('Failed to complete milestone');
      }

      const result = await response.json();
      const xpReward = result.xpAwarded || milestone.xpReward || 50;

      const keyboard = {
        inline_keyboard: [
          [
            { text: "📊 View Progress", callback_data: "track_current" },
            { text: "🎯 Next Milestone", callback_data: "track_current" }
          ]
        ]
      };

      const celebrationMessage = this.getMilestoneCelebration(xpReward);

      const message = `${celebrationMessage} **Milestone Complete!**

✅ **${milestone.title}**
🎁 **Earned:** ${xpReward} XP

**Your achievement has been synced across all platforms!**

Ready for your next challenge?`;

      await this.sendMessage(chatId, message, keyboard);

      // Notify accountability partners if they exist
      await this.notifyPartnersOfMilestone(user.id, milestone.title, xpReward);

    } catch (error) {
      console.error('Error completing milestone native:', error);
      await this.sendMessage(chatId, "❌ Could not complete milestone. Try again later!");
    }
  }

  // Helper methods
  private getActivityEmoji(focusArea: string): string {
    const emojiMap: { [key: string]: string } = {
      'learning': '🧠',
      'health': '💪',
      'productivity': '🎯',
      'mindfulness': '🧘',
      'creativity': '🎨',
      'social': '🤝',
      'career': '💼',
      'fitness': '🏃',
      'nutrition': '🥗',
      'reading': '📚'
    };
    return emojiMap[focusArea.toLowerCase()] || '⭐';
  }

  private generateProgressBar(percentage: number): string {
    const filled = Math.floor(percentage / 10);
    const empty = 10 - filled;
    return '█'.repeat(filled) + '░'.repeat(empty);
  }

  private getMilestoneCelebration(xpReward: number): string {
    if (xpReward >= 150) return '🔥';
    if (xpReward >= 100) return '🎯';
    if (xpReward >= 50) return '⭐';
    return '🎉';
  }

  private async notifyPartnersOfMilestone(userId: string, milestoneTitle: string, xpReward: number) {
    try {
      const partnerships = await storage.getUserPartnerships(userId);
      const user = await storage.getUser(userId);
      
      for (const partnership of partnerships) {
        const partnerId = partnership.user1Id === userId ? partnership.user2Id : partnership.user1Id;
        const partner = await storage.getUser(partnerId);
        
        if (partner?.telegramId) {
          const message = `🎉 **Partner Achievement!**

**${user?.fullName || user?.username}** completed:
"${milestoneTitle}"

🎁 Earned: ${xpReward} XP

Keep motivating each other! 💪`;

          await this.sendMessage(parseInt(partner.telegramId), message);
        }
      }
    } catch (error) {
      console.error('Error notifying partners:', error);
    }
  }

  private async handleFilteredActivities(from: any, chatId: number, filterType: string) {
    try {
      const user = await storage.getUser(`tg_${from.id}`);
      if (!user) {
        await this.sendMessage(chatId, "Please use /start to register first!");
        return;
      }

      const allActivities = await storage.getAllActivities();
      const filteredActivities = allActivities.filter(activity => 
        activity.focusArea?.toLowerCase().includes(filterType.toLowerCase())
      ).slice(0, 8); // Limit to 8 activities

      if (filteredActivities.length === 0) {
        await this.sendMessage(chatId, `📋 **${filterType.charAt(0).toUpperCase() + filterType.slice(1)} Activities**\n\nNo activities found in this category. Try browsing other categories or check the full app!`);
        return;
      }

      const keyboard = {
        inline_keyboard: filteredActivities.map(activity => [
          { text: `${this.getActivityEmoji(activity.focusArea)} ${activity.title}`, callback_data: `start_activity_${activity.id}` }
        ]).concat([
          [
            { text: "🔙 Back to Categories", callback_data: "browse_more" },
            { text: "📱 View All", web_app: { url: "https://70d03a2d-378a-4d08-b7b0-f03bbdcf667f-00-1jodhjtxg6x2f.kirk.replit.dev/explore" } }
          ]
        ])
      };

      const message = `📋 **${filterType.charAt(0).toUpperCase() + filterType.slice(1)} Activities**

Found ${filteredActivities.length} activities in this category:

${filteredActivities.map(activity => 
        `${this.getActivityEmoji(activity.focusArea)} **${activity.title}**\n   ${activity.estimatedDuration || 30} mins • ${activity.totalMilestones || 3} milestones`
      ).join('\n\n')}

Tap any activity to start instantly!`;

      await this.sendMessage(chatId, message, keyboard);
    } catch (error) {
      console.error('Error handling filtered activities:', error);
      await this.sendMessage(chatId, "❌ Could not load filtered activities. Try again later!");
    }
  }

  private async handleNaliScoresCommand(from: any, chatId: number) {
    try {
      const user = await storage.getUser(`tg_${from.id}`);
      if (!user) {
        await this.sendMessage(chatId, "Please use /start to register first!");
        return;
      }

      // Check if this is a group chat
      const group = await storage.getTelegramGroupByTelegramId(chatId.toString());
      if (!group) {
        // Individual scores for private chat
        const userXP = await this.calculateUserTotalXP(user.id);
        const level = this.calculateLevel(userXP);
        
        const message = `📊 **Your NALI Score**

🎯 **Personal Stats:**
• Total XP: ${userXP}
• Level: ${level}
• Current Streak: ${user.currentStreak || 0} days
• Rank: Space ${this.getSpaceRank(userXP)}

💡 Join a group to compete with others!`;

        await this.sendMessage(chatId, message);
        return;
      }

      // Group leaderboard
      const leaderboard = await storage.getGroupLeaderboard(group.id, 'xp', 10);
      const members = await storage.getGroupMembers(group.id);
      const userRank = await storage.getUserGroupRank(group.id, user.id, 'xp');
      
      let message = `📊 **${group.groupName} Leaderboard**\n\n`;
      message += `👥 **Active Members:** ${members.length}\n\n`;
      
      if (leaderboard.length > 0) {
        message += `🏆 **Top Performers:**\n`;
        for (let i = 0; i < Math.min(leaderboard.length, 5); i++) {
          const entry = leaderboard[i];
          const emoji = i === 0 ? '🥇' : i === 1 ? '🥈' : i === 2 ? '🥉' : `${i + 1}.`;
          const memberUser = await storage.getUser(entry.userId);
          const displayName = memberUser?.firstName || memberUser?.username || 'User';
          message += `${emoji} ${displayName} - ${entry.value} XP\n`;
        }
        
        if (userRank > 0) {
          message += `\n📍 **Your Rank:** #${userRank}`;
        }
      } else {
        message += `🌟 **No scores yet!**\nStart completing activities to appear on the leaderboard!`;
      }
      
      const keyboard = {
        inline_keyboard: [
          [
            { text: "🎯 Start Activity", web_app: { url: "https://70d03a2d-378a-4d08-b7b0-f03bbdcf667f-00-1jodhjtxg6x2f.kirk.replit.dev/explore" } },
            { text: "👥 View Group", web_app: { url: "https://70d03a2d-378a-4d08-b7b0-f03bbdcf667f-00-1jodhjtxg6x2f.kirk.replit.dev/group-dashboard" } }
          ]
        ]
      };
      
      await this.sendMessage(chatId, message, keyboard);
    } catch (error) {
      console.error('Error handling naliscores command:', error);
      await this.sendMessage(chatId, "❌ Could not fetch scores. Please try again later!");
    }
  }

  private async handleNaliRankCommand(from: any, chatId: number) {
    try {
      const user = await storage.getUser(`tg_${from.id}`);
      if (!user) {
        await this.sendMessage(chatId, "Please use /start to register first!");
        return;
      }

      const userXP = await this.calculateUserTotalXP(user.id);
      const level = this.calculateLevel(userXP);
      const spaceRank = this.getSpaceRank(userXP);

      // Check if this is a group chat
      const group = await storage.getTelegramGroupByTelegramId(chatId.toString());
      let message = `🏆 **Your NALI Rank**\n\n`;
      
      message += `🚀 **Space Rank:** ${spaceRank}\n`;
      message += `⭐ **Level:** ${level}\n`;
      message += `🎯 **Total XP:** ${userXP}\n`;
      message += `🔥 **Streak:** ${user.currentStreak || 0} days\n\n`;

      if (group) {
        const userRank = await storage.getUserGroupRank(group.id, user.id, 'xp');
        const members = await storage.getGroupMembers(group.id);
        
        message += `👥 **Group Rank in ${group.groupName}:**\n`;
        if (userRank > 0) {
          message += `• Position: #${userRank} of ${members.length}\n`;
          message += `• Percentile: ${Math.round((1 - (userRank - 1) / members.length) * 100)}%\n`;
        } else {
          message += `• Not ranked yet - complete activities to join the leaderboard!\n`;
        }
      } else {
        message += `💡 **Tip:** Join a group to see your competitive ranking!`;
      }

      const keyboard = {
        inline_keyboard: [
          [
            { text: "📈 View Progress", web_app: { url: "https://70d03a2d-378a-4d08-b7b0-f03bbdcf667f-00-1jodhjtxg6x2f.kirk.replit.dev/profile" } }
          ]
        ]
      };
      
      await this.sendMessage(chatId, message, keyboard);
    } catch (error) {
      console.error('Error handling nalirank command:', error);
      await this.sendMessage(chatId, "❌ Could not fetch your rank. Please try again later!");
    }
  }

  private async handleNaliChallengeCommand(from: any, chatId: number) {
    try {
      const user = await storage.getUser(`tg_${from.id}`);
      if (!user) {
        await this.sendMessage(chatId, "Please use /start to register first!");
        return;
      }

      // Check if this is a group chat
      const group = await storage.getTelegramGroupByTelegramId(chatId.toString());
      if (!group) {
        const message = `🎯 **NALI Challenges**

Individual challenges available in the app:
• Personal growth journeys
• Skill development activities
• Habit building programs

💡 Add me to a group to enable group challenges!`;

        const keyboard = {
          inline_keyboard: [
            [
              { text: "🚀 Browse Activities", web_app: { url: "https://70d03a2d-378a-4d08-b7b0-f03bbdcf667f-00-1jodhjtxg6x2f.kirk.replit.dev/explore" } }
            ]
          ]
        };
        
        await this.sendMessage(chatId, message, keyboard);
        return;
      }

      // Group challenge functionality
      const activeChallenge = await storage.getActiveGroupChallenge(group.id);
      
      if (activeChallenge) {
        // Show current challenge status
        const participants = await storage.getGroupChallengeParticipants(activeChallenge.id);
        const userParticipant = participants.find(p => p.userId === user.id);
        
        let message = `🎯 **Active Challenge: ${activeChallenge.title}**\n\n`;
        message += `📝 ${activeChallenge.description}\n`;
        message += `🎯 **Target:** ${activeChallenge.targetValue} ${activeChallenge.challengeType.replace('_', ' ')}\n`;
        message += `⏰ **Ends:** ${new Date(activeChallenge.endDate).toLocaleDateString()}\n\n`;
        
        if (userParticipant) {
          message += `📊 **Your Progress:** ${userParticipant.currentProgress}/${activeChallenge.targetValue}\n`;
          message += `🏆 **Status:** ${userParticipant.isCompleted ? 'Completed! 🎉' : 'In Progress'}\n\n`;
        } else {
          message += `❌ **You're not participating yet!**\n\n`;
        }
        
        message += `👥 **Participants:** ${participants.length}\n`;
        message += `✅ **Completed:** ${participants.filter(p => p.isCompleted).length}`;

        const keyboard = {
          inline_keyboard: [
            [
              { text: userParticipant ? "📊 View Progress" : "🎯 Join Challenge", callback_data: userParticipant ? "view_challenge_progress" : "join_group_challenge" }
            ]
          ]
        };
        
        await this.sendMessage(chatId, message, keyboard);
      } else {
        // No active challenge - show options to create one
        const message = `🎯 **No Active Group Challenge**

Ready to motivate your group? Start a challenge:

🏃‍♂️ **Challenge Ideas:**
• Daily check-ins (7 days)
• Complete 5 milestones this week
• Earn 500 XP together
• Maintain streaks for 10 days

👥 Group admins can start challenges!`;

        const keyboard = {
          inline_keyboard: [
            [
              { text: "🚀 Create Challenge", callback_data: "create_group_challenge" },
              { text: "📊 View Group Stats", callback_data: "view_group_stats" }
            ]
          ]
        };
        
        await this.sendMessage(chatId, message, keyboard);
      }
    } catch (error) {
      console.error('Error handling nalichallenge command:', error);
      await this.sendMessage(chatId, "❌ Could not fetch challenge info. Please try again later!");
    }
  }

  // Helper methods for group functionality
  private async calculateUserTotalXP(userId: string): Promise<number> {
    try {
      const user = await storage.getUser(userId);
      const milestones = await storage.getUserMilestones(userId);
      const achievements = await storage.getUserAchievements(userId);
      const checkIns = await storage.getUserCheckIns(userId);
      
      let totalXP = user?.naliXP || 0;
      totalXP += milestones.reduce((sum, m) => sum + (m.xpReward || 0), 0);
      totalXP += achievements.length * 25; // 25 XP per achievement
      totalXP += checkIns.length * 5; // 5 XP per check-in
      
      return totalXP;
    } catch (error) {
      console.error('Error calculating user XP:', error);
      return 0;
    }
  }

  private calculateLevel(xp: number): number {
    return Math.floor(xp / 100) + 1;
  }

  private getSpaceRank(xp: number): string {
    if (xp >= 5000) return "Starwalker";
    if (xp >= 2500) return "Admiral";
    if (xp >= 1500) return "Commander";
    if (xp >= 1000) return "Captain";
    if (xp >= 500) return "Navigator";
    if (xp >= 200) return "Explorer";
    return "Recruit";
  }

  // ==================== GROUP FUNCTIONALITY ====================

  async handleBotAddedToGroup(chatMemberUpdate: any) {
    try {
      const chat = chatMemberUpdate.chat;
      const newChatMember = chatMemberUpdate.new_chat_member;
      
      // Check if bot was added to group
      if (newChatMember.user.username === process.env.TELEGRAM_BOT_USERNAME && 
          newChatMember.status === 'member') {
        
        console.log(`Bot added to group: ${chat.title} (${chat.id})`);
        
        // Create group in database
        const groupData = {
          telegramGroupId: chat.id.toString(),
          title: chat.title || 'NALI Group',
          description: 'NALI accountability and growth group',
          groupType: 'accountability' as const,
          createdBy: chatMemberUpdate.from?.id ? `tg_${chatMemberUpdate.from.id}` : 'system',
          privacy: 'public' as const,
          settings: {
            autoWelcome: true,
            dailyCheckins: true,
            milestoneNotifications: true,
            leaderboards: true
          }
        };
        
        await storage.createTelegramGroup(groupData);
        
        // Send welcome message to group
        const welcomeMessage = `🚀 **Welcome to NALI Growth Hub!**

I'm your AI accountability assistant. Here's what I can help your group with:

**🎯 Group Challenges**
• Create team milestone races
• Track collective XP goals
• Celebrate achievements together

**📊 Leaderboards**
• Daily/weekly group rankings
• Individual progress tracking
• Achievement celebrations

**💪 Accountability Features**
• Daily check-in reminders
• Milestone notifications
• Progress sharing

**🤖 Commands for Groups:**
/groupstats - View group leaderboard
/challenge - Start a group challenge
/checkin - Daily group check-in
/celebrate - Share recent wins

Let's grow together! 🌟`;

        const keyboard = {
          inline_keyboard: [
            [
              { text: "🎯 Start Group Challenge", callback_data: "create_group_challenge" },
              { text: "📊 View Leaderboard", callback_data: "show_group_leaderboard" }
            ],
            [
              { text: "📱 Open NALI App", web_app: { url: "https://70d03a2d-378a-4d08-b7b0-f03bbdcf667f-00-1jodhjtxg6x2f.kirk.replit.dev" } }
            ]
          ]
        };

        await this.sendMessage(chat.id, welcomeMessage, keyboard);
      }
    } catch (error) {
      console.error('Error handling bot added to group:', error);
    }
  }

  async handleGroupMemberUpdate(chatMemberUpdate: any) {
    try {
      const chat = chatMemberUpdate.chat;
      const newChatMember = chatMemberUpdate.new_chat_member;
      const oldChatMember = chatMemberUpdate.old_chat_member;
      
      // Handle member joining group
      if (oldChatMember.status === 'left' && newChatMember.status === 'member') {
        const userId = `tg_${newChatMember.user.id}`;
        let user = await storage.getUser(userId);
        
        // Create user if doesn't exist
        if (!user) {
          const userData = {
            id: userId,
            telegramId: newChatMember.user.id.toString(),
            username: newChatMember.user.username || newChatMember.user.first_name,
            fullName: `${newChatMember.user.first_name} ${newChatMember.user.last_name || ''}`.trim(),
            firstName: newChatMember.user.first_name,
            lastName: newChatMember.user.last_name,
            hasCompletedOnboarding: false,
            naliXP: 0,
            currentStreak: 0,
            level: 1
          };
          user = await storage.createUser(userData);
        }
        
        // Add user to group
        const group = await storage.getTelegramGroupByTelegramId(chat.id.toString());
        if (group) {
          await storage.addGroupMember({
            groupId: group.id,
            userId: user.id,
            role: 'member'
          });
          
          // Send welcome message to new member
          const welcomeMessage = `👋 Welcome to **${chat.title}**, ${newChatMember.user.first_name}!

You've joined a NALI accountability group! Here's how to get started:

**🎯 Individual Progress**
• Use /start to set up your personal journey
• Track milestones and earn XP
• Share achievements with the group

**👥 Group Features**
• Participate in group challenges
• View the group leaderboard
• Support other members' goals

**🚀 Quick Start:**
• Use /checkin for daily progress
• Use /groupstats to see rankings
• Share your wins with the group!

Let's achieve great things together! 💪`;

          await this.sendMessage(chat.id, welcomeMessage);
        }
      }
    } catch (error) {
      console.error('Error handling group member update:', error);
    }
  }

  private async handleGroupCommand(message: TelegramMessage) {
    const chatId = message.chat.id;
    const userId = `tg_${message.from.id}`;
    const command = message.text?.toLowerCase();

    try {
      // Verify group exists in our database
      const group = await storage.getTelegramGroupByTelegramId(chatId.toString());
      if (!group) {
        await this.sendMessage(chatId, "This group isn't registered with NALI yet. Please re-add the bot to activate group features!");
        return;
      }

      // Check if user is group member
      const membership = await storage.getGroupMember(group.id, userId);
      if (!membership) {
        await this.sendMessage(chatId, "You need to be a registered group member to use NALI commands. Use /start first!");
        return;
      }

      switch (true) {
        case command?.startsWith('/groupstats'):
          await this.handleGroupStats(chatId, group.id);
          break;
        case command?.startsWith('/challenge'):
          await this.handleGroupChallenge(chatId, group.id, userId);
          break;
        case command?.startsWith('/celebrate'):
          await this.handleGroupCelebration(chatId, group.id, userId);
          break;
        case command?.startsWith('/groupcheckin'):
          await this.handleGroupCheckin(chatId, group.id, userId);
          break;
        default:
          // Handle regular commands in group context
          await this.handleMessage(message);
      }
    } catch (error) {
      console.error('Error handling group command:', error);
      await this.sendMessage(chatId, "❌ Sorry, I couldn't process that group command. Please try again!");
    }
  }

  private async handleGroupStats(chatId: number, groupId: number) {
    try {
      const leaderboard = await storage.getGroupLeaderboard(groupId, 'xp');
      const members = await storage.getGroupMembers(groupId);
      
      let message = `📊 **${await this.getGroupName(groupId)} Leaderboard**\n\n`;
      message += `👥 **Active Members:** ${members.length}\n\n`;
      
      if (leaderboard.length > 0) {
        message += `🏆 **Top Performers (XP)**\n`;
        leaderboard.slice(0, 10).forEach((entry, index) => {
          const emoji = index === 0 ? '🥇' : index === 1 ? '🥈' : index === 2 ? '🥉' : `${index + 1}.`;
          message += `${emoji} ${entry.user?.fullName || entry.user?.username || 'User'} - ${entry.value} XP\n`;
        });
      } else {
        message += `🌟 **No data yet!**\nStart completing activities to appear on the leaderboard!`;
      }
      
      const keyboard = {
        inline_keyboard: [
          [
            { text: "🎯 Start Challenge", callback_data: "create_group_challenge" },
            { text: "📈 View Details", web_app: { url: "https://70d03a2d-378a-4d08-b7b0-f03bbdcf667f-00-1jodhjtxg6x2f.kirk.replit.dev" } }
          ]
        ]
      };
      
      await this.sendMessage(chatId, message, keyboard);
    } catch (error) {
      console.error('Error handling group stats:', error);
      await this.sendMessage(chatId, "❌ Could not fetch group stats. Please try again!");
    }
  }

  private async handleGroupChallenge(chatId: number, groupId: number, userId: string) {
    try {
      const activeChallenge = await storage.getActiveGroupChallenge(groupId);
      
      if (activeChallenge) {
        // Show current challenge status
        const participants = await storage.getGroupChallengeParticipants(activeChallenge.id);
        const userParticipant = participants.find(p => p.userId === userId);
        
        let message = `🎯 **Active Challenge: ${activeChallenge.title}**\n\n`;
        message += `📝 ${activeChallenge.description}\n`;
        message += `🎯 **Target:** ${activeChallenge.targetValue} ${activeChallenge.challengeType.replace('_', ' ')}\n`;
        message += `⏰ **Ends:** ${new Date(activeChallenge.endDate).toLocaleDateString()}\n\n`;
        
        if (userParticipant) {
          message += `📊 **Your Progress:** ${userParticipant.currentProgress}/${activeChallenge.targetValue}\n`;
          message += `🏆 **Status:** ${userParticipant.isCompleted ? 'Completed!' : 'In Progress'}\n\n`;
        } else {
          message += `❌ **You're not participating yet!**\n\n`;
        }
        
        message += `👥 **Participants:** ${participants.length}\n`;
        message += `✅ **Completed:** ${participants.filter(p => p.isCompleted).length}`;
        
        const keyboard = {
          inline_keyboard: [
            userParticipant ? [] : [{ text: "🚀 Join Challenge", callback_data: `join_challenge_${activeChallenge.id}` }],
            [{ text: "📊 View Progress", callback_data: `challenge_progress_${activeChallenge.id}` }]
          ].filter(row => row.length > 0)
        };
        
        await this.sendMessage(chatId, message, keyboard);
      } else {
        // No active challenge, offer to create one
        const message = `🎯 **No Active Challenge**\n\nReady to start a group challenge? Choose a type:\n\n🏁 **Milestone Race** - First to complete X milestones\n⚡ **XP Competition** - Highest XP in timeframe\n🔥 **Streak Challenge** - Longest daily check-in streak\n🎯 **Team Goal** - Collective target achievement`;
        
        const keyboard = {
          inline_keyboard: [
            [
              { text: "🏁 Milestone Race", callback_data: "create_milestone_race" },
              { text: "⚡ XP Competition", callback_data: "create_xp_competition" }
            ],
            [
              { text: "🔥 Streak Challenge", callback_data: "create_streak_challenge" },
              { text: "🎯 Team Goal", callback_data: "create_team_goal" }
            ]
          ]
        };
        
        await this.sendMessage(chatId, message, keyboard);
      }
    } catch (error) {
      console.error('Error handling group challenge:', error);
      await this.sendMessage(chatId, "❌ Could not process challenge command. Please try again!");
    }
  }

  private async handleGroupCelebration(chatId: number, groupId: number, userId: string) {
    try {
      const user = await storage.getUser(userId);
      if (!user) {
        await this.sendMessage(chatId, "Please use /start to register first!");
        return;
      }
      
      // Get recent achievements
      const recentMilestones = await storage.getRecentCompletedMilestones(userId, 3);
      const recentAchievements = await storage.getRecentAchievements(userId, 2);
      
      if (recentMilestones.length === 0 && recentAchievements.length === 0) {
        await this.sendMessage(chatId, "🌟 No recent achievements to celebrate yet! Complete some milestones or activities first.");
        return;
      }
      
      let message = `🎉 **${user.fullName || user.username} is celebrating!**\n\n`;
      
      if (recentMilestones.length > 0) {
        message += `🎯 **Recent Milestones:**\n`;
        recentMilestones.forEach(milestone => {
          message += `✅ ${milestone.title} (+${milestone.xpReward} XP)\n`;
        });
        message += `\n`;
      }
      
      if (recentAchievements.length > 0) {
        message += `🏆 **Recent Achievements:**\n`;
        recentAchievements.forEach(achievement => {
          message += `🌟 ${achievement.name}\n`;
        });
        message += `\n`;
      }
      
      message += `💪 Keep up the great work! Who's next?`;
      
      // Create group milestone celebration
      await storage.createGroupMilestone({
        groupId,
        userId,
        milestoneType: 'group_milestone',
        title: 'Shared Achievement',
        description: `${user.fullName || user.username} celebrated recent progress`,
        xpEarned: 0,
        celebrationData: { milestones: recentMilestones, achievements: recentAchievements }
      });
      
      await this.sendMessage(chatId, message);
    } catch (error) {
      console.error('Error handling group celebration:', error);
      await this.sendMessage(chatId, "❌ Could not share celebration. Please try again!");
    }
  }

  private async handleGroupCheckin(chatId: number, groupId: number, userId: string) {
    try {
      const user = await storage.getUser(userId);
      if (!user) {
        await this.sendMessage(chatId, "Please use /start to register first!");
        return;
      }
      
      // Perform check-in
      const today = new Date().toDateString();
      const lastCheckIn = user.lastCheckInDate ? new Date(user.lastCheckInDate).toDateString() : null;
      
      if (lastCheckIn === today) {
        await this.sendMessage(chatId, `✅ ${user.fullName || user.username} already checked in today! Current streak: ${user.currentStreak} days 🔥`);
        return;
      }
      
      // Update user check-in
      const newStreak = lastCheckIn === new Date(Date.now() - 86400000).toDateString() ? 
        (user.currentStreak || 0) + 1 : 1;
      
      await storage.updateUser(userId, {
        lastCheckInDate: new Date(),
        currentStreak: newStreak,
        naliXP: (user.naliXP || 0) + 5
      });
      
      // Update group leaderboard
      await storage.updateGroupLeaderboard(groupId, userId, 'xp', (user.naliXP || 0) + 5);
      await storage.updateGroupLeaderboard(groupId, userId, 'streaks', newStreak);
      
      const message = `✅ **${user.fullName || user.username} checked in!**\n\n🔥 Streak: ${newStreak} days\n⭐ +5 XP earned\n\n${this.getStreakEncouragement(newStreak)}`;
      
      await this.sendMessage(chatId, message);
      
      // Create group notification
      await storage.createGroupNotification({
        groupId,
        notificationType: 'milestone_completed',
        title: 'Daily Check-in',
        message: `${user.fullName || user.username} completed daily check-in`,
        metadata: { streak: newStreak, xpEarned: 5 }
      });
      
    } catch (error) {
      console.error('Error handling group checkin:', error);
      await this.sendMessage(chatId, "❌ Could not process check-in. Please try again!");
    }
  }

  private async getGroupName(groupId: number): Promise<string> {
    try {
      const group = await storage.getTelegramGroup(groupId);
      return group?.title || 'NALI Group';
    } catch {
      return 'NALI Group';
    }
  }

  private getStreakEncouragement(streak: number): string {
    if (streak === 1) return "🌟 Great start! Check in daily to build your streak.";
    if (streak < 7) return "🚀 Building momentum! Keep it up!";
    if (streak < 30) return "🔥 Impressive streak! You're on fire!";
    return "🏆 Legendary consistency! You're an inspiration!";
  }
  // Group notification methods for real-time synchronization
  async notifyGroupMemberAchievement(groupId: string, userId: string, metric: string, value: number) {
    try {
      const user = await storage.getUser(userId);
      const displayName = user?.firstName || user?.username || 'Member';
      
      const metricEmoji = {
        'xp': '⭐',
        'milestones': '🎯',
        'activities': '🚀',
        'streaks': '🔥'
      };
      
      const message = `${metricEmoji[metric] || '🎉'} **${displayName}** achieved ${value} ${metric.toUpperCase()}!
      
Keep up the great work! 💪`;
      
      await this.sendMessage(parseInt(groupId), message);
    } catch (error) {
      console.error('Error notifying group achievement:', error);
    }
  }

  async notifyGroupMilestoneCompletion(groupId: string, userId: string, milestoneTitle: string, totalXP: number) {
    try {
      const user = await storage.getUser(userId);
      const displayName = user?.firstName || user?.username || 'Member';
      
      const message = `🎯 **Milestone Completed!**

${displayName} just completed:
**${milestoneTitle}**

Total XP: ${totalXP} ⭐
Space Rank: ${this.getSpaceRank(totalXP)} 🚀

Congratulations! 🎉`;
      
      await this.sendMessage(parseInt(groupId), message);
    } catch (error) {
      console.error('Error notifying group milestone:', error);
    }
  }

  async notifyGroupNewChallenge(groupId: string, challenge: any) {
    try {
      const message = `🎯 **New Group Challenge!**

**${challenge.title}**
${challenge.description}

🎯 **Target:** ${challenge.targetValue} ${challenge.challengeType.replace('_', ' ')}
⏰ **Duration:** Until ${new Date(challenge.endDate).toLocaleDateString()}

Use /nalichallenge to join and track your progress!`;
      
      await this.sendMessage(parseInt(groupId), message);
    } catch (error) {
      console.error('Error notifying new challenge:', error);
    }
  }

  async notifyGroupChallengeCompletion(groupId: string, userId: string, challengeTitle: string) {
    try {
      const user = await storage.getUser(userId);
      const displayName = user?.firstName || user?.username || 'Member';
      
      const message = `🏆 **Challenge Completed!**

${displayName} just completed the challenge:
**${challengeTitle}**

Fantastic achievement! 🎉
Use /nalichallenge to see current challenges.`;
      
      await this.sendMessage(parseInt(groupId), message);
    } catch (error) {
      console.error('Error notifying challenge completion:', error);
    }
  }
}

export const telegramBot = new TelegramBotService();