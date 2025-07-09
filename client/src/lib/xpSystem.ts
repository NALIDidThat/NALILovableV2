// Comprehensive XP earning system for the NALI app
// This system incentivizes user engagement across all features

export interface XPAction {
  actionType: string;
  baseXP: number;
  description: string;
  category: 'core' | 'social' | 'engagement' | 'achievement' | 'streak' | 'premium';
  maxDaily?: number; // Maximum times per day this action can earn XP
  cooldown?: number; // Minutes between earning XP from this action
}

// Comprehensive XP earning actions throughout the app
export const XP_ACTIONS: Record<string, XPAction> = {
  // Core Activity Actions
  'milestone_completed': {
    actionType: 'milestone_completed',
    baseXP: 50,
    description: 'Complete a milestone',
    category: 'core'
  },
  'activity_started': {
    actionType: 'activity_started',
    baseXP: 25,
    description: 'Start a new activity or journey',
    category: 'core'
  },
  'activity_completed': {
    actionType: 'activity_completed',
    baseXP: 100,
    description: 'Complete an entire activity',
    category: 'core'
  },
  'challenge_completed': {
    actionType: 'challenge_completed',
    baseXP: 150,
    description: 'Complete a challenge',
    category: 'core'
  },
  'custom_activity_created': {
    actionType: 'custom_activity_created',
    baseXP: 75,
    description: 'Create a custom activity',
    category: 'core'
  },
  
  // Daily Engagement Actions
  'daily_checkin': {
    actionType: 'daily_checkin',
    baseXP: 10,
    description: 'Complete daily check-in',
    category: 'engagement',
    maxDaily: 1
  },
  'profile_updated': {
    actionType: 'profile_updated',
    baseXP: 15,
    description: 'Update profile information',
    category: 'engagement',
    maxDaily: 1
  },
  'app_opened': {
    actionType: 'app_opened',
    baseXP: 5,
    description: 'Open the app',
    category: 'engagement',
    maxDaily: 3
  },
  'time_spent_5min': {
    actionType: 'time_spent_5min',
    baseXP: 8,
    description: 'Spend 5+ minutes in app',
    category: 'engagement',
    maxDaily: 6
  },
  'explore_browsed': {
    actionType: 'explore_browsed',
    baseXP: 5,
    description: 'Browse explore page',
    category: 'engagement',
    maxDaily: 3
  },
  
  // Social & Partnership Actions
  'partner_invited': {
    actionType: 'partner_invited',
    baseXP: 50,
    description: 'Invite an accountability partner',
    category: 'social'
  },
  'partner_accepted': {
    actionType: 'partner_accepted',
    baseXP: 75,
    description: 'Accept partnership invitation',
    category: 'social'
  },
  'message_sent': {
    actionType: 'message_sent',
    baseXP: 5,
    description: 'Send motivational message to partner',
    category: 'social',
    maxDaily: 10
  },
  'group_joined': {
    actionType: 'group_joined',
    baseXP: 30,
    description: 'Join a Telegram group',
    category: 'social'
  },
  'group_milestone_shared': {
    actionType: 'group_milestone_shared',
    baseXP: 20,
    description: 'Share milestone completion in group',
    category: 'social',
    maxDaily: 5
  },
  'group_command_used': {
    actionType: 'group_command_used',
    baseXP: 3,
    description: 'Use group command (/naliscores, /nalirank, etc.)',
    category: 'social',
    maxDaily: 10
  },
  
  // AI & Advanced Features
  'ai_chat_session': {
    actionType: 'ai_chat_session',
    baseXP: 15,
    description: 'Complete AI coaching session',
    category: 'engagement',
    maxDaily: 3
  },
  'ai_activity_generated': {
    actionType: 'ai_activity_generated',
    baseXP: 20,
    description: 'Generate activity with AI',
    category: 'engagement',
    maxDaily: 5
  },
  'sound_settings_configured': {
    actionType: 'sound_settings_configured',
    baseXP: 10,
    description: 'Configure sound settings',
    category: 'engagement',
    maxDaily: 1
  },
  'theme_customized': {
    actionType: 'theme_customized',
    baseXP: 15,
    description: 'Customize wallet theme',
    category: 'engagement',
    maxDaily: 2
  },
  
  // Achievement & Streak Actions
  'achievement_unlocked': {
    actionType: 'achievement_unlocked',
    baseXP: 100,
    description: 'Unlock an achievement',
    category: 'achievement'
  },
  'streak_3_days': {
    actionType: 'streak_3_days',
    baseXP: 30,
    description: 'Maintain 3-day streak',
    category: 'streak'
  },
  'streak_7_days': {
    actionType: 'streak_7_days',
    baseXP: 75,
    description: 'Maintain 7-day streak',
    category: 'streak'
  },
  'streak_14_days': {
    actionType: 'streak_14_days',
    baseXP: 150,
    description: 'Maintain 14-day streak',
    category: 'streak'
  },
  'streak_30_days': {
    actionType: 'streak_30_days',
    baseXP: 300,
    description: 'Maintain 30-day streak',
    category: 'streak'
  },
  'streak_50_days': {
    actionType: 'streak_50_days',
    baseXP: 500,
    description: 'Maintain 50-day streak',
    category: 'streak'
  },
  'streak_100_days': {
    actionType: 'streak_100_days',
    baseXP: 1000,
    description: 'Maintain 100-day streak',
    category: 'streak'
  },
  
  // Leaderboard & Competition
  'leaderboard_viewed': {
    actionType: 'leaderboard_viewed',
    baseXP: 5,
    description: 'Check leaderboard',
    category: 'engagement',
    maxDaily: 3
  },
  'top_10_leaderboard': {
    actionType: 'top_10_leaderboard',
    baseXP: 50,
    description: 'Reach top 10 on leaderboard',
    category: 'achievement'
  },
  'top_5_leaderboard': {
    actionType: 'top_5_leaderboard',
    baseXP: 100,
    description: 'Reach top 5 on leaderboard',
    category: 'achievement'
  },
  'leaderboard_champion': {
    actionType: 'leaderboard_champion',
    baseXP: 200,
    description: 'Reach #1 on leaderboard',
    category: 'achievement'
  },
  
  // Content Creation & Sharing
  'activity_shared': {
    actionType: 'activity_shared',
    baseXP: 25,
    description: 'Share activity with friend',
    category: 'social',
    maxDaily: 3
  },
  'feedback_submitted': {
    actionType: 'feedback_submitted',
    baseXP: 20,
    description: 'Submit app feedback',
    category: 'engagement',
    maxDaily: 1
  },
  'bug_reported': {
    actionType: 'bug_reported',
    baseXP: 30,
    description: 'Report a bug',
    category: 'engagement',
    maxDaily: 3
  },
  'feature_requested': {
    actionType: 'feature_requested',
    baseXP: 25,
    description: 'Request new feature',
    category: 'engagement',
    maxDaily: 2
  },
  
  // Premium & Wallet Actions
  'wallet_connected': {
    actionType: 'wallet_connected',
    baseXP: 50,
    description: 'Connect Solana wallet',
    category: 'premium',
    maxDaily: 1
  },
  'nft_earned': {
    actionType: 'nft_earned',
    baseXP: 200,
    description: 'Earn achievement NFT',
    category: 'premium'
  },
  'premium_feature_used': {
    actionType: 'premium_feature_used',
    baseXP: 15,
    description: 'Use premium feature',
    category: 'premium',
    maxDaily: 5
  },
  
  // Milestone & Goal Bonuses
  'perfect_week': {
    actionType: 'perfect_week',
    baseXP: 150,
    description: 'Complete all weekly goals',
    category: 'achievement'
  },
  'early_bird': {
    actionType: 'early_bird',
    baseXP: 20,
    description: 'Complete daily check-in before 8 AM',
    category: 'engagement',
    maxDaily: 1
  },
  'night_owl': {
    actionType: 'night_owl',
    baseXP: 15,
    description: 'Complete activity after 10 PM',
    category: 'engagement',
    maxDaily: 1
  },
  'weekend_warrior': {
    actionType: 'weekend_warrior',
    baseXP: 25,
    description: 'Complete activity on weekend',
    category: 'engagement',
    maxDaily: 2
  }
};

