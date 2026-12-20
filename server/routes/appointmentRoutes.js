import { Router } from 'express';
import { protect, authorize } from '../middleware/auth.js';
import { validate } from '../middleware/validate.js';
import { ROLES } from '../utils/constants.js';
import { appointmentValidators } from '../validators/appointmentValidator.js';
import { prescriptionValidators } from '../validators/prescriptionValidator.js';
import { reviewValidators } from '../validators/reviewValidator.js';
import * as controller from '../controllers/appointmentController.js';
import * as prescriptionController from '../controllers/prescriptionController.js';
import * as reviewController from '../controllers/reviewController.js';

const router = Router();

router.use(protect);

// Static routes before /:id.
router.post('/', authorize(ROLES.PATIENT), validate(appointmentValidators.create), controller.create);
router.get('/my', authorize(ROLES.PATIENT), validate(appointmentValidators.list), controller.getMy);
router.get('/doctor', authorize(ROLES.DOCTOR), validate(appointmentValidators.list), controller.getDoctor);

router.get('/:id', validate(appointmentValidators.getById), controller.getById);
router.patch('/:id/cancel', validate(appointmentValidators.cancel), controller.cancel);
router.patch('/:id/confirm', authorize(ROLES.DOCTOR), validate(appointmentValidators.confirm), controller.confirm);
router.patch('/:id/complete', authorize(ROLES.DOCTOR), validate(appointmentValidators.complete), controller.complete);
router.patch('/:id/no-show', authorize(ROLES.DOCTOR), validate(appointmentValidators.noShow), controller.noShow);
router.patch('/:id/share-records', authorize(ROLES.PATIENT), validate(appointmentValidators.shareRecords), controller.shareRecords);

// Nested resources owned by Developer B.
router.post(
  '/:id/prescription',
  authorize(ROLES.DOCTOR),
  validate(prescriptionValidators.create),
  prescriptionController.create,
);
router.post(
  '/:id/review',
  authorize(ROLES.PATIENT),
  validate(reviewValidators.create),
  reviewController.create,
);

export default router;