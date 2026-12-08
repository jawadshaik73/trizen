import { Request, Response } from 'express';
import {
  authenticateWithGoogle,
  getCurrentSession,
  loginUser,
  registerProvider,
} from '../services/authService';
import { sendSuccess } from '../utils/ApiResponse';

export async function registerController(req: Request, res: Response) {
  const result = await registerProvider(req.body);
  return sendSuccess(res, 201, 'Registration successful', result);
}

export async function loginController(req: Request, res: Response) {
  const result = await loginUser(req.body);
  return sendSuccess(res, 200, 'Login successful', result);
}

export async function googleAuthController(req: Request, res: Response) {
  const result = await authenticateWithGoogle(req.body.idToken);
  return sendSuccess(res, 200, 'Google authentication successful', result);
}

export async function getMeController(req: Request, res: Response) {
  const result = await getCurrentSession(req.user!.userId);
  return sendSuccess(res, 200, 'Session fetched successfully', result);
}
