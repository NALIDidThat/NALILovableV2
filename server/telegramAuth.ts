import crypto from 'crypto';
import { storage } from './storage';

export interface TelegramWebAppData {
  auth_date: number;
  hash: string;
  user: {
    id: number;
    first_name: string;
    last_name?: string;
    username?: string;
    language_code?: string;
    photo_url?: string;
  };
}

export function validateTelegramWebAppData(data: string, botToken: string): TelegramWebAppData | null {
  try {
    const params = new URLSearchParams(data);
    const hash = params.get('hash');
    params.delete('hash');

    // Sort parameters and create data check string
    const sortedParams = Array.from(params.entries())
      .sort(([a], [b]) => a.localeCompare(b))
      .map(([key, value]) => `${key}=${value}`)
      .join('\n');

    // Create secret key
    const secretKey = crypto.createHmac('sha256', 'WebAppData').update(botToken).digest();
    
    // Calculate hash
    const calculatedHash = crypto.createHmac('sha256', secretKey).update(sortedParams).digest('hex');

    if (calculatedHash !== hash) {
      return null;
    }

    // Check if data is not too old (within 24 hours)
    const authDate = parseInt(params.get('auth_date') || '0');
    const currentTime = Math.floor(Date.now() / 1000);
    if (currentTime - authDate > 86400) {
      return null;
    }

    return {
      auth_date: authDate,
      hash: hash!,
      user: JSON.parse(params.get('user') || '{}')
    };
  } catch (error) {
    return null;
  }
}

export async function authenticateUser(telegramData: TelegramWebAppData): Promise<any> {
  const telegramUser = telegramData.user;
  const telegramId = telegramUser.id.toString();
  
  // Check if user exists
  let user = await storage.getUser(telegramId);
  
  if (!user) {
    // Create new user with Telegram data
    const userData = {
      id: telegramId,
      telegramId: telegramId,
      username: telegramUser.username || `user_${telegramId}`,
      fullName: `${telegramUser.first_name} ${telegramUser.last_name || ''}`.trim(),
      firstName: telegramUser.first_name,
      lastName: telegramUser.last_name || null,
      profileImageUrl: telegramUser.photo_url || null,
      userType: 'student' as const, // Default, will be updated during onboarding
      hasCompletedOnboarding: false,
      consentToShare: false,
    };
    
    user = await storage.upsertUser(userData);
  }
  
  return user;
}