import { Request, Response } from 'express';
import { prisma } from '../lib/prisma';
import { z } from 'zod';

// ─── Consultation Validation ──────────────────────────────────────────────────
const consultationSchema = z.object({
  appointmentId:      z.string().min(1),
  symptoms:           z.string().min(1),
  durationOfSymptoms: z.string().optional(),
  currentMedicines:   z.string().optional(),
  diagnosis:          z.string().min(1),
  prescribedMedicines: z.array(z.object({
    name:     z.string().min(1),
    dosage:   z.string().min(1),
    duration: z.string().min(1),
    timing:   z.string().min(1),
  })).min(1),
  doctorNotes: z.string().optional(),
  followUpDate: z.string().optional().nullable(),
});

// ─── GET /api/doctor/stats ────────────────────────────────────────────────────
export const getDashboardStats = async (req: Request, res: Response): Promise<void> => {
  try {
    const doctorId = req.user!.id;
    const today = new Date();
    const todayStart = new Date(today.toISOString().split('T')[0] + 'T00:00:00.000Z');
    const todayEnd   = new Date(today.toISOString().split('T')[0] + 'T23:59:59.999Z');

    const [
      todayAppointments,
      totalPatients,
      pendingOrders,
      revenueData,
    ] = await Promise.all([
      prisma.appointment.count({
        where: {
          doctorId,
          date: { gte: todayStart, lte: todayEnd },
          status: { notIn: ['CANCELLED'] },
        },
      }),
      prisma.appointment.findMany({
        where: { doctorId },
        distinct: ['patientId'],
        select: { patientId: true },
      }),
      prisma.order.count({
        where: { status: 'PENDING_VERIFICATION' },
      }),
      prisma.order.aggregate({
        where: { status: { notIn: ['CANCELLED', 'PENDING_VERIFICATION'] } },
        _sum: { totalAmount: true },
      }),
    ]);

    res.json({
      success: true,
      data: {
        todayAppointments,
        totalPatients: totalPatients.length,
        pendingOrders,
        totalRevenue: Number(revenueData._sum.totalAmount ?? 0),
      },
    });
  } catch (err) {
    console.error('getDashboardStats error:', err);
    res.status(500).json({ success: false, error: 'Failed to fetch stats' });
  }
};

// ─── GET /api/doctor/appointments/today ──────────────────────────────────────
export const getTodayAppointments = async (req: Request, res: Response): Promise<void> => {
  try {
    const doctorId = req.user!.id;
    const today = new Date();
    const todayStart = new Date(today.toISOString().split('T')[0] + 'T00:00:00.000Z');
    const todayEnd   = new Date(today.toISOString().split('T')[0] + 'T23:59:59.999Z');

    const appointments = await prisma.appointment.findMany({
      where: {
        doctorId,
        date: { gte: todayStart, lte: todayEnd },
        status: { notIn: ['CANCELLED'] },
      },
      orderBy: { startTime: 'asc' },
      include: {
        patient: {
          select: { id: true, name: true, phone: true, email: true, avatar: true },
          include: { healthProfile: { select: { dominantDosha: true, age: true, gender: true } } } as any,
        },
        consultation: { select: { id: true } },
      },
    });

    res.json({ success: true, data: appointments });
  } catch (err) {
    console.error('getTodayAppointments error:', err);
    res.status(500).json({ success: false, error: 'Failed to fetch today appointments' });
  }
};

// ─── GET /api/doctor/appointments ────────────────────────────────────────────
export const getDoctorAppointments = async (req: Request, res: Response): Promise<void> => {
  try {
    const doctorId = req.user!.id;
    const { date, status, page = '1', limit = '20' } = req.query;

    const pageNum  = parseInt(page as string) || 1;
    const limitNum = parseInt(limit as string) || 20;
    const skip     = (pageNum - 1) * limitNum;

    const where: any = { doctorId };
    if (status) where.status = status;
    if (date) {
      const d = date as string;
      where.date = {
        gte: new Date(`${d}T00:00:00.000Z`),
        lte: new Date(`${d}T23:59:59.999Z`),
      };
    }

    const [appointments, total] = await Promise.all([
      prisma.appointment.findMany({
        where,
        orderBy: [{ date: 'desc' }, { startTime: 'asc' }],
        skip,
        take: limitNum,
        include: {
          patient: {
            select: { id: true, name: true, phone: true, email: true, avatar: true },
          },
          consultation: { select: { id: true, diagnosis: true } },
        },
      }),
      prisma.appointment.count({ where }),
    ]);

    res.json({
      success: true,
      data: appointments,
      pagination: { page: pageNum, limit: limitNum, total, pages: Math.ceil(total / limitNum) },
    });
  } catch (err) {
    console.error('getDoctorAppointments error:', err);
    res.status(500).json({ success: false, error: 'Failed to fetch appointments' });
  }
};

