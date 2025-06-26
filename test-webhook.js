const fetch = require('node-fetch');

async function testWebhook() {
  const webhookUrl = 'https://70d03a2d-378a-4d08-b7b0-f03bbdcf667f-00-1jodhjtxg6x2f.kirk.replit.dev/api/telegram/webhook';
  
  const testUpdate = {
    update_id: 999999999,
    message: {
      message_id: 9999,
      from: {
        id: 1248154114,
        first_name: "TestUser",
        username: "testuser"
      },
      chat: {
        id: 1248154114,
        type: "private"
      },
      text: "/start",
      date: Math.floor(Date.now() / 1000)
    }
  };

  try {
    console.log('Testing /start command webhook...');
    const response = await fetch(webhookUrl, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(testUpdate)
    });

    const result = await response.text();
    console.log('Response status:', response.status);
    console.log('Response body:', result);
    
    if (response.ok) {
      console.log('✅ Webhook test successful');
    } else {
      console.log('❌ Webhook test failed');
    }
  } catch (error) {
    console.error('Error testing webhook:', error);
  }
}

testWebhook();