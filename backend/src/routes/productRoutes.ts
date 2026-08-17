import { Router } from 'express';
import { getProducts, getProductBySlug, createProduct, updateProduct } from '../controllers/productController';
import { authMiddleware } from '../middlewares/authMiddleware';
import { requireRole } from '../middlewares/roleMiddleware';

const router = Router();

// Public
router.get('/', getProducts);
router.get('/:slug', getProductBySlug);

// Admin/Doctor only
router.post('/', authMiddleware, requireRole(['DOCTOR', 'ADMIN']), createProduct);
router.put('/:id', authMiddleware, requireRole(['DOCTOR', 'ADMIN']), updateProduct);

export default router;