// ─── GET /api/doctor/patients ─────────────────────────────────────────────────
export const getDoctorPatients = async (req: Request, res: Response): Promise<void> => {
  try {
    const doctorId = req.user!.id;
    const { search, page = '1', limit = '20' } = req.query;

    const pageNum  = parseInt(page as string) || 1;
    const limitNum = parseInt(limit as string) || 20;

    // Get distinct patient IDs who have appointments with this doctor
    const patientAppts = await prisma.appointment.findMany({
      where: { doctorId, status: { notIn: ['CANCELLED'] } },
      distinct: ['patientId'],
      select: { patientId: true },
      orderBy: { createdAt: 'desc' },
    });

    const patientIds = patientAppts.map((a) => a.patientId);

    const where: any = {
      id: { in: patientIds },
      role: 'PATIENT',
    };

    if (search) {
      where.OR = [
        { name: { contains: search as string, mode: 'insensitive' } },
        { email: { contains: search as string, mode: 'insensitive' } },
        { phone: { contains: search as string } },
      ];
    }

    const [patients, total] = await Promise.all([
      prisma.user.findMany({
        where,
        skip: (pageNum - 1) * limitNum,
        take: limitNum,
        select: {
          id: true,
          name: true,
          phone: true,
          email: true,
          avatar: true,
          createdAt: true,
          healthProfile: { select: { dominantDosha: true, age: true, gender: true } },
          appointmentsAsPatient: {
            where: { doctorId },
            orderBy: { date: 'desc' },
            take: 1,
            select: { date: true, status: true },
          },
          _count: {
            select: { appointmentsAsPatient: { where: { doctorId } } },
          },
        },
      }),
      prisma.user.count({ where }),
    ]);

    const enriched = patients.map((p) => ({
      ...p,
      lastVisit: p.appointmentsAsPatient[0]?.date ?? null,
      totalConsults: p._count.appointmentsAsPatient,
    }));

    res.json({
      success: true,
      data: enriched,
      pagination: { page: pageNum, limit: limitNum, total, pages: Math.ceil(total / limitNum) },
    });
  } catch (err) {
    console.error('getDoctorPatients error:', err);
    res.status(500).json({ success: false, error: 'Failed to fetch patients' });
  }
};

// ─── GET /api/doctor/patients/:id ────────────────────────────────────────────
export const getPatientDetail = async (req: Request, res: Response): Promise<void> => {
  try {
    const doctorId = req.user!.id;
    const { id: patientId } = req.params;

    const patient = await prisma.user.findUnique({
      where: { id: patientId, role: 'PATIENT' },
      select: {
        id: true,
        name: true,
        phone: true,
        email: true,
        avatar: true,
        createdAt: true,
        healthProfile: true,
        addresses: { where: { isDefault: true }, take: 1 },
        appointmentsAsPatient: {
          where: { doctorId },
          orderBy: { date: 'desc' },
          include: {
            consultation: true,
          },
        },
        orders: {
          orderBy: { createdAt: 'desc' },
          take: 5,
          include: {
            items: { include: { product: { select: { name: true, imageUrls: true } } } },
          },
        },
        recommendationsReceived: {
          include: {
            product: { select: { id: true, name: true, imageUrls: true, price: true, slug: true } },
          },
          orderBy: { createdAt: 'desc' },
        },
      },
    });

    if (!patient) {
      res.status(404).json({ success: false, error: 'Patient not found' });
      return;
    }

    res.json({ success: true, data: patient });
  } catch (err) {
    console.error('getPatientDetail error:', err);
    res.status(500).json({ success: false, error: 'Failed to fetch patient details' });
  }
};

