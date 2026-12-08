import { NextFunction, Request, Response } from 'express';
import { User } from '../models/User';
import { ApiError } from '../utils/ApiError';
import { UserRole, verifyAuthToken } from '../utils/jwt';

export interface AuthenticatedUser {
  userId: string;
  email: string;
  role: UserRole;
  name: string;
}

declare global {
  namespace Express {
    interface Request {
      user?: AuthenticatedUser;
    }
  }
}

async function resolveUserFromToken(token: string): Promise<AuthenticatedUser> {
  const payload = verifyAuthToken(token);
  const user = await User.findById(payload.userId).lean();
  if (!user || !user.isActive) {
    throw ApiError.unauthorized('Account not found or inactive', 'INVALID_ACCOUNT');
  }
  if (user.role !== payload.role) {
    throw ApiError.unauthorized('Session role mismatch; please sign in again', 'ROLE_CHANGED');
  }
  return {
    userId: String(user._id),
    email: user.email,
    role: user.role,
    name: user.name,
  };
}

export async function authenticate(req: Request, _res: Response, next: NextFunction) {
  try {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      throw ApiError.unauthorized('Missing or malformed Authorization header');
    }

    const token = authHeader.slice(7).trim();
    if (!token) {
      throw ApiError.unauthorized('Authentication token is missing');
    }

    req.user = await resolveUserFromToken(token);
    next();
  } catch (err) {
    next(err);
  }
}

// Strict Bearer-only authentication for protected document streaming (prevents JWT leakage in URL logs)
export const authenticateFileAccess = authenticate;

export function authorize(...allowedRoles: UserRole[]) {
  return (req: Request, _res: Response, next: NextFunction) => {
    if (!req.user) {
      return next(ApiError.unauthorized());
    }
    if (!allowedRoles.includes(req.user.role)) {
      return next(
        ApiError.forbidden(
          `Access restricted to ${allowedRoles.join(' or ')} accounts`,
          'INSUFFICIENT_ROLE'
        )
      );
    }
    return next();
  };
}
