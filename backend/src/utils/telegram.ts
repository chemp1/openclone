import TelegramBot from 'node-telegram-bot-api';

const BOT_TOKEN = process.env.TELEGRAM_BOT_TOKEN || '';

let bot: TelegramBot | null = null;

if (BOT_TOKEN) {
  try {
    bot = new TelegramBot(BOT_TOKEN, { polling: false });
  } catch (err) {
    console.error('Failed to initialize Telegram bot:', err);
  }
}

export async function sendTelegramMessage(chatId: string, message: string): Promise<boolean> {
  if (!bot || !chatId) {
    console.log('Telegram bot not configured or no chat ID');
    return false;
  }

  try {
    await bot.sendMessage(chatId, message, { parse_mode: 'Markdown' });
    return true;
  } catch (err) {
    console.error('Failed to send Telegram message:', err);
    return false;
  }
}

export async function sendSpendingAlert(
  chatId: string,
  spent: number,
  limit: number,
  percentage: number
): Promise<boolean> {
  const message = `
🚨 *Spending Alert*

You've used *${percentage}%* of your spending limit.

📊 Spent: $${(spent / 100).toFixed(2)}
🎯 Limit: $${(limit / 100).toFixed(2)}
💰 Remaining: $${((limit - spent) / 100).toFixed(2)}

Visit [dashboard](https://open.hegai.net) to monitor your usage.
  `.trim();

  return sendTelegramMessage(chatId, message);
}

export async function sendDailySummary(
  chatId: string,
  data: {
    requests: number;
    tokens: number;
    cost: number;
    balance: number;
  }
): Promise<boolean> {
  const message = `
📈 *Daily Usage Summary*

🔢 Requests: ${data.requests}
🎯 Tokens: ${data.tokens.toLocaleString()}
💵 Cost: $${(data.cost / 100).toFixed(2)}
💰 Balance: $${(data.balance / 100).toFixed(2)}

[View Details](https://open.hegai.net)
  `.trim();

  return sendTelegramMessage(chatId, message);
}
