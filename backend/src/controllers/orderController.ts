import { Request, Response } from 'express';
import { prisma } from '../lib/prisma';
import { uploadToCloudinary } from '../lib/cloudinary';
import { z } from 'zod';

// ─── Validation ───────────────────────────────────────────────────────────────
const checkoutSchema = z.object({
  addressId: z.string().min(1),
  utrNumber: z.string().regex(/^\d{12}$/, 'UTR number must be exactly 12 digits'),
  items: z.array(z.object({
    productId: z.string().min(1),
    quantity:  z.number().int().min(1),
  })).min(1),
});

// ─── POST /api/orders/checkout ────────────────────────────────────────────────
export const checkout = async (req: Request, res: Response): Promise<void> => {
  try {
    const userId = req.user!.id;
    const file = req.file; // from multer

    if (!file) {
      res.status(400).json({ success: false, error: 'Payment screenshot is required' });
      return;
    }

    // Parse body (form data comes as strings)
    const bodyParsed = {
      addressId: req.body.addressId,
      utrNumber: req.body.utrNumber,
      items: typeof req.body.items === 'string'
        ? JSON.parse(req.body.items)
        : req.body.items,
    };

    const parsed = checkoutSchema.safeParse(bodyParsed);
    if (!parsed.success) {
      res.status(400).json({ success: false, error: parsed.error.flatten().fieldErrors });
      return;
    }

    const { addressId, utrNumber, items } = parsed.data;

    // Verify address belongs to user
    const address = await prisma.address.findFirst({ where: { id: addressId, userId } });
    if (!address) {
      res.status(400).json({ success: false, error: 'Invalid delivery address' });
      return;
    }

    // Check UTR uniqueness
    const existingOrder = await prisma.order.findUnique({ where: { utrNumber } });
    if (existingOrder) {
      res.status(409).json({ success: false, error: 'UTR number already used' });
      return;
    }

    // Fetch products & validate inventory
    const productIds = items.map((i: any) => i.productId);
    const products = await prisma.product.findMany({
      where: { id: { in: productIds }, isActive: true },
    });

    if (products.length !== productIds.length) {
      res.status(400).json({ success: false, error: 'One or more products are unavailable' });
      return;
    }

    const orderItemsData: { productId: string; quantity: number; priceAtTime: number }[] = [];
    let totalAmount = 0;

    for (const item of items) {
      const product = products.find((p: any) => p.id === item.productId)!;
      if (product.inventoryCount < item.quantity) {
        res.status(400).json({
          success: false,
          error: `Insufficient stock for "${product.name}". Available: ${product.inventoryCount}`,
        });
        return;
      }
      const priceAtTime = Number(product.discountPrice ?? product.price);
      totalAmount += priceAtTime * item.quantity;
      orderItemsData.push({
        productId: item.productId,
        quantity: item.quantity,
        priceAtTime,
      });
    }

    // Upload screenshot to Cloudinary
    const paymentScreenshotUrl = await uploadToCloudinary(file.buffer, 'ayurved-payments');

    // Create order + items + decrement inventory in a transaction
    const order = await prisma.$transaction(async (tx) => {
      const newOrder = await tx.order.create({
        data: {
          userId,
          addressId,
          totalAmount,
          utrNumber,
          paymentScreenshotUrl,
          status: 'PENDING_VERIFICATION',
          items: { create: orderItemsData },
        },
        include: {
          items: { include: { product: { select: { name: true, imageUrls: true } } } },
          address: true,
        },
      });

      // Decrement inventory
      for (const item of items) {
        await tx.product.update({
          where: { id: item.productId },
          data: { inventoryCount: { decrement: item.quantity } },
        });
      }

      return newOrder;
    });

    res.status(201).json({
      success: true,
      message: 'Order placed successfully! We will verify your payment within 2-4 hours.',
      data: {
        orderId: order.id,
        totalAmount: order.totalAmount,
        status: order.status,
        utrNumber: order.utrNumber,
      },
    });
  } catch (err) {
    console.error('checkout error:', err);
    res.status(500).json({ success: false, error: 'Failed to place order' });
  }
};

// ─── GET /api/orders/my ───────────────────────────────────────────────────────
export const getMyOrders = async (req: Request, res: Response): Promise<void> => {
  try {
    const userId = req.user!.id;

    const orders = await prisma.order.findMany({
      where: { userId },
      orderBy: { createdAt: 'desc' },
      include: {
        items: {
          include: {
            product: {
              select: { name: true, imageUrls: true, slug: true },
            },
          },
        },
        address: true,
      },
    });

    res.json({ success: true, data: orders });
  } catch (err) {
    console.error('getMyOrders error:', err);
    res.status(500).json({ success: false, error: 'Failed to fetch orders' });
  }
};
