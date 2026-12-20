import { Router } from 'express';
import { protect } from '../middleware/auth.js';
import { validate } from '../middleware/validate.js';
import { uploadPhoto } from '../middleware/upload.js';
import { userValidators } from '../validators/userValidator.js';
import * as controller from '../controllers/userController.js';

const router = Router();

router.use(protect);
router.put('/profile', validate(userValidators.updateProfile), controller.updateProfile);
router.put('/avatar', uploadPhoto, controller.updateAvatar);
router.delete('/avatar', controller.deleteAvatar);

export default router;