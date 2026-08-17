import { Router } from 'express';
import {
  getSlots,
  bookAppointmentHandler,
  getMyAppointments,
  getDoctorAppointments,
  updateAppointmentStatus,
} from '../controllers/appointmentController';
import { authMiddleware } from '../middlewares/authMiddleware';
import { requireRole } from '../middlewares/roleMiddleware';

const router = Router();

// ─── Public ───────────────────────────────────────────────────────────────────
// GET /api/appointments/slots?date=YYYY-MM-DD&doctorId=xxx
// Returns available 30-min time slots for the given doctor on the given date
router.get('/slots', getSlots);

// ─── Patient ──────────────────────────────────────────────────────────────────
// POST /api/appointments/book
// Books a slot — atomic transaction prevents double-booking
router.post('/book', authMiddleware, bookAppointmentHandler);

// GET /api/appointments/my
// Patient's own upcoming and past appointments
router.get('/my', authMiddleware, getMyAppointments);

// ─── Doctor / Admin ───────────────────────────────────────────────────────────
// GET /api/appointments?date=YYYY-MM-DD&status=PENDING
// All appointments for the logged-in doctor (filterable by date/status)
router.get('/', authMiddleware, requireRole(['DOCTOR', 'ADMIN']), getDoctorAppointments);

// PUT /api/appointments/:id/status
// Doctor confirms, cancels, completes, or marks no-show
router.put('/:id/status', authMiddleware, requireRole(['DOCTOR', 'ADMIN']), updateAppointmentStatus);

export default router;
