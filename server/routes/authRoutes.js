import { Router } from 'express';
import { authLimiter } from '../middleware/rateLimiter.js';
import { protect } from '../middleware/auth.js';
import { validate } from '../middleware/validate.js';
import { authValidators } from '../validators/authValidator.js';
import * as controller from '../controllers/authController.js';

const router = Router();

router.post('/register', authLimiter, validate(authValidators.register), controller.register);
router.post('/login', authLimiter, validate(authValidators.login), controller.login);
router.get('/me', protect, controller.getMe);
router.put('/change-password', protect, validate(authValidators.changePassword), controller.changePassword);

export default router;