// Developer A - Doctor Discovery, Profile, License & Slot Queries (Module 4 & 5, BR4)
import DoctorProfile from '../models/DoctorProfile.js';
import Specialization from '../models/Specialization.js';
import User from '../models/User.js';
import { asyncHandler } from '../middleware/asyncHandler.js';
import { AppError } from '../utils/AppError.js';
import { paginate, sendList, sendSuccess } from '../utils/apiResponse.js';
import { ROLES, VERIFICATION_STATUS } from '../utils/constants.js';
import { todayISOString } from '../utils/timeUtils.js';
import { deleteFile, uploadFile } from '../services/cloudinaryService.js';
import { getDoctorSlotsForDate } from '../services/slotService.js';

const escapeRegex = (str) => str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

const SORT_MAP = {
  rating: { ratingAverage: -1, ratingCount: -1, createdAt: -1 },
  fee_low: { fee: 1, ratingAverage: -1 },
  fee_high: { fee: -1, ratingAverage: -1 },
  experience: { experienceYears: -1, ratingAverage: -1 },
};

export const list = asyncHandler(async (req, res) => {
  const {
    q = '',
    specialization = '',
    city = '',
    maxFee,
    minExperience,
    minRating,
    sort = 'rating',
    page = 1,
    limit = 10,
  } = req.query;

  // BR4: Only non-blocked, Approved doctors appear publicly
  const activeDoctorUserIds = await User.find({
    role: ROLES.DOCTOR,
    isBlocked: false,
  }).distinct('_id');

  const query = {
    verificationStatus: VERIFICATION_STATUS.APPROVED,
    user: { $in: activeDoctorUserIds },
  };

  if (specialization) query.specialization = specialization;
  if (city.trim()) query.city = { $regex: escapeRegex(city.trim()), $options: 'i' };
  if (maxFee !== undefined && maxFee !== '') query.fee = { $lte: Number(maxFee) };
  if (minExperience !== undefined && minExperience !== '') {
    query.experienceYears = { $gte: Number(minExperience) };
  }
  if (minRating !== undefined && minRating !== '') {
    query.ratingAverage = { $gte: Number(minRating) };
  }

  if (q.trim()) {
    const regex = { $regex: escapeRegex(q.trim()), $options: 'i' };
    const [matchingUsers, matchingSpecs] = await Promise.all([
      User.find({ _id: { $in: activeDoctorUserIds }, name: regex }).distinct('_id'),
      Specialization.find({ name: regex }).distinct('_id'),
    ]);

    query.$or = [
      { user: { $in: matchingUsers } },
      { specialization: { $in: matchingSpecs } },
      { clinicName: regex },
      { city: regex },
    ];
  }

  const pageNum = Math.max(1, Number(page) || 1);
  const limitNum = Math.min(50, Math.max(1, Number(limit) || 10));
  const skip = (pageNum - 1) * limitNum;
  const sortOrder = SORT_MAP[sort] || SORT_MAP.rating;

  const [doctors, total] = await Promise.all([
    DoctorProfile.find(query)
      .populate('user', 'name avatar')
      .populate('specialization', 'name')
      .sort(sortOrder)
      .skip(skip)
      .limit(limitNum),
    DoctorProfile.countDocuments(query),
  ]);

  return sendList(res, doctors, paginate({ page: pageNum, limit: limitNum, total }));
});

export const getById = asyncHandler(async (req, res) => {
  const doctor = await DoctorProfile.findById(req.params.id)
    .populate('user', 'name avatar isBlocked')
    .populate('specialization', 'name description');

  if (
    !doctor ||
    doctor.verificationStatus !== VERIFICATION_STATUS.APPROVED ||
    !doctor.user ||
    doctor.user.isBlocked
  ) {
    throw new AppError('Doctor not found', 404);
  }

  const sanitized = doctor.toObject();
  if (sanitized.user) delete sanitized.user.isBlocked;
  delete sanitized.license;

  return sendSuccess(res, sanitized);
});

export const updateProfile = asyncHandler(async (req, res) => {
  const {
    specialization,
    qualification,
    experienceYears,
    fee,
    clinicName,
    city,
    bio,
    languages,
  } = req.body;

  const specExists = await Specialization.exists({ _id: specialization });
  if (!specExists) {
    throw new AppError('Selected specialization does not exist', 400);
  }

  let profile = await DoctorProfile.findOne({ user: req.user._id });
  const fields = {
    user: req.user._id,
    specialization,
    qualification: qualification.trim(),
    experienceYears: Number(experienceYears),
    fee: Number(fee),
    clinicName: clinicName.trim(),
    city: city.trim(),
    bio: bio?.trim() || '',
    languages: Array.isArray(languages) && languages.length ? languages : ['English'],
  };

  if (!profile) {
    profile = await DoctorProfile.create({
      ...fields,
      verificationStatus: VERIFICATION_STATUS.PENDING,
    });
  } else {
    Object.assign(profile, fields);
    if (profile.verificationStatus === VERIFICATION_STATUS.REJECTED) {
      profile.verificationStatus = VERIFICATION_STATUS.PENDING;
      profile.rejectionReason = '';
    }
    await profile.save();
  }

  await profile.populate('specialization', 'name');
  return sendSuccess(res, profile, 'Doctor profile updated');
});

export const uploadLicense = asyncHandler(async (req, res) => {
  if (!req.file) {
    throw new AppError('Please attach a license file (PDF, JPG, or PNG)', 400);
  }

  const profile = await DoctorProfile.findOne({ user: req.user._id });
  if (!profile) {
    throw new AppError('Please save your doctor profile details before uploading a license', 400);
  }

  const previousPublicId = profile.license?.publicId;
  const previousResourceType = profile.license?.resourceType || 'image';
  const resourceType = req.file.mimetype === 'application/pdf' ? 'raw' : 'image';
  const uploaded = await uploadFile(req.file.buffer, {
    folder: 'carebridge/licenses',
    resourceType,
  });

  profile.license = {
    url: uploaded.url,
    publicId: uploaded.publicId,
    resourceType: uploaded.resourceType || resourceType,
  };
  profile.verificationStatus = VERIFICATION_STATUS.PENDING;
  profile.rejectionReason = '';
  await profile.save();

  if (previousPublicId) {
    await deleteFile(previousPublicId, previousResourceType);
  }

  return sendSuccess(res, profile, 'License uploaded and queued for verification');
});

export const getSlots = asyncHandler(async (req, res) => {
  const dateStr = req.query.date || todayISOString();
  const result = await getDoctorSlotsForDate(req.params.id, dateStr);
  return res.status(200).json({
    success: true,
    date: result.date,
    slots: result.slots,
    data: result,
  });
});
