// Developer A
import mongoose from 'mongoose';

const availabilitySchema = new mongoose.Schema(
  {
    doctor: { type: mongoose.Schema.Types.ObjectId, ref: 'DoctorProfile', required: true, unique: true },
    slotDuration: { type: Number, enum: [15, 20, 30], default: 30 },
    weeklySchedule: [
      {
        day: { type: Number, min: 0, max: 6 },
        isWorking: { type: Boolean, default: false },
        startTime: String,
        endTime: String,
      },
    ],
    leaves: [{ date: String, reason: String }],
  },
  { timestamps: true },
);

export default mongoose.model('Availability', availabilitySchema);