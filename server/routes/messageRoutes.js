import express from 'express';
import { body } from 'express-validator';
import {
  deleteMessage,
  editMessage,
  forwardMessage,
  listMessages,
  markSeen,
  sendMessage
} from '../controllers/messageController.js';
import { protect } from '../middleware/auth.js';
import { upload } from '../middleware/upload.js';
import { validate } from '../middleware/validate.js';
import { uploadFile } from '../services/uploadService.js';
import { asyncHandler } from '../utils/errors.js';

const router = express.Router();

const uploadAttachments = asyncHandler(async (req, res, next) => {
  req.fileResults = [];
  if (req.files?.length) {
    req.fileResults = await Promise.all(req.files.map((file) => uploadFile(file)));
  }
  next();
});

router.use(protect);
router.get('/:conversationId', listMessages);
router.post('/:conversationId', upload.array('attachments', 6), uploadAttachments, sendMessage);
router.patch('/:id', [body('message').trim().notEmpty()], validate, editMessage);
router.delete('/:id', deleteMessage);
router.post('/:conversationId/seen', markSeen);
router.post('/:id/forward', [body('conversationId').isMongoId()], validate, forwardMessage);

export default router;
