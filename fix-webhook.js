import fetch from 'node-fetch';

async function fixWebhook() {
  const botToken = process.env.TELEGRAM_BOT_TOKEN;
  const currentDomain = "https://70d03a2d-378a-4d08-b7b0-f03bbdcf667f-00-1jodhjtxg6x2f.kirk.replit.dev";
  const webhookUrl = `${currentDomain}/api/telegram/webhook`;
  
  try {
    console.log('Setting webhook to:', webhookUrl);
    const response = await fetch(`https://api.telegram.org/bot${botToken}/setWebhook`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        url: webhookUrl,
        allowed_updates: ['message', 'callback_query']
      })
    });
    
    const result = await response.json();
    console.log('Webhook update result:', result);
    
    // Test webhook info
    const infoResponse = await fetch(`https://api.telegram.org/bot${botToken}/getWebhookInfo`);
    const info = await infoResponse.json();
    console.log('Current webhook info:', info.result);
    
  } catch (error) {
    console.error('Error:', error);
  }
}

fixWebhook();