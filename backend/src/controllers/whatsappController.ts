// ─── WhatsApp Cloud API Webhook Controller ────────────────────────────────────
// GET  /api/whatsapp/webhook → Verification handshake for Meta
// POST /api/whatsapp/webhook → Incoming message handler with routing

import { Request, Response } from 'express';
import { sendTextMessage, sendButtonMessage } from '../services/whatsappService';

// ─── Clinic URLs ──────────────────────────────────────────────────────────────
const BASE_URL = process.env.FRONTEND_URL || 'https://krishnaayurved.in';

// ─── Message Templates ────────────────────────────────────────────────────────
const WELCOME_MENU = `🌿 *Krishna Ayurved & Panchkarma Centre*
_Rooted in Tradition, Guided by Science_

Namaste! 🙏 Welcome. How can we help you today?

Reply with a number:
*1* → 📅 Book a Consultation
*2* → 🛒 Shop Ayurvedic Products
*3* → 📦 Track My Orders
*4* → 📞 Contact Us`;

const BOOK_MSG = `📅 *Book a Consultation*

You can book your slot with Dr. Bharatiben Patel here:
👉 ${BASE_URL}/book

⏰ Clinic Hours:
Mon–Sat: 10AM–1PM & 4PM–7PM
Sunday: Closed 🙏`;

const SHOP_MSG = `🛒 *Shop Ayurvedic Products*

Explore our range of authentic Ayurvedic medicines and wellness products:
👉 ${BASE_URL}/products

All products are personally curated by Dr. Bharatiben Patel. 🌱`;

const ORDERS_MSG = `📦 *My Orders*

View your order history and track delivery status:
👉 ${BASE_URL}/profile

You'll need to log in with your registered phone/email. 🔐`;

const CONTACT_MSG = `📞 *Contact Krishna Ayurved*

📍 Shop No 14, Suketu Chambers, Nikol, Ahmedabad, Gujarat 380049

⏰ Mon–Sat: 10AM–1PM & 4PM–7PM

📱 WhatsApp/Call: *+91 98983 44040*
🌐 Website: ${BASE_URL}

We'd love to hear from you! 🙏`;

const HELP_MSG = `🙏 I didn't quite understand that.

Please reply with one of these:
*1* → 📅 Book Consultation
*2* → 🛒 Shop Products
*3* → 📦 My Orders
*4* → 📞 Contact Us

Or call us at: *+91 98983 44040*`;

// ─── GET: Webhook Verification ────────────────────────────────────────────────
/**
 * Meta calls this when you first configure your webhook URL.
 * Verifies the token matches WHATSAPP_WEBHOOK_VERIFY_TOKEN in .env.
 */
export const verifyWebhook = (req: Request, res: Response) => {
  const mode      = req.query['hub.mode'];
  const token     = req.query['hub.verify_token'];
  const challenge = req.query['hub.challenge'];

  const verifyToken = process.env.WHATSAPP_WEBHOOK_VERIFY_TOKEN || 'krishna_ayurved_webhook_2024';

  if (mode === 'subscribe' && token === verifyToken) {
    console.log('[WhatsApp Webhook] ✅ Webhook verified by Meta');
    res.status(200).send(challenge);
  } else {
    console.warn('[WhatsApp Webhook] ❌ Verification failed — token mismatch');
    res.status(403).json({ error: 'Forbidden: Verify token mismatch' });
  }
};

// ─── POST: Incoming Message Handler ──────────────────────────────────────────
/**
 * Receives all incoming WhatsApp messages from patients.
 * Routes them based on message text.
 */
export const handleWebhookMessage = async (req: Request, res: Response) => {
  // Always respond 200 immediately so Meta doesn't retry
  res.status(200).json({ status: 'ok' });

  try {
    const body = req.body;

    // Validate it's a WhatsApp message event
    if (body.object !== 'whatsapp_business_account') return;

    const entry   = body.entry?.[0];
    const changes = entry?.changes?.[0];
    const value   = changes?.value;

    // Ignore status updates (delivered, read, etc.)
    if (!value?.messages || value.messages.length === 0) return;

    const message = value.messages[0];
    const from    = message.from; // sender's phone number (E.164)

    // Extract text — handle both text and interactive button replies
    let text = '';
    if (message.type === 'text') {
      text = message.text?.body?.trim() || '';
    } else if (message.type === 'interactive') {
      text = message.interactive?.button_reply?.id || message.interactive?.list_reply?.id || '';
    }

    if (!text || !from) return;

    const normalized = text.toLowerCase().replace(/[^a-z0-9]/g, '');

    console.log(`[WhatsApp Webhook] 📩 Message from ${from}: "${text}"`);

    // ── Message Routing ──────────────────────────────────────────────────────
    if (['hi', 'hello', 'namaste', 'hey', 'start', '0', 'menu', 'help'].includes(normalized)) {
      await sendTextMessage(from, WELCOME_MENU);

    } else if (normalized === '1' || normalized.includes('book') || normalized.includes('appointment') || normalized.includes('consult')) {
      await sendTextMessage(from, BOOK_MSG);

    } else if (normalized === '2' || normalized.includes('shop') || normalized.includes('product') || normalized.includes('medicine') || normalized.includes('buy')) {
      await sendTextMessage(from, SHOP_MSG);

    } else if (normalized === '3' || normalized.includes('order') || normalized.includes('track') || normalized.includes('delivery')) {
      await sendTextMessage(from, ORDERS_MSG);

    } else if (normalized === '4' || normalized.includes('contact') || normalized.includes('address') || normalized.includes('location')) {
      await sendTextMessage(from, CONTACT_MSG);

    } else {
      // Fallback: send help menu
      await sendTextMessage(from, HELP_MSG);
    }

  } catch (err) {
    console.error('[WhatsApp Webhook] ❌ Error processing message:', err);
  }
};
