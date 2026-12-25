// Developer A - Admin Stats, User Management, and Doctor Verification (Module 4 & 11)
import User from '../models/User.js';
import DoctorProfile from '../models/DoctorProfile.js';
import Appointment from '../models/Appointment.js';
import { asyncHandler } from '../middleware/asyncHandler.js';
import { AppError } from '../utils/AppError.js';
import { paginate, sendList, sendSuccess } from '../utils/apiResponse.js';
import { APPOINTMENT_STATUS, ROLES, VERIFICATION_STATUS } from '../utils/constants.js';

const escapeRegex = (str) => str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

export const stats = asyncHandler(async (req, res) => {
  const [totalPatients, totalDoctors, pendingVerifications, totalAppointments, statusAgg] =
    await Promise.all([
      User.countDocuments({ role: ROLES.PATIENT }),
      User.countDocuments({ role: ROLES.DOCTOR }),
      DoctorProfile.countDocuments({ verificationStatus: VERIFICATION_STATUS.PENDING }),
      Appointment.countDocuments(),
      Appointment.aggregate([{ $group: { _id: '$status', count: { $sum: 1 } } }]),
    ]);

  const appointmentsByStatus = Object.values(APPOINTMENT_STATUS).reduce((acc, s) => {
    acc[s] = 0;
    return acc;
  }, {});
  for (const row of statusAgg) {
    appointmentsByStatus[row._id] = row.count;
  }

  return sendSuccess(res, {
    totalPatients,
    totalDoctors,
    pendingVerifications,
    totalAppointments,
    appointmentsByStatus,
  });
});

export const listUsers = asyncHandler(async (req, res) => {
  const { q = '', role = '', page = 1, limit = 10 } = req.query;
  const query = {};

  if (role) query.role = role;
  if (q.trim()) {
    const regex = { $regex: escapeRegex(q.trim()), $options: 'i' };
    query.$or = [{ name: regex }, { email: regex }];
  }

  const pageNum = Math.max(1, Number(page) || 1);
  const limitNum = Math.min(50, Math.max(1, Number(limit) || 10));
  const skip = (pageNum - 1) * limitNum;

  const [users, total] = await Promise.all([
    User.find(query).select('-password').sort({ createdAt: -1 }).skip(skip).limit(limitNum),
    User.countDocuments(query),
  ]);

  return sendList(res, users, paginate({ page: pageNum, limit: limitNum, total }));
});

export const updateUserStatus = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const { isBlocked } = req.body;

  if (id === req.user._id.toString()) {
    throw new AppError('You cannot block your own admin account', 400);
  }

  const user = await User.findById(id).select('-password');
  if (!user) throw new AppError('User not found', 404);
  if (user.role === ROLES.ADMIN) {
    throw new AppError('Admin accounts cannot be blocked', 400);
  }

  user.isBlocked = Boolean(isBlocked);
  await user.save();

  return sendSuccess(res, { user }, user.isBlocked ? 'User blocked' : 'User unblocked');
});

export const listDoctors = asyncHandler(async (req, res) => {
  const { verificationStatus = '', page = 1, limit = 10 } = req.query;
  const query = {};
  if (verificationStatus) query.verificationStatus = verificationStatus;

  const pageNum = Math.max(1, Number(page) || 1);
  const limitNum = Math.min(50, Math.max(1, Number(limit) || 10));
  const skip = (pageNum - 1) * limitNum;

  const [doctors, total] = await Promise.all([
    DoctorProfile.find(query)
      .populate('user', 'name email phone isBlocked')
      .populate('specialization', 'name')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limitNum),
    DoctorProfile.countDocuments(query),
  ]);

  return sendList(res, doctors, paginate({ page: pageNum, limit: limitNum, total }));
});

export const verifyDoctor = asyncHandler(async (req, res) => {
  const { verificationStatus, rejectionReason = '' } = req.body;

  const doctor = await DoctorProfile.findById(req.params.id);
  if (!doctor) throw new AppError('Doctor profile not found', 404);

  doctor.verificationStatus = verificationStatus;
  doctor.rejectionReason =
    verificationStatus === VERIFICATION_STATUS.REJECTED ? rejectionReason.trim() : '';
  await doctor.save();

  await doctor.populate('user', 'name email');
  await doctor.populate('specialization', 'name');

  return sendSuccess(res, doctor, `Doctor ${verificationStatus.toLowerCase()}`);
});
