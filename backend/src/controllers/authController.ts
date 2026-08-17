import { Request, Response } from 'express';
import { prisma } from '../lib/prisma';
import { Resend } from 'resend';
import jwt from 'jsonwebtoken';
import { OAuth2Client } from 'google-auth-library';

const resend = new Resend(process.env.RESEND_API_KEY || '');
const JWT_SECRET = process.env.JWT_SECRET || 'fallback-secret-key-for-jwt-do-not-use-in-prod';
const GOOGLE_CLIENT_ID = process.env.GOOGLE_CLIENT_ID || 'your-google-client-id';

const googleClient = new OAuth2Client(GOOGLE_CLIENT_ID);

// ─── POST /api/auth/send-otp ──────────────────────────────────────────────────
// Generates a 6-digit OTP, saves it in the database, and sends it via Resend
export const sendOtp = async (req: Request, res: Response): Promise<void> => {
  try {
    const { email } = req.body;

    if (!email) {
      res.status(400).json({ success: false, error: 'Email is required' });
      return;
    }

    // 1. Generate 6-digit OTP
    const otp = Math.floor(100000 + Math.random() * 900000).toString();
    const otpExpiresAt = new Date(Date.now() + 5 * 60 * 1000); // 5 minutes

    // 2. Find or create user
    let user = await prisma.user.findUnique({ where: { email } });
    if (!user) {
      user = await prisma.user.create({
        data: {
          email,
          role: 'PATIENT',
          otp,
          otpExpiresAt,
        },
      });
    } else {
      await prisma.user.update({
        where: { id: user.id },
        data: { otp, otpExpiresAt },
      });
    }

    // 3. Send email via Resend
    // DEVELOPMENT BYPASS: Print the OTP to the console so you can test any email!
    console.log(`\n=========================================`);
    console.log(`🔐 DEVELOPMENT OTP CODE FOR ${email}: ${otp}`);
    console.log(`=========================================\n`);

    const { data, error } = await resend.emails.send({
      from: 'Krishna Ayurved <onboarding@resend.dev>', // Resend test domain
      to: email, // Since Resend is on free tier, it will only send to verified emails (the one you signed up with). If verified domain is set, it can send anywhere.
      subject: 'Your Login Code',
      html: `
        <div style="font-family: Arial, sans-serif; padding: 20px; text-align: center;">
          <h2 style="color: #2D5A27;">Krishna Ayurved & Panchkarma Centre</h2>
          <p>Your 6-digit login code is:</p>
          <h1 style="font-size: 32px; letter-spacing: 5px; color: #333;">${otp}</h1>
          <p style="color: #666; font-size: 12px;">This code will expire in 5 minutes.</p>
        </div>
      `,
    });

    if (error) {
      console.error('\n⚠️ Resend email delivery failed (unverified domain):', error.message);
      console.log('⚠️ Moving forward anyway so you can test using the console OTP!\n');
      // We do NOT return an error here so the frontend can still proceed to the OTP screen!
    }

    res.json({
      success: true,
      message: 'OTP sent to email successfully (check backend console if email fails)',
      email,
    });
  } catch (err) {
    console.error('sendOtp error:', err);
    res.status(500).json({ success: false, error: 'Failed to send OTP' });
  }
};

// ─── POST /api/auth/verify-otp ───────────────────────────────────────────────
// Verifies 6-digit OTP against database and generates custom JWT
export const verifyOtp = async (req: Request, res: Response): Promise<void> => {
  try {
    const { email, token } = req.body;

    if (!email || !token) {
      res.status(400).json({ success: false, error: 'Email and OTP are required' });
      return;
    }

    const user = await prisma.user.findUnique({ where: { email } });

    if (!user) {
      res.status(400).json({ success: false, error: 'User not found' });
      return;
    }

    // Verify OTP logic
    if (user.otp !== token) {
      res.status(400).json({ success: false, error: 'Incorrect OTP' });
      return;
    }

    if (user.otpExpiresAt && user.otpExpiresAt < new Date()) {
      res.status(400).json({ success: false, error: 'OTP has expired' });
      return;
    }

    // Clear OTP after successful login
    await prisma.user.update({
      where: { id: user.id },
      data: { otp: null, otpExpiresAt: null },
    });

    // Generate JWT
    const jwtToken = jwt.sign(
      { userId: user.id, email: user.email, role: user.role },
      JWT_SECRET,
      { expiresIn: '7d' }
    );

    res.json({
      success: true,
      message: 'Login successful',
      token: jwtToken,
      user: {
        id: user.id,
        email: user.email,
        name: user.name,
        role: user.role,
        avatar: user.avatar,
      },
    });
  } catch (err) {
    console.error('verifyOtp error:', err);
    res.status(500).json({ success: false, error: 'Verification failed' });
  }
};

// ─── POST /api/auth/google ────────────────────────────────────────────────────
// Verifies Google ID token and logs the user in (creating account if needed)
export const googleLogin = async (req: Request, res: Response): Promise<void> => {
  try {
    const { token } = req.body;
    if (!token) {
      res.status(400).json({ success: false, error: 'Google token is required' });
      return;
    }

    // Verify token with Google
    const ticket = await googleClient.verifyIdToken({
      idToken: token,
      audience: GOOGLE_CLIENT_ID,
    });
    
    const payload = ticket.getPayload();
    if (!payload || !payload.email) {
      res.status(400).json({ success: false, error: 'Invalid Google token' });
      return;
    }

    const { email, name, picture } = payload;

    // Find or create user
    let user = await prisma.user.findUnique({ where: { email } });
    if (!user) {
      user = await prisma.user.create({
        data: {
          email,
          name: name || null,
          avatar: picture || null,
          role: 'PATIENT',
        },
      });
    } else if (!user.name || !user.avatar) {
      // Update missing profile info if they didn't have it
      user = await prisma.user.update({
        where: { email },
        data: {
          name: user.name || name || null,
          avatar: user.avatar || picture || null,
        },
      });
    }

    // Generate JWT
    const jwtToken = jwt.sign(
      { userId: user.id, email: user.email, role: user.role },
      JWT_SECRET,
      { expiresIn: '7d' }
    );

    res.json({
      success: true,
      message: 'Google Login successful',
      token: jwtToken,
      user: {
        id: user.id,
        email: user.email,
        name: user.name,
        role: user.role,
        avatar: user.avatar,
      },
    });
  } catch (err: any) {
    console.error('Google Login error:', err.message);
    res.status(500).json({ success: false, error: 'Google login failed. Check client ID configuration.' });
  }
};

// ─── GET /api/auth/me ─────────────────────────────────────────────────────────
// Returns the full authenticated user from Prisma (protected route)
export const getMe = async (req: Request, res: Response): Promise<void> => {
  try {
    const userId = req.user?.id;

    if (!userId) {
      res.status(401).json({ success: false, error: 'Unauthorized' });
      return;
    }

    const user = await prisma.user.findUnique({
      where: { id: userId },
      include: {
        healthProfile: true,
        addresses: true,
      },
    });

    if (!user) {
      res.status(404).json({ success: false, error: 'User not found' });
      return;
    }

    res.json({
      success: true,
      user: {
        id: user.id,
        email: user.email,
        phone: user.phone,
        name: user.name,
        role: user.role,
        avatar: user.avatar,
        healthProfile: user.healthProfile,
        addresses: user.addresses,
        createdAt: user.createdAt,
      },
    });
  } catch (err) {
    console.error('getMe error:', err);
    res.status(500).json({ success: false, error: 'Failed to fetch user' });
  }
};
