import { Router } from 'express';
import { sendOtp, verifyOtp, getMe, googleLogin } from '../controllers/authController';
import { authMiddleware } from '../middlewares/authMiddleware';

const router = Router();

// ─── Public Routes ────────────────────────────────────────────────────────────
// POST /api/auth/send-otp   — send OTP to phone number
router.post('/send-otp', sendOtp);

// POST /api/auth/verify-otp — verify OTP, return JWT + user
router.post('/verify-otp', verifyOtp);

// POST /api/auth/google — verify Google Token, return JWT + user
router.post('/google', googleLogin);

// ─── Protected Routes ─────────────────────────────────────────────────────────
// GET /api/auth/me — get current authenticated user
router.get('/me', authMiddleware, getMe);

export default router;
