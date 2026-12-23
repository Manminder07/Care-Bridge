import { Router } from 'express';
import { protect, authorize } from '../middleware/auth.js';
import { validate } from '../middleware/validate.js';
import { uploadRecord } from '../middleware/upload.js';
import { ROLES } from '../utils/constants.js';
import { recordValidators } from '../validators/recordValidator.js';
import * as controller from '../controllers/recordController.js';

const router = Router();

router.use(protect);
router.post('/', authorize(ROLES.PATIENT), uploadRecord, validate(recordValidators.create), controller.create);
router.get('/my', authorize(ROLES.PATIENT), validate(recordValidators.list), controller.getMy);
// A doctor may open a record only when it is attached to one of their appointments;
// this ownership check lives in recordController.getById.
router.get('/:id', validate(recordValidators.getById), controller.getById);
router.delete('/:id', authorize(ROLES.PATIENT), validate(recordValidators.remove), controller.remove);

export default router;