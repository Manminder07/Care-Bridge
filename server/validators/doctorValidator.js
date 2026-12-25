import { body, param, query } from 'express-validator';
import { VERIFICATION_STATUS } from '../utils/constants.js';
import { isValidDateString } from '../utils/timeUtils.js';

export const doctorValidators = {
  list: [
    query('specialization').optional({ values: 'falsy' }).isMongoId().withMessage('Invalid specialization id'),
    query('maxFee').optional({ values: 'falsy' }).isFloat({ min: 0 }),
    query('minExperience').optional({ values: 'falsy' }).isInt({ min: 0 }),
    query('minRating').optional({ values: 'falsy' }).isFloat({ min: 0, max: 5 }),
    query('sort').optional({ values: 'falsy' }).isIn(['rating', 'fee_low', 'fee_high', 'experience']),
    query('page').optional().isInt({ min: 1 }),
    query('limit').optional().isInt({ min: 1, max: 50 }),
  ],
  getById: [param('id').isMongoId().withMessage('Invalid doctor id')],
  updateProfile: [
    body('specialization').isMongoId().withMessage('Valid specialization is required'),
    body('qualification').trim().notEmpty().withMessage('Qualification is required').isLength({ max: 150 }),
    body('experienceYears').isInt({ min: 0, max: 80 }).withMessage('Valid experienceYears is required'),
    body('fee').isFloat({ min: 0 }).withMessage('Valid consultation fee is required'),
    body('clinicName').trim().notEmpty().withMessage('Clinic name is required').isLength({ max: 150 }),
    body('city').trim().notEmpty().withMessage('City is required').isLength({ max: 80 }),
    body('bio').optional().trim().isLength({ max: 1000 }),
    body('languages').optional().isArray().withMessage('Languages must be an array'),
  ],
  uploadLicense: [],
  getSlots: [
    param('id').isMongoId().withMessage('Invalid doctor id'),
    query('date')
      .optional({ values: 'falsy' })
      .custom((value) => {
        if (!isValidDateString(value)) throw new Error('Date must be YYYY-MM-DD');
        return true;
      }),
  ],
  adminList: [
    query('verificationStatus')
      .optional({ values: 'falsy' })
      .isIn(Object.values(VERIFICATION_STATUS)),
    query('page').optional().isInt({ min: 1 }),
    query('limit').optional().isInt({ min: 1, max: 50 }),
  ],
  verify: [
    param('id').isMongoId().withMessage('Invalid doctor id'),
    body('verificationStatus')
      .isIn([VERIFICATION_STATUS.APPROVED, VERIFICATION_STATUS.REJECTED])
      .withMessage('verificationStatus must be Approved or Rejected'),
    body('rejectionReason')
      .if(body('verificationStatus').equals(VERIFICATION_STATUS.REJECTED))
      .trim()
      .notEmpty()
      .withMessage('Rejection reason is required when rejecting a doctor'),
  ],
};
