// ─── Reminder Service — Cron Jobs ────────────────────────────────────────────
// Automated WhatsApp reminders and re-order nudges.
//
// Cron Job 1: 1-hour-before appointment reminder   (runs every hour: 0 * * * *)
// Cron Job 2: Day-before appointment reminder       (runs daily 8AM: 0 8 * * *)
// Cron Job 3: 30-day post-consultation follow-up   (runs daily 10AM: 0 10 * * *)
// Cron Job 4: 25-days-after-delivery reorder nudge (runs daily 9AM: 0 9 * * *)

import cron from 'node-cron';
import { prisma } from '../lib/prisma';
import {
  sendTextMessage,
  buildReminderMsg,
  buildFollowUpMsg,
  buildReorderMsg,
} from './whatsappService';

// ─── Helpers ──────────────────────────────────────────────────────────────────

/**
 * Converts a date + HH:MM time string into a JS Date (UTC-aware).
 * The stored date is UTC midnight; the startTime is in IST (UTC+5:30).
 */
function appointmentDateTime(date: Date, startTime: string): Date {
  const [h, m] = startTime.split(':').map(Number);
  // date is already midnight UTC of that day.
  // startTime is IST → subtract 5h30m (330 min) to convert to UTC
  const d = new Date(date);
  d.setUTCHours(h - 5, m - 30, 0, 0);
  return d;
}

// ─── Cron Job 1: 1-Hour-Before Reminder ──────────────────────────────────────
/**
 * Runs every hour at :00. Finds all appointments starting in 55–65 minutes
 * (±5 min window around the hour mark to avoid edge cases).
 */
export function startOneHourReminderCron() {
  cron.schedule('0 * * * *', async () => {
    console.log('[Cron] 🕐 Running 1-hour appointment reminder...');
    try {
      const now = new Date();
      const windowStart = new Date(now.getTime() + 55 * 60 * 1000);  // 55 min from now
      const windowEnd   = new Date(now.getTime() + 65 * 60 * 1000);  // 65 min from now

      // Fetch all CONFIRMED/PENDING appointments with patient + doctor info
      const appointments = await prisma.appointment.findMany({
        where: {
          status: { in: ['PENDING', 'CONFIRMED'] },
          date: {
            gte: new Date(new Date().toISOString().split('T')[0] + 'T00:00:00.000Z'),
            lte: new Date(new Date().toISOString().split('T')[0] + 'T23:59:59.999Z'),
          },
        },
        include: {
          patient: { select: { name: true, phone: true } },
        },
      });

      let sent = 0;
      for (const appt of appointments) {
        const apptTime = appointmentDateTime(appt.date, appt.startTime);
        if (apptTime >= windowStart && apptTime <= windowEnd) {
          if (!appt.patient.phone) continue;
          const msg = buildReminderMsg({
            patientName: appt.patient.name ?? 'Patient',
            type:        appt.type as 'ONLINE' | 'OFFLINE',
            date:        appt.date.toISOString().split('T')[0],
            startTime:   appt.startTime,
            meetingLink: appt.meetingLink,
            tokenNumber: appt.tokenNumber,
            hoursAway:   1,
          });
          const ok = await sendTextMessage(appt.patient.phone, msg);
          if (ok) sent++;
        }
      }
      console.log(`[Cron] 1-hour reminder: sent ${sent} messages`);
    } catch (err) {
      console.error('[Cron] 1-hour reminder error:', err);
    }
  });
  console.log('[Cron] ✅ 1-hour appointment reminder scheduled (0 * * * *)');
}

// ─── Cron Job 2: Day-Before Reminder ─────────────────────────────────────────
/**
 * Runs daily at 8:00 AM. Finds all appointments scheduled for tomorrow.
 */
export function startDayBeforeReminderCron() {
  cron.schedule('0 8 * * *', async () => {
    console.log('[Cron] 📅 Running day-before appointment reminder...');
    try {
      const tomorrow = new Date();
      tomorrow.setUTCDate(tomorrow.getUTCDate() + 1);
      const tomorrowStr = tomorrow.toISOString().split('T')[0];

      const appointments = await prisma.appointment.findMany({
        where: {
          status: { in: ['PENDING', 'CONFIRMED'] },
          date: {
            gte: new Date(`${tomorrowStr}T00:00:00.000Z`),
            lt:  new Date(`${tomorrowStr}T23:59:59.999Z`),
          },
        },
        include: {
          patient: { select: { name: true, phone: true } },
        },
      });

      let sent = 0;
      for (const appt of appointments) {
        if (!appt.patient.phone) continue;
        const msg = buildReminderMsg({
          patientName: appt.patient.name ?? 'Patient',
          type:        appt.type as 'ONLINE' | 'OFFLINE',
          date:        tomorrowStr,
          startTime:   appt.startTime,
          meetingLink: appt.meetingLink,
          tokenNumber: appt.tokenNumber,
        });
        const ok = await sendTextMessage(appt.patient.phone, msg);
        if (ok) sent++;
      }
      console.log(`[Cron] Day-before reminder: sent ${sent} messages`);
    } catch (err) {
      console.error('[Cron] Day-before reminder error:', err);
    }
  });
  console.log('[Cron] ✅ Day-before reminder scheduled (0 8 * * *)');
}

