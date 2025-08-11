import { Router } from 'express';
import { authRequired } from '../middleware/auth.js';
import { createPost, getFeed, likePost, commentPost, reactPost, deletePost, explore } from '../controllers/post.controller.js';

const router = Router();

router.post('/', authRequired, createPost);
router.get('/feed', authRequired, getFeed);
router.get('/explore', authRequired, explore);
router.post('/:id/like', authRequired, likePost);
router.post('/:id/comment', authRequired, commentPost);
router.post('/:id/react', authRequired, reactPost);
router.delete('/:id', authRequired, deletePost);

export default router;