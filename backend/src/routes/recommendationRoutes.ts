import { Router } from 'express';
import { authMiddleware } from '../middlewares/authMiddleware';
import { requireRole } from '../middlewares/roleMiddleware';
import {
  createRecommendation,
  getMyRecommendations,
  deleteRecommendation,
} from '../controllers/recommendationController';

const router = Router();

router.use(authMiddleware);

// Doctor: create + delete
router.post('/',    requireRole(['DOCTOR', 'ADMIN']), createRecommendation);
router.delete('/:id', requireRole(['DOCTOR', 'ADMIN']), deleteRecommendation);

// Patient: see their own recommendations
router.get('/my',   getMyRecommendations);

export default router;
