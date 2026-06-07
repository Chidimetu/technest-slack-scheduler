require('dotenv').config();
const { WebClient } = require('@slack/web-api');
const cron = require('node-cron');

const token = process.env.SLACK_BOT_TOKEN;
const channelId = 'D0B8U7WA422'; // TechNest DM channel
const message = process.env.SLACK_MESSAGE || 'Hello! Hope you have a great week ahead 👋';
const hour = parseInt(process.env.SEND_HOUR ?? '9', 10);
const minute = parseInt(process.env.SEND_MINUTE ?? '0', 10);

if (!token || token === 'xoxb-your-token-here') {
  console.error('Error: SLACK_BOT_TOKEN is not set. Please fill in your .env file.');
  process.exit(1);
}

const client = new WebClient(token);

async function sendMessage() {
  try {
    const result = await client.chat.postMessage({
      channel: channelId,
      text: message,
    });
    console.log(`[${new Date().toISOString()}] Message sent successfully! (ts: ${result.ts})`);
  } catch (error) {
    console.error(`[${new Date().toISOString()}] Failed to send message:`, error.message);
    if (error.data) {
      console.error('Slack error code:', error.data.error);
    }
  }
}

// Schedule: every Monday at the configured time (cron: minute hour * * 1)
const cronExpression = `${minute} ${hour} * * 1`;
console.log(`Scheduler started. Will send every Monday at ${String(hour).padStart(2,'0')}:${String(minute).padStart(2,'0')} local time.`);
console.log(`Message: "${message}"`);

cron.schedule(cronExpression, () => {
  console.log(`[${new Date().toISOString()}] Triggering scheduled Monday message...`);
  sendMessage();
});
