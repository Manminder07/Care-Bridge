import { Router } from 'express';
import { protect, authorize } from '../middleware/auth.js';
import { ROLES } from '../utils/constants.js';
import * as controller from '../controllers/dashboardController.js';

const router = Router();

router.use(protect);
router.get('/patient', authorize(ROLES.PATIENT), controller.patient);
router.get('/doctor', authorize(ROLES.DOCTOR), controller.doctor);

export default router;