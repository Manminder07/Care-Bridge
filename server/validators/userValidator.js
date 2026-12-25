import { body, param, query } from 'express-validator';
import { ROLES } from '../utils/constants.js';

export const userValidators = {
  updateProfile: [
    body('name').optional().trim().notEmpty().withMessage('Name cannot be empty').isLength({ max: 100 }),
    body('phone').optional().trim().isLength({ max: 25 }),
    body('gender').optional().isIn(['', 'Male', 'Female', 'Other']).withMessage('Invalid gender'),
    body('bloodGroup')
      .optional()
      .isIn(['', 'A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'])
      .withMessage('Invalid blood group'),
    body('allergies').optional().trim().isLength({ max: 500 }),
    body('emergencyContact.name').optional().trim().isLength({ max: 100 }),
    body('emergencyContact.phone').optional().trim().isLength({ max: 25 }),
  ],
  list: [
    query('role').optional({ values: 'falsy' }).isIn(Object.values(ROLES)),
    query('page').optional().isInt({ min: 1 }),
    query('limit').optional().isInt({ min: 1, max: 50 }),
  ],
  updateStatus: [
    param('id').isMongoId().withMessage('Invalid user id'),
    body('isBlocked').isBoolean().withMessage('isBlocked must be a boolean'),
  ],
};
