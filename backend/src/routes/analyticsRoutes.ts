import { Router } from 'express';
import { authMiddleware } from '../middlewares/authMiddleware';
import { requireRole } from '../middlewares/roleMiddleware';
import {
  getRevenueAnalytics,
  getAppointmentAnalytics,
  getProductAnalytics,
  getPatientAnalytics,
} from '../controllers/analyticsController';

const router = Router();

router.use(authMiddleware);
router.use(requireRole(['DOCTOR', 'ADMIN']));

router.get('/revenue',      getRevenueAnalytics);
router.get('/appointments', getAppointmentAnalytics);
router.get('/products',     getProductAnalytics);
router.get('/patients',     getPatientAnalytics);

export default router;
