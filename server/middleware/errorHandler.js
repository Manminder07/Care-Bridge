import mongoose from 'mongoose';
import { AppError } from '../utils/AppError.js';

export const notFound = (req, res, next) =>
  next(new AppError(`Route ${req.originalUrl} does not exist`, 404));

const castError = (err) => new AppError(`Invalid value for '${err.path}': ${err.value}`, 400);

const duplicateError = (err) => {
  const field = Object.keys(err.keyValue || {})[0] || 'field';
  return new AppError(`${field} is already in use`, 409);
};

export const errorHandler = (err, req, res, next) => {
  let error = err;

  if (err instanceof mongoose.Error.CastError) error = castError(err);
  else if (err.code === 11000) error = duplicateError(err);
  else if (err instanceof mongoose.Error.ValidationError) {
    error = new AppError(Object.values(err.errors).map((e) => e.message).join(', '), 400);
  } else if (err.name === 'MulterError') error = new AppError(err.message, 400);
  else if (!(err instanceof AppError)) error = new AppError('Something went wrong', 500);
  else error.isOperational = error.isOperational !== false;

  const statusCode = error.statusCode || 500;
  res.status(statusCode).json({
    success: false,
    message: error.message,
    ...(error.errors ? { errors: error.errors } : {}),
  });
};