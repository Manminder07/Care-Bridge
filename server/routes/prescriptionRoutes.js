import { Router } from 'express';
import { protect, authorize } from '../middleware/auth.js';
import { validate } from '../middleware/validate.js';
import { ROLES } from '../utils/constants.js';
import { prescriptionValidators } from '../validators/prescriptionValidator.js';
import * as controller from '../controllers/prescriptionController.js';

const router = Router();

router.use(protect);
router.get('/my', authorize(ROLES.PATIENT), validate(prescriptionValidators.list), controller.getMy);
router.get('/:id', validate(prescriptionValidators.getById), controller.getById);
router.put('/:id', authorize(ROLES.DOCTOR), validate(prescriptionValidators.update), controller.update);

export default router;