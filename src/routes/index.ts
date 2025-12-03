import { Router } from 'express';
import auth from './auth';
import entries from './entries';
import user from './user';

const router = Router();

router.use('/auth', auth);
router.use('/entries', entries);
router.use('/user', user);

export default router;
