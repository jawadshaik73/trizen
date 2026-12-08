import { Router } from 'express';
import {
  getMeController,
  googleAuthController,
  loginController,
  registerController,
} from '../controllers/authController';
import { authenticate } from '../middleware/auth';
import { asyncHandler } from '../middleware/errorHandler';
import { validateBody } from '../middleware/validate';
import { googleAuthSchema, loginSchema, registerSchema } from '../validators/schemas';

const router = Router();

router.post('/register', validateBody(registerSchema), asyncHandler(registerController));
router.post('/login', validateBody(loginSchema), asyncHandler(loginController));
router.post('/google', validateBody(googleAuthSchema), asyncHandler(googleAuthController));
router.get('/me', authenticate, asyncHandler(getMeController));

export default router;
