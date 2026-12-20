import { Router } from 'express';
import { protect, authorize } from '../middleware/auth.js';
import { validate } from '../middleware/validate.js';
import { ROLES } from '../utils/constants.js';
import { reviewValidators } from '../validators/reviewValidator.js';
import * as controller from '../controllers/reviewController.js';

const router = Router();

router.use(protect);
router.put('/:id', authorize(ROLES.PATIENT), validate(reviewValidators.update), controller.update);
router.delete(
  '/:id',
  authorize(ROLES.PATIENT, ROLES.ADMIN),
  validate(reviewValidators.remove),
  controller.remove,
);

export default router;