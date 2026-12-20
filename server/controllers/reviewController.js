// Developer B - reviews and rating recalculation (M9).
import Appointment from '../models/Appointment.js';
import DoctorProfile from '../models/DoctorProfile.js';
import Review from '../models/Review.js';
import { asyncHandler } from '../middleware/asyncHandler.js';
import { AppError } from '../utils/AppError.js';
import { paginate, sendList, sendSuccess } from '../utils/apiResponse.js';
import { APPOINTMENT_STATUS, ROLES } from '../utils/constants.js';
import { recalculateDoctorRating } from '../services/ratingService.js';

export const listForDoctor = asyncHandler(async (req, res) => {
  const page = Math.max(1, Number(req.query.page) || 1);
  const limit = Math.min(50, Math.max(1, Number(req.query.limit) || 10));
  const filter = { doctor: req.params.id };
  const [items, total, profile] = await Promise.all([
    Review.find(filter)
      .populate('patient', 'name')
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(limit),
    Review.countDocuments(filter),
    DoctorProfile.findById(req.params.id).select('ratingAverage ratingCount'),
  ]);
  return sendList(res, items, paginate({ page, limit, total }), {
    ratingAverage: profile?.ratingAverage || 0,
    ratingCount: profile?.ratingCount || 0,
  });
});

export const create = asyncHandler(async (req, res) => {
  const appointment = await Appointment.findById(req.params.id).populate('doctor');
  if (!appointment) throw new AppError('Appointment not found', 404);
  if (appointment.patient.toString() !== req.user._id.toString()) {
    throw new AppError('Only the patient of this appointment can review it', 403);
  }
  if (appointment.status !== APPOINTMENT_STATUS.COMPLETED) {
    throw new AppError('Only completed appointments can be reviewed', 400);
  }
  const existing = await Review.findOne({ appointment: appointment._id });
  if (existing) throw new AppError('A review already exists for this appointment', 409);

  const { rating, comment } = req.body;
  const review = await Review.create({
    appointment: appointment._id,
    patient: req.user._id,
    doctor: appointment.doctor._id,
    rating,
    comment,
  });
  await recalculateDoctorRating(appointment.doctor._id);

  return sendSuccess(res, review, 'Review submitted', 201);
});

export const update = asyncHandler(async (req, res) => {
  const review = await Review.findById(req.params.id);
  if (!review) throw new AppError('Review not found', 404);
  if (review.patient.toString() !== req.user._id.toString()) {
    throw new AppError('Only the patient who wrote this review can edit it', 403);
  }

  review.rating = req.body.rating ?? review.rating;
  review.comment = req.body.comment ?? review.comment;
  await review.save();
  await recalculateDoctorRating(review.doctor);

  return sendSuccess(res, review, 'Review updated');
});

export const remove = asyncHandler(async (req, res) => {
  const review = await Review.findById(req.params.id);
  if (!review) throw new AppError('Review not found', 404);
  const isOwner = review.patient.toString() === req.user._id.toString();
  if (!isOwner && req.user.role !== ROLES.ADMIN) {
    throw new AppError('You are not allowed to delete this review', 403);
  }

  await review.deleteOne();
  await recalculateDoctorRating(review.doctor);
  return sendSuccess(res, null, 'Review deleted');
});
