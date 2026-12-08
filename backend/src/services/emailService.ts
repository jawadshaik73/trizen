import nodemailer from 'nodemailer';
import { env } from '../config/env';
import { NotificationLog, NotificationType } from '../models/NotificationLog';

interface SendNotificationInput {
  userId: string;
  recipientEmail: string;
  recipientName: string;
  type: NotificationType;
  subject: string;
  headline: string;
  bodyText: string;
  remarks?: string;
}

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function stripHeaderControls(value: string): string {
  return value.replace(/[\r\n\0]/g, ' ').trim();
}

function createTransporter() {
  if (!env.smtp.host || !env.smtp.user || !env.smtp.pass) {
    return null;
  }
  return nodemailer.createTransport({
    host: env.smtp.host,
    port: env.smtp.port,
    secure: env.smtp.secure,
    auth: {
      user: env.smtp.user,
      pass: env.smtp.pass,
    },
  });
}

function renderEmailHtml(input: SendNotificationInput): string {
  const safeHeadline = escapeHtml(input.headline);
  const safeName = escapeHtml(input.recipientName);
  const safeBody = escapeHtml(input.bodyText);
  const safeRemarks = input.remarks ? escapeHtml(input.remarks) : '';

  const remarksBlock = safeRemarks
    ? `<div style="margin-top:16px;padding:14px 16px;background:#FBECE7;border:1px solid #E5B4A5;border-radius:12px;color:#7C2D12;">
        <strong>Reviewer Remarks:</strong><br/>${safeRemarks}
       </div>`
    : '';

  return `
    <div style="font-family:'Segoe UI',Arial,sans-serif;background:#FAF8F5;padding:32px;color:#1C1917;">
      <div style="max-width:560px;margin:0 auto;background:#FFFFFF;border:1px solid #E4DDD2;border-radius:18px;padding:28px;">
        <div style="font-size:13px;font-weight:700;color:#165B4A;letter-spacing:0.06em;text-transform:uppercase;">
          CraftBridge Onboarding Portal
        </div>
        <h2 style="margin:12px 0 8px;font-size:22px;color:#1C1917;">${safeHeadline}</h2>
        <p style="margin:0 0 12px;line-height:1.6;color:#44403C;">Hi ${safeName},</p>
        <p style="margin:0;line-height:1.6;color:#44403C;">${safeBody}</p>
        ${remarksBlock}
        <p style="margin-top:24px;font-size:12px;color:#78716C;">
          This automated message was sent by CraftBridge Service Provider Verification Ops.
        </p>
      </div>
    </div>
  `;
}

export async function dispatchNotification(input: SendNotificationInput): Promise<void> {
  const cleanRecipient = stripHeaderControls(input.recipientEmail);
  const cleanSubject = stripHeaderControls(input.subject);
  const transporter = createTransporter();
  let deliveryChannel: 'smtp' | 'in_app_fallback' = 'in_app_fallback';
  let deliveryStatus: 'sent' | 'logged' | 'failed' = 'logged';

  if (transporter) {
    try {
      await transporter.sendMail({
        from: env.smtp.from,
        to: cleanRecipient,
        subject: cleanSubject,
        text: `${input.headline}\n\nHi ${input.recipientName},\n\n${input.bodyText}${
          input.remarks ? `\n\nReviewer Remarks: ${input.remarks}` : ''
        }`,
        html: renderEmailHtml(input),
      });
      deliveryChannel = 'smtp';
      deliveryStatus = 'sent';
    } catch (error) {
      deliveryChannel = 'smtp';
      deliveryStatus = 'failed';
      if (!env.isTest) {
        console.warn('[EmailService] SMTP send failed, logged in-app fallback:', (error as Error).message);
      }
    }
  } else if (!env.isTest) {
    console.log(`[NotificationLog] (${input.type}) -> ${cleanRecipient}: ${cleanSubject}`);
  }

  await NotificationLog.create({
    userId: input.userId,
    recipientEmail: cleanRecipient,
    type: input.type,
    subject: cleanSubject,
    bodyPreview: input.remarks ? `${input.bodyText} | Remarks: ${input.remarks}` : input.bodyText,
    deliveryChannel,
    deliveryStatus,
    isRead: false,
  });
}
