import multer from 'multer';
import { AppError } from '../utils/AppError.js';
import { MAX_FILE_SIZE_MB } from '../utils/constants.js';

const storage = multer.memoryStorage();
const limit = { fileSize: MAX_FILE_SIZE_MB * 1024 * 1024 };

const imageFilter = (req, file, cb) => {
  if (/^image\/(jpeg|png|webp)$/.test(file.mimetype)) return cb(null, true);
  cb(new AppError('Only JPG, PNG and WEBP images are allowed', 400));
};

const documentFilter = (req, file, cb) => {
  if (file.mimetype === 'application/pdf' || /^image\/(jpeg|png)$/.test(file.mimetype)) {
    return cb(null, true);
  }
  cb(new AppError('Only PDF, JPG and PNG documents are allowed', 400));
};

export const uploadPhoto = multer({ storage, limits: limit, fileFilter: imageFilter }).single('photo');
export const uploadLicense = multer({ storage, limits: limit, fileFilter: documentFilter }).single('license');
export const uploadRecord = multer({ storage, limits: limit, fileFilter: documentFilter }).single('file');