// Shared constants - agreed by both developers on Day 1.
export const ROLES = Object.freeze({ PATIENT: 'patient', DOCTOR: 'doctor', ADMIN: 'admin' });

export const VERIFICATION_STATUS = Object.freeze({
  PENDING: 'Pending',
  APPROVED: 'Approved',
  REJECTED: 'Rejected',
});

export const APPOINTMENT_STATUS = Object.freeze({
  BOOKED: 'Booked',
  CONFIRMED: 'Confirmed',
  COMPLETED: 'Completed',
  CANCELLED: 'Cancelled',
  NOSHOW: 'NoShow',
});

export const ACTIVE_APPOINTMENT_STATUSES = Object.freeze([
  APPOINTMENT_STATUS.BOOKED,
  APPOINTMENT_STATUS.CONFIRMED,
]);

export const RECORD_TYPES = Object.freeze([
  'Lab Report',
  'X-Ray',
  'Scan',
  'Prescription',
  'Other',
]);

export const SLOT_DURATIONS = Object.freeze([15, 20, 30]);
export const DAY_NAMES = Object.freeze([
  'Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday',
]);

export const DEFAULT_PAGE = 1;
export const DEFAULT_LIMIT = 10;
export const MAX_LIMIT = 50;
export const BOOKING_WINDOW_DAYS = 30;
export const PATIENT_CANCEL_HOURS = 2;
export const MAX_FILE_SIZE_MB = 5;