import { NextFunction, Request, Response } from 'express';
import { verifyUploadedFileSignature } from '../middleware/upload';
import { DocumentType } from '../models/ProviderProfile';
import { resolveProtectedDocumentMeta } from '../services/adminService';
import {
  addVerificationDocument,
  getMyProviderProfile,
  removeVerificationDocument,
  submitProviderApplication,
  updateMyProviderProfile,
  updateProfilePhoto,
} from '../services/providerService';
import { readStoredFileStream } from '../services/storageService';
import { ApiError } from '../utils/ApiError';
import { sendSuccess } from '../utils/ApiResponse';

const VALID_DOC_TYPES = new Set<DocumentType>([
  'government_id',
  'address_proof',
  'trade_license',
  'background_check',
  'portfolio',
]);

export async function getMyProfileController(req: Request, res: Response) {
  const result = await getMyProviderProfile(req.user!.userId);
  return sendSuccess(res, 200, 'Provider profile retrieved', result);
}

export async function updateMyProfileController(req: Request, res: Response) {
  const result = await updateMyProviderProfile(req.user!.userId, req.body);
  return sendSuccess(res, 200, 'Provider profile updated successfully', result);
}

export async function uploadProfilePhotoController(req: Request, res: Response) {
  if (!req.file) {
    throw ApiError.badRequest('Please attach an image file under field name "photo"');
  }
  verifyUploadedFileSignature(req.file);
  const result = await updateProfilePhoto(req.user!.userId, req.file);
  return sendSuccess(res, 200, 'Profile photo uploaded successfully', result);
}

export async function uploadDocumentController(req: Request, res: Response) {
  if (!req.file) {
    throw ApiError.badRequest('Please attach a document file under field name "document"');
  }

  const rawDocType = String(req.body.docType || '').trim() as DocumentType;
  if (!VALID_DOC_TYPES.has(rawDocType)) {
    throw ApiError.badRequest(
      'Invalid docType. Allowed: government_id, address_proof, trade_license, background_check, portfolio',
      [{ field: 'docType', message: 'Invalid document type' }]
    );
  }

  verifyUploadedFileSignature(req.file);

  const result = await addVerificationDocument(req.user!.userId, req.file, {
    docType: rawDocType,
    title: typeof req.body.title === 'string' ? req.body.title.slice(0, 120) : undefined,
  });

  return sendSuccess(res, 201, 'Verification document uploaded successfully', result);
}

export async function deleteDocumentController(req: Request, res: Response) {
  const docId = String(req.params.docId || '');
  const result = await removeVerificationDocument(req.user!.userId, docId);
  return sendSuccess(res, 200, 'Verification document removed', result);
}

export async function submitApplicationController(req: Request, res: Response) {
  const result = await submitProviderApplication(req.user!.userId);
  return sendSuccess(res, 200, 'Application submitted for verification', result);
}

export async function streamProtectedDocumentController(
  req: Request,
  res: Response,
  next: NextFunction
) {
  const filename = String(req.params.filename || '');
  const docInfo = await resolveProtectedDocumentMeta(filename, req.user!);
  const stored = await readStoredFileStream('documents', docInfo.fileName);
  if (!stored) {
    throw ApiError.notFound('Document file does not exist on storage');
  }

  const safeDownloadName = docInfo.originalName.replace(/["\r\n\\/]/g, '_');
  res.setHeader('Content-Type', docInfo.mimeType || stored.contentType || 'application/octet-stream');
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('Cache-Control', 'private, no-store, max-age=0');
  res.setHeader(
    'Content-Security-Policy',
    "default-src 'none'; frame-ancestors 'self'; sandbox"
  );
  res.setHeader(
    'Content-Disposition',
    `inline; filename="${encodeURIComponent(safeDownloadName)}"`
  );

  stored.stream.on('error', (err) => next(err));
  stored.stream.pipe(res);
}
