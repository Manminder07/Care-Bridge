import { Router } from 'express';
import { protect, authorize } from '../middleware/auth.js';
import { validate } from '../middleware/validate.js';
import { uploadRecord } from '../middleware/upload.js';
import { ROLES } from '../utils/constants.js';
import { recordValidators } from '../validators/recordValidator.js';
import * as controller from '../controllers/recordController.js';

const router = Router();

router.use(protect, authorize(ROLES.PATIENT));
router.post('/', uploadRecord, validate(recordValidators.create), controller.create);
router.get('/my', validate(recordValidators.list), controller.getMy);
router.get('/:id', validate(recordValidators.getById), controller.getById);
router.delete('/:id', validate(recordValidators.remove), controller.remove);

export default router;