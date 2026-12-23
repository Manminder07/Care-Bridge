import { body, param, query } from 'express-validator';
import { RECORD_TYPES } from '../utils/constants.js';
import { isValidDateString } from '../utils/timeUtils.js';

const idParam = param('id').isMongoId().withMessage('Invalid record id');

export const recordValidators = {
  create: [
    body('title').trim().notEmpty().withMessage('Title is required'),
    body('type').isIn(RECORD_TYPES).withMessage('Invalid record type'),
    body('recordDate')
      .optional({ checkFalsy: true })
      .custom(isValidDateString)
      .withMessage('recordDate must use YYYY-MM-DD'),
  ],
  list: [
    query('type').optional().isIn(RECORD_TYPES),
    query('q').optional().trim(),
    query('page').optional().isInt({ min: 1 }),
    query('limit').optional().isInt({ min: 1, max: 50 }),
  ],
  getById: [idParam],
  remove: [idParam],
};
