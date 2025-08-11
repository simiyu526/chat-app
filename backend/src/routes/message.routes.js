import { Router } from 'express';
import { authRequired } from '../middleware/auth.js';
import { createMessage, getMessages } from '../controllers/message.controller.js';

const router = Router();

router.post('/', authRequired, createMessage);
router.get('/:chatId', authRequired, getMessages);

export default router;