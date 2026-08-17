// ─── Slot Generator ───────────────────────────────────────────────────────────
// Krishna Ayurved & Panchkarma Centre
// Working hours: Mon–Sat, 10AM–1PM (morning) & 4PM–7PM (evening)
// Slot duration: 30 minutes
// Closed: Sundays

import { prisma } from '../lib/prisma';

// ─── Types ────────────────────────────────────────────────────────────────────
export interface TimeSlot {
  startTime: string;   // e.g. "10:00"
  endTime:   string;   // e.g. "10:30"
  label:     string;   // e.g. "10:00 AM – 10:30 AM"
  available: boolean;
}

// ─── Clinic Session Config ────────────────────────────────────────────────────
const CLINIC_SESSIONS = [
  { start: '10:00', end: '13:00' }, // Morning:  10AM – 1PM
  { start: '16:00', end: '19:00' }, // Evening:   4PM – 7PM
];

const SLOT_DURATION_MINUTES = 30;

// ─── Helpers ─────────────────────────────────────────────────────────────────

/**
 * Converts "HH:MM" string to total minutes since midnight.
 */
function timeToMinutes(time: string): number {
  const [hours, minutes] = time.split(':').map(Number);
  return hours * 60 + minutes;
}

/**
 * Converts total minutes since midnight to "HH:MM" string (24h format).
 */
function minutesToTime(minutes: number): string {
  const h = Math.floor(minutes / 60).toString().padStart(2, '0');
  const m = (minutes % 60).toString().padStart(2, '0');
  return `${h}:${m}`;
}

/**
 * Formats "HH:MM" as human-readable "H:MM AM/PM" label.
 */
function formatLabel(time: string): string {
  const [h, m] = time.split(':').map(Number);
  const suffix = h >= 12 ? 'PM' : 'AM';
  const displayHour = h > 12 ? h - 12 : h === 0 ? 12 : h;
  return `${displayHour}:${m.toString().padStart(2, '0')} ${suffix}`;
}

/**
 * Returns true if the given date is a Sunday (day index 0).
 * Expects a Date object in local time.
 */
function isSunday(date: Date): boolean {
  return date.getDay() === 0;
}

// ─── Main Export ──────────────────────────────────────────────────────────────

/**
 * Generates all possible 30-min time slots for the clinic's two daily sessions
 * and marks each as available/unavailable based on existing bookings.
 *
 * @param dateStr  ISO date string or YYYY-MM-DD (e.g. "2026-07-14")
 * @param doctorId Prisma User ID of the doctor
 * @returns        Array of TimeSlot objects sorted chronologically
 */
export async function generateSlots(dateStr: string, doctorId: string): Promise<TimeSlot[]> {
  // Parse the requested date at midnight UTC so weekday check is consistent
  const date = new Date(dateStr);

  // ── Sunday: clinic is closed — return all slots as unavailable ──
  if (isSunday(date)) {
    const allSlots: TimeSlot[] = [];
    for (const session of CLINIC_SESSIONS) {
      let cursor = timeToMinutes(session.start);
      const sessionEnd = timeToMinutes(session.end);
      while (cursor + SLOT_DURATION_MINUTES <= sessionEnd) {
        const st = minutesToTime(cursor);
        const et = minutesToTime(cursor + SLOT_DURATION_MINUTES);
        allSlots.push({
          startTime: st,
          endTime:   et,
          label:     `${formatLabel(st)} – ${formatLabel(et)}`,
          available: false,
        });
        cursor += SLOT_DURATION_MINUTES;
      }
    }
    return allSlots;
  }

  // ── Fetch booked slots for this doctor on this date ──
  // We look for appointments that are NOT cancelled (PENDING or CONFIRMED or COMPLETED or NO_SHOW)
  const bookedAppointments = await prisma.appointment.findMany({
    where: {
      doctorId,
      date: {
        // Match the full calendar day — appointments stored as midnight UTC of that date
        gte: new Date(`${dateStr}T00:00:00.000Z`),
        lt:  new Date(`${dateStr}T23:59:59.999Z`),
      },
      status: {
        notIn: ['CANCELLED'],
      },
    },
    select: {
      startTime: true,
      endTime: true,
    },
  });

  // Build a Set of booked startTimes for O(1) lookup
  const bookedStartTimes = new Set(bookedAppointments.map((a) => a.startTime));

  // ── Generate all slots across both sessions ──
  const allSlots: TimeSlot[] = [];

  for (const session of CLINIC_SESSIONS) {
    let cursor = timeToMinutes(session.start);
    const sessionEnd = timeToMinutes(session.end);

    while (cursor + SLOT_DURATION_MINUTES <= sessionEnd) {
      const startTime = minutesToTime(cursor);
      const endTime   = minutesToTime(cursor + SLOT_DURATION_MINUTES);

      allSlots.push({
        startTime,
        endTime,
        label:     `${formatLabel(startTime)} – ${formatLabel(endTime)}`,
        available: !bookedStartTimes.has(startTime),
      });

      cursor += SLOT_DURATION_MINUTES;
    }
  }

  return allSlots;
}
