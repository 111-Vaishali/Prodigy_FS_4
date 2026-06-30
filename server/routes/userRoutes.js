import express from 'express';
import { adminOnly, protect } from '../middleware/auth.js';
import {
  adminStats,
  adminUsers,
  blockUser,
  deleteUser,
  getUser,
  onlineUsers,
  searchUsers,
  unblockUser
} from '../controllers/userController.js';

const router = express.Router();

router.use(protect);
router.get('/search', searchUsers);
router.get('/online', onlineUsers);
router.get('/admin/stats/overview', adminOnly, adminStats);
router.get('/admin/manage', adminOnly, adminUsers);
router.delete('/admin/manage/:id', adminOnly, deleteUser);
router.get('/:id', getUser);
router.post('/:id/block', blockUser);
router.delete('/:id/block', unblockUser);

export default router;
