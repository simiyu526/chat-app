import { Router } from 'express';
import { authRequired } from '../middleware/auth.js';
import { createStory, getStories, viewStory, votePoll } from '../controllers/story.controller.js';

const router = Router();

router.post('/', authRequired, createStory);
router.get('/', authRequired, getStories);
router.post('/:id/view', authRequired, viewStory);
router.post('/:id/vote', authRequired, votePoll);

export default router;