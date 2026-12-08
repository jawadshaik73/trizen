import jwt, { SignOptions } from 'jsonwebtoken';
import { env } from '../config/env';

export type UserRole = 'provider' | 'admin';

export interface JwtPayloadData {
  userId: string;
  email: string;
  role: UserRole;
}

export function signAuthToken(payload: JwtPayloadData): string {
  const options: SignOptions = {
    algorithm: 'HS256',
    expiresIn: env.jwtExpiresIn as SignOptions['expiresIn'],
  };
  return jwt.sign(payload, env.jwtSecret, options);
}

export function verifyAuthToken(token: string): JwtPayloadData {
  const decoded = jwt.verify(token, env.jwtSecret, {
    algorithms: ['HS256'],
  }) as jwt.JwtPayload & Partial<JwtPayloadData>;

  if (
    !decoded ||
    typeof decoded.userId !== 'string' ||
    typeof decoded.email !== 'string' ||
    (decoded.role !== 'provider' && decoded.role !== 'admin')
  ) {
    throw new jwt.JsonWebTokenError('Malformed JWT claims');
  }

  return {
    userId: decoded.userId,
    email: decoded.email,
    role: decoded.role,
  };
}
