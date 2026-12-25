// Developer A - Slot generation engine (Module 5, BR3, BR4)
import Appointment from '../models/Appointment.js';
import Availability from '../models/Availability.js';
import DoctorProfile from '../models/DoctorProfile.js';
import { AppError } from '../utils/AppError.js';
import { ACTIVE_APPOINTMENT_STATUSES, VERIFICATION_STATUS } from '../utils/constants.js';
import {
  buildSlots,
  dayOfWeekIndex,
  isPastSlot,
  isValidDateString,
  todayISOString,
} from '../utils/timeUtils.js';

/**
 * Generates all slots for a verified, non-blocked doctor on a given YYYY-MM-DD date.
 */
export const getDoctorSlotsForDate = async (doctorProfileId, dateStr = todayISOString()) => {
  if (!isValidDateString(dateStr)) {
    throw new AppError('Invalid date format. Use YYYY-MM-DD', 400);
  }

  const profile = await DoctorProfile.findById(doctorProfileId).populate('user', 'isBlocked');
  if (
    !profile ||
    profile.verificationStatus !== VERIFICATION_STATUS.APPROVED ||
    !profile.user ||
    profile.user.isBlocked
  ) {
    throw new AppError('Doctor not found', 404);
  }

  const availability = await Availability.findOne({ doctor: profile._id });
  if (!availability) {
    return { date: dateStr, slots: [] };
  }

  const dayIndex = dayOfWeekIndex(dateStr);
  const workingDay = availability.weeklySchedule.find((entry) => Number(entry.day) === dayIndex);
  if (!workingDay || !workingDay.isWorking) {
    return { date: dateStr, slots: [] };
  }

  const isLeaveDay = availability.leaves.some((leave) => leave.date === dateStr);
  const activeAppointments = await Appointment.find({
    doctor: profile._id,
    date: dateStr,
    status: { $in: ACTIVE_APPOINTMENT_STATUSES },
  }).select('startTime');

  const bookedTimes = new Set(activeAppointments.map((a) => a.startTime));
  const rawSlots = buildSlots(workingDay.startTime, workingDay.endTime, availability.slotDuration);

  const slots = rawSlots.map((slot) => ({
    startTime: slot.startTime,
    endTime: slot.endTime,
    isAvailable: !isLeaveDay && !bookedTimes.has(slot.startTime) && !isPastSlot(dateStr, slot.startTime),
  }));

  return { date: dateStr, slots };
};
