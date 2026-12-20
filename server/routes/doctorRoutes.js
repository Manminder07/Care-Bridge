import { Router } from 'express';
import { protect, authorize } from '../middleware/auth.js';
import { validate } from '../middleware/validate.js';
import { uploadLicense } from '../middleware/upload.js';
import { ROLES } from '../utils/constants.js';
import { doctorValidators } from '../validators/doctorValidator.js';
import { reviewValidators } from '../validators/reviewValidator.js';
import * as controller from '../controllers/doctorController.js';
import * as reviewController from '../controllers/reviewController.js';

const router = Router();

// Public routes (static sub-paths first, then /:id last).
router.get('/', validate(doctorValidators.list), controller.list);
router.get('/:id/reviews', validate(reviewValidators.list), reviewController.listForDoctor);
router.get('/:id/slots', validate(doctorValidators.getSlots), controller.getSlots);

// Doctor-only routes - apply protect per route so public /:id stays public.
router.put(
  '/profile',
  protect,
  authorize(ROLES.DOCTOR),
  validate(doctorValidators.updateProfile),
  controller.updateProfile,
);
router.put(
  '/license',
  protect,
  authorize(ROLES.DOCTOR),
  uploadLicense,
  validate(doctorValidators.uploadLicense),
  controller.uploadLicense,
);

router.get('/:id', validate(doctorValidators.getById), controller.getById);

export default router;