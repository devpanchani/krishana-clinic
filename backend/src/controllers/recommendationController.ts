import { Request, Response } from 'express';
import { prisma } from '../lib/prisma';
import { z } from 'zod';

// ─── POST /api/recommendations ────────────────────────────────────────────────
const createRecommendationSchema = z.object({
  patientId: z.string().min(1),
  productId: z.string().min(1),
  note:      z.string().max(500).optional(),
});

export const createRecommendation = async (req: Request, res: Response): Promise<void> => {
  try {
    const doctorId = req.user!.id;
    const parsed   = createRecommendationSchema.safeParse(req.body);

    if (!parsed.success) {
      res.status(400).json({ success: false, error: parsed.error.flatten().fieldErrors });
      return;
    }

    const { patientId, productId, note } = parsed.data;

    // Verify patient exists
    const patient = await prisma.user.findFirst({ where: { id: patientId, role: 'PATIENT' } });
    if (!patient) {
      res.status(404).json({ success: false, error: 'Patient not found' });
      return;
    }

    // Verify product exists
    const product = await prisma.product.findUnique({ where: { id: productId, isActive: true } });
    if (!product) {
      res.status(404).json({ success: false, error: 'Product not found' });
      return;
    }

    const recommendation = await prisma.doctorRecommendation.create({
      data: { doctorId, patientId, productId, note: note ?? null },
      include: {
        product: { select: { id: true, name: true, imageUrls: true, price: true, slug: true } },
        doctor:  { select: { id: true, name: true } },
      },
    });

    res.status(201).json({ success: true, message: 'Product recommended successfully', data: recommendation });
  } catch (err) {
    console.error('createRecommendation error:', err);
    res.status(500).json({ success: false, error: 'Failed to create recommendation' });
  }
};

// ─── GET /api/recommendations/my ─────────────────────────────────────────────
export const getMyRecommendations = async (req: Request, res: Response): Promise<void> => {
  try {
    const patientId = req.user!.id;

    const recommendations = await prisma.doctorRecommendation.findMany({
      where:   { patientId },
      orderBy: { createdAt: 'desc' },
      include: {
        product: {
          select: {
            id: true, name: true, slug: true, imageUrls: true,
            price: true, discountPrice: true, doshaType: true, category: true,
          },
        },
        doctor: { select: { id: true, name: true } },
      },
    });

    res.json({ success: true, data: recommendations });
  } catch (err) {
    console.error('getMyRecommendations error:', err);
    res.status(500).json({ success: false, error: 'Failed to fetch recommendations' });
  }
};

// ─── DELETE /api/recommendations/:id ─────────────────────────────────────────
export const deleteRecommendation = async (req: Request, res: Response): Promise<void> => {
  try {
    const doctorId = req.user!.id;
    const { id }   = req.params;

    const rec = await prisma.doctorRecommendation.findFirst({
      where: { id, doctorId },
    });

    if (!rec) {
      res.status(404).json({ success: false, error: 'Recommendation not found' });
      return;
    }

    await prisma.doctorRecommendation.delete({ where: { id } });
    res.json({ success: true, message: 'Recommendation removed' });
  } catch (err) {
    console.error('deleteRecommendation error:', err);
    res.status(500).json({ success: false, error: 'Failed to delete recommendation' });
  }
};
