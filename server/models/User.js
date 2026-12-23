// Developer A
import mongoose from 'mongoose';

const userSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    password: { type: String, required: true, select: false },
    role: { type: String, enum: ['patient', 'doctor', 'admin'], required: true },
    isBlocked: { type: Boolean, default: false },
    phone: String,
    avatar: { url: String, publicId: String },
    dateOfBirth: Date,
    gender: String,
    bloodGroup: String,
    allergies: String,
    emergencyContact: { name: String, phone: String },
  },
  { timestamps: true },
);

export default mongoose.model('User', userSchema);