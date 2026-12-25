// Developer A - Authentication & Session (Module 1, BR14)
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import User from '../models/User.js';
import DoctorProfile from '../models/DoctorProfile.js';
import { asyncHandler } from '../middleware/asyncHandler.js';
import { AppError } from '../utils/AppError.js';
import { sendSuccess } from '../utils/apiResponse.js';
import { ROLES } from '../utils/constants.js';

const signToken = (userId) =>
  jwt.sign({ id: userId }, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRE || '7d',
  });

const sanitizeUser = (userDoc) => {
  const obj = userDoc.toObject ? userDoc.toObject() : { ...userDoc };
  delete obj.password;
  return obj;
};

export const register = asyncHandler(async (req, res) => {
  const { name, email, password, role } = req.body;

  if (![ROLES.PATIENT, ROLES.DOCTOR].includes(role)) {
    throw new AppError('Only patient or doctor roles are allowed during registration', 400);
  }

  const normalizedEmail = email.trim().toLowerCase();
  const existing = await User.findOne({ email: normalizedEmail });
  if (existing) {
    throw new AppError('An account with this email already exists', 409);
  }

  const hashedPassword = await bcrypt.hash(password, 10);
  const user = await User.create({
    name: name.trim(),
    email: normalizedEmail,
    password: hashedPassword,
    role,
  });

  const token = signToken(user._id);
  return sendSuccess(
    res,
    { token, user: sanitizeUser(user) },
    'Registration successful',
    201
  );
});

export const login = asyncHandler(async (req, res) => {
  const { email, password } = req.body;
  const normalizedEmail = email.trim().toLowerCase();

  const user = await User.findOne({ email: normalizedEmail }).select('+password');
  if (!user) {
    throw new AppError('Invalid email or password', 401);
  }

  if (user.isBlocked) {
    throw new AppError('Your account has been blocked. Please contact support.', 403);
  }

  const isMatch = await bcrypt.compare(password, user.password);
  if (!isMatch) {
    throw new AppError('Invalid email or password', 401);
  }

  const token = signToken(user._id);
  return sendSuccess(res, { token, user: sanitizeUser(user) }, 'Login successful');
});

export const getMe = asyncHandler(async (req, res) => {
  let doctorProfile = null;
  if (req.user.role === ROLES.DOCTOR) {
    doctorProfile = await DoctorProfile.findOne({ user: req.user._id }).populate(
      'specialization',
      'name'
    );
  }
  return sendSuccess(res, { user: req.user, ...(doctorProfile ? { doctorProfile } : {}) });
});

export const changePassword = asyncHandler(async (req, res) => {
  const { currentPassword, newPassword } = req.body;
  const user = await User.findById(req.user._id).select('+password');
  if (!user) {
    throw new AppError('User not found', 404);
  }

  const isMatch = await bcrypt.compare(currentPassword, user.password);
  if (!isMatch) {
    throw new AppError('Current password is incorrect', 401);
  }

  user.password = await bcrypt.hash(newPassword, 10);
  await user.save();

  return sendSuccess(res, null, 'Password updated successfully');
});
