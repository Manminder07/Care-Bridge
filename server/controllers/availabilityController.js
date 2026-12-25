// Developer A - Doctor Availability & Leave Management (Module 5)
import Availability from '../models/Availability.js';
import DoctorProfile from '../models/DoctorProfile.js';
import { asyncHandler } from '../middleware/asyncHandler.js';
import { AppError } from '../utils/AppError.js';
import { sendSuccess } from '../utils/apiResponse.js';

const getDoctorProfile = async (userId) => {
  const profile = await DoctorProfile.findOne({ user: userId });
  if (!profile) {
    throw new AppError('Please complete your doctor profile first', 400);
  }
  return profile;
};

const buildDefaultSchedule = () =>
  [0, 1, 2, 3, 4, 5, 6].map((day) => ({
    day,
    isWorking: day >= 1 && day <= 5,
    startTime: '10:00',
    endTime: '13:00',
  }));

export const getMy = asyncHandler(async (req, res) => {
  const profile = await getDoctorProfile(req.user._id);
  let availability = await Availability.findOne({ doctor: profile._id });
  if (!availability) {
    availability = {
      doctor: profile._id,
      slotDuration: 30,
      weeklySchedule: buildDefaultSchedule(),
      leaves: [],
    };
  }
  return sendSuccess(res, availability);
});

export const upsert = asyncHandler(async (req, res) => {
  const profile = await getDoctorProfile(req.user._id);
  const { slotDuration, weeklySchedule } = req.body;

  const sortedSchedule = [...weeklySchedule].sort((a, b) => a.day - b.day);

  const availability = await Availability.findOneAndUpdate(
    { doctor: profile._id },
    { slotDuration: Number(slotDuration), weeklySchedule: sortedSchedule },
    { new: true, upsert: true, runValidators: true }
  );

  return sendSuccess(res, availability, 'Availability updated');
});

export const addLeave = asyncHandler(async (req, res) => {
  const profile = await getDoctorProfile(req.user._id);
  const { date, reason = '' } = req.body;

  let availability = await Availability.findOne({ doctor: profile._id });
  if (!availability) {
    availability = await Availability.create({
      doctor: profile._id,
      slotDuration: 30,
      weeklySchedule: buildDefaultSchedule(),
      leaves: [],
    });
  }

  const alreadyExists = availability.leaves.some((leave) => leave.date === date);
  if (alreadyExists) {
    throw new AppError('Leave date is already added', 409);
  }

  availability.leaves.push({ date, reason: reason.trim() });
  availability.leaves.sort((a, b) => a.date.localeCompare(b.date));
  await availability.save();

  return sendSuccess(res, availability, 'Leave date added', 201);
});

export const removeLeave = asyncHandler(async (req, res) => {
  const profile = await getDoctorProfile(req.user._id);
  const availability = await Availability.findOne({ doctor: profile._id });
  if (!availability) throw new AppError('Availability not found', 404);

  const leave = availability.leaves.id(req.params.leaveId);
  if (!leave) throw new AppError('Leave date not found', 404);

  leave.deleteOne();
  await availability.save();

  return sendSuccess(res, availability, 'Leave date removed');
});
