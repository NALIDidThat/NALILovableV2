// Unified XP calculation utility for consistent XP display across the app
export interface XPSource {
  milestones?: any[];
  goals?: any[];
  checkins?: any[];
  achievements?: any[];
  userActivity?: any;
  userData?: any;
}

export interface XPBreakdown {
  milestones: number;
  goals: number;
  checkins: number;
  achievements: number;
  stored: number;
  total: number;
}

/**
 * Calculate total XP from all sources with detailed breakdown
 */
export function calculateTotalXP(sources: XPSource): XPBreakdown {
  const breakdown: XPBreakdown = {
    milestones: 0,
    goals: 0,
    checkins: 0,
    achievements: 0,
    stored: 0,
    total: 0
  };

  // XP from completed milestones
  if (sources.userActivity?.milestones) {
    const completedMilestones = sources.userActivity.milestones.filter(
      (milestone: any) => milestone.status === 'completed'
    );
    breakdown.milestones = completedMilestones.reduce(
      (sum: number, milestone: any) => sum + (milestone.xpReward || 0), 
      0
    );
  }

  // XP from completed goals/challenges
  if (sources.goals && Array.isArray(sources.goals)) {
    const completedGoals = sources.goals.filter((goal: any) => goal.status === 'completed');
    breakdown.goals = completedGoals.reduce(
      (sum: number, goal: any) => sum + (goal.totalXP || 0), 
      0
    );
  }

  // XP from daily check-ins
  if (sources.checkins && Array.isArray(sources.checkins)) {
    breakdown.checkins = sources.checkins.reduce(
      (sum: number, checkin: any) => sum + (checkin.xpEarned || 5), 
      0
    );
  }

  // XP from achievements
  if (sources.achievements && Array.isArray(sources.achievements)) {
    const unlockedAchievements = sources.achievements.filter(
      (achievement: any) => achievement.unlocked || achievement.claimed
    );
    breakdown.achievements = unlockedAchievements.reduce(
      (sum: number, achievement: any) => sum + (achievement.xpReward || 0), 
      0
    );
  }

  // Stored XP from user data
  breakdown.stored = sources.userData?.naliXP || 0;

  // Calculate total XP (use maximum between calculated and stored)
  const calculatedTotal = breakdown.milestones + breakdown.goals + breakdown.checkins + breakdown.achievements;
  breakdown.total = Math.max(calculatedTotal, breakdown.stored);

  return breakdown;
}

/**
 * Get level based on total XP
 */
export function getLevel(totalXP: number): number {
  if (totalXP >= 10000) return 10;
  if (totalXP >= 7500) return 9;
  if (totalXP >= 5000) return 8;
  if (totalXP >= 3500) return 7;
  if (totalXP >= 2500) return 6;
  if (totalXP >= 1800) return 5;
  if (totalXP >= 1200) return 4;
  if (totalXP >= 800) return 3;
  if (totalXP >= 400) return 2;
  return 1;
}

/**
 * Get XP needed for next level
 */
export function getXPForNextLevel(currentXP: number): { needed: number; total: number } {
  const levelThresholds = [0, 400, 800, 1200, 1800, 2500, 3500, 5000, 7500, 10000];
  const currentLevel = getLevel(currentXP);
  
  if (currentLevel >= 10) {
    return { needed: 0, total: 10000 };
  }
  
  const nextLevelXP = levelThresholds[currentLevel];
  return {
    needed: nextLevelXP - currentXP,
    total: nextLevelXP
  };
}

/**
 * Get XP progress percentage for current level
 */
export function getLevelProgress(currentXP: number): number {
  const levelThresholds = [0, 400, 800, 1200, 1800, 2500, 3500, 5000, 7500, 10000];
  const currentLevel = getLevel(currentXP);
  
  if (currentLevel >= 10) return 100;
  
  const currentLevelStart = levelThresholds[currentLevel - 1];
  const nextLevelStart = levelThresholds[currentLevel];
  const progressInLevel = currentXP - currentLevelStart;
  const levelRange = nextLevelStart - currentLevelStart;
  
  return Math.round((progressInLevel / levelRange) * 100);
}