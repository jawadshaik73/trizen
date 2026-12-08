import { Router } from 'express';
import {
  getDashboardStatsController,
  getProviderDetailController,
  listProvidersController,
  reviewProviderController,
} from '../controllers/adminController';
import { authenticate, authorize } from '../middleware/auth';
import { asyncHandler } from '../middleware/errorHandler';
import { validateBody, validateQuery } from '../middleware/validate';
import { listProvidersQuerySchema, reviewApplicationSchema } from '../validators/schemas';

const router = Router();

router.use(authenticate, authorize('admin'));

router.get('/stats', asyncHandler(getDashboardStatsController));
router.get('/providers', validateQuery(listProvidersQuerySchema), asyncHandler(listProvidersController));
router.get('/providers/:id', asyncHandler(getProviderDetailController));
router.patch(
  '/providers/:id/review',
  validateBody(reviewApplicationSchema),
  asyncHandler(reviewProviderController)
);

export default router;
