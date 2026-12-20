import { body, param, query } from 'express-validator';
import { isValidDateString } from '../utils/timeUtils.js';

const idParam = param('id').isMongoId().withMessage('Invalid prescription id');

const prescriptionFields = [
  body('diagnosis').optional().trim().isLength({ max: 1000 }),
  body('medicines').isArray({ min: 1 }).withMessage('At least one medicine is required'),
  body('medicines.*.name').trim().notEmpty().withMessage('Medicine name is required'),
  body('medicines.*.dosage').optional().trim(),
  body('medicines.*.frequency').optional().trim(),
  body('medicines.*.duration').optional().trim(),
  body('advice').optional().trim().isLength({ max: 2000 }),
  body('followUpDate')
    .optional({ checkFalsy: true })
    .custom(isValidDateString)
    .withMessage('followUpDate must use YYYY-MM-DD'),
];

export const prescriptionValidators = {
  create: prescriptionFields,
  update: [idParam, ...prescriptionFields],
  list: [query('page').optional().isInt({ min: 1 }), query('limit').optional().isInt({ min: 1, max: 50 })],
  getById: [idParam],
};
