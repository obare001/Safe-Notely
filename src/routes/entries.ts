import { Router } from 'express';
import { requireAuth } from '../middleware/auth';
import {
  createEntry,
  listEntries,
  listDeletedEntries,
  getEntry,
  updateEntry,
  deleteEntry,
  restoreEntry
} from '../controllers/entries';

const router = Router();

// Entries routes
router.post('/', requireAuth, createEntry);
router.get('/', requireAuth, listEntries);
router.get('/trash', requireAuth, listDeletedEntries);
router.get('/entry/:id', requireAuth, getEntry);
router.patch('/entry/:id', requireAuth, updateEntry);
router.delete('/entry/:id', requireAuth, deleteEntry);
router.patch('/entry/restore/:id', requireAuth, restoreEntry);

export default router;
