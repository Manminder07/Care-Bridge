// Developer B - appointments (M6) and admin appointment list (#49).
import Appointment from '../models/Appointment.js';
import { asyncHandler } from '../middleware/asyncHandler.js';
import { AppError } from '../utils/AppError.js';
import { paginate, sendList, sendSuccess } from '../utils/apiResponse.js';
import { ACTIVE_APPOINTMENT_STATUSES, APPOINTMENT_STATUS, ROLES } from '../utils/constants.js';
import { isValidDateString, todayISOString } from '../utils/timeUtils.js';
import * as booking from '../services/bookingService.js';

const populateAppointment = (query) =>
  query
    .populate('patient', 'name email phone')
    .populate({
      path: 'doctor',
      populate: [
        { path: 'user', select: 'name' },
        { path: 'specialization', select: 'name' },
      ],
    })
    .populate('sharedRecords');

const pageOf = (query) => ({
  page: Math.max(1, Number(query.page) || 1),
  limit: Math.min(50, Math.max(1, Number(query.limit) || 10)),
});

const listFilter = (query, base = {}) => {
  const filter = { ...base };
  if (query.status) filter.status = query.status;
  if (query.date && isValidDateString(query.date)) filter.date = query.date;
  return filter;
};

const assertInvolved = (appointment, user) => {
  const isPatient = appointment.patient?._id?.toString() === user._id.toString();
  const isDoctor = appointment.doctor?.user?._id?.toString() === user._id.toString();
  if (!isPatient && !isDoctor) {
    throw new AppError('You are not involved in this appointment', 403);
  }
  return { isPatient, isDoctor };
};

export const create = asyncHandler(async (req, res) => {
  const { doctor: doctorId, date, startTime, endTime, reason, records } = req.body;

  const profile = await booking.getDoctorProfileForBooking(doctorId);
  await booking.validateSlot(profile, date, startTime, endTime);
  await booking.ensureNoDoubleBooking({
    doctorId: profile._id,
    patientId: req.user._id,
    date,
    startTime,
  });
  const sharedRecords = await booking.ensureRecordsBelongToPatient(records, req.user._id);

  const appointment = await Appointment.create({
    patient: req.user._id,
    doctor: profile._id,
    date,
    startTime,
    endTime,
    reason,
    // BR12: the fee is copied now and never changes when the doctor updates their fee.
    fee: profile.fee,
    sharedRecords: sharedRecords.map((record) => record._id),
  });

  return sendSuccess(res, appointment, 'Appointment booked', 201);
});

export const getMy = asyncHandler(async (req, res) => {
  const { page, limit } = pageOf(req.query);
  const filter = listFilter(req.query, { patient: req.user._id });
  const [items, total] = await Promise.all([
    populateAppointment(
      Appointment.find(filter).sort({ date: 1, startTime: 1 }).skip((page - 1) * limit).limit(limit),
    ),
    Appointment.countDocuments(filter),
  ]);
  return sendList(res, items, paginate({ page, limit, total }));
});

export const getDoctor = asyncHandler(async (req, res) => {
  const profile = await booking.getDoctorProfileForUser(req.user._id);
  const { page, limit } = pageOf(req.query);
  const filter = listFilter(req.query, { doctor: profile._id });
  if (req.query.upcoming === 'true') filter.date = { $gte: todayISOString() };

  const [items, total] = await Promise.all([
    populateAppointment(
      Appointment.find(filter).sort({ date: 1, startTime: 1 }).skip((page - 1) * limit).limit(limit),
    ),
    Appointment.countDocuments(filter),
  ]);
  return sendList(res, items, paginate({ page, limit, total }));
});

export const getById = asyncHandler(async (req, res) => {
  const appointment = await populateAppointment(Appointment.findById(req.params.id));
  if (!appointment) throw new AppError('Appointment not found', 404);
  assertInvolved(appointment, req.user);
  return sendSuccess(res, appointment);
});

export const cancel = asyncHandler(async (req, res) => {
  const appointment = await populateAppointment(Appointment.findById(req.params.id));
  if (!appointment) throw new AppError('Appointment not found', 404);
  const { isPatient, isDoctor } = assertInvolved(appointment, req.user);

  if (!ACTIVE_APPOINTMENT_STATUSES.includes(appointment.status)) {
    throw new AppError('Only Booked or Confirmed appointments can be cancelled', 400);
  }

  const reason = (req.body.reason || '').trim();
  if (isPatient) {
    booking.assertPatientCanCancel(appointment);
  } else if (isDoctor) {
    booking.assertDoctorCanAct(appointment, req.user._id, 'cancel');
    if (!reason) throw new AppError('A cancellation reason is required for doctors', 400);
  }

  appointment.status = APPOINTMENT_STATUS.CANCELLED;
  appointment.cancelledBy = req.user._id;
  appointment.cancelReason = reason || 'Cancelled by patient';
  await appointment.save();

  return sendSuccess(res, appointment, 'Appointment cancelled');
});

export const confirm = asyncHandler(async (req, res) => {
  const appointment = await populateAppointment(Appointment.findById(req.params.id));
  if (!appointment) throw new AppError('Appointment not found', 404);
  booking.assertDoctorCanAct(appointment, req.user._id, 'confirm');
  appointment.status = APPOINTMENT_STATUS.CONFIRMED;
  await appointment.save();
  return sendSuccess(res, appointment, 'Appointment confirmed');
});

export const complete = asyncHandler(async (req, res) => {
  const appointment = await populateAppointment(Appointment.findById(req.params.id));
  if (!appointment) throw new AppError('Appointment not found', 404);
  booking.assertDoctorCanAct(appointment, req.user._id, 'complete');
  appointment.status = APPOINTMENT_STATUS.COMPLETED;
  await appointment.save();
  return sendSuccess(res, appointment, 'Appointment completed');
});

export const noShow = asyncHandler(async (req, res) => {
  const appointment = await populateAppointment(Appointment.findById(req.params.id));
  if (!appointment) throw new AppError('Appointment not found', 404);
  booking.assertDoctorCanAct(appointment, req.user._id, 'noShow');
  appointment.status = APPOINTMENT_STATUS.NOSHOW;
  await appointment.save();
  return sendSuccess(res, appointment, 'Appointment marked as no-show');
});

export const shareRecords = asyncHandler(async (req, res) => {
  const appointment = await populateAppointment(Appointment.findById(req.params.id));
  if (!appointment) throw new AppError('Appointment not found', 404);
  const { isPatient } = assertInvolved(appointment, req.user);
  if (!isPatient) throw new AppError('Only the patient can attach records', 403);
  if (!ACTIVE_APPOINTMENT_STATUSES.includes(appointment.status)) {
    throw new AppError('Records can only be attached to an upcoming appointment', 400);
  }
  const records = await booking.ensureRecordsBelongToPatient(req.body.records, req.user._id);
  appointment.sharedRecords = records.map((record) => record._id);
  await appointment.save();
  return sendSuccess(res, appointment, 'Records shared with the doctor');
});

export const adminList = asyncHandler(async (req, res) => {
  const { page, limit } = pageOf(req.query);
  const filter = listFilter(req.query);
  if (req.query.patient) filter.patient = req.query.patient;
  if (req.query.doctor) filter.doctor = req.query.doctor;

  const [items, total] = await Promise.all([
    populateAppointment(
      Appointment.find(filter).sort({ date: -1 }).skip((page - 1) * limit).limit(limit),
    ),
    Appointment.countDocuments(filter),
  ]);
  return sendList(res, items, paginate({ page, limit, total }));
});

// Exposed for review controllers; keep ownership checks in one place.
export { assertInvolved, populateAppointment };
