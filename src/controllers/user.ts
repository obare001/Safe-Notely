// import { Router } from 'express';
// import { requireAuth, AuthRequest } from '../middleware/auth';
// import { prisma } from '../library/prisma';
// import { nonEmpty, isEmail } from '../utils/validators';
// import multer from 'multer';
// import cloudinary from '../library/cloudinary';
// import { UploadApiResponse } from 'cloudinary';

// const router = Router();
// const upload = multer({ storage: multer.memoryStorage(), limits: { fileSize: 5 * 1024 * 1024 } });

// // PATCH /api/user - update primary info (and avatar url)
// router.patch('/', requireAuth, async (req: AuthRequest, res, next) => {
//   try {
//     const { firstName, lastName, username, email, avatar } = req.body;

//     const user = await prisma.user.findUnique({ where: { id: req.user!.id } });
//     if (!user) return res.status(404).json({ error: 'User not found' });

//     if (email && !isEmail(email)) return res.status(400).json({ error: 'Invalid email' });

//     // Prevent collisions on username/email if changed
//     if (email && email !== user.email) {
//       const emailTaken = await prisma.user.findUnique({ where: { email } });
//       if (emailTaken) return res.status(409).json({ error: 'Email already in use' });
//     }
//     if (username && username !== user.username) {
//       const usernameTaken = await prisma.user.findUnique({ where: { username } });
//       if (usernameTaken) return res.status(409).json({ error: 'Username already in use' });
//     }

//     const updated = await prisma.user.update({
//       where: { id: user.id },
//       data: {
//         firstName: nonEmpty(firstName) ? firstName : user.firstName,
//         lastName: nonEmpty(lastName) ? lastName : user.lastName,
//         username: nonEmpty(username) ? username : user.username,
//         email: nonEmpty(email) ? email : user.email,
//         avatar: avatar ?? user.avatar
//       },
//       select: { id: true, firstName: true, lastName: true, username: true, email: true, avatar: true }
//     });

//     res.json({ message: 'Profile updated', user: updated });
//   } catch (err) {
//     next(err);
//   }
// });

// // POST /api/user/avatar - upload avatar to Cloudinary and save URL
// router.post('/avatar', requireAuth, upload.single('avatar'), async (req: AuthRequest, res, next) => {
//   try {
//     if (!req.file) return res.status(400).json({ error: 'No file uploaded' });

//     const base64 = `data:${req.file.mimetype};base64,${req.file.buffer.toString('base64')}`;
//     const result = await cloudinary.uploader.upload(base64, {
//       folder: 'notely/avatars',
//       overwrite: true,
//       transformation: [{ width: 256, height: 256, crop: 'thumb', gravity: 'face' }]
//     }) as UploadApiResponse;

//     const updated = await prisma.user.update({
//       where: { id: req.user!.id },
//       data: { avatar: result.secure_url },
//       select: { id: true, firstName: true, lastName: true, username: true, email: true, avatar: true }
//     });

//     res.json({ message: 'Avatar updated', user: updated });
//   } catch (err) {
//     next(err);
//   }
// });

// export default router;


import { prisma } from '../library/prisma';
import { AuthRequest } from '../middleware/auth';
import { Request, Response, NextFunction } from 'express';
import { nonEmpty, isEmail } from '../utils/validators';
import cloudinary from '../library/cloudinary';
import { UploadApiResponse } from 'cloudinary';

/**
 * Update primary info of user
 */
export const updateProfile = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const { firstName, lastName, username, email, avatar } = req.body;

    const user = await prisma.user.findUnique({ where: { id: req.user!.id } });
    if (!user) return res.status(404).json({ error: 'User not found' });

    if (email && !isEmail(email)) return res.status(400).json({ error: 'Invalid email' });

    // Check collisions for email/username
    if (email && email !== user.email) {
      const emailTaken = await prisma.user.findUnique({ where: { email } });
      if (emailTaken) return res.status(409).json({ error: 'Email already in use' });
    }
    if (username && username !== user.username) {
      const usernameTaken = await prisma.user.findUnique({ where: { username } });
      if (usernameTaken) return res.status(409).json({ error: 'Username already in use' });
    }

    const updated = await prisma.user.update({
      where: { id: user.id },
      data: {
        firstName: nonEmpty(firstName) ? firstName : user.firstName,
        lastName: nonEmpty(lastName) ? lastName : user.lastName,
        username: nonEmpty(username) ? username : user.username,
        email: nonEmpty(email) ? email : user.email,
        avatar: avatar ?? user.avatar
      },
      select: { id: true, firstName: true, lastName: true, username: true, email: true, avatar: true }
    });

    res.json({ message: 'Profile updated', user: updated });
  } catch (err) {
    next(err);
  }
};

/**
 * Upload avatar to Cloudinary and save URL
 */
export const uploadAvatar = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    if (!req.file) return res.status(400).json({ error: 'No file uploaded' });

    const base64 = `data:${req.file.mimetype};base64,${req.file.buffer.toString('base64')}`;
    const result = await cloudinary.uploader.upload(base64, {
      folder: 'notely/avatars',
      overwrite: true,
      transformation: [{ width: 256, height: 256, crop: 'thumb', gravity: 'face' }]
    }) as UploadApiResponse;

    const updated = await prisma.user.update({
      where: { id: req.user!.id },
      data: { avatar: result.secure_url },
      select: { id: true, firstName: true, lastName: true, username: true, email: true, avatar: true }
    });

    res.json({ message: 'Avatar updated', user: updated });
  } catch (err) {
    next(err);
  }
};
