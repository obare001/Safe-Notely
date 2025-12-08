// import { Router } from 'express';
// import { prisma } from '../library/prisma';
// import { requireAuth, AuthRequest } from '../middleware/auth';
// import { nonEmpty } from '../utils/validators';

// const router = Router();

// // POST /api/entries - create entry
// router.post('/', requireAuth, async (req: AuthRequest, res, next) => {
//   try {
//     const { title, synopsis, content } = req.body;

//     if (![title, synopsis, content].every(nonEmpty)) {
//       return res.status(400).json({ error: 'Title, synopsis, and content are required' });
//     }

//     const entry = await prisma.entry.create({
//       data: {
//         title,
//         synopsis,
//         content,
//         authorId: req.user!.id,
//       },
//     });

//     res.status(201).json(entry);
//   } catch (err) {
//     next(err);
//   }
// });

// // GET /api/entries - list active entries
// router.get('/', requireAuth, async (req: AuthRequest, res, next) => {
//   try {
//     const entries = await prisma.entry.findMany({
//       where: { authorId: req.user!.id, isDeleted: false },
//       orderBy: [{ updatedAt: 'desc' }, { createdAt: 'desc' }],
//     });

//     res.json(entries);
//   } catch (err) {
//     next(err);
//   }
// });

// // GET /api/entries/trash - list deleted entries
// router.get('/trash', requireAuth, async (req: AuthRequest, res, next) => {
//   try {
//     const entries = await prisma.entry.findMany({
//       where: { authorId: req.user!.id, isDeleted: true },
//       orderBy: [{ updatedAt: 'desc' }, { createdAt: 'desc' }],
//     });

//     res.json(entries);
//   } catch (err) {
//     next(err);
//   }
// });

// // GET /api/entry/:id - read one (hide if deleted)
// router.get('/entry/:id', requireAuth, async (req: AuthRequest, res, next) => {
//   try {
//     const { id } = req.params;
//     if (!id) return res.status(400).json({ error: 'ID is required' });

//     const entry = await prisma.entry.findFirst({
//       where: { id, authorId: req.user!.id, isDeleted: false },
//     });

//     if (!entry) return res.status(404).json({ error: 'Entry not found' });
//     res.json(entry);
//   } catch (err) {
//     next(err);
//   }
// });

// // PATCH /api/entry/:id - update entry
// router.patch('/entry/:id', requireAuth, async (req: AuthRequest, res, next) => {
//   try {
//     const { id } = req.params;
//     if (!id) return res.status(400).json({ error: 'ID is required' });

//     const { title, synopsis, content, isPublic } = req.body;

//     const exists = await prisma.entry.findFirst({
//       where: { id, authorId: req.user!.id },
//     });

//     if (!exists || exists.isDeleted) return res.status(404).json({ error: 'Entry not found' });

//     const entry = await prisma.entry.update({
//       where: { id },
//       data: {
//         title: title ?? exists.title,
//         synopsis: synopsis ?? exists.synopsis,
//         content: content ?? exists.content,
//         isPublic: typeof isPublic === 'boolean' ? isPublic : exists.isPublic,
//       },
//     });

//     res.json({ message: 'Entry updated', entry });
//   } catch (err) {
//     next(err);
//   }
// });

// // DELETE /api/entry/:id - soft delete
// router.delete('/entry/:id', requireAuth, async (req: AuthRequest, res, next) => {
//   try {
//     const { id } = req.params;
//     if (!id) return res.status(400).json({ error: 'ID is required' });

//     const exists = await prisma.entry.findFirst({
//       where: { id, authorId: req.user!.id },
//     });

//     if (!exists || exists.isDeleted) return res.status(404).json({ error: 'Entry not found' });

//     await prisma.entry.update({
//       where: { id },
//       data: { isDeleted: true },
//     });

//     res.status(204).send();
//   } catch (err) {
//     next(err);
//   }
// });

// // PATCH /api/entry/restore/:id - restore from trash
// router.patch('/entry/restore/:id', requireAuth, async (req: AuthRequest, res, next) => {
//   try {
//     const { id } = req.params;
//     if (!id) return res.status(400).json({ error: 'ID is required' });

