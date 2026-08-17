import { Request, Response } from 'express';
import { z } from 'zod';
import { prisma } from '../lib/prisma';
import {
  getAvailableSlots,
  bookAppointment,
} from '../services/appointmentService';

// ─── Validation Schemas ───────────────────────────────────────────────────────

const bookSchema = z.object({
  doctorId:  z.string().optional(),  // optional — auto-resolves to first DOCTOR in DB
  date:      z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'date must be YYYY-MM-DD'),
  startTime: z.string().regex(/^\d{2}:\d{2}$/, 'startTime must be HH:MM'),
  endTime:   z.string().regex(/^\d{2}:\d{2}$/, 'endTime must be HH:MM'),
  type:      z.enum(['ONLINE', 'OFFLINE']),
});

const statusSchema = z.object({
  status: z.enum(['CONFIRMED', 'CANCELLED', 'COMPLETED', 'NO_SHOW']),
  cancellationReason: z.string().optional(),
});

// ─── GET /api/appointments/slots ──────────────────────────────────────────────
// Public endpoint — returns available 30-min slots for a given date + doctor.
// If doctorId is omitted, auto-resolves to the first DOCTOR in the DB.
export const getSlots = async (req: Request, res: Response): Promise<void> => {
  try {
    const { date } = req.query;
    let doctorId = req.query.doctorId as string | undefined;

    // Validate required date param
    if (!date || typeof date !== 'string') {
      res.status(400).json({ success: false, error: 'Query param "date" (YYYY-MM-DD) is required' });
      return;
    }
    if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) {
      res.status(400).json({ success: false, error: 'date must be in YYYY-MM-DD format' });
      return;
    }

    // Auto-resolve doctorId if not provided
    if (!doctorId) {
      const defaultDoctor = await prisma.user.findFirst({
        where: { role: 'DOCTOR' },
        select: { id: true },
      });
      if (!defaultDoctor) {
        res.status(404).json({ success: false, error: 'No doctor found in the system' });
        return;
      }
      doctorId = defaultDoctor.id;
    }

    // Check if the date is a Sunday (clinic is closed)
    const dayOfWeek = new Date(`${date}T00:00:00.000Z`).getUTCDay();
    const isSunday = dayOfWeek === 0;

    const { doctor, slots } = await getAvailableSlots(date, doctorId);

    res.json({
      success: true,
      data: {
        date,
        doctor: { id: doctor.id, name: doctor.name },
        isSunday,
        slots,
        availableCount: slots.filter((s) => s.available).length,
        totalSlots: slots.length,
      },
    });
  } catch (err: any) {
    if (err.message === 'Doctor not found') {
      res.status(404).json({ success: false, error: 'Doctor not found' });
      return;
    }
    console.error('getSlots error:', err);
    res.status(500).json({ success: false, error: 'Failed to fetch slots' });
  }
};

// ─── POST /api/appointments/book ──────────────────────────────────────────────
// Patient books a slot — atomic transaction prevents double-booking
export const bookAppointmentHandler = async (req: Request, res: Response): Promise<void> => {
  try {
    const parsed = bookSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ success: false, error: parsed.error.flatten().fieldErrors });
      return;
    }

    const { doctorId: rawDoctorId, date, startTime, endTime, type } = parsed.data;
    const patientId = req.user!.id;

    // Auto-resolve doctorId if not provided in request
    let doctorId = rawDoctorId;
    if (!doctorId) {
      const defaultDoctor = await prisma.user.findFirst({
        where: { role: 'DOCTOR' },
        select: { id: true },
      });
      if (!defaultDoctor) {
        res.status(404).json({ success: false, error: 'No doctor found in the system' });
        return;
      }
      doctorId = defaultDoctor.id;
    }
    const { slots } = await getAvailableSlots(date, doctorId);
    const requestedSlot = slots.find(
      (s) => s.startTime === startTime && s.endTime === endTime
    );

    if (!requestedSlot) {
      res.status(400).json({ success: false, error: 'Invalid time slot — does not exist in clinic schedule' });
      return;
    }
    if (!requestedSlot.available) {
      res.status(409).json({ success: false, error: 'This slot is already booked. Please choose another time.' });
      return;
    }

    const appointment = await bookAppointment({ patientId, doctorId, date, startTime, endTime, type });

    res.status(201).json({
      success: true,
      message: `Appointment booked successfully!${type === 'OFFLINE' ? ` Your token number is ${appointment.tokenNumber}.` : ''}`,
      data: appointment,
    });
  } catch (err: any) {
    if (err.message === 'SLOT_TAKEN') {
      res.status(409).json({ success: false, error: 'This slot was just booked by someone else. Please choose another time.' });
      return;
    }
    if (err.message === 'Doctor not found') {
      res.status(404).json({ success: false, error: 'Doctor not found' });
      return;
    }
    console.error('bookAppointment error:', err);
    res.status(500).json({ success: false, error: 'Failed to book appointment' });
  }
};

