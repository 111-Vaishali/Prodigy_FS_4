import express from 'express';
import { body } from 'express-validator';
import {
  addMembers,
  createGroup,
  deleteGroup,
  leaveGroup,
  listConversations,
  removeMember,
  renameGroup,
  startPrivateConversation,
  updateConversationSettings
} from '../controllers/conversationController.js';
import { protect } from '../middleware/auth.js';
import { validate } from '../middleware/validate.js';

const router = express.Router();

router.use(protect);
router.get('/', listConversations);
router.post('/private', [body('userId').isMongoId()], validate, startPrivateConversation);
router.post('/groups', [body('groupName').trim().isLength({ min: 2 }), body('members').isArray()], validate, createGroup);
router.patch('/:id/group', [body('groupName').trim().isLength({ min: 2 })], validate, renameGroup);
router.post('/:id/members', [body('members').isArray()], validate, addMembers);
router.delete('/:id/members/:userId', removeMember);
router.post('/:id/leave', leaveGroup);
router.delete('/:id/group', deleteGroup);
router.patch('/:id/settings', updateConversationSettings);

export default router;
