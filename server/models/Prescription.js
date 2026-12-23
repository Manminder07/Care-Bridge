// Developer B
import mongoose from 'mongoose';

const prescriptionSchema = new mongoose.Schema(
  {
    appointment: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Appointment',
      required: true,
      unique: true,
    },
    patient: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    doctor: { type: mongoose.Schema.Types.ObjectId, ref: 'DoctorProfile', required: true },
    diagnosis: String,
    medicines: [{ name: String, dosage: String, frequency: String, duration: String }],
    advice: String,
    followUpDate: String,
  },
  { timestamps: true },
);

export default mongoose.model('Prescription', prescriptionSchema);