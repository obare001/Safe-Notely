// import { Router } from 'express';
// import { prisma } from '../library/prisma';
// import { hashPassword, verifyPassword } from '../utils/password';
// import { signToken } from '../utils/jwt';
// import { isEmail, nonEmpty } from '../utils/validators';
// import { requireAuth, AuthRequest } from '../middleware/auth';

// const router = Router();

// // POST /api/auth/register
// router.post('/register', async (req, res, next) => {
//   try {
//     const { firstName, lastName, username, email, password } = req.body;
//     if (![firstName, lastName, username, email, password].every(nonEmpty)) {
//       return res.status(400).json({ error: 'All fields are required' });
//     }
//     if (!isEmail(email)) return res.status(400).json({ error: 'Invalid email' });

//     const exists = await prisma.user.findFirst({
//       where: { OR: [{ email }, { username }] },
//     });
//     if (exists) return res.status(409).json({ error: 'Email or username already in use' });

//     const passwordHash = await hashPassword(password);
//     const user = await prisma.user.create({
//       data: { firstName, lastName, username, email, password: passwordHash },
//       select: { id: true, firstName: true, lastName: true, username: true, email: true, avatar: true }
//     });

//     // Redirect behavior is handled by frontend; backend returns created user
//     res.status(201).json({ user });
//   } catch (err) {
//     next(err);
//   }
// });

// // POST /api/auth/login (email or username + password)
// router.post('/login', async (req, res, next) => {
//   try {
//     const { identifier, password } = req.body;
//     if (!nonEmpty(identifier) || !nonEmpty(password)) {
//       return res.status(400).json({ error: 'Identifier and password are required' });
//     }

//     const user = await prisma.user.findFirst({
//       where: {
//         OR: [
//           { email: identifier },
//           { username: identifier }
//         ],
//         isDeleted: false
//       }
//     });

//     if (!user) return res.status(401).json({ error: 'Invalid credentials' });

//     const ok = await verifyPassword(password, user.password);
//     if (!ok) return res.status(401).json({ error: 'Invalid credentials' });

//     const token = signToken(user.id);

//     res.json({
//       token,
//       user: {
//         id: user.id,
//         firstName: user.firstName,
//         lastName: user.lastName,
//         username: user.username,
//         email: user.email,
//         avatar: user.avatar
//       }
//     });
//   } catch (err) {
//     next(err);
//   }
// });

// // POST /api/auth/logout - stateless (client clears token)
// router.post('/logout', (_req, res) => {
//   res.json({ message: 'Logged out' });
// });

// // POST /api/auth/password - update current user's password
// router.post('/password', requireAuth, async (req: AuthRequest, res, next) => {
//   try {
//     const { currentPassword, newPassword } = req.body;
//     if (!nonEmpty(currentPassword) || !nonEmpty(newPassword)) {
//       return res.status(400).json({ error: 'Current and new password are required' });
//     }

//     const user = await prisma.user.findUnique({ where: { id: req.user!.id } });
//     if (!user) return res.status(404).json({ error: 'User not found' });

//     const valid = await verifyPassword(currentPassword, user.password);
//     if (!valid) return res.status(400).json({ error: 'Incorrect current password' });

//     const newHash = await hashPassword(newPassword);
//     await prisma.user.update({
//       where: { id: user.id },
//       data: { password: newHash }
//     });

//     res.json({ message: 'Password updated successfully' });
//   } catch (err) {
//     next(err);
//   }
// });

// export default router;

import { prisma } from '../library/prisma';
import { hashPassword, verifyPassword } from '../utils/password';
import { signToken } from '../utils/jwt';
import { isEmail, nonEmpty } from '../utils/validators';
import { AuthRequest } from '../middleware/auth';
import { Request, Response, NextFunction } from 'express';

/**
 * Register a new user
 */
export const registerUser = async (req: Request, res: Response, next: NextFunction) => {
  console.log("Register endpoint hit"); // ✅ log request hit
  console.log("Request body:", req.body); // ✅ log request data

  try {
    const { firstName, lastName, username, email, password } = req.body;

    if (![firstName, lastName, username, email, password].every(nonEmpty)) {
      console.log("Validation failed: missing fields"); // log validation
      return res.status(400).json({ error: 'All fields are required' });
    }

    if (!isEmail(email)) {
      console.log("Validation failed: invalid email");
      return res.status(400).json({ error: 'Invalid email' });
    }

    const exists = await prisma.user.findFirst({
      where: { OR: [{ email }, { username }] },
    });

    if (exists) {
      console.log("User already exists:", exists);
      return res.status(409).json({ error: 'Email or username already in use' });
    }

    const passwordHash = await hashPassword(password);

    const user = await prisma.user.create({
      data: { firstName, lastName, username, email, password: passwordHash },
      select: { id: true, firstName: true, lastName: true, username: true, email: true, avatar: true }
    });

    console.log("User created:", user); // ✅ log created user
    res.status(201).json({ message: 'Registration successful', user });
  } catch (err) {
    console.error("Error in registerUser:", err);
    next(err);
  }
};


/**
 * Login user
 */
export const loginUser = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { identifier, password } = req.body;

    if (!nonEmpty(identifier) || !nonEmpty(password)) {
      return res.status(400).json({ error: 'Identifier and password are required' });
    }

    const user = await prisma.user.findFirst({
      where: {
        OR: [{ email: identifier }, { username: identifier }],
        isDeleted: false
      }
    });

    if (!user) return res.status(401).json({ error: 'Invalid credentials' });

    const valid = await verifyPassword(password, user.password);
    if (!valid) return res.status(401).json({ error: 'Invalid credentials' });

    const token = signToken(user.id);

     res.cookie('token', token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production', // true in prod
      sameSite: 'strict', // strict CSRF protection
      maxAge: 7 * 24 * 60 * 60 * 1000 // 7 days
    });

    res.json({
      message:' Login successful',
      user: {
        id: user.id,
        firstName: user.firstName,
        lastName: user.lastName,
        username: user.username,
        email: user.email,
        avatar: user.avatar
      }
    });
  } catch (err) {
    next(err);
  }
};

/**
 * Logout user (stateless)
 */
export const logoutUser = (_req: Request, res: Response) => {
  res.json({ message: 'Logged out' });
};

/**
 * Update password
 */
export const updatePassword = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const { currentPassword, newPassword } = req.body;

    if (!nonEmpty(currentPassword) || !nonEmpty(newPassword)) {
      return res.status(400).json({ error: 'Current and new password are required' });
    }

    const user = await prisma.user.findUnique({ where: { id: req.user!.id } });
    if (!user) return res.status(404).json({ error: 'User not found' });

    const valid = await verifyPassword(currentPassword, user.password);
    if (!valid) return res.status(400).json({ error: 'Incorrect current password' });

    const newHash = await hashPassword(newPassword);

    await prisma.user.update({
      where: { id: user.id },
      data: { password: newHash }
    });

    res.json({ message: 'Password updated successfully' });
  } catch (err) {
    next(err);
  }
};
