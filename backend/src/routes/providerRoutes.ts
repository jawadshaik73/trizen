import { Router } from 'express';
import {
  deleteDocumentController,
  getMyProfileController,
  streamProtectedDocumentController,
  submitApplicationController,
  updateMyProfileController,
  uploadDocumentController,
  uploadProfilePhotoController,
} from '../controllers/providerController';
import { authenticate, authenticateFileAccess, authorize } from '../middleware/auth';
import { asyncHandler } from '../middleware/errorHandler';
import { uploadDocumentMiddleware, uploadPhotoMiddleware } from '../middleware/upload';
import { validateBody } from '../middleware/validate';
import { updateProfileSchema } from '../validators/schemas';

const router = Router();

router.get(
  '/files/documents/:filename',
  authenticateFileAccess,
  asyncHandler(streamProtectedDocumentController)
);

router.use(authenticate, authorize('provider'));

router.get('/me', asyncHandler(getMyProfileController));
router.put('/me', validateBody(updateProfileSchema), asyncHandler(updateMyProfileController));
router.post('/me/photo', uploadPhotoMiddleware, asyncHandler(uploadProfilePhotoController));
router.post('/me/documents', uploadDocumentMiddleware, asyncHandler(uploadDocumentController));
router.delete('/me/documents/:docId', asyncHandler(deleteDocumentController));
router.post('/me/submit', asyncHandler(submitApplicationController));

export default router;