//     const exists = await prisma.entry.findFirst({
//       where: { id, authorId: req.user!.id, isDeleted: true },
//     });

//     if (!exists) return res.status(404).json({ error: 'Entry not found or not deleted' });

//     const restored = await prisma.entry.update({
//       where: { id },
//       data: { isDeleted: false },
//     });

//     res.json({ message: 'Entry restored', entry: restored });
//   } catch (err) {
//     next(err);
//   }
// });

// export default router;

import { prisma } from '../library/prisma';
import { AuthRequest } from '../middleware/auth';
import { Request, Response, NextFunction } from 'express';
import { nonEmpty } from '../utils/validators';

/**
 * Create a new entry
 */
export const createEntry = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const { title, synopsis, content } = req.body;

    if (![title, synopsis, content].every(nonEmpty)) {
      return res.status(400).json({ error: 'Title, synopsis, and content are required' });
    }

    const entry = await prisma.entry.create({
      data: {
        title,
        synopsis,
        content,
        authorId: req.user!.id,
      },
    });

    res.status(201).json(entry);
  } catch (err) {
    next(err);
  }
};

/**
 * List active entries
 */
export const listEntries = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const entries = await prisma.entry.findMany({
      where: { authorId: req.user!.id, isDeleted: false },
      orderBy: [{ updatedAt: 'desc' }, { createdAt: 'desc' }],
    });

    res.json(entries);
  } catch (err) {
    next(err);
  }
};

/**
 * List deleted entries (trash)
 */
export const listDeletedEntries = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const entries = await prisma.entry.findMany({
      where: { authorId: req.user!.id, isDeleted: true },
      orderBy: [{ updatedAt: 'desc' }, { createdAt: 'desc' }],
    });

    res.json(entries);
  } catch (err) {
    next(err);
  }
};

/**
 * Get single entry by ID
 */
export const getEntry = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const { id } = req.params;
    if (!id) return res.status(400).json({ error: 'ID is required' });

    const entry = await prisma.entry.findFirst({
      where: { id, authorId: req.user!.id, isDeleted: false },
    });

    if (!entry) return res.status(404).json({ error: 'Entry not found' });
    res.json(entry);
  } catch (err) {
    next(err);
  }
};

/**
 * Update an entry
 */
export const updateEntry = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const { id } = req.params;
    const { title, synopsis, content, isPublic } = req.body;

    if (!id) return res.status(400).json({ error: 'ID is required' });

    const exists = await prisma.entry.findFirst({ where: { id, authorId: req.user!.id } });
    if (!exists || exists.isDeleted) return res.status(404).json({ error: 'Entry not found' });

    const entry = await prisma.entry.update({
      where: { id },
      data: {
        title: title ?? exists.title,
        synopsis: synopsis ?? exists.synopsis,
        content: content ?? exists.content,
        isPublic: typeof isPublic === 'boolean' ? isPublic : exists.isPublic,
      },
    });

    res.json({ message: 'Entry updated', entry });
  } catch (err) {
    next(err);
  }
};

/**
 * Soft delete an entry
 */
export const deleteEntry = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const { id } = req.params;
    if (!id) return res.status(400).json({ error: 'ID is required' });

    const exists = await prisma.entry.findFirst({ where: { id, authorId: req.user!.id } });
    if (!exists || exists.isDeleted) return res.status(404).json({ error: 'Entry not found' });

    await prisma.entry.update({ where: { id }, data: { isDeleted: true } });
    res.status(204).send();
  } catch (err) {
    next(err);
  }
};

/**
 * Restore an entry from trash
 */
export const restoreEntry = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const { id } = req.params;
    if (!id) return res.status(400).json({ error: 'ID is required' });

    const exists = await prisma.entry.findFirst({ where: { id, authorId: req.user!.id, isDeleted: true } });
    if (!exists) return res.status(404).json({ error: 'Entry not found or not deleted' });

    const restored = await prisma.entry.update({ where: { id }, data: { isDeleted: false } });
    res.json({ message: 'Entry restored', entry: restored });
  } catch (err) {
    next(err);
  }
};
