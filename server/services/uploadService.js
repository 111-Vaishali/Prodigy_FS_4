import fs from 'fs';
import path from 'path';
import { cloudinary, hasCloudinaryConfig } from '../config/cloudinary.js';

const resourceTypeFromMime = (mimeType) => {
  if (mimeType.startsWith('image/')) return 'image';
  if (mimeType.startsWith('video/')) return 'video';
  if (mimeType.startsWith('audio/')) return 'video';
  return 'raw';
};

export const uploadFile = async (file) => {
  if (hasCloudinaryConfig) {
    const result = await cloudinary.uploader.upload(file.path, {
      folder: 'chatsphere',
      resource_type: resourceTypeFromMime(file.mimetype)
    });
    fs.unlink(file.path, () => {});
    return {
      url: result.secure_url,
      publicId: result.public_id,
      originalName: file.originalname,
      mimeType: file.mimetype,
      size: file.size,
      resourceType: result.resource_type
    };
  }

  return {
    url: `/uploads/${path.basename(file.path)}`,
    publicId: '',
    originalName: file.originalname,
    mimeType: file.mimetype,
    size: file.size,
    resourceType: resourceTypeFromMime(file.mimetype)
  };
};
