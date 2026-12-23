import { Router } from 'express';
import { protect, authorize } from '../middleware/auth.js';
import { validate } from '../middleware/validate.js';
import { ROLES } from '../utils/constants.js';
import { userValidators } from '../validators/userValidator.js';
import { doctorValidators } from '../validators/doctorValidator.js';
import { appointmentValidators } from '../validators/appointmentValidator.js';
import * as controller from '../controllers/adminController.js';
import * as appointmentController from '../controllers/appointmentController.js';

const router = Router();

router.use(protect, authorize(ROLES.ADMIN));
router.get('/stats', controller.stats);
router.get('/users', validate(userValidators.list), controller.listUsers);
router.patch('/users/:id/status', validate(userValidators.updateStatus), controller.updateUserStatus);
router.get('/doctors', validate(doctorValidators.adminList), controller.listDoctors);
router.patch('/doctors/:id/verify', validate(doctorValidators.verify), controller.verifyDoctor);
router.get('/appointments', validate(appointmentValidators.adminList), appointmentController.adminList);

export default router;