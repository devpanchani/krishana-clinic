// ─── WhatsApp Cloud API Service ──────────────────────────────────────────────
// Sends text messages via Meta WhatsApp Cloud API.
// If credentials are not configured, all calls are no-ops (logged to console).
// Set WHATSAPP_ACCESS_TOKEN and WHATSAPP_PHONE_NUMBER_ID in .env to enable.

import axios from 'axios';

// ─── Config ───────────────────────────────────────────────────────────────────
const WA_API_BASE = 'https://graph.facebook.com/v18.0';

function isConfigured(): boolean {
  return !!(
    process.env.WHATSAPP_ACCESS_TOKEN &&
    process.env.WHATSAPP_PHONE_NUMBER_ID
  );
}

// ─── Normalize phone number ───────────────────────────────────────────────────
// WhatsApp requires E.164 format: +91XXXXXXXXXX (no spaces, with country code)
function normalizePhone(phone: string): string {
  const digits = phone.replace(/\D/g, '');
  // If already has country code (starts with 91 and is 12 digits)
  if (digits.length === 12 && digits.startsWith('91')) return `+${digits}`;
  // If 10-digit Indian number, prefix +91
  if (digits.length === 10) return `+91${digits}`;
  return `+${digits}`;
}

// ─── sendTextMessage ──────────────────────────────────────────────────────────
/**
 * Sends a plain text WhatsApp message to the given phone number.
 * Returns true on success, false on failure.
 * Gracefully no-ops if credentials are not set.
 */
export async function sendTextMessage(to: string, text: string): Promise<boolean> {
  if (!isConfigured()) {
    console.log(`[WhatsApp] ⚠️  Credentials not set. Would have sent to ${to}:\n${text}`);
    return false;
  }

  const phone = normalizePhone(to);

  try {
    await axios.post(
      `${WA_API_BASE}/${process.env.WHATSAPP_PHONE_NUMBER_ID}/messages`,
      {
        messaging_product: 'whatsapp',
        recipient_type: 'individual',
        to: phone,
        type: 'text',
        text: { preview_url: false, body: text },
      },
      {
        headers: {
          Authorization: `Bearer ${process.env.WHATSAPP_ACCESS_TOKEN}`,
          'Content-Type': 'application/json',
        },
      }
    );
    console.log(`[WhatsApp] ✅ Message sent to ${phone}`);
    return true;
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : String(err);
    console.error(`[WhatsApp] ❌ Failed to send to ${phone}: ${msg}`);
    return false;
  }
}

// ─── Message Templates ────────────────────────────────────────────────────────
// Pre-built message builders for common notification types.

export function buildBookingConfirmationMsg(params: {
  patientName: string;
  type: 'ONLINE' | 'OFFLINE';
  date: string;
  startTime: string;
  endTime: string;
  tokenNumber?: number | null;
  meetingLink?: string | null;
}): string {
  const { patientName, type, date, startTime, endTime, tokenNumber, meetingLink } = params;

  const dateFormatted = new Date(date + 'T00:00:00').toLocaleDateString('en-IN', {
    weekday: 'long', day: 'numeric', month: 'long', year: 'numeric',
  });

  const lines = [
    `🌿 *Krishna Ayurved & Panchkarma Centre*`,
    ``,
    `✅ *Appointment Confirmed!*`,
    ``,
    `👤 Patient: ${patientName}`,
    `📅 Date: ${dateFormatted}`,
    `⏰ Time: ${startTime} – ${endTime} IST`,
    `📋 Type: ${type === 'ONLINE' ? '💻 Online Consultation' : '🏥 Clinic Visit'}`,
  ];

  if (type === 'OFFLINE' && tokenNumber) {
    lines.push(`🎫 Queue Token: *#${tokenNumber}*`);
    lines.push(`📍 Clinic: Shop No 14, Suketu Chambers, Nikol, Ahmedabad`);
  }

  if (type === 'ONLINE' && meetingLink) {
    lines.push(`🔗 Google Meet: ${meetingLink}`);
  } else if (type === 'ONLINE') {
    lines.push(`🔗 Google Meet link will be shared before your appointment.`);
  }

  lines.push(``);
  lines.push(`_For any changes, WhatsApp us or call +91 98983 44040_`);
  lines.push(`_Reply STOP to unsubscribe from reminders_`);

  return lines.join('\n');
}

export function buildReminderMsg(params: {
  patientName: string;
  type: 'ONLINE' | 'OFFLINE';
  date: string;
  startTime: string;
  meetingLink?: string | null;
  tokenNumber?: number | null;
  hoursAway?: number;
}): string {
  const { patientName, type, date, startTime, meetingLink, tokenNumber, hoursAway } = params;

  const dateFormatted = new Date(date + 'T00:00:00').toLocaleDateString('en-IN', {
    weekday: 'long', day: 'numeric', month: 'long',
  });

  const when = hoursAway === 1
    ? 'in *1 hour*'
    : hoursAway
    ? `in *${hoursAway} hours*`
    : '*tomorrow*';

  const lines = [
    `🌿 *Krishna Ayurved Reminder*`,
    ``,
    `⏰ Your appointment is ${when}!`,
    ``,
    `👤 ${patientName}`,
    `📅 ${dateFormatted} at ${startTime} IST`,
    `📋 ${type === 'ONLINE' ? '💻 Online Consultation' : '🏥 Clinic Visit'}`,
  ];

  if (type === 'OFFLINE' && tokenNumber) {
    lines.push(`🎫 Token: *#${tokenNumber}* — Please arrive 10 mins early`);
    lines.push(`📍 Shop No 14, Suketu Chambers, Nikol, Ahmedabad`);
  }

  if (type === 'ONLINE' && meetingLink) {
    lines.push(`🔗 Join Meet: ${meetingLink}`);
    lines.push(`📱 Please join 2 minutes before the scheduled time`);
  }

  lines.push(``);
  lines.push(`Questions? Call/WhatsApp: +91 98983 44040`);

  return lines.join('\n');
}

export function buildFollowUpMsg(patientName: string): string {
  return [
    `🌿 *Krishna Ayurved & Panchkarma Centre*`,
    ``,
    `Namaste ${patientName}! 🙏`,
    ``,
    `It's been 30 days since your last consultation with Dr. Bharatiben Patel. How are you feeling?`,
    ``,
    `If you'd like a follow-up consultation or have any concerns, we're here to help.`,
    ``,
    `📅 *Book a Follow-up:* ${process.env.FRONTEND_URL || 'http://localhost:3000'}/book`,
    `📞 Call/WhatsApp: +91 98983 44040`,
    ``,
    `_Stay healthy, stay Ayurvedic!_ 🌱`,
  ].join('\n');
}

export function buildReorderMsg(patientName: string, productName: string): string {
  return [
    `🌿 *Krishna Ayurved & Panchkarma Centre*`,
    ``,
    `Namaste ${patientName}! 🙏`,
    ``,
    `It looks like your *${productName}* is almost finished (25 days since delivery).`,
    ``,
    `Don't break your Ayurvedic routine — reorder now for continued wellness!`,
    ``,
    `🛒 *Shop Now:* ${process.env.FRONTEND_URL || 'http://localhost:3000'}/products`,
    ``,
    `_As per Dr. Bharatiben's advice, consistency is key to lasting results._ 🌱`,
  ].join('\n');
}
