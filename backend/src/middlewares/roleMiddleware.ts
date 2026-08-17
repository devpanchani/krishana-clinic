import { Request, Response, NextFunction } from 'express';
import { Role } from '@prisma/client';

/**
 * Middleware to restrict access based on user roles
 * Must be used AFTER requireAuth middleware
 */
export const requireRole = (allowedRoles: Role[]) => {
  return (req: Request, res: Response, next: NextFunction) => {
    const user = (req as any).user;

    if (!user) {
      return res.status(401).json({ success: false, message: 'Authentication required' });
    }

    if (!allowedRoles.includes(user.role as Role)) {
      return res.status(403).json({ 
        success: false, 
        message: `Access denied. Requires one of: ${allowedRoles.join(', ')}` 
      });
    }

    next();
  };
};
