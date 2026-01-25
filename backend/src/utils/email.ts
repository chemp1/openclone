import nodemailer from 'nodemailer';

const SMTP_HOST = process.env.SMTP_HOST || '';
const SMTP_PORT = parseInt(process.env.SMTP_PORT || '587');
const SMTP_USER = process.env.SMTP_USER || '';
const SMTP_PASS = process.env.SMTP_PASS || '';
const SMTP_FROM = process.env.SMTP_FROM || 'noreply@open.hegai.net';

let transporter: nodemailer.Transporter | null = null;

if (SMTP_USER && SMTP_PASS) {
  transporter = nodemailer.createTransporter({
    host: SMTP_HOST,
    port: SMTP_PORT,
    secure: SMTP_PORT === 465,
    auth: {
      user: SMTP_USER,
      pass: SMTP_PASS,
    },
  });
} else {
  console.log('Email not configured - SMTP credentials missing');
}

export async function sendEmail(
  to: string,
  subject: string,
  html: string
): Promise<boolean> {
  if (!transporter) {
    console.log('Email transporter not configured');
    return false;
  }

  try {
    await transporter.sendMail({
      from: SMTP_FROM,
      to,
      subject,
      html,
    });
    return true;
  } catch (err) {
    console.error('Failed to send email:', err);
    return false;
  }
}

export async function sendSpendingAlertEmail(
  to: string,
  spent: number,
  limit: number,
  percentage: number
): Promise<boolean> {
  const html = `
<!DOCTYPE html>
<html>
<head>
  <style>
    body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
    .container { max-width: 600px; margin: 0 auto; padding: 20px; }
    .alert { background: #fff3cd; border-left: 4px solid #ffc107; padding: 15px; margin: 20px 0; }
    .stats { background: #f8f9fa; padding: 15px; border-radius: 5px; margin: 20px 0; }
    .button { display: inline-block; padding: 10px 20px; background: #4f46e5; color: white; text-decoration: none; border-radius: 5px; margin: 10px 0; }
  </style>
</head>
<body>
  <div class="container">
    <h2>🚨 Spending Alert</h2>
    <div class="alert">
      <strong>You've used ${percentage}% of your spending limit</strong>
    </div>
    <div class="stats">
      <p><strong>Spent:</strong> $${(spent / 100).toFixed(2)}</p>
      <p><strong>Limit:</strong> $${(limit / 100).toFixed(2)}</p>
      <p><strong>Remaining:</strong> $${((limit - spent) / 100).toFixed(2)}</p>
    </div>
    <a href="https://open.hegai.net" class="button">View Dashboard</a>
    <p style="color: #666; font-size: 12px; margin-top: 20px;">
      This is an automated alert from Open Hegai AI Router.
    </p>
  </div>
</body>
</html>
  `;

  return sendEmail(to, '🚨 Spending Alert - Open Hegai', html);
}

export async function sendDailySummaryEmail(
  to: string,
  data: {
    requests: number;
    tokens: number;
    cost: number;
    balance: number;
  }
): Promise<boolean> {
  const html = `
<!DOCTYPE html>
<html>
<head>
  <style>
    body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
    .container { max-width: 600px; margin: 0 auto; padding: 20px; }
    .header { background: #4f46e5; color: white; padding: 20px; text-align: center; border-radius: 5px; }
    .stats { background: #f8f9fa; padding: 20px; border-radius: 5px; margin: 20px 0; }
    .stat-row { display: flex; justify-content: space-between; padding: 10px 0; border-bottom: 1px solid #ddd; }
    .button { display: inline-block; padding: 10px 20px; background: #4f46e5; color: white; text-decoration: none; border-radius: 5px; margin: 10px 0; }
  </style>
</head>
<body>
  <div class="container">
    <div class="header">
      <h2>📈 Daily Usage Summary</h2>
    </div>
    <div class="stats">
      <div class="stat-row">
        <span><strong>Requests:</strong></span>
        <span>${data.requests}</span>
      </div>
      <div class="stat-row">
        <span><strong>Tokens:</strong></span>
        <span>${data.tokens.toLocaleString()}</span>
      </div>
      <div class="stat-row">
        <span><strong>Cost:</strong></span>
        <span>$${(data.cost / 100).toFixed(2)}</span>
      </div>
      <div class="stat-row">
        <span><strong>Balance:</strong></span>
        <span>$${(data.balance / 100).toFixed(2)}</span>
      </div>
    </div>
    <a href="https://open.hegai.net" class="button">View Full Dashboard</a>
    <p style="color: #666; font-size: 12px; margin-top: 20px;">
      This is your automated daily summary from Open Hegai AI Router.
    </p>
  </div>
</body>
</html>
  `;

  return sendEmail(to, '📈 Daily Usage Summary - Open Hegai', html);
}
