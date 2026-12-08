import { Router } from 'express';
import {
  listNotificationsController,
  markAllNotificationsReadController,
  markNotificationReadController,
} from '../controllers/notificationController';
import { authenticate } from '../middleware/auth';
import { asyncHandler } from '../middleware/errorHandler';

const router = Router();

router.use(authenticate);

router.get('/', asyncHandler(listNotificationsController));
router.patch('/read-all', asyncHandler(markAllNotificationsReadController));
router.patch('/:id/read', asyncHandler(markNotificationReadController));

export default router;
