import { Request, Response } from 'express';
import { prisma } from '../lib/prisma';
import { sendTextMessage } from '../services/whatsappService';

// ─── GET /api/orders (Admin/Doctor — all orders) ──────────────────────────────
export const getAllOrders = async (req: Request, res: Response): Promise<void> => {
  try {
    const { status, page = '1', limit = '20' } = req.query;

    const pageNum  = parseInt(page as string) || 1;
    const limitNum = parseInt(limit as string) || 20;
    const skip     = (pageNum - 1) * limitNum;

    const where: any = {};
    if (status) where.status = status;

    const [orders, total] = await Promise.all([
      prisma.order.findMany({
        where,
        orderBy: { createdAt: 'desc' },
        skip,
        take: limitNum,
        include: {
          user: { select: { id: true, name: true, phone: true, email: true } },
          address: true,
          items: {
            include: {
              product: { select: { name: true, imageUrls: true, slug: true } },
            },
          },
        },
      }),
      prisma.order.count({ where }),
    ]);

    res.json({
      success: true,
      data: orders,
      pagination: { page: pageNum, limit: limitNum, total, pages: Math.ceil(total / limitNum) },
    });
  } catch (err) {
    console.error('getAllOrders error:', err);
    res.status(500).json({ success: false, error: 'Failed to fetch orders' });
  }
};

// ─── PUT /api/orders/:id/verify ───────────────────────────────────────────────
export const verifyOrder = async (req: Request, res: Response): Promise<void> => {
  try {
    const { id } = req.params;

    const order = await prisma.order.findUnique({
      where: { id },
      include: {
        user: { select: { name: true, phone: true } },
        items: { include: { product: { select: { name: true } } } },
      },
    });

    if (!order) {
      res.status(404).json({ success: false, error: 'Order not found' });
      return;
    }

    if (order.status !== 'PENDING_VERIFICATION') {
      res.status(400).json({ success: false, error: 'Order is not pending verification' });
      return;
    }

    const updated = await prisma.order.update({
      where: { id },
      data: { status: 'PAID', verifiedAt: new Date() },
    });

    // Send WhatsApp notification (fire-and-forget)
    if (order.user.phone) {
      const itemNames = order.items.map((i) => i.product.name).join(', ');
      sendTextMessage(
        order.user.phone,
        `🌿 *Krishna Ayurved & Panchkarma Centre*\n\n✅ *Payment Verified!*\n\nHello ${order.user.name ?? 'Patient'},\n\nYour payment for Order #${id.slice(-8).toUpperCase()} has been verified.\n\n🛍️ Items: ${itemNames}\n💰 Amount: ₹${Number(order.totalAmount).toLocaleString('en-IN')}\n\nWe will pack and ship your order soon. You'll receive another update when it's dispatched!\n\n_Thank you for choosing Krishna Ayurved_ 🌱`
      ).catch(() => {});
    }

    res.json({ success: true, message: 'Order verified successfully', data: updated });
  } catch (err) {
    console.error('verifyOrder error:', err);
    res.status(500).json({ success: false, error: 'Failed to verify order' });
  }
};

// ─── PUT /api/orders/:id/status ───────────────────────────────────────────────
export const updateOrderStatus = async (req: Request, res: Response): Promise<void> => {
  try {
    const { id } = req.params;
    const { status, trackingId } = req.body;

    const validStatuses = ['PACKED', 'SHIPPED', 'DELIVERED'];
    if (!validStatuses.includes(status)) {
      res.status(400).json({ success: false, error: `Status must be one of: ${validStatuses.join(', ')}` });
      return;
    }

    const order = await prisma.order.findUnique({
      where: { id },
      include: { user: { select: { name: true, phone: true } } },
    });

    if (!order) {
      res.status(404).json({ success: false, error: 'Order not found' });
      return;
    }

    const data: any = { status };
    if (status === 'SHIPPED' && trackingId) data.trackingId = trackingId;

    const updated = await prisma.order.update({ where: { id }, data });

    // Send WhatsApp for shipped/delivered
    if (order.user.phone && (status === 'SHIPPED' || status === 'DELIVERED')) {
      const statusMsg = status === 'SHIPPED'
        ? `📦 Your order #${id.slice(-8).toUpperCase()} has been *shipped*!\n${trackingId ? `🔍 Tracking ID: ${trackingId}` : ''}\n\nExpected delivery: 3-5 business days.`
        : `✅ Your order #${id.slice(-8).toUpperCase()} has been *delivered*! 🎉\n\nWe hope you enjoy your Ayurvedic products. Stay healthy! 🌱`;

      sendTextMessage(
        order.user.phone,
        `🌿 *Krishna Ayurved & Panchkarma Centre*\n\nHello ${order.user.name ?? 'Patient'},\n\n${statusMsg}\n\nFor queries: +91 98983 44040`
      ).catch(() => {});
    }

    res.json({ success: true, message: `Order status updated to ${status}`, data: updated });
  } catch (err) {
    console.error('updateOrderStatus error:', err);
    res.status(500).json({ success: false, error: 'Failed to update order status' });
  }
};

// ─── PUT /api/orders/:id/cancel ───────────────────────────────────────────────
export const cancelOrder = async (req: Request, res: Response): Promise<void> => {
  try {
    const { id } = req.params;
    const { reason = 'Cancelled by clinic' } = req.body;

    const order = await prisma.order.findUnique({
      where: { id },
      include: {
        user: { select: { name: true, phone: true } },
        items: { include: { product: { select: { name: true } } } },
      },
    });

    if (!order) {
      res.status(404).json({ success: false, error: 'Order not found' });
      return;
    }

    if (order.status === 'CANCELLED') {
      res.status(400).json({ success: false, error: 'Order is already cancelled' });
      return;
    }

    // Cancel order & restore inventory in a transaction
    await prisma.$transaction(async (tx) => {
      await tx.order.update({
        where: { id },
        data: { status: 'CANCELLED', cancellationReason: reason },
      });

      // Restore inventory for each item
      for (const item of order.items) {
        await tx.product.update({
          where: { id: item.productId },
          data: { inventoryCount: { increment: item.quantity } },
        });
      }
    });

    // Send WhatsApp notification
    if (order.user.phone) {
      sendTextMessage(
        order.user.phone,
        `🌿 *Krishna Ayurved & Panchkarma Centre*\n\nHello ${order.user.name ?? 'Patient'},\n\n❌ Your order #${id.slice(-8).toUpperCase()} has been *cancelled*.\n\n📝 Reason: ${reason}\n\nIf you have any questions, please contact us at +91 98983 44040.`
      ).catch(() => {});
    }

    res.json({ success: true, message: 'Order cancelled successfully' });
  } catch (err) {
    console.error('cancelOrder error:', err);
    res.status(500).json({ success: false, error: 'Failed to cancel order' });
  }
};
