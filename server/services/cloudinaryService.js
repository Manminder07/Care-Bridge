// Shared upload helper used by Developer B for medical records.
import cloudinary from '../config/cloudinary.js';
import { AppError } from '../utils/AppError.js';

const uploadToCloudinary = (buffer, options) =>
  new Promise((resolve, reject) => {
    const stream = cloudinary.uploader.upload_stream(options, (error, result) => {
      if (error) return reject(error);
      resolve(result);
    });
    stream.end(buffer);
  });

export const uploadFile = async (buffer, { folder = 'carebridge', resourceType = 'auto' } = {}) => {
  if (!buffer) throw new AppError('No file was uploaded', 400);
  try {
    const result = await uploadToCloudinary(buffer, { folder, resource_type: resourceType });
    return {
      url: result.secure_url,
      publicId: result.public_id,
      resourceType: result.resource_type,
    };
  } catch (error) {
    throw new AppError(`File upload failed: ${error.message}`, 500);
  }
};

export const deleteFile = async (publicId, resourceType = 'image') => {
  if (!publicId) return;
  try {
    await cloudinary.uploader.destroy(publicId, { resource_type: resourceType });
  } catch {
    // Cleanup failure must not block the API response. No file data is logged.
  }
};
