import { Router } from 'express';
import { protect, authorize } from '../middleware/auth.js';
import { validate } from '../middleware/validate.js';
import { ROLES } from '../utils/constants.js';
import { availabilityValidators } from '../validators/availabilityValidator.js';
import * as controller from '../controllers/availabilityController.js';

const router = Router();

router.use(protect, authorize(ROLES.DOCTOR));
router.get('/my', controller.getMy);
router.put('/', validate(availabilityValidators.upsert), controller.upsert);
router.post('/leaves', validate(availabilityValidators.addLeave), controller.addLeave);
router.delete('/leaves/:leaveId', validate(availabilityValidators.removeLeave), controller.removeLeave);

export default router;