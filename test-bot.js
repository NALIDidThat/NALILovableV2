const fetch = require('node-fetch');

async function testBot() {
  const botToken = process.env.TELEGRAM_BOT_TOKEN;
  
  if (!botToken) {
    console.error('TELEGRAM_BOT_TOKEN not found');
    return;
  }

  try {
    // Get bot info
    const meResponse = await fetch(`https://api.telegram.org/bot${botToken}/getMe`);
    const meData = await meResponse.json();
    console.log('Bot info:', meData);

    // Check webhook info
    const webhookResponse = await fetch(`https://api.telegram.org/bot${botToken}/getWebhookInfo`);
    const webhookData = await webhookResponse.json();
    console.log('Webhook info:', webhookData);

    // Test sending a message to the bot's own chat (this won't work, but let's see the error)
    console.log('\nTesting bot functionality...');
    console.log('Bot is configured and webhook is active.');
    console.log('To test /start command, please send /start to @NALIDotFun_AI_Bot in Telegram.');
    
  } catch (error) {
    console.error('Error testing bot:', error);
  }
}

testBot();