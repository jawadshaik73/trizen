import compression from 'compression';
import cors from 'cors';
import express from 'express';
import rateLimit from 'express-rate-limit';
import helmet from 'helmet';
import morgan from 'morgan';
import path from 'path';
import swaggerUi from 'swagger-ui-express';
import { env } from './config/env';
import { swaggerSpec } from './config/swagger';
import { asyncHandler, globalErrorHandler, notFoundHandler } from './middleware/errorHandler';
import { sanitizeMongoInput } from './middleware/sanitize';
import apiRoutes from './routes';
import { readStoredFileStream } from './services/storageService';
import { ApiError } from './utils/ApiError';

const PHOTO_MIME_BY_EXT: Record<string, string> = {
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.png': 'image/png',
  '.webp': 'image/webp',
  '.svg': 'image/svg+xml',
};

export function createApp() {
  const app = express();

  app.disable('x-powered-by');
  app.set('trust proxy', 1);

  app.use(
    helmet({
      crossOriginResourcePolicy: { policy: 'cross-origin' },
      referrerPolicy: { policy: 'strict-origin-when-cross-origin' },
      frameguard: { action: 'sameorigin' },
      contentSecurityPolicy: {
        directives: {
          defaultSrc: ["'self'"],
          scriptSrc: ["'self'", "'unsafe-inline'"],
          styleSrc: ["'self'", "'unsafe-inline'"],
          imgSrc: ["'self'", 'data:', 'blob:'],
          frameAncestors: ["'self'"],
          objectSrc: ["'none'"],
        },
      },
    })
  );

  const allowedOrigins = new Set<string>([env.clientUrl, ...env.vercelOrigins]);
  if (!env.isProd) {
    allowedOrigins.add('http://localhost:5173');
    allowedOrigins.add('http://localhost:5174');
    allowedOrigins.add('http://localhost:4173');
    allowedOrigins.add('http://localhost:3000');
    allowedOrigins.add('http://127.0.0.1:5173');
    allowedOrigins.add('http://127.0.0.1:5174');
  }

  app.use(
    cors({
      origin: (origin, callback) => {
        if (!origin || allowedOrigins.has(origin)) {
          return callback(null, true);
        }
        return callback(
          ApiError.forbidden('Origin not permitted by CORS policy', 'CORS_ORIGIN_DENIED')
        );
      },
      credentials: true,
      methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
      allowedHeaders: ['Content-Type', 'Authorization'],
    })
  );

  app.use(compression());
  app.use(express.json({ limit: '1mb' }));
  app.use(express.urlencoded({ extended: true, limit: '1mb' }));
  app.use(sanitizeMongoInput);

  if (!env.isTest) {
    app.use(morgan(env.isProd ? 'combined' : 'dev'));
  }

  if (!env.isTest) {
    const globalApiLimiter = rateLimit({
      windowMs: 15 * 60 * 1000,
      max: 300,
      standardHeaders: true,
      legacyHeaders: false,
      message: {
        success: false,
        message: 'Too many API requests from this IP. Please try again shortly.',
        code: 'RATE_LIMITED',
      },
    });
    app.use('/api', globalApiLimiter);

    const authBruteForceLimiter = rateLimit({
      windowMs: 15 * 60 * 1000,
      max: 25,
      standardHeaders: true,
      legacyHeaders: false,
      message: {
        success: false,
        message: 'Too many authentication attempts. Please wait 15 minutes and try again.',
        code: 'AUTH_RATE_LIMITED',
      },
    });
    app.use('/api/auth/login', authBruteForceLimiter);
    app.use('/api/auth/register', authBruteForceLimiter);
    app.use('/api/auth/google', authBruteForceLimiter);

    const uploadLimiter = rateLimit({
      windowMs: 15 * 60 * 1000,
      max: 35,
      standardHeaders: true,
      legacyHeaders: false,
      message: {
        success: false,
        message: 'Upload limit exceeded. Please wait before uploading more files.',
        code: 'UPLOAD_RATE_LIMITED',
      },
    });
    app.use('/api/providers/me/photo', uploadLimiter);
    app.use('/api/providers/me/documents', uploadLimiter);
  }

  // Hardened profile photo endpoint backed by Vercel Blob in cloud or local disk in dev/tests
  app.get(
    '/uploads/photos/:filename',
    asyncHandler(async (req, res, next) => {
      const safeName = path.basename(String(req.params.filename || ''));
      const ext = path.extname(safeName).toLowerCase();
      const mimeType = PHOTO_MIME_BY_EXT[ext];
      if (!mimeType) {
        throw ApiError.notFound('Photo not found');
      }

      const stored = await readStoredFileStream('photos', safeName);
      if (!stored) {
        throw ApiError.notFound('Photo not found');
      }

      res.setHeader('Content-Type', mimeType);
      res.setHeader('X-Content-Type-Options', 'nosniff');
      res.setHeader('Cache-Control', 'public, max-age=86400');
      res.setHeader('Content-Security-Policy', "default-src 'none'; style-src 'unsafe-inline'");

      stored.stream.on('error', (err) => next(err));
      stored.stream.pipe(res);
    })
  );

  // OpenAPI / Swagger Documentation (disable in production unless ENABLE_SWAGGER=true)
  if (!env.isProd || process.env.ENABLE_SWAGGER === 'true') {
    app.get('/api-docs.json', (_req, res) => {
      res.json(swaggerSpec);
    });
    app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(swaggerSpec));
  }

  app.use('/api', apiRoutes);

  app.use(notFoundHandler);
  app.use(globalErrorHandler);

  return app;
}
