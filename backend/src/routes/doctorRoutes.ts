import { Router } from 'express';
import { authMiddleware } from '../middlewares/authMiddleware';
import { requireRole } from '../middlewares/roleMiddleware';
import {
  getDashboardStats,
  getTodayAppointments,
  getDoctorAppointments,
  getDoctorPatients,
  getPatientDetail,
  flagPatient,
  saveConsultation,
} from '../controllers/doctorController';

const router = Router();

// All doctor routes require authentication + DOCTOR or ADMIN role
router.use(authMiddleware);
router.use(requireRole(['DOCTOR', 'ADMIN']));

// Stats & Overview
router.get('/stats',               getDashboardStats);
router.get('/appointments/today',  getTodayAppointments);
router.get('/appointments',        getDoctorAppointments);

// Patient Management
router.get('/patients',            getDoctorPatients);
router.get('/patients/:id',        getPatientDetail);
router.post('/patients/:id/flag',  flagPatient);

// Consultations
router.post('/consultations',      saveConsultation);

export default router;
