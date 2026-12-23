// Developer B - medical records and controlled sharing (M8).
import Appointment from '../models/Appointment.js';
import DoctorProfile from '../models/DoctorProfile.js';
import MedicalRecord from '../models/MedicalRecord.js';
import { asyncHandler } from '../middleware/asyncHandler.js';
import { AppError } from '../utils/AppError.js';
import { paginate, sendList, sendSuccess } from '../utils/apiResponse.js';
import { ACTIVE_APPOINTMENT_STATUSES } from '../utils/constants.js';
import { deleteFile, uploadFile } from '../services/cloudinaryService.js';

export const create = asyncHandler(async (req, res) => {
  if (!req.file) throw new AppError('Please upload a PDF, JPG or PNG file', 400);
  const { title, type, recordDate } = req.body;

  const file = await uploadFile(req.file.buffer, {
    folder: 'carebridge/records',
    resourceType: 'auto',
  });

  const record = await MedicalRecord.create({
    patient: req.user._id,
    title,
    type,
    recordDate,
    file: {
      ...file,
      originalName: req.file.originalname,
    },
  });

  return sendSuccess(res, record, 'Record uploaded', 201);
});

export const getMy = asyncHandler(async (req, res) => {
  const page = Math.max(1, Number(req.query.page) || 1);
  const limit = Math.min(50, Math.max(1, Number(req.query.limit) || 10));
  const filter = { patient: req.user._id };
  if (req.query.type) filter.type = req.query.type;
  if (req.query.q) {
    const search = String(req.query.q).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    filter.title = { $regex: search, $options: 'i' };
  }

  const [items, total] = await Promise.all([
    MedicalRecord.find(filter)
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(limit),
    MedicalRecord.countDocuments(filter),
  ]);
  return sendList(res, items, paginate({ page, limit, total }));
});

export const getById = asyncHandler(async (req, res) => {
  const record = await MedicalRecord.findById(req.params.id);
  if (!record) throw new AppError('Record not found', 404);

  if (record.patient.toString() === req.user._id.toString()) {
    return sendSuccess(res, record);
  }

  // BR8: a doctor may only open records attached to their own appointments.
  if (req.user.role === 'doctor') {
    const profile = await DoctorProfile.findOne({ user: req.user._id });
    const attached = profile
      ? await Appointment.exists({ doctor: profile._id, sharedRecords: record._id })
      : null;
    if (attached) return sendSuccess(res, record);
  }

  throw new AppError('You are not allowed to view this record', 403);
});

export const remove = asyncHandler(async (req, res) => {
  const record = await MedicalRecord.findById(req.params.id);
  if (!record) throw new AppError('Record not found', 404);
  if (record.patient.toString() !== req.user._id.toString()) {
    throw new AppError('Only the patient who owns this record can delete it', 403);
  }

  // BR13: an attached upcoming appointment blocks deletion.
  const attached = await Appointment.exists({
    sharedRecords: record._id,
    status: { $in: ACTIVE_APPOINTMENT_STATUSES },
  });
  if (attached) {
    throw new AppError('This record is attached to an upcoming appointment and cannot be deleted', 409);
  }

  await deleteFile(record.file?.publicId, record.file?.resourceType || 'image');
  await record.deleteOne();
  return sendSuccess(res, null, 'Record deleted');
});
