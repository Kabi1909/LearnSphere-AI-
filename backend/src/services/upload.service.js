import crypto from 'crypto';
import fs from 'fs/promises';
import path from 'path';
import { fileURLToPath } from 'url';
import { cloudinary, hasCloudinary } from '../config/cloudinary.js';
import { env } from '../config/env.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const UPLOADS_ROOT = path.resolve(__dirname, '../../uploads');

const MIME_EXTENSIONS = {
  'image/jpeg': '.jpg',
  'image/png': '.png',
  'image/webp': '.webp',
  'image/gif': '.gif',
  'application/pdf': '.pdf',
  'video/mp4': '.mp4',
  'video/webm': '.webm',
  'video/quicktime': '.mov',
  'text/plain': '.txt',
  'application/msword': '.doc',
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document': '.docx',
  'application/vnd.ms-powerpoint': '.ppt',
  'application/vnd.openxmlformats-officedocument.presentationml.presentation': '.pptx',
};

const getExtension = (file) => {
  const originalExt = path.extname(file.originalname || '').toLowerCase();
  if (originalExt && originalExt.length <= 6) {
    return originalExt;
  }
  return MIME_EXTENSIONS[file.mimetype] || '.bin';
};

export const uploadFile = async (file, folder = 'general', resourceType = 'auto') => {
  if (!file || !file.buffer) {
    return null;
  }

  if (hasCloudinary) {
    return new Promise((resolve, reject) => {
      const uploadStream = cloudinary.uploader.upload_stream(
        {
          folder: `learnsphere/${folder}`,
          resource_type: resourceType,
          use_filename: false,
        },
        (err, result) => {
          if (err) return reject(err);
          return resolve({
            url: result.secure_url,
            publicId: result.public_id,
            resourceType: result.resource_type,
            fileSize: result.bytes || file.size || 0,
          });
        }
      );
      uploadStream.end(file.buffer);
    });
  }

  // Local filesystem fallback for development when Cloudinary credentials are not set
  const safeFolder = folder.replace(/[^a-zA-Z0-9_-]/g, '_');
  const targetDir = path.join(UPLOADS_ROOT, safeFolder);
  await fs.mkdir(targetDir, { recursive: true });

  const ext = getExtension(file);
  const filename = `${Date.now()}-${crypto.randomBytes(6).toString('hex')}${ext}`;
  const fullPath = path.join(targetDir, filename);
  await fs.writeFile(fullPath, file.buffer);

  return {
    url: `${env.API_BASE_URL}/uploads/${safeFolder}/${filename}`,
    publicId: `local/${safeFolder}/${filename}`,
    resourceType,
    fileSize: file.size || file.buffer.length,
  };
};

export const deleteFile = async (publicId, resourceType = 'image') => {
  if (!publicId) return;

  if (publicId.startsWith('local/')) {
    const relativePath = publicId.slice('local/'.length);
    const resolved = path.resolve(UPLOADS_ROOT, relativePath);
    if (resolved.startsWith(UPLOADS_ROOT)) {
      await fs.unlink(resolved).catch(() => {});
    }
    return;
  }

  if (hasCloudinary) {
    await cloudinary.uploader.destroy(publicId, { resource_type: resourceType }).catch(() => {});
  }
};
