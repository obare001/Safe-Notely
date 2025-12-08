import { Router } from 'express';
import { requireAuth } from '../middleware/auth';
import { registerUser, loginUser, logoutUser, updatePassword } from '../controllers/auth';

const router = Router();

// Routes
router.post('/register', registerUser);
router.post('/login', loginUser);
router.post('/logout', logoutUser);
router.post('/password', requireAuth, updatePassword);

export default router;
