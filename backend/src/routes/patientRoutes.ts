import { Router } from 'express';
import {
  getProfile,
  updateProfile,
  addAddress,
  setDefaultAddress,
  deleteAddress,
} from '../controllers/patientController';
import { authMiddleware } from '../middlewares/authMiddleware';

const router = Router();

// All patient routes are protected
router.use(authMiddleware);

// Profile
router.get('/profile', getProfile);
router.put('/profile', updateProfile);

// Addresses
router.post('/address', addAddress);
router.put('/address/:id/default', setDefaultAddress);
router.delete('/address/:id', deleteAddress);

export default router;