// ─── Cron Job 3: 30-Day Post-Consultation Follow-Up ─────────────────────────
/**
 * Runs daily at 10:00 AM. Finds completed consultations from exactly 30 days ago
 * and sends a follow-up nudge to the patient.
 */
export function startFollowUpReminderCron() {
  cron.schedule('0 10 * * *', async () => {
    console.log('[Cron] 🌿 Running 30-day follow-up reminder...');
    try {
      const thirtyDaysAgo = new Date();
      thirtyDaysAgo.setUTCDate(thirtyDaysAgo.getUTCDate() - 30);
      const targetDateStr = thirtyDaysAgo.toISOString().split('T')[0];

      const completedAppointments = await prisma.appointment.findMany({
        where: {
          status: 'COMPLETED',
          date: {
            gte: new Date(`${targetDateStr}T00:00:00.000Z`),
            lt:  new Date(`${targetDateStr}T23:59:59.999Z`),
          },
        },
        include: {
          patient: { select: { name: true, phone: true } },
        },
      });

      let sent = 0;
      for (const appt of completedAppointments) {
        if (!appt.patient.phone) continue;
        const msg = buildFollowUpMsg(appt.patient.name ?? 'Patient');
        const ok = await sendTextMessage(appt.patient.phone, msg);
        if (ok) sent++;
      }
      console.log(`[Cron] 30-day follow-up: sent ${sent} messages`);
    } catch (err) {
      console.error('[Cron] 30-day follow-up error:', err);
    }
  });
  console.log('[Cron] ✅ 30-day follow-up scheduled (0 10 * * *)');
}

// ─── Cron Job 4: 25-Day Re-order Nudge ───────────────────────────────────────
/**
 * Runs daily at 9:00 AM. Finds all orders delivered exactly 25 days ago
 * and sends a medicine reorder nudge to the patient.
 */
export function startReorderNudgeCron() {
  cron.schedule('0 9 * * *', async () => {
    console.log('[Cron] 🛒 Running medicine re-order nudge...');
    try {
      const twentyFiveDaysAgo = new Date();
      twentyFiveDaysAgo.setUTCDate(twentyFiveDaysAgo.getUTCDate() - 25);
      const targetDateStr = twentyFiveDaysAgo.toISOString().split('T')[0];

      // Find DELIVERED orders from 25 days ago
      const orders = await prisma.order.findMany({
        where: {
          status: 'DELIVERED',
          updatedAt: {
            gte: new Date(`${targetDateStr}T00:00:00.000Z`),
            lt:  new Date(`${targetDateStr}T23:59:59.999Z`),
          },
        },
        include: {
          user: { select: { name: true, phone: true } },
          items: {
            take: 1,
            include: {
              product: { select: { name: true } },
            },
          },
        },
      });

      let sent = 0;
      for (const order of orders) {
        if (!order.user.phone) continue;
        const productName = order.items[0]?.product?.name ?? 'your Ayurvedic medicines';
        const msg = buildReorderMsg(order.user.name ?? 'Patient', productName);
        const ok = await sendTextMessage(order.user.phone, msg);
        if (ok) sent++;
      }
      console.log(`[Cron] Re-order nudge: sent ${sent} messages`);
    } catch (err) {
      console.error('[Cron] Re-order nudge error:', err);
    }
  });
  console.log('[Cron] ✅ Re-order nudge scheduled (0 9 * * *)');
}

// ─── Initialize All Cron Jobs ─────────────────────────────────────────────────
export function initializeAllCronJobs() {
  console.log('\n[Cron] 🕐 Initializing all scheduled jobs...');
  startOneHourReminderCron();
  startDayBeforeReminderCron();
  startFollowUpReminderCron();
  startReorderNudgeCron();
  console.log('[Cron] ✅ All 4 cron jobs active\n');
}
