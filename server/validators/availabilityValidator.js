import { body, param } from 'express-validator';
import { SLOT_DURATIONS } from '../utils/constants.js';
import { compareTimes, isValidDateString, isValidTimeString } from '../utils/timeUtils.js';

export const availabilityValidators = {
  upsert: [
    body('slotDuration')
      .isIn(SLOT_DURATIONS)
      .withMessage('slotDuration must be 15, 20, or 30 minutes'),
    body('weeklySchedule')
      .isArray({ min: 7, max: 7 })
      .withMessage('weeklySchedule must contain all 7 days'),
    body('weeklySchedule.*.day').isInt({ min: 0, max: 6 }),
    body('weeklySchedule.*.isWorking').isBoolean(),
    body('weeklySchedule').custom((schedule) => {
      for (const entry of schedule) {
        if (!entry.isWorking) continue;
        if (!isValidTimeString(entry.startTime) || !isValidTimeString(entry.endTime)) {
          throw new Error('Working days require valid HH:mm startTime and endTime');
        }
        if (compareTimes(entry.startTime, entry.endTime) >= 0) {
          throw new Error('startTime must be earlier than endTime');
        }
      }
      return true;
    }),
  ],
  addLeave: [
    body('date').custom((value) => {
      if (!isValidDateString(value)) throw new Error('Date must be YYYY-MM-DD');
      return true;
    }),
    body('reason').optional().trim().isLength({ max: 200 }),
  ],
  removeLeave: [param('leaveId').isMongoId().withMessage('Invalid leave id')],
};
