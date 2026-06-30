import jwt from 'jsonwebtoken';
import User from '../models/User.js';
import { AppError, asyncHandler } from '../utils/errors.js';
import { signAccessToken, signRefreshToken } from '../utils/tokens.js';

const sendAuth = async (res, user, status = 200) => {
  const refreshToken = signRefreshToken(user);
  user.refreshTokens.push({ token: refreshToken });
  await user.save({ validateBeforeSave: false });
  res.status(status).json({ user, accessToken: signAccessToken(user), refreshToken });
};

export const register = asyncHandler(async (req, res) => {
  const existing = await User.findOne({ email: req.body.email });
  if (existing) throw new AppError('Email is already registered', 409);
  const user = await User.create(req.body);
  await sendAuth(res, user, 201);
});

export const login = asyncHandler(async (req, res) => {
  const { email, password } = req.body;
  const user = await User.findOne({ email }).select('+password');
  if (!user || !(await user.comparePassword(password))) {
    throw new AppError('Invalid email or password', 401);
  }
  await sendAuth(res, user);
});

export const refresh = asyncHandler(async (req, res) => {
  const { refreshToken } = req.body;
  if (!refreshToken) throw new AppError('Refresh token required', 401);
  const decoded = jwt.verify(refreshToken, process.env.JWT_REFRESH_SECRET);
  const user = await User.findOne({ _id: decoded.id, 'refreshTokens.token': refreshToken });
  if (!user) throw new AppError('Invalid refresh token', 401);
  user.refreshTokens = user.refreshTokens.filter((item) => item.token !== refreshToken);
  const nextRefreshToken = signRefreshToken(user);
  user.refreshTokens.push({ token: nextRefreshToken });
  await user.save({ validateBeforeSave: false });
  res.json({ user, accessToken: signAccessToken(user), refreshToken: nextRefreshToken });
});

export const logout = asyncHandler(async (req, res) => {
  const { refreshToken } = req.body;
  if (refreshToken) {
    await User.updateOne({ _id: req.user._id }, { $pull: { refreshTokens: { token: refreshToken } } });
  }
  res.json({ message: 'Logged out successfully' });
});

export const me = asyncHandler(async (req, res) => {
  res.json(req.user);
});

export const updateProfile = asyncHandler(async (req, res) => {
  const allowed = ['name', 'bio'];
  allowed.forEach((field) => {
    if (req.body[field] !== undefined) req.user[field] = req.body[field];
  });
  if (req.fileResult) req.user.avatar = req.fileResult;
  await req.user.save();
  res.json(req.user);
});

export const changePassword = asyncHandler(async (req, res) => {
  const user = await User.findById(req.user._id).select('+password');
  if (!(await user.comparePassword(req.body.currentPassword))) {
    throw new AppError('Current password is incorrect', 400);
  }
  user.password = req.body.newPassword;
  user.refreshTokens = [];
  await user.save();
  res.json({ message: 'Password changed. Please log in again.' });
});

