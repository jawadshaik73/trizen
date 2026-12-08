import fs from 'fs';
import multer from 'multer';
import path from 'path';
import { env } from '../config/env';
import { DOCUMENTS_DIR, ensureUploadDirs, PHOTOS_DIR } from '../services/storageService';
import { ApiError } from '../utils/ApiError';

export { DOCUMENTS_DIR, ensureUploadDirs, PHOTOS_DIR };

const PHOTO_MIMES = new Set(['image/jpeg', 'image/png', 'image/webp']);
const PHOTO_EXTS = new Set(['.jpg', '.jpeg', '.png', '.webp']);

const DOC_MIMES = new Set(['application/pdf', 'image/jpeg', 'image/png', 'image/webp']);
const DOC_EXTS = new Set(['.pdf', '.jpg', '.jpeg', '.png', '.webp']);

function matchesMagicBytes(buf: Buffer, mimeType: string): boolean {
  if (buf.length < 12) return false;

  if (mimeType === 'image/jpeg') {
    return buf[0] === 0xff && buf[1] === 0xd8 && buf[2] === 0xff;
  }
  if (mimeType === 'image/png') {
    return (
      buf[0] === 0x89 &&
      buf[1] === 0x50 &&
      buf[2] === 0x4e &&
      buf[3] === 0x47 &&
      buf[4] === 0x0d &&
      buf[5] === 0x0a &&
      buf[6] === 0x1a &&
      buf[7] === 0x0a
    );
  }
  if (mimeType === 'image/webp') {
    return (
      buf.subarray(0, 4).toString('ascii') === 'RIFF' &&
      buf.subarray(8, 12).toString('ascii') === 'WEBP'
    );
  }
  if (mimeType === 'application/pdf') {
    return buf.subarray(0, 5).toString('ascii') === '%PDF-';
  }
  return false;
}

function readHeaderSlice(file: Express.Multer.File): Buffer {
  if (file.buffer && file.buffer.length > 0) {
    return file.buffer.subarray(0, 16);
  }
  if (file.path && fs.existsSync(file.path)) {
    const fd = fs.openSync(file.path, 'r');
    try {
      const header = Buffer.alloc(16);
      const bytesRead = fs.readSync(fd, header, 0, 16, 0);
      return header.subarray(0, bytesRead);
    } finally {
      fs.closeSync(fd);
    }
  }
  return Buffer.alloc(0);
}

export function verifyUploadedFileSignature(file: Express.Multer.File): void {
  const slice = readHeaderSlice(file);
  if (!matchesMagicBytes(slice, file.mimetype)) {
    if (file.path && fs.existsSync(file.path)) {
      fs.unlinkSync(file.path);
    }
    throw ApiError.badRequest(
      'Uploaded file content does not match its declared format and was rejected for security reasons.',
      [{ field: file.fieldname, message: 'Invalid file signature' }],
      'FILE_SIGNATURE_MISMATCH'
    );
  }
}

const memoryStorage = multer.memoryStorage();

export const uploadPhotoMiddleware = multer({
  storage: memoryStorage,
  limits: {
    fileSize: env.upload.maxPhotoBytes,
    files: 1,
  },
  fileFilter: (_req, file, cb) => {
    const ext = path.extname(file.originalname).toLowerCase();
    if (!PHOTO_MIMES.has(file.mimetype) || !PHOTO_EXTS.has(ext)) {
      return cb(
        ApiError.badRequest(
          'Profile photo must be a JPG, PNG, or WebP image',
          [{ field: 'photo', message: 'Unsupported image format' }],
          'INVALID_FILE_TYPE'
        )
      );
    }
    cb(null, true);
  },
}).single('photo');

export const uploadDocumentMiddleware = multer({
  storage: memoryStorage,
  limits: {
    fileSize: env.upload.maxDocBytes,
    files: 1,
  },
  fileFilter: (_req, file, cb) => {
    const ext = path.extname(file.originalname).toLowerCase();
    if (!DOC_MIMES.has(file.mimetype) || !DOC_EXTS.has(ext)) {
      return cb(
        ApiError.badRequest(
          'Verification document must be a PDF, JPG, PNG, or WebP file',
          [{ field: 'document', message: 'Unsupported document format' }],
          'INVALID_FILE_TYPE'
        )
      );
    }
    cb(null, true);
  },
}).single('document');
