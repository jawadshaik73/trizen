import { Router } from 'express';
import { ensureDatabaseReady, getDatabaseStatus } from '../config/db';
import { env } from '../config/env';
import { asyncHandler } from '../middleware/errorHandler';
import { isBlobStorageEnabled } from '../services/storageService';
import adminRoutes from './adminRoutes';
import authRoutes from './authRoutes';
import categoryRoutes from './categoryRoutes';
import notificationRoutes from './notificationRoutes';
import providerRoutes from './providerRoutes';

const router = Router();

router.get(
  '/health',
  asyncHandler(async (_req, res) => {
    if (env.hasMongoUriConfigured) {
      await ensureDatabaseReady({ seedIfEnabled: false }).catch(() => {});
    }

    res.json({
      success: true,
      message: 'CraftBridge Onboarding API is healthy',
      data: {
        uptimeSeconds: Math.round(process.uptime()),
        timestamp: new Date().toISOString(),
        database: getDatabaseStatus(),
        storage: isBlobStorageEnabled() ? 'vercel-blob' : 'local-disk',
      },
    });
  })
);

router.use('/categories', categoryRoutes);

const requireDb = asyncHandler(async (_req, _res, next) => {
  await ensureDatabaseReady();
  next();
});

router.use('/auth', requireDb, authRoutes);
router.use('/providers', requireDb, providerRoutes);
router.use('/admin', requireDb, adminRoutes);
router.use('/notifications', requireDb, notificationRoutes);

export default router;
