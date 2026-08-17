import { Request, Response } from 'express';
import { prisma } from '../lib/prisma';

// ─── GET /api/analytics/revenue ──────────────────────────────────────────────
export const getRevenueAnalytics = async (req: Request, res: Response): Promise<void> => {
  try {
    const { period = 'monthly' } = req.query;

    // Get the last 12 months of revenue data
    const months = [];
    for (let i = 11; i >= 0; i--) {
      const d = new Date();
      d.setMonth(d.getMonth() - i);
      d.setDate(1);
      d.setHours(0, 0, 0, 0);
      const end = new Date(d);
      end.setMonth(end.getMonth() + 1);

      const result = await prisma.order.aggregate({
        where: {
          status: { notIn: ['CANCELLED', 'PENDING_VERIFICATION'] },
          createdAt: { gte: d, lt: end },
        },
        _sum:   { totalAmount: true },
        _count: { id: true },
      });

      months.push({
        month:   d.toLocaleDateString('en-IN', { month: 'short', year: '2-digit' }),
        revenue: Number(result._sum.totalAmount ?? 0),
        orders:  result._count.id,
      });
    }

    const totalRevenue = await prisma.order.aggregate({
      where: { status: { notIn: ['CANCELLED', 'PENDING_VERIFICATION'] } },
      _sum: { totalAmount: true },
    });

    res.json({
      success: true,
      data: {
        chartData: months,
        totalRevenue: Number(totalRevenue._sum.totalAmount ?? 0),
      },
    });
  } catch (err) {
    console.error('getRevenueAnalytics error:', err);
    res.status(500).json({ success: false, error: 'Failed to fetch revenue analytics' });
  }
};

// ─── GET /api/analytics/appointments ─────────────────────────────────────────
export const getAppointmentAnalytics = async (req: Request, res: Response): Promise<void> => {
  try {
    const [total, completed, cancelled, online, offline, byStatus] = await Promise.all([
      prisma.appointment.count(),
      prisma.appointment.count({ where: { status: 'COMPLETED' } }),
      prisma.appointment.count({ where: { status: 'CANCELLED' } }),
      prisma.appointment.count({ where: { type: 'ONLINE' } }),
      prisma.appointment.count({ where: { type: 'OFFLINE' } }),
      prisma.appointment.groupBy({
        by: ['status'],
        _count: { id: true },
      }),
    ]);

    // Top time slots
    const appointments = await prisma.appointment.findMany({
      select: { startTime: true },
      where: { status: { notIn: ['CANCELLED'] } },
    });

    const slotCounts: Record<string, number> = {};
    for (const a of appointments) {
      slotCounts[a.startTime] = (slotCounts[a.startTime] ?? 0) + 1;
    }
    const topSlots = Object.entries(slotCounts)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 5)
      .map(([slot, count]) => ({ slot, count }));

    res.json({
      success: true,
      data: {
        total,
        completed,
        cancelled,
        completionRate: total > 0 ? Math.round((completed / total) * 100) : 0,
        typeBreakdown:  [
          { name: 'Online',  value: online },
          { name: 'Offline', value: offline },
        ],
        statusBreakdown: byStatus.map((s) => ({ status: s.status, count: s._count.id })),
        topSlots,
      },
    });
  } catch (err) {
    console.error('getAppointmentAnalytics error:', err);
    res.status(500).json({ success: false, error: 'Failed to fetch appointment analytics' });
  }
};

// ─── GET /api/analytics/products ─────────────────────────────────────────────
export const getProductAnalytics = async (req: Request, res: Response): Promise<void> => {
  try {
    // Top products by sales quantity
    const topProducts = await prisma.orderItem.groupBy({
      by:      ['productId'],
      _sum:    { quantity: true },
      _count:  { id: true },
      orderBy: { _sum: { quantity: 'desc' } },
      take:    10,
    });

    const productIds = topProducts.map((p) => p.productId);
    const products   = await prisma.product.findMany({
      where: { id: { in: productIds } },
      select: { id: true, name: true, imageUrls: true, inventoryCount: true, category: true },
    });

    const enriched = topProducts.map((tp) => {
      const product = products.find((p) => p.id === tp.productId);
      return {
        ...product,
        totalSold: tp._sum.quantity ?? 0,
        totalOrders: tp._count.id,
      };
    });

    // Low stock items
    const lowStock = await prisma.product.findMany({
      where:   { inventoryCount: { lte: 10 }, isActive: true },
      select:  { id: true, name: true, inventoryCount: true, category: true },
      orderBy: { inventoryCount: 'asc' },
    });

    res.json({
      success: true,
      data: { topProducts: enriched, lowStock },
    });
  } catch (err) {
    console.error('getProductAnalytics error:', err);
    res.status(500).json({ success: false, error: 'Failed to fetch product analytics' });
  }
};

// ─── GET /api/analytics/patients ─────────────────────────────────────────────
export const getPatientAnalytics = async (req: Request, res: Response): Promise<void> => {
  try {
    const thirtyDaysAgo = new Date();
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);

    const [total, newPatients, consultations] = await Promise.all([
      prisma.user.count({ where: { role: 'PATIENT' } }),
      prisma.user.count({ where: { role: 'PATIENT', createdAt: { gte: thirtyDaysAgo } } }),
      prisma.consultation.findMany({
        select: { symptoms: true },
        take: 200,
        orderBy: { createdAt: 'desc' },
      }),
    ]);

    // Repeat patients (more than 1 appointment)
    const repeatData = await prisma.appointment.groupBy({
      by: ['patientId'],
      _count: { id: true },
      having: { id: { _count: { gt: 1 } } },
    });

    // Common symptoms (word frequency analysis)
    const wordCounts: Record<string, number> = {};
    for (const c of consultations) {
      const words = c.symptoms.toLowerCase().split(/[\s,;.]+/).filter((w) => w.length > 3);
      for (const w of words) {
        wordCounts[w] = (wordCounts[w] ?? 0) + 1;
      }
    }

    const commonSymptoms = Object.entries(wordCounts)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 10)
      .map(([symptom, count]) => ({ symptom, count }));

    res.json({
      success: true,
      data: {
        total,
        newThisMonth:  newPatients,
        repeatPatients: repeatData.length,
        commonSymptoms,
      },
    });
  } catch (err) {
    console.error('getPatientAnalytics error:', err);
    res.status(500).json({ success: false, error: 'Failed to fetch patient analytics' });
  }
};
