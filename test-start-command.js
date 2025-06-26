import fetch from 'node-fetch';

async function testStartCommand() {
  const webhookUrl = 'https://70d03a2d-378a-4d08-b7b0-f03bbdcf667f-00-1jodhjtxg6x2f.kirk.replit.dev/api/telegram/webhook';
  
  console.log('Testing complete /start command flow...\n');

  // Test 1: Initial /start command
  const startUpdate = {
    update_id: 1001,
    message: {
      message_id: 1001,
      from: {
        id: 999999999,
        first_name: "TestUser",
        username: "testuser"
      },
      chat: {
        id: 999999999,
        type: "private"
      },
      text: "/start",
      date: Math.floor(Date.now() / 1000)
    }
  };

  try {
    console.log('1. Testing /start command...');
    const response1 = await fetch(webhookUrl, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(startUpdate)
    });
    
    console.log('   Status:', response1.status);
    console.log('   Response:', await response1.text());

    // Test 2: Walkthrough step 2 callback
    const step2Update = {
      update_id: 1002,
      callback_query: {
        id: "test_callback_2",
        from: {
          id: 999999999,
          first_name: "TestUser",
          username: "testuser"
        },
        message: {
          message_id: 1001,
          from: { id: 7730942618, is_bot: true, first_name: "NALI DApp/AI", username: "NALIDotFun_AI_Bot" },
          chat: { id: 999999999, type: "private" },
          date: Math.floor(Date.now() / 1000),
          text: "Step 1 message"
        },
        data: "walkthrough_step2"
      }
    };

    console.log('\n2. Testing step 2 callback...');
    const response2 = await fetch(webhookUrl, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(step2Update)
    });
    
    console.log('   Status:', response2.status);
    console.log('   Response:', await response2.text());

    // Test 3: Walkthrough step 3 callback
    const step3Update = {
      update_id: 1003,
      callback_query: {
        id: "test_callback_3",
        from: {
          id: 999999999,
          first_name: "TestUser",
          username: "testuser"
        },
        message: {
          message_id: 1002,
          from: { id: 7730942618, is_bot: true, first_name: "NALI DApp/AI", username: "NALIDotFun_AI_Bot" },
          chat: { id: 999999999, type: "private" },
          date: Math.floor(Date.now() / 1000),
          text: "Step 2 message"
        },
        data: "walkthrough_step3"
      }
    };

    console.log('\n3. Testing step 3 callback...');
    const response3 = await fetch(webhookUrl, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(step3Update)
    });
    
    console.log('   Status:', response3.status);
    console.log('   Response:', await response3.text());

    console.log('\nTest completed. Check console logs for any errors.');
    
  } catch (error) {
    console.error('Test error:', error);
  }
}

testStartCommand();