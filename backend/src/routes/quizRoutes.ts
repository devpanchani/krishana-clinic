// ─── Quiz Routes ──────────────────────────────────────────────────────────────
import { Router } from 'express';
import { submitQuiz } from '../controllers/quizController';
import { authMiddleware } from '../middlewares/authMiddleware';

const router = Router();

// POST /api/quiz/submit — Save DoshaResult, update HealthProfile (optional auth)
router.post('/submit', submitQuiz as any);

export default router;
