import { Request, Response } from 'express';
import { prisma } from '../lib/prisma';
import { z } from 'zod';

// ─── Validation Schemas ───────────────────────────────────────────────────────
const healthProfileSchema = z.object({
  name:                 z.string().min(2).max(100).optional(),
  age:                  z.number().int().min(1).max(120).optional().nullable(),
  gender:               z.enum(['Male', 'Female', 'Other']).optional().nullable(),
  bodyType:             z.enum(['Lean', 'Medium', 'Heavy']).optional().nullable(),
  existingConditions:   z.string().max(500).optional().nullable(),
  allergies:            z.string().max(500).optional().nullable(),
  currentMedications:   z.string().max(500).optional().nullable(),
  dominantDosha:        z.enum(['VATA', 'PITTA', 'KAPHA', 'TRIDOSHIC', 'UNKNOWN']).optional(),
});

const addressSchema = z.object({
  label:   z.string().max(50).default('Home'),
  line1:   z.string().min(3).max(200),
  line2:   z.string().max(200).optional().nullable(),
  city:    z.string().min(2).max(100),
  state:   z.string().min(2).max(100),
  pincode: z.string().regex(/^\d{6}$/, 'Pincode must be 6 digits'),
});

// ─── GET /api/patients/profile ────────────────────────────────────────────────
export const getProfile = async (req: Request, res: Response): Promise<void> => {
  try {
    const userId = req.user!.id;

    const user = await prisma.user.findUnique({
      where: { id: userId },
      include: {
        healthProfile: true,
        addresses: { orderBy: [{ isDefault: 'desc' }, { createdAt: 'asc' }] },
      },
    });

    if (!user) {
      res.status(404).json({ success: false, error: 'User not found' });
      return;
    }

    res.json({
      success: true,
      data: {
        id: user.id,
        name: user.name,
        email: user.email,
        phone: user.phone,
        role: user.role,
        avatar: user.avatar,
        healthProfile: user.healthProfile,
        addresses: user.addresses,
      },
    });
  } catch (err) {
    console.error('getProfile error:', err);
    res.status(500).json({ success: false, error: 'Failed to fetch profile' });
  }
};

// ─── PUT /api/patients/profile ────────────────────────────────────────────────
export const updateProfile = async (req: Request, res: Response): Promise<void> => {
  try {
    const userId = req.user!.id;
    const parsed = healthProfileSchema.safeParse(req.body);

    if (!parsed.success) {
      res.status(400).json({ success: false, error: parsed.error.flatten().fieldErrors });
      return;
    }

    const { name, ...healthData } = parsed.data;

    // Update user name if provided
    if (name) {
      await prisma.user.update({ where: { id: userId }, data: { name } });
    }

    // Upsert health profile
    const healthProfile = await prisma.healthProfile.upsert({
      where: { userId },
      update: healthData,
      create: { userId, ...healthData },
    });

    res.json({ success: true, message: 'Profile updated', data: healthProfile });
  } catch (err) {
    console.error('updateProfile error:', err);
    res.status(500).json({ success: false, error: 'Failed to update profile' });
  }
};

// ─── POST /api/patients/address ───────────────────────────────────────────────
export const addAddress = async (req: Request, res: Response): Promise<void> => {
  try {
    const userId = req.user!.id;
    const parsed = addressSchema.safeParse(req.body);

    if (!parsed.success) {
      res.status(400).json({ success: false, error: parsed.error.flatten().fieldErrors });
      return;
    }

    // If this is first address, make it default
    const count = await prisma.address.count({ where: { userId } });
    const isDefault = count === 0;

    const address = await prisma.address.create({
      data: { userId, isDefault, ...parsed.data } as any,
    });

    res.status(201).json({ success: true, message: 'Address added', data: address });
  } catch (err) {
    console.error('addAddress error:', err);
    res.status(500).json({ success: false, error: 'Failed to add address' });
  }
};

// ─── PUT /api/patients/address/:id/default ────────────────────────────────────
export const setDefaultAddress = async (req: Request, res: Response): Promise<void> => {
  try {
    const userId = req.user!.id;
    const { id } = req.params;

    // Verify address belongs to user
    const address = await prisma.address.findFirst({ where: { id, userId } });
    if (!address) {
      res.status(404).json({ success: false, error: 'Address not found' });
      return;
    }

    // Remove default from all, then set new default
    await prisma.$transaction([
      prisma.address.updateMany({ where: { userId }, data: { isDefault: false } }),
      prisma.address.update({ where: { id }, data: { isDefault: true } }),
    ]);

    res.json({ success: true, message: 'Default address updated' });
  } catch (err) {
    console.error('setDefaultAddress error:', err);
    res.status(500).json({ success: false, error: 'Failed to update default address' });
  }
};

// ─── DELETE /api/patients/address/:id ────────────────────────────────────────
export const deleteAddress = async (req: Request, res: Response): Promise<void> => {
  try {
    const userId = req.user!.id;
    const { id } = req.params;

    const address = await prisma.address.findFirst({ where: { id, userId } });
    if (!address) {
      res.status(404).json({ success: false, error: 'Address not found' });
      return;
    }

    await prisma.address.delete({ where: { id } });

    // If deleted address was default, make the next one default
    if (address.isDefault) {
      const next = await prisma.address.findFirst({ where: { userId }, orderBy: { createdAt: 'asc' } });
      if (next) await prisma.address.update({ where: { id: next.id }, data: { isDefault: true } });
    }

    res.json({ success: true, message: 'Address deleted' });
  } catch (err) {
    console.error('deleteAddress error:', err);
    res.status(500).json({ success: false, error: 'Failed to delete address' });
  }
};
