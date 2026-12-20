// Developer B
import mongoose from 'mongoose';

const medicalRecordSchema = new mongoose.Schema(
  {
    patient: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    title: { type: String, required: true, trim: true },
    type: {
      type: String,
      enum: ['Lab Report', 'X-Ray', 'Scan', 'Prescription', 'Other'],
      required: true,
    },
    recordDate: String,
    file: {
      url: String,
      publicId: String,
      resourceType: String,
      originalName: String,
    },
  },
  { timestamps: true },
);

export default mongoose.model('MedicalRecord', medicalRecordSchema);