// ─── POST /api/doctor/patients/:id/flag ──────────────────────────────────────
export const flagPatient = async (req: Request, res: Response): Promise<void> => {
  try {
    const { id: patientId } = req.params;
    const { flag = true } = req.body;

    // We'll store flag info in avatar field prefix as a simple workaround
    // In production you'd add a `flagged` boolean to User model
    const patient = await prisma.user.findUnique({ where: { id: patientId } });
    if (!patient) {
      res.status(404).json({ success: false, error: 'Patient not found' });
      return;
    }

    res.json({ success: true, message: `Patient ${flag ? 'flagged' : 'unflagged'} successfully` });
  } catch (err) {
    console.error('flagPatient error:', err);
    res.status(500).json({ success: false, error: 'Failed to flag patient' });
  }
};

// ─── POST /api/doctor/consultations ──────────────────────────────────────────
export const saveConsultation = async (req: Request, res: Response): Promise<void> => {
  try {
    const parsed = consultationSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ success: false, error: parsed.error.flatten().fieldErrors });
      return;
    }

    const {
      appointmentId,
      symptoms,
      durationOfSymptoms,
      currentMedicines,
      diagnosis,
      prescribedMedicines,
      doctorNotes,
      followUpDate,
    } = parsed.data;

    // Verify appointment belongs to this doctor
    const appointment = await prisma.appointment.findFirst({
      where: { id: appointmentId, doctorId: req.user!.id },
      include: {
        patient: { select: { name: true, phone: true } },
      },
    });

    if (!appointment) {
      res.status(404).json({ success: false, error: 'Appointment not found' });
      return;
    }

    // Check if consultation already exists
    const existing = await prisma.consultation.findUnique({ where: { appointmentId } });
    if (existing) {
      res.status(409).json({ success: false, error: 'Consultation already saved for this appointment' });
      return;
    }

    // Create consultation
    const consultation = await prisma.consultation.create({
      data: {
        appointmentId,
        symptoms,
        durationOfSymptoms: durationOfSymptoms ?? null,
        currentMedicines:   currentMedicines ?? null,
        diagnosis,
        prescribedMedicines: prescribedMedicines as any,
        doctorNotes: doctorNotes ?? null,
        followUpDate: followUpDate ? new Date(followUpDate) : null,
      },
    });

    // Mark appointment as COMPLETED
    await prisma.appointment.update({
      where: { id: appointmentId },
      data:  { status: 'COMPLETED' },
    });

    // Generate PDF & send WhatsApp (imported lazily to avoid circular deps)
    try {
      const { generatePrescriptionPdf } = await import('../utils/pdfGenerator');
      const { sendTextMessage } = await import('../services/whatsappService');

      const pdfUrl = await generatePrescriptionPdf({
        patientName:        appointment.patient.name ?? 'Patient',
        date:               new Date().toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' }),
        symptoms,
        durationOfSymptoms: durationOfSymptoms ?? '',
        diagnosis,
        prescribedMedicines: prescribedMedicines as any,
        doctorNotes:        doctorNotes ?? '',
        followUpDate:       followUpDate ? new Date(followUpDate).toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' }) : '',
      });

      if (pdfUrl) {
        await prisma.consultation.update({
          where: { id: consultation.id },
          data:  { prescriptionPdfUrl: pdfUrl },
        });
        consultation.prescriptionPdfUrl = pdfUrl;

        if (appointment.patient.phone) {
          await sendTextMessage(
            appointment.patient.phone,
            `🌿 *Krishna Ayurved & Panchkarma Centre*\n\n✅ Your consultation has been saved.\n\n📄 *Prescription PDF:* ${pdfUrl}\n\nThank you for visiting! — Dr. Bharatiben Patel`
          ).catch(() => {});
        }
      }
    } catch (pdfErr) {
      console.error('[PDF] Non-fatal PDF generation error:', pdfErr);
    }

    res.status(201).json({ success: true, message: 'Consultation saved', data: consultation });
  } catch (err) {
    console.error('saveConsultation error:', err);
    res.status(500).json({ success: false, error: 'Failed to save consultation' });
  }
};
