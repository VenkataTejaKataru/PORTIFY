const nodemailer = require('nodemailer');
const env = require('../config/env');

let transporter = null;

if (env.isSmtpConfigured) {
  transporter = nodemailer.createTransport({
    host: env.SMTP_HOST,
    port: env.SMTP_PORT,
    secure: env.SMTP_PORT === 465,
    auth: {
      user: env.SMTP_USER,
      pass: env.SMTP_PASS,
    },
  });
}

async function sendEmail({ to, subject, html, text }) {
  if (!transporter) {
    console.info(`[PORTIFY Email - SMTP not configured] To: ${to} | Subject: ${subject}`);
    return { delivered: false, reason: 'smtp_not_configured' };
  }

  await transporter.sendMail({
    from: env.SMTP_FROM,
    to,
    subject,
    html,
    text,
  });

  return { delivered: true };
}

async function sendVerificationEmail(user, rawToken) {
  const verifyUrl = `${env.PUBLIC_APP_URL}/verify-email?token=${encodeURIComponent(rawToken)}`;
  const html = `
    <div style="font-family:Inter,Arial,sans-serif;background:#080B14;color:#F8FAFC;padding:32px;border-radius:16px">
      <h2 style="color:#C084FC;margin:0 0 12px">Welcome to PORTIFY</h2>
      <p>Hi ${user.fullName}, please verify your email address to activate all publishing features.</p>
      <a href="${verifyUrl}" style="display:inline-block;margin:20px 0;padding:12px 24px;background:linear-gradient(135deg,#8B5CF6,#06B6D4);color:#fff;text-decoration:none;border-radius:10px;font-weight:600">Verify Email</a>
      <p style="color:#94A3B8;font-size:12px">This link expires in 24 hours. If you did not create this account, you can safely ignore this email.</p>
    </div>
  `;
  return sendEmail({ to: user.email, subject: 'Verify your PORTIFY account', html, text: `Verify your account: ${verifyUrl}` });
}

async function sendPasswordResetEmail(user, rawToken) {
  const resetUrl = `${env.PUBLIC_APP_URL}/reset-password?token=${encodeURIComponent(rawToken)}`;
  const html = `
    <div style="font-family:Inter,Arial,sans-serif;background:#080B14;color:#F8FAFC;padding:32px;border-radius:16px">
      <h2 style="color:#C084FC;margin:0 0 12px">Reset your password</h2>
      <p>Hi ${user.fullName}, we received a request to reset your PORTIFY password.</p>
      <a href="${resetUrl}" style="display:inline-block;margin:20px 0;padding:12px 24px;background:linear-gradient(135deg,#8B5CF6,#06B6D4);color:#fff;text-decoration:none;border-radius:10px;font-weight:600">Reset Password</a>
      <p style="color:#94A3B8;font-size:12px">This link expires in 1 hour. If you did not request this, no action is needed.</p>
    </div>
  `;
  return sendEmail({ to: user.email, subject: 'Reset your PORTIFY password', html, text: `Reset your password: ${resetUrl}` });
}

module.exports = { sendEmail, sendVerificationEmail, sendPasswordResetEmail };
