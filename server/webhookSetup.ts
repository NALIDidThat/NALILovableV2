import { telegramBot } from './telegramBot';

export async function setupTelegramWebhook() {
  try {
    // Get the current domain from environment or construct it
    const domain = process.env.REPLIT_DOMAINS?.split(',')[0] || 'localhost:5000';
    const protocol = domain.includes('localhost') ? 'http' : 'https';
    const webhookUrl = `${protocol}://${domain}/api/telegram/webhook`;
    
    console.log(`Setting up Telegram webhook: ${webhookUrl}`);
    
    const result = await telegramBot.setWebhook(webhookUrl);
    
    if (result.ok) {
      console.log('Telegram webhook set successfully');
    } else {
      console.error('Failed to set Telegram webhook:', result);
    }
    
    return result;
  } catch (error) {
    console.error('Error setting up Telegram webhook:', error);
    return { ok: false, error: error instanceof Error ? error.message : 'Unknown error' };
  }
}