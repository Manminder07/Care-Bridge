// Developer B - BR10: recalculate rating stats after every review add, edit and delete.
import DoctorProfile from '../models/DoctorProfile.js';
import Review from '../models/Review.js';

export const recalculateDoctorRating = async (doctorId) => {
  const [stats] = await Review.aggregate([
    { $match: { doctor: doctorId } },
    {
      $group: {
        _id: '$doctor',
        ratingAverage: { $avg: '$rating' },
        ratingCount: { $sum: 1 },
      },
    },
  ]);

  await DoctorProfile.findByIdAndUpdate(doctorId, {
    ratingAverage: stats ? Math.round(stats.ratingAverage * 100) / 100 : 0,
    ratingCount: stats ? stats.ratingCount : 0,
  });
};
