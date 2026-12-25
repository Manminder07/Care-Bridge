// Developer A - User Profile & Avatar Uploads (Module 2)
import User from '../models/User.js';
import { asyncHandler } from '../middleware/asyncHandler.js';
import { AppError } from '../utils/AppError.js';
import { sendSuccess } from '../utils/apiResponse.js';
import { ROLES } from '../utils/constants.js';
import { deleteFile, uploadFile } from '../services/cloudinaryService.js';

export const updateProfile = asyncHandler(async (req, res) => {
  const user = await User.findById(req.user._id);
  if (!user) throw new AppError('User not found', 404);

  const { name, phone, dateOfBirth, gender, bloodGroup, allergies, emergencyContact } = req.body;

  if (name !== undefined) user.name = name.trim();
  if (phone !== undefined) user.phone = phone.trim();

  if (user.role === ROLES.PATIENT) {
    if (dateOfBirth !== undefined) user.dateOfBirth = dateOfBirth || undefined;
    if (gender !== undefined) user.gender = gender;
    if (bloodGroup !== undefined) user.bloodGroup = bloodGroup;
    if (allergies !== undefined) user.allergies = allergies.trim();
    if (emergencyContact !== undefined) {
      user.emergencyContact = {
        name: emergencyContact?.name?.trim() || '',
        phone: emergencyContact?.phone?.trim() || '',
      };
    }
  }

  await user.save();
  const safeUser = await User.findById(user._id).select('-password');
  return sendSuccess(res, { user: safeUser }, 'Profile updated');
});

export const updateAvatar = asyncHandler(async (req, res) => {
  if (!req.file) throw new AppError('Please attach an image file', 400);

  const user = await User.findById(req.user._id);
  if (!user) throw new AppError('User not found', 404);

  const previousPublicId = user.avatar?.publicId;
  const uploaded = await uploadFile(req.file.buffer, {
    folder: 'carebridge/avatars',
    resourceType: 'image',
  });

  user.avatar = { url: uploaded.url, publicId: uploaded.publicId };
  await user.save();

  if (previousPublicId) {
    await deleteFile(previousPublicId, 'image');
  }

  const safeUser = await User.findById(user._id).select('-password');
  return sendSuccess(res, { user: safeUser }, 'Profile photo updated');
});

export const deleteAvatar = asyncHandler(async (req, res) => {
  const user = await User.findById(req.user._id);
  if (!user) throw new AppError('User not found', 404);

  if (user.avatar?.publicId) {
    await deleteFile(user.avatar.publicId, 'image');
  }

  user.avatar = { url: '', publicId: '' };
  await user.save();

  const safeUser = await User.findById(user._id).select('-password');
  return sendSuccess(res, { user: safeUser }, 'Profile photo removed');
});
