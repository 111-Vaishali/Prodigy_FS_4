import express from 'express';
import { protect } from '../middleware/auth.js';
import { upload } from '../middleware/upload.js';
import { uploadFile } from '../services/uploadService.js';
import { AppError, asyncHandler } from '../utils/errors.js';

const router = express.Router();

router.post(
  '/',
  protect,
  upload.single('file'),
  asyncHandler(async (req, res) => {
    if (!req.file) throw new AppError('File is required', 400);
    const result = await uploadFile(req.file);
    res.status(201).json(result);
  })
);

export default router;
