import { Router } from 'express';
import { getRecommendations, updateRecommendationStatus } from '../controllers/recommendationsController';
import { authenticate } from '../middleware/auth';
import { validate } from '../middleware/validate';
import { recommendationActionSchema } from '../utils/validation';

const router = Router();

router.use(authenticate);

router.get('/', getRecommendations);
router.patch('/:id/status', validate(recommendationActionSchema), updateRecommendationStatus);

export default router;
