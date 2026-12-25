// Developer A (ratingAverage / ratingCount are updated by Developer B - BR10)
import mongoose from 'mongoose';

const doctorProfileSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, unique: true },
    specialization: { type: mongoose.Schema.Types.ObjectId, ref: 'Specialization', required: true },
    qualification: String,
    experienceYears: { type: Number, default: 0 },
    fee: { type: Number, default: 0 },
    clinicName: String,
    city: String,
    bio: String,
    languages: [String],
    license: { url: String, publicId: String, resourceType: String },
    verificationStatus: {
      type: String,
      enum: ['Pending', 'Approved', 'Rejected'],
      default: 'Pending',
    },
    rejectionReason: String,
    ratingAverage: { type: Number, default: 0 },
    ratingCount: { type: Number, default: 0 },
  },
  { timestamps: true },
);

export default mongoose.model('DoctorProfile', doctorProfileSchema);