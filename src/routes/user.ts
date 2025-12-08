import { Router } from 'express';
import { requireAuth } from '../middleware/auth';
import multer from 'multer';
import { updateProfile, uploadAvatar } from '../controllers/user';

const router = Router();

// Multer setup for file uploads
const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 5 * 1024 * 1024 } // 5MB
});

// Routes
router.patch('/', requireAuth, updateProfile);
router.post('/avatar', requireAuth, upload.single('avatar'), uploadAvatar);

export default router;
