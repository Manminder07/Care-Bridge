// Developer B - prescriptions (M7).
import Appointment from '../models/Appointment.js';
import Prescription from '../models/Prescription.js';
import DoctorProfile from '../models/DoctorProfile.js';
import { asyncHandler } from '../middleware/asyncHandler.js';
import { AppError } from '../utils/AppError.js';
import { paginate, sendList, sendSuccess } from '../utils/apiResponse.js';
import { APPOINTMENT_STATUS } from '../utils/constants.js';

const populatePrescription = (query) =>
  query
    .populate('patient', 'name email')
    .populate({ path: 'doctor', populate: [{ path: 'user', select: 'name' }] })
    .populate('appointment', 'date startTime status fee');

const doctorProfileFor = async (userId) => DoctorProfile.findOne({ user: userId });

export const create = asyncHandler(async (req, res) => {
  const appointment = await populateAppointment(Appointment.findById(req.params.id));
  if (!appointment) throw new AppError('Appointment not found', 404);

  const ownerId = appointment.doctor?.user?._id?.toString();
  if (ownerId !== req.user._id.toString()) {
    throw new AppError('Only the doctor of this appointment can write the prescription', 403);
  }
  if (appointment.status !== APPOINTMENT_STATUS.COMPLETED) {
    throw new AppError('A prescription can only be written for a completed appointment', 400);
  }
  const existing = await Prescription.findOne({ appointment: appointment._id });
  if (existing) throw new AppError('A prescription already exists for this appointment', 409);

  const { diagnosis, medicines, advice, followUpDate } = req.body;
  const prescription = await Prescription.create({
    appointment: appointment._id,
    patient: appointment.patient._id,
    doctor: appointment.doctor._id,
    diagnosis,
    medicines,
    advice,
    followUpDate,
  });

  return sendSuccess(res, prescription, 'Prescription created', 201);
});

export const update = asyncHandler(async (req, res) => {
  const prescription = await Prescription.findById(req.params.id);
  if (!prescription) throw new AppError('Prescription not found', 404);
  const profile = await doctorProfileFor(req.user._id);
  if (!profile || profile._id.toString() !== prescription.doctor.toString()) {
    throw new AppError('Only the doctor who created this prescription can edit it', 403);
  }

  const { diagnosis, medicines, advice, followUpDate } = req.body;
  prescription.diagnosis = diagnosis ?? prescription.diagnosis;
  prescription.medicines = medicines ?? prescription.medicines;
  prescription.advice = advice ?? prescription.advice;
  prescription.followUpDate = followUpDate ?? prescription.followUpDate;
  await prescription.save();

  return sendSuccess(res, prescription, 'Prescription updated');
});

export const getMy = asyncHandler(async (req, res) => {
  const page = Math.max(1, Number(req.query.page) || 1);
  const limit = Math.min(50, Math.max(1, Number(req.query.limit) || 10));
  const filter = { patient: req.user._id };
  const [items, total] = await Promise.all([
    populatePrescription(
      Prescription.find(filter)
        .sort({ createdAt: -1 })
        .skip((page - 1) * limit)
        .limit(limit),
    ),
    Prescription.countDocuments(filter),
  ]);
  return sendList(res, items, paginate({ page, limit, total }));
});

export const getById = asyncHandler(async (req, res) => {
  const prescription = await populatePrescription(Prescription.findById(req.params.id));
  if (!prescription) throw new AppError('Prescription not found', 404);

  const isPatient = prescription.patient?._id?.toString() === req.user._id.toString();
  const profile = await doctorProfileFor(req.user._id);
  const isDoctor = profile && profile._id.toString() === prescription.doctor?._id?.toString();
  if (!isPatient && !isDoctor) {
    throw new AppError('You are not allowed to view this prescription', 403);
  }
  return sendSuccess(res, prescription);
});
