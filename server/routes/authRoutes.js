import express from 'express';
import { body } from 'express-validator';
import {
  changePassword,
  login,
  logout,
  me,
  refresh,
  register,
  updateProfile
} from '../controllers/authController.js';
import { protect } from '../middleware/auth.js';
import { upload } from '../middleware/upload.js';
import { validate } from '../middleware/validate.js';
import { uploadFile } from '../services/uploadService.js';
import { asyncHandler } from '../utils/errors.js';

const router = express.Router();

const uploadAvatar = asyncHandler(async (req, res, next) => {
  if (req.file) req.fileResult = await uploadFile(req.file);
  next();
});

router.post(
  '/register',
  [body('name').trim().isLength({ min: 2 }), body('email').isEmail().normalizeEmail(), body('password').isLength({ min: 8 })],
  validate,
  register
);
router.post('/login', [body('email').isEmail().normalizeEmail(), body('password').notEmpty()], validate, login);
router.post('/refresh', refresh);
router.post('/logout', protect, logout);
router.get('/me', protect, me);
router.patch('/profile', protect, upload.single('avatar'), uploadAvatar, updateProfile);
router.patch(
  '/password',
  protect,
  [body('currentPassword').notEmpty(), body('newPassword').isLength({ min: 8 })],
  validate,
  changePassword
);

export default router;
