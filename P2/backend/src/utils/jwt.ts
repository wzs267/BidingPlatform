import jwt from 'jsonwebtoken';
import { JWT_CONFIG } from '../config/jwt';

export interface JWTPayload {
  userId: number;
  username: string;
  roleFlags: number;
}

export function generateToken(payload: JWTPayload): string {
  return jwt.sign(payload, JWT_CONFIG.secret, {
    expiresIn: JWT_CONFIG.expiresIn,
  });
}

export function verifyToken(token: string): JWTPayload {
  return jwt.verify(token, JWT_CONFIG.secret) as JWTPayload;
}
