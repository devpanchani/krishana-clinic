import { Request, Response, NextFunction } from 'express';
import { prisma } from '../lib/prisma';
import jwt from 'jsonwebtoken';

const JWT_SECRET = process.env.JWT_SECRET || 'fallback-secret-key-for-jwt-do-not-use-in-prod';

// Extend Express Request to carry user info
declare global {
  namespace Express {
    interface Request {
      user?: {
        id: string;
        supabaseId: string | null;
        phone: string | null;
        role: string;
        name: string | null;
      };
    }
  }
}

// ─── Auth Middleware ──────────────────────────────────────────────────────────
// Verifies the JWT from Authorization header and attaches the user object to req.user
export const authMiddleware = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      res.status(401).json({ success: false, error: 'No token provided' });
      return;
    }

    const token = authHeader.split(' ')[1];

    // Verify Custom JWT
    let decoded: any;
    try {
      decoded = jwt.verify(token, JWT_SECRET);
    } catch (err) {
      res.status(401).json({ success: false, error: 'Invalid or expired token' });
      return;
    }

    // Look up user in Prisma by ID
    const user = await prisma.user.findUnique({
      where: { id: decoded.userId },
      select: {
        id: true,
        supabaseId: true,
        phone: true,
        role: true,
        name: true,
      },
    });

    if (!user) {
      res.status(401).json({ success: false, error: 'User not found in database' });
      return;
    }

    // Attach user to request
    req.user = user as any;
    next();
  } catch (err) {
    console.error('authMiddleware error:', err);
    res.status(500).json({ success: false, error: 'Authentication failed' });
  }
};
