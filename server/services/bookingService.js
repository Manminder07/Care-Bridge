// Developer B - booking and appointment lifecycle guards (BR1, BR2, BR3, BR5, BR6, BR12).
import Appointment from '../models/Appointment.js';
import Availability from '../models/Availability.js';
import DoctorProfile from '../models/DoctorProfile.js';
import MedicalRecord from '../models/MedicalRecord.js';
import { AppError } from '../utils/AppError.js';
import {
  ACTIVE_APPOINTMENT_STATUSES,
  APPOINTMENT_STATUS,
  BOOKING_WINDOW_DAYS,
  PATIENT_CANCEL_HOURS,
  VERIFICATION_STATUS,
} from '../utils/constants.js';
import {
  buildSlots,
  dayOfWeekIndex,
  isPastSlot,
  isWithinBookingWindow,
  isValidDateString,
  isValidTimeString,
} from '../utils/timeUtils.js';

export const getDoctorProfileForBooking = async (doctorId) => {
  const profile = await DoctorProfile.findById(doctorId).populate('user');
  if (!profile) throw new AppError('Doctor not found', 404);
  if (profile.verificationStatus !== VERIFICATION_STATUS.APPROVED) {
    throw new AppError('This doctor is not verified and cannot be booked', 403);
  }
  if (!profile.user || profile.user.isBlocked) {
    throw new AppError('This doctor is not available for booking', 403);
  }
  return profile;
};

export const validateSlot = async (profile, date, startTime, endTime) => {
  if (!isValidDateString(date)) throw new AppError('Invalid date. Use YYYY-MM-DD', 400);
  if (!isValidTimeString(startTime) || !isValidTimeString(endTime)) {
    throw new AppError('Invalid time. Use HH:mm', 400);
  }
  if (!isWithinBookingWindow(date, new Date(), BOOKING_WINDOW_DAYS)) {
    throw new AppError(`Bookings are allowed only up to ${BOOKING_WINDOW_DAYS} days in advance`, 400);
  }
  if (isPastSlot(date, startTime)) throw new AppError('Cannot book a slot that has already passed', 400);

  const availability = await Availability.findOne({ doctor: profile._id });
  if (!availability) throw new AppError('Doctor has not configured availability yet', 400);

  const workingDay = availability.weeklySchedule.find(
    (entry) => Number(entry.day) === dayOfWeekIndex(date),
  );
  if (!workingDay || !workingDay.isWorking) {
    throw new AppError('Doctor does not work on this day of the week', 400);
  }

  const validSlot = buildSlots(workingDay.startTime, workingDay.endTime, availability.slotDuration).find(
    (slot) => slot.startTime === startTime && slot.endTime === endTime,
  );
  if (!validSlot) throw new AppError('This slot is not part of the doctor schedule', 400);

  const onLeave = availability.leaves.some((leave) => leave.date === date);
  if (onLeave) throw new AppError('Doctor is on leave on this date', 400);

  return validSlot;
};

export const ensureNoDoubleBooking = async ({ doctorId, patientId, date, startTime }) => {
  const base = { date, startTime, status: { $in: ACTIVE_APPOINTMENT_STATUSES } };
  const [doctorBusy, patientBusy] = await Promise.all([
    Appointment.findOne({ ...base, doctor: doctorId }),
    Appointment.findOne({ ...base, patient: patientId }),
  ]);

  // BR1 and BR2 both return 409.
  if (doctorBusy) throw new AppError('This slot is already booked for this doctor', 409);
  if (patientBusy) throw new AppError('You already have an appointment at this time', 409);
};

export const ensureRecordsBelongToPatient = async (recordIds, patientId) => {
  if (!recordIds?.length) return [];
  const ids = [...new Set(recordIds.map(String))];
  const records = await MedicalRecord.find({ _id: { $in: ids }, patient: patientId });
  if (records.length !== ids.length) {
    throw new AppError('One or more selected records do not belong to you', 403);
  }
  return records;
};

export const assertPatientCanCancel = (appointment) => {
  if (!ACTIVE_APPOINTMENT_STATUSES.includes(appointment.status)) {
    throw new AppError('Only Booked or Confirmed appointments can be cancelled', 400);
  }
  const slotTime = new Date(`${appointment.date}T${appointment.startTime}:00`).getTime();
  const hoursLeft = (slotTime - Date.now()) / (60 * 60 * 1000);
  if (hoursLeft < PATIENT_CANCEL_HOURS) {
    throw new AppError(
      `A patient can cancel only at least ${PATIENT_CANCEL_HOURS} hours before the appointment`,
      400,
    );
  }
};

export const assertDoctorCanAct = (appointment, doctorUserId, action) => {
  const ownerId = appointment.doctor?.user?._id?.toString() || appointment.doctor?.user?.toString();
  if (ownerId !== doctorUserId.toString()) {
    throw new AppError('Only the doctor of this appointment can perform this action', 403);
  }

  if (action === 'confirm' && appointment.status !== APPOINTMENT_STATUS.BOOKED) {
    throw new AppError('Only a Booked appointment can be confirmed', 400);
  }
  if (action === 'complete' && appointment.status !== APPOINTMENT_STATUS.CONFIRMED) {
    throw new AppError('Only a Confirmed appointment can be completed', 400);
  }
  if (action === 'noShow' && appointment.status !== APPOINTMENT_STATUS.CONFIRMED) {
    throw new AppError('Only a Confirmed appointment can be marked as no-show', 400);
  }

  if (action === 'complete') {
    const appointmentDay = new Date(`${appointment.date}T00:00:00`);
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    if (appointmentDay > today) throw new AppError('Cannot complete an appointment before its date', 400);
  }

  if (action === 'noShow' && !isPastSlot(appointment.date, appointment.startTime)) {
    throw new AppError('No-show can only be marked after the slot time has passed', 400);
  }
};

export const getDoctorProfileForUser = async (userId) => {
  const profile = await DoctorProfile.findOne({ user: userId });
  if (!profile) throw new AppError('Doctor profile not found', 404);
  return profile;
};
