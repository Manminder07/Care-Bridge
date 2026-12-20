import { AppError } from '../utils/AppError.js';
import { asyncHandler } from '../middleware/asyncHandler.js';

export const notImplemented = (label) =>
  asyncHandler(async () => {
    throw new AppError(`${label} is not implemented yet`, 501);
  });