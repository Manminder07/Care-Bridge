import { Router } from 'express';
import { protect, authorize } from '../middleware/auth.js';
import { validate } from '../middleware/validate.js';
import { ROLES } from '../utils/constants.js';
import { specializationValidators } from '../validators/specializationValidator.js';
import * as controller from '../controllers/specializationController.js';

const router = Router();

router.get('/', validate(specializationValidators.upsert), controller.list);

router.use(protect, authorize(ROLES.ADMIN));
router.post('/', validate(specializationValidators.upsert), controller.create);
router.put('/:id', validate(specializationValidators.upsert), controller.update);
router.delete('/:id', controller.remove);

export default router;