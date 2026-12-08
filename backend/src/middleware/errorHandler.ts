import { NextFunction, Request, RequestHandler, Response } from 'express';
import mongoose from 'mongoose';
import multer from 'multer';
import { env } from '../config/env';
import { ApiError } from '../utils/ApiError';

export function asyncHandler(
  fn: (req: Request, res: Response, next: NextFunction) => Promise<unknown>
): RequestHandler {
  return (req, res, next) => {
    Promise.resolve(fn(req, res, next)).catch(next);
  };
}

export function notFoundHandler(req: Request, _res: Response, next: NextFunction) {
  next(ApiError.notFound(`Route not found: ${req.method} ${req.originalUrl}`, 'ROUTE_NOT_FOUND'));
}

export function globalErrorHandler(
  err: Error,
  _req: Request,
  res: Response,
  _next: NextFunction
) {
  if (err instanceof ApiError) {
    return res.status(err.statusCode).json({
      success: false,
      message: err.message,
      code: err.code,
      ...(err.details ? { details: err.details } : {}),
    });
  }

  if (err instanceof multer.MulterError) {
    const message =
      err.code === 'LIMIT_FILE_SIZE'
        ? 'Uploaded file exceeds the maximum allowed size limit'
        : err.message;
    return res.status(400).json({
      success: false,
      message,
      code: err.code,
    });
  }

  if (err instanceof SyntaxError && 'body' in err) {
    return res.status(400).json({
      success: false,
      message: 'Malformed JSON request payload',
      code: 'INVALID_JSON',
    });
  }

  if (
    err.name === 'MongooseServerSelectionError' ||
    err.name === 'MongoNetworkError' ||
    err.name === 'MongoTimeoutError'
  ) {
    return res.status(503).json({
      success: false,
      message: 'Database is temporarily unavailable. Check MongoDB connection settings.',
      code: 'DATABASE_UNAVAILABLE',
    });
  }

  if (err.name === 'JsonWebTokenError' || err.name === 'TokenExpiredError') {
    return res.status(401).json({
      success: false,
      message: err.name === 'TokenExpiredError' ? 'Session expired, please log in again' : 'Invalid authentication token',
      code: 'INVALID_TOKEN',
    });
  }

  if (err instanceof mongoose.Error.CastError) {
    return res.status(400).json({
      success: false,
      message: `Invalid identifier format for ${err.path}`,
      code: 'INVALID_ID',
    });
  }

  if (err instanceof mongoose.Error.ValidationError) {
    const details = Object.values(err.errors).map((e) => ({
      field: e.path,
      message: e.message,
    }));
    return res.status(400).json({
      success: false,
      message: 'Database validation error',
      code: 'VALIDATION_ERROR',
      details,
    });
  }

  if ((err as { code?: number }).code === 11000) {
    const keyValue = (err as { keyValue?: Record<string, unknown> }).keyValue;
    const field = keyValue ? Object.keys(keyValue)[0] : 'field';
    return res.status(409).json({
      success: false,
      message: `An account or record with this ${field} already exists`,
      code: 'DUPLICATE_RECORD',
    });
  }

  if (!env.isTest) {
    console.error('[Error]', err);
  }

  return res.status(500).json({
    success: false,
    message: env.isProd ? 'An unexpected server error occurred' : err.message || 'Internal Server Error',
    code: 'INTERNAL_SERVER_ERROR',
    ...(!env.isProd ? { stack: err.stack } : {}),
  });
}