// XP multipliers for different contexts
export const XP_MULTIPLIERS = {
  'partnership_active': 1.2, // 20% bonus when working with partner
  'streak_bonus': 1.5, // 50% bonus during active streak
  'weekend_bonus': 1.3, // 30% bonus on weekends
  'first_time_bonus': 2.0, // 100% bonus for first time actions
  'group_activity': 1.4, // 40% bonus for group activities
  'ai_generated': 1.1, // 10% bonus for AI-generated activities
  'custom_created': 1.25, // 25% bonus for custom activities
  'premium_user': 1.15 // 15% bonus for premium users
};

// Calculate XP with multipliers
export function calculateXP(
  baseXP: number,
  multipliers: string[] = [],
  isFirstTime: boolean = false
): number {
  let totalXP = baseXP;
  
  // Apply first-time bonus
  if (isFirstTime) {
    totalXP *= XP_MULTIPLIERS.first_time_bonus;
  }
  
  // Apply other multipliers
  multipliers.forEach(multiplier => {
    if (XP_MULTIPLIERS[multiplier as keyof typeof XP_MULTIPLIERS]) {
      totalXP *= XP_MULTIPLIERS[multiplier as keyof typeof XP_MULTIPLIERS];
    }
  });
  
  return Math.round(totalXP);
}

// Get XP action details
export function getXPAction(actionType: string): XPAction | null {
  return XP_ACTIONS[actionType] || null;
}

// Check if user can earn XP for action (daily limits, cooldowns)
export function canEarnXP(
  actionType: string,
  userDailyActions: Record<string, number>,
  lastActionTime?: Date
): boolean {
  const action = getXPAction(actionType);
  if (!action) return false;
  
  // Check daily limit
  if (action.maxDaily && userDailyActions[actionType] >= action.maxDaily) {
    return false;
  }
  
  // Check cooldown
  if (action.cooldown && lastActionTime) {
    const timeSinceLastAction = Date.now() - lastActionTime.getTime();
    const cooldownMs = action.cooldown * 60 * 1000; // Convert minutes to milliseconds
    if (timeSinceLastAction < cooldownMs) {
      return false;
    }
  }
  
  return true;
}

// Get XP categories for filtering
export function getXPCategories(): string[] {
  return [...new Set(Object.values(XP_ACTIONS).map(action => action.category))];
}

// Get actions by category
export function getXPActionsByCategory(category: string): XPAction[] {
  return Object.values(XP_ACTIONS).filter(action => action.category === category);
}

// Generate XP earning opportunities for user
export function getXPOpportunities(
  userDailyActions: Record<string, number>,
  userStreak: number,
  hasPartner: boolean
): XPAction[] {
  const opportunities: XPAction[] = [];
  
  Object.values(XP_ACTIONS).forEach(action => {
    if (canEarnXP(action.actionType, userDailyActions)) {
      opportunities.push(action);
    }
  });
  
  // Sort by XP potential (higher XP first)
  return opportunities.sort((a, b) => b.baseXP - a.baseXP);
}

// Calculate total possible daily XP
export function calculateMaxDailyXP(): number {
  let totalXP = 0;
  
  Object.values(XP_ACTIONS).forEach(action => {
    const dailyLimit = action.maxDaily || 1;
    totalXP += action.baseXP * dailyLimit;
  });
  
  return totalXP;
}

// XP earning tips for users
export const XP_TIPS = [
  "Complete your daily check-in for guaranteed XP every day",
  "Invite accountability partners to boost your XP with social bonuses",
  "Use AI features to generate activities and earn extra XP",
  "Maintain streaks for exponential XP bonuses",
  "Share your achievements in Telegram groups for social XP",
  "Complete activities on weekends for bonus XP",
  "Connect your wallet for premium XP earning opportunities",
  "Browse and explore new activities to earn engagement XP",
  "Chat with the AI coach for learning and growth XP",
  "Create custom activities to earn creation XP",
  "Check leaderboards regularly for competitive XP",
  "Use group commands in Telegram for quick XP boosts"
];