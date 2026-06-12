import { Router } from 'express';
import { getProfile, updateProfile } from '../controllers/usersController';
import { authenticate } from '../middleware/auth';
import { validate } from '../middleware/validate';
import { updateUserSchema } from '../utils/validation';

const router = Router();

router.use(authenticate);

router.get('/profile', getProfile);
router.patch('/profile', validate(updateUserSchema), updateProfile);

export default router;
