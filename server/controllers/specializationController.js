// Developer A - Specializations Master Data (Module 3, BR14)
import Specialization from '../models/Specialization.js';
import DoctorProfile from '../models/DoctorProfile.js';
import { asyncHandler } from '../middleware/asyncHandler.js';
import { AppError } from '../utils/AppError.js';
import { sendSuccess } from '../utils/apiResponse.js';

export const list = asyncHandler(async (req, res) => {
  const specs = await Specialization.find().sort({ name: 1 });
  return sendSuccess(res, specs);
});

export const create = asyncHandler(async (req, res) => {
  const { name, description } = req.body;
  const existing = await Specialization.findOne({
    name: { $regex: `^${name.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}$`, $options: 'i' },
  });
  if (existing) throw new AppError('Specialization already exists', 409);

  const spec = await Specialization.create({
    name: name.trim(),
    description: description?.trim() || '',
  });
  return sendSuccess(res, spec, 'Specialization created', 201);
});

export const update = asyncHandler(async (req, res) => {
  const { name, description } = req.body;
  const spec = await Specialization.findById(req.params.id);
  if (!spec) throw new AppError('Specialization not found', 404);

  if (name !== undefined) spec.name = name.trim();
  if (description !== undefined) spec.description = description.trim();
  await spec.save();

  return sendSuccess(res, spec, 'Specialization updated');
});

export const remove = asyncHandler(async (req, res) => {
  const spec = await Specialization.findById(req.params.id);
  if (!spec) throw new AppError('Specialization not found', 404);

  const inUse = await DoctorProfile.exists({ specialization: spec._id });
  if (inUse) {
    throw new AppError('Cannot delete a specialization currently used by doctors', 409);
  }

  await spec.deleteOne();
  return sendSuccess(res, null, 'Specialization deleted');
});
