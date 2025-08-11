import { Router } from 'express';
import { register, login, me, setup2FA, enable2FA, disable2FA } from '../controllers/auth.controller.js';
import { authRequired } from '../middleware/auth.js';

const router = Router();

router.post('/register', register);
router.post('/login', login);
router.get('/me', authRequired, me);

// 2FA (optional)
router.post('/2fa/setup', authRequired, setup2FA);
router.post('/2fa/enable', authRequired, enable2FA);
router.post('/2fa/disable', authRequired, disable2FA);

export default router;