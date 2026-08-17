import { Request, Response } from 'express';
import { prisma } from '../lib/prisma';
import { z } from 'zod';

// ─── Validation ───────────────────────────────────────────────────────────────
const productSchema = z.object({
  name:               z.string().min(2).max(200),
  slug:               z.string().min(2).max(200),
  description:        z.string().min(10),
  ingredients:        z.string().optional().nullable(),
  benefits:           z.string().optional().nullable(),
  dosageInstructions: z.string().optional().nullable(),
  price:              z.number().positive(),
  discountPrice:      z.number().positive().optional().nullable(),
  imageUrls:          z.array(z.string().url()).min(1),
  category:           z.string().min(2),
  doshaType:          z.enum(['VATA', 'PITTA', 'KAPHA', 'TRIDOSHIC', 'UNKNOWN']).default('TRIDOSHIC'),
  inventoryCount:     z.number().int().min(0).default(0),
  isFeatured:         z.boolean().default(false),
});

// ─── GET /api/products ────────────────────────────────────────────────────────
export const getProducts = async (req: Request, res: Response): Promise<void> => {
  try {
    const {
      category,
      doshaType,
      search,
      page = '1',
      limit = '12',
      sort = 'createdAt',
      order = 'desc',
    } = req.query;

    const skip = (Number(page) - 1) * Number(limit);

    const where: any = { isActive: true };

    if (category) where.category = { equals: category as string, mode: 'insensitive' };
    if (doshaType) where.doshaType = doshaType as string;
    if (search) {
      where.OR = [
        { name: { contains: search as string, mode: 'insensitive' } },
        { description: { contains: search as string, mode: 'insensitive' } },
        { category: { contains: search as string, mode: 'insensitive' } },
      ];
    }

    const [products, total] = await Promise.all([
      prisma.product.findMany({
        where,
        skip,
        take: Number(limit),
        orderBy: { [sort as string]: order as 'asc' | 'desc' },
        select: {
          id: true, name: true, slug: true, description: true,
          price: true, discountPrice: true, imageUrls: true,
          category: true, doshaType: true, inventoryCount: true,
          isFeatured: true, isActive: true,
        },
      }),
      prisma.product.count({ where }),
    ]);

    // Get distinct categories for filter
    const categories = await prisma.product.findMany({
      where: { isActive: true },
      select: { category: true },
      distinct: ['category'],
    });

    res.json({
      success: true,
      data: products,
      meta: {
        total,
        page: Number(page),
        limit: Number(limit),
        pages: Math.ceil(total / Number(limit)),
        categories: categories.map((c) => c.category),
      },
    });
  } catch (err) {
    console.error('getProducts error:', err);
    res.status(500).json({ success: false, error: 'Failed to fetch products' });
  }
};

// ─── GET /api/products/:slug ──────────────────────────────────────────────────
export const getProductBySlug = async (req: Request, res: Response): Promise<void> => {
  try {
    const product = await prisma.product.findUnique({
      where: { slug: req.params.slug, isActive: true },
      include: {
        reviews: {
          where: { isApproved: true },
          include: { user: { select: { name: true, avatar: true } } },
          orderBy: { createdAt: 'desc' },
          take: 10,
        },
      },
    });

    if (!product) {
      res.status(404).json({ success: false, error: 'Product not found' });
      return;
    }

    res.json({ success: true, data: product });
  } catch (err) {
    console.error('getProductBySlug error:', err);
    res.status(500).json({ success: false, error: 'Failed to fetch product' });
  }
};

// ─── POST /api/products (Admin/Doctor) ───────────────────────────────────────
export const createProduct = async (req: Request, res: Response): Promise<void> => {
  try {
    const parsed = productSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ success: false, error: parsed.error.flatten().fieldErrors });
      return;
    }

    const product = await prisma.product.create({ data: parsed.data as any });
    res.status(201).json({ success: true, message: 'Product created', data: product });
  } catch (err: any) {
    if (err.code === 'P2002') {
      res.status(409).json({ success: false, error: 'Product slug already exists' });
      return;
    }
    console.error('createProduct error:', err);
    res.status(500).json({ success: false, error: 'Failed to create product' });
  }
};

// ─── PUT /api/products/:id (Admin/Doctor) ────────────────────────────────────
export const updateProduct = async (req: Request, res: Response): Promise<void> => {
  try {
    const parsed = productSchema.partial().safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ success: false, error: parsed.error.flatten().fieldErrors });
      return;
    }

    const product = await prisma.product.update({
      where: { id: req.params.id },
      data: parsed.data as any,
    });

    res.json({ success: true, message: 'Product updated', data: product });
  } catch (err: any) {
    if (err.code === 'P2025') {
      res.status(404).json({ success: false, error: 'Product not found' });
      return;
    }
    console.error('updateProduct error:', err);
    res.status(500).json({ success: false, error: 'Failed to update product' });
  }
};
