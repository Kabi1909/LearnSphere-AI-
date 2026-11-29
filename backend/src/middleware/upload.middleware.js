import multer from 'multer';
import { AppError } from '../utils/AppError.js';

const storage = multer.memoryStorage();

const IMAGE_MIMES = new Set(['image/jpeg', 'image/png', 'image/webp', 'image/gif']);
const MATERIAL_MIMES = new Set([
  'application/pdf',
  'application/msword',
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
  'application/vnd.ms-powerpoint',
  'application/vnd.openxmlformats-officedocument.presentationml.presentation',
  'text/plain',
  'image/jpeg',
  'image/png',
  'image/webp',
]);
const VIDEO_MIMES = new Set(['video/mp4', 'video/webm', 'video/quicktime']);

const createFilter = (allowedSet, label) => (_req, file, cb) => {
  if (allowedSet.has(file.mimetype)) {
    cb(null, true);
  } else {
    cb(new AppError(`Unsupported ${label} file type: ${file.mimetype}`, 400));
  }
};

export const imageUpload = multer({
  storage,
  limits: { fileSize: 5 * 1024 * 1024 },
  fileFilter: createFilter(IMAGE_MIMES, 'image'),
});

export const materialUpload = multer({
  storage,
  limits: { fileSize: 20 * 1024 * 1024 },
  fileFilter: createFilter(MATERIAL_MIMES, 'material'),
});

export const videoUpload = multer({
  storage,
  limits: { fileSize: 50 * 1024 * 1024 },
  fileFilter: createFilter(VIDEO_MIMES, 'video'),
});

export const lessonMediaUpload = multer({
  storage,
  limits: { fileSize: 50 * 1024 * 1024 },
  fileFilter: (_req, file, cb) => {
    if (
      IMAGE_MIMES.has(file.mimetype) ||
      MATERIAL_MIMES.has(file.mimetype) ||
      VIDEO_MIMES.has(file.mimetype)
    ) {
      cb(null, true);
    } else {
      cb(new AppError(`Unsupported file type: ${file.mimetype}`, 400));
    }
  },
});
