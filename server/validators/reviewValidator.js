import { body, param, query } from 'express-validator';

const doctorIdParam = param('id').isMongoId().withMessage('Invalid doctor id');
const reviewIdParam = param('id').isMongoId().withMessage('Invalid review id');
const appointmentIdParam = param('id').isMongoId().withMessage('Invalid appointment id');

export const reviewValidators = {
  list: [
    doctorIdParam,
    query('page').optional().isInt({ min: 1 }),
    query('limit').optional().isInt({ min: 1, max: 50 }),
  ],
  create: [
    appointmentIdParam,
    body('rating').isInt({ min: 1, max: 5 }).withMessage('Rating must be between 1 and 5'),
    body('comment').optional().trim().isLength({ max: 1000 }),
  ],
  update: [
    reviewIdParam,
    body('rating').isInt({ min: 1, max: 5 }).withMessage('Rating must be between 1 and 5'),
    body('comment').optional().trim().isLength({ max: 1000 }),
  ],
  remove: [reviewIdParam],
};
