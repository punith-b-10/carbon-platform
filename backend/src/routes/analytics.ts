import { Router } from 'express';
import { getDashboardStats, getWeeklyChart, getMonthlyChart } from '../controllers/analyticsController';
import { authenticate } from '../middleware/auth';

const router = Router();

router.use(authenticate);

router.get('/dashboard', getDashboardStats);
router.get('/weekly', getWeeklyChart);
router.get('/monthly', getMonthlyChart);

export default router;
