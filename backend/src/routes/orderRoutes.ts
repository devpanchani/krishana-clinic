import { Router } from 'express';
import multer from 'multer';
import { checkout, getMyOrders } from '../controllers/orderController';
import { getAllOrders, verifyOrder, updateOrderStatus, cancelOrder } from '../controllers/adminOrderController';
import { authMiddleware } from '../middlewares/authMiddleware';
import { requireRole } from '../middlewares/roleMiddleware';

// Multer: memory storage for Cloudinary stream upload
const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 5 * 1024 * 1024 }, // 5MB
  fileFilter: (_req, file, cb) => {
    if (file.mimetype.startsWith('image/')) cb(null, true);
    else cb(new Error('Only image files are allowed'));
  },
});

const router = Router();

// All order routes are protected
router.use(authMiddleware);

// Patient routes
router.post('/checkout', upload.single('screenshot'), checkout);
router.get('/my',        getMyOrders);

// Admin/Doctor routes
router.get('/',          requireRole(['DOCTOR', 'ADMIN']), getAllOrders);
router.put('/:id/verify', requireRole(['DOCTOR', 'ADMIN']), verifyOrder);
router.put('/:id/status', requireRole(['DOCTOR', 'ADMIN']), updateOrderStatus);
router.put('/:id/cancel', requireRole(['DOCTOR', 'ADMIN']), cancelOrder);

export default router;
