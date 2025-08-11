import { Router } from 'express';
import { authRequired } from '../middleware/auth.js';
import { getUser, updateUser, followToggle, acceptFollow, blockUser, reportUser, toggleSavePost, getSavedPosts } from '../controllers/user.controller.js';

const router = Router();

router.get('/:id', authRequired, getUser);
router.put('/:id', authRequired, updateUser);
router.post('/:id/follow', authRequired, followToggle);
router.post('/accept', authRequired, acceptFollow);
router.post('/:id/block', authRequired, blockUser);
router.post('/:id/report', authRequired, reportUser);
router.post('/save', authRequired, toggleSavePost);
router.get('/me/saved', authRequired, getSavedPosts);

export default router;