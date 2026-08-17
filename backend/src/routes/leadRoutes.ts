import { Router } from 'express';
import { createLead } from '../controllers/leadController';

const router = Router();

router.post('/', createLead as any);

export default router;
