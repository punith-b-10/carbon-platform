import { Router } from 'express';
import { createEmissionLog, getEmissionLogs, deleteEmissionLog } from '../controllers/emissionsController';
import { authenticate } from '../middleware/auth';
import { validate } from '../middleware/validate';
import { strictRateLimiter } from '../middleware/rateLimiter';
import { emissionLogSchema } from '../utils/validation';

const router = Router();

router.use(authenticate);

router.post('/', strictRateLimiter, validate(emissionLogSchema), createEmissionLog);
router.get('/', getEmissionLogs);
router.delete('/:id', deleteEmissionLog);

export default router;
