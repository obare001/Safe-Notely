import jwt from 'jsonwebtoken';

const secret = process.env.JWT_SECRET as string;

export function signToken(userId: string) {
  return jwt.sign({ sub: userId }, secret, { expiresIn: '7d' });
}

export function verifyToken(token: string): { sub: string } | null {
  try {
    return jwt.verify(token, secret) as { sub: string };
  } catch {
    return null;
  }
}
