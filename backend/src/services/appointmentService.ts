// ─── Appointment Service ───────────────────────────────────────────────────────
// Business logic layer for appointment booking

import { prisma } from '../lib/prisma';
import { generateSlots } from '../utils/slotGenerator';
import { AppointmentType } from '@prisma/client';
import { createMeetEvent } from './meetService';
import { sendTextMessage, buildBookingConfirmationMsg } from './whatsappService';

// ─── Types ────────────────────────────────────────────────────────────────────
interface BookAppointmentInput {
  patientId: string;
  doctorId:  string;
  date:      string;   // YYYY-MM-DD
  startTime: string;   // "HH:MM"
  endTime:   string;   // "HH:MM"
  type:      AppointmentType;
}

// ─── Get Available Slots ───────────────────────────────────────────────────────
export async function getAvailableSlots(date: string, doctorId: string) {
  // Validate doctor exists and has role DOCTOR
  const doctor = await prisma.user.findFirst({
    where: { id: doctorId, role: 'DOCTOR' },
    select: { id: true, name: true },
  });

  if (!doctor) {
    throw new Error('Doctor not found');
  }

  const slots = await generateSlots(date, doctorId);
  return { doctor, slots };
}

// ─── Assign Token Number (OFFLINE only) ───────────────────────────────────────
/**
 * Counts existing OFFLINE appointments for the given doctor on the given date
 * and returns the next sequential token number.
 */
async function assignTokenNumber(doctorId: string, dateStr: string): Promise<number> {
  const count = await prisma.appointment.count({
    where: {
      doctorId,
      type: 'OFFLINE',
      date: {
        gte: new Date(`${dateStr}T00:00:00.000Z`),
        lt:  new Date(`${dateStr}T23:59:59.999Z`),
      },
      status: { notIn: ['CANCELLED'] },
    },
  });
  return count + 1;
}

// ─── Book Appointment ─────────────────────────────────────────────────────────
/**
 * Books an appointment inside a Prisma transaction to prevent race conditions.
 * Re-checks slot availability within the transaction before committing.
 */
export async function bookAppointment(input: BookAppointmentInput) {
  const { patientId, doctorId, date, startTime, endTime, type } = input;

  // Parse the date as UTC midnight for consistent storage
  const appointmentDate = new Date(`${date}T00:00:00.000Z`);

  const appointment = await prisma.$transaction(async (tx) => {
    // ── Race condition guard: re-check inside transaction ──
    const conflicting = await tx.appointment.findFirst({
      where: {
        doctorId,
        date: appointmentDate,
        startTime,
        status: { notIn: ['CANCELLED'] },
      },
    });

    if (conflicting) {
      throw new Error('SLOT_TAKEN');
    }

    // ── Assign token number for OFFLINE appointments ──
    let tokenNumber: number | null = null;
    if (type === 'OFFLINE') {
      const count = await tx.appointment.count({
        where: {
          doctorId,
          type: 'OFFLINE',
          date: {
            gte: new Date(`${date}T00:00:00.000Z`),
            lt:  new Date(`${date}T23:59:59.999Z`),
          },
          status: { notIn: ['CANCELLED'] },
        },
      });
      tokenNumber = count + 1;
    }

    // ── Create the appointment (meetingLink placeholder = null) ──
    const newAppt = await tx.appointment.create({
      data: {
        patientId,
        doctorId,
        date: appointmentDate,
        startTime,
        endTime,
        type,
        status: 'PENDING',
        tokenNumber,
        meetingLink: null,
      },
      include: {
        patient: { select: { id: true, name: true, phone: true, email: true } },
        doctor:  { select: { id: true, name: true } },
      },
    });

    return newAppt;
  });

  // ── For ONLINE appointments: create Google Meet link (outside transaction) ──
  // Done outside the transaction so a Google API failure doesn't roll back the booking.
  if (type === 'ONLINE') {
    const patientRecord = await prisma.user.findUnique({
      where: { id: patientId },
      select: { name: true, email: true },
    });
    const doctorRecord = await prisma.user.findUnique({
      where: { id: doctorId },
      select: { name: true },
    });

    const meetLink = await createMeetEvent({
      appointmentId: appointment.id,
      patientName:   patientRecord?.name  ?? 'Patient',
      doctorName:    doctorRecord?.name   ?? 'Dr. Bharatiben Patel',
      date,
      startTime,
      endTime,
      patientEmail:  patientRecord?.email ?? undefined,
    });

    if (meetLink) {
      // Save the Meet link back to the appointment record
      await prisma.appointment.update({
        where: { id: appointment.id },
        data:  { meetingLink: meetLink },
      });
      // Attach to the returned object so the API response includes it immediately
      appointment.meetingLink = meetLink;
    }
  }

  // ── Send WhatsApp booking confirmation (non-blocking) ──
  // Fetch latest patient phone (could be null if seeded without phone in some cases)
  const patientForWA = await prisma.user.findUnique({
    where: { id: patientId },
    select: { name: true, phone: true },
  });

  if (patientForWA?.phone) {
    const confirmationMsg = buildBookingConfirmationMsg({
      patientName: patientForWA.name ?? 'Patient',
      type:        type as 'ONLINE' | 'OFFLINE',
      date,
      startTime,
      endTime,
      tokenNumber: appointment.tokenNumber,
      meetingLink: appointment.meetingLink,
    });
    // Fire-and-forget — don't await so booking response isn't delayed
    sendTextMessage(patientForWA.phone, confirmationMsg).catch((err) =>
      console.error('[WhatsApp] Booking confirmation failed:', err)
    );
  }

  return appointment;
}
