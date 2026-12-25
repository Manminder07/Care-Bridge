import { body } from 'express-validator';

export const specializationValidators = {
  upsert: [
    body('name').trim().notEmpty().withMessage('Specialization name is required').isLength({ max: 80 }),
    body('description').optional().trim().isLength({ max: 500 }),
  ],
};
