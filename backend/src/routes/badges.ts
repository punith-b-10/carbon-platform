import { Router } from 'express';
import { getAllBadges, getUserBadges } from '../controllers/badgesController';
import { authenticate } from '../middleware/auth';

const router = Router();

router.use(authenticate);

router.get('/', getAllBadges);
router.get('/mine', getUserBadges);

export default router;
