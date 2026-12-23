import { body, param, query } from 'express-validator';
import { APPOINTMENT_STATUS } from '../utils/constants.js';
import { isValidDateString, isValidTimeString } from '../utils/timeUtils.js';

const idParam = param('id').isMongoId().withMessage('Invalid appointment id');
const statusQuery = query('status').optional().isIn(Object.values(APPOINTMENT_STATUS));
const dateQuery = query('date')
  .optional()
  .custom((value) => !value || isValidDateString(value))
  .withMessage('date must use YYYY-MM-DD');
const page = query('page').optional().isInt({ min: 1 });
const limit = query('limit').optional().isInt({ min: 1, max: 50 });

// TODO(Dev A): keep this file aligned with any shared validation conventions.
export const appointmentValidators = {
  create: [
    body('doctor').isMongoId().withMessage('doctor must be a valid doctor profile id'),
    body('date').custom(isValidDateString).withMessage('date must use YYYY-MM-DD'),
    body('startTime').custom(isValidTimeString).withMessage('startTime must use HH:mm'),
    body('endTime').custom(isValidTimeString).withMessage('endTime must use HH:mm'),
    body('reason').optional().trim().isLength({ max: 500 }),
    body('records').optional().isArray(),
    body('records.*').optional().isMongoId(),
  ],
  list: [statusQuery, dateQuery, page, limit],
  getById: [idParam],
  cancel: [
    idParam,
    body('reason').optional().trim().isLength({ min: 1, max: 500 }).withMessage('reason is required'),
  ],
  confirm: [idParam],
  complete: [idParam],
  noShow: [idParam],
  shareRecords: [
    idParam,
    body('records').isArray().withMessage('records must be an array'),
    body('records.*').isMongoId(),
  ],
  adminList: [
    statusQuery,
    dateQuery,
    query('patient').optional().isMongoId(),
    query('doctor').optional().isMongoId(),
    page,
    limit,
  ],
};