// ─── GET /api/appointments/my ─────────────────────────────────────────────────
// Patient's own appointments — ordered newest first
export const getMyAppointments = async (req: Request, res: Response): Promise<void> => {
  try {
    const patientId = req.user!.id;

    const appointments = await prisma.appointment.findMany({
      where: { patientId },
      orderBy: [{ date: 'desc' }, { startTime: 'desc' }],
      include: {
        doctor: {
          select: { id: true, name: true, avatar: true },
        },
        consultation: {
          select: {
            id: true,
            diagnosis: true,
            prescriptionPdfUrl: true,
            followUpDate: true,
          },
        },
      },
    });

    res.json({ success: true, data: appointments });
  } catch (err) {
    console.error('getMyAppointments error:', err);
    res.status(500).json({ success: false, error: 'Failed to fetch appointments' });
  }
};

// ─── GET /api/appointments ────────────────────────────────────────────────────
// Doctor/Admin — all appointments, filterable by date
export const getDoctorAppointments = async (req: Request, res: Response): Promise<void> => {
  try {
    const { date, status } = req.query;
    const doctorId = req.user!.id;

    const where: any = { doctorId };

    // Filter by date if provided
    if (date && typeof date === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(date)) {
      where.date = {
        gte: new Date(`${date}T00:00:00.000Z`),
        lt:  new Date(`${date}T23:59:59.999Z`),
      };
    }

    // Filter by status if provided
    if (status && typeof status === 'string') {
      where.status = status;
    }

    const appointments = await prisma.appointment.findMany({
      where,
      orderBy: [{ date: 'asc' }, { startTime: 'asc' }],
      include: {
        patient: {
          select: {
            id: true, name: true, phone: true, email: true, avatar: true,
          },
        },
        consultation: {
          select: { id: true, diagnosis: true, prescriptionPdfUrl: true },
        },
      },
    });

    res.json({ success: true, data: appointments, count: appointments.length });
  } catch (err) {
    console.error('getDoctorAppointments error:', err);
    res.status(500).json({ success: false, error: 'Failed to fetch appointments' });
  }
};

// ─── PUT /api/appointments/:id/status ─────────────────────────────────────────
// Doctor confirms, cancels, completes, or marks no-show
export const updateAppointmentStatus = async (req: Request, res: Response): Promise<void> => {
  try {
    const parsed = statusSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ success: false, error: parsed.error.flatten().fieldErrors });
      return;
    }

    const { id } = req.params;
    const { status, cancellationReason } = parsed.data;

    // Verify the appointment exists and belongs to this doctor
    const existing = await prisma.appointment.findUnique({
      where: { id },
      select: { id: true, doctorId: true, status: true },
    });

    if (!existing) {
      res.status(404).json({ success: false, error: 'Appointment not found' });
      return;
    }

    // Only the assigned doctor (or admin) can update status
    if (existing.doctorId !== req.user!.id && req.user!.role !== 'ADMIN') {
      res.status(403).json({ success: false, error: 'You are not authorized to update this appointment' });
      return;
    }

    // Prevent updating already-completed or already-cancelled appointments
    if (existing.status === 'COMPLETED' || existing.status === 'CANCELLED') {
      res.status(409).json({
        success: false,
        error: `Cannot update an appointment that is already ${existing.status.toLowerCase()}`,
      });
      return;
    }

    const updated = await prisma.appointment.update({
      where: { id },
      data: {
        status,
        ...(status === 'CANCELLED' && cancellationReason
          ? { cancellationReason }
          : {}),
      },
      include: {
        patient: { select: { id: true, name: true, phone: true } },
        doctor:  { select: { id: true, name: true } },
      },
    });

    res.json({
      success: true,
      message: `Appointment marked as ${status.toLowerCase()}`,
      data: updated,
    });
  } catch (err: any) {
    if (err.code === 'P2025') {
      res.status(404).json({ success: false, error: 'Appointment not found' });
      return;
    }
    console.error('updateAppointmentStatus error:', err);
    res.status(500).json({ success: false, error: 'Failed to update appointment status' });
  }
};
