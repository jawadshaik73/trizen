import crypto from 'crypto';
import { config as loadDotenv } from 'dotenv';
import os from 'os';
import path from 'path';

loadDotenv({ path: path.resolve(process.cwd(), '.env') });

const nodeEnv = process.env.NODE_ENV || 'development';
const isProd = nodeEnv === 'production';
const isVercel = process.env.VERCEL === '1';
const rawJwtSecret = process.env.JWT_SECRET?.trim() || '';

const INSECURE_SECRET_MARKERS = [
  'dev-only',
  'change-this',
  'replace-with',
  'trizen-dev-secret',
  'craftbridge-local-dev-secret',
];

const isInsecureProdSecret =
  rawJwtSecret.length < 32 ||
  INSECURE_SECRET_MARKERS.some((marker) => rawJwtSecret.toLowerCase().includes(marker));

if (isProd && isInsecureProdSecret) {
  throw new Error(
    'JWT_SECRET must be at least 32 characters and must not use example/dev placeholder text in production'
  );
}

const runtimeFallbackSecret = crypto.randomBytes(48).toString('hex');

const rawUploadDir = process.env.UPLOAD_DIR?.trim();
const resolvedUploadDir = rawUploadDir
  ? path.resolve(process.cwd(), rawUploadDir)
  : isVercel
    ? path.join(os.tmpdir(), 'craftbridge-uploads')
    : path.resolve(process.cwd(), 'uploads');

const vercelOrigins = [
  process.env.VERCEL_URL,
  process.env.VERCEL_BRANCH_URL,
  process.env.VERCEL_PROJECT_PRODUCTION_URL,
]
  .filter((host): host is string => Boolean(host && host.trim()))
  .map((host) => (host.startsWith('http://') || host.startsWith('https://') ? host : `https://${host}`));

const rawMongoUri = process.env.MONGODB_URI?.trim() || '';
const useMemoryDb = process.env.USE_MEMORY_DB === 'true';

export const env = {
  port: Number(process.env.PORT) || 5000,
  nodeEnv,
  isProd,
  isVercel,
  isTest: nodeEnv === 'test',
  clientUrl: process.env.CLIENT_URL || 'http://localhost:5173',
  vercelOrigins,
  mongodbUri: rawMongoUri || 'mongodb://localhost:27017/service_provider_portal',
  hasMongoUriConfigured: Boolean(rawMongoUri) || useMemoryDb || nodeEnv === 'test',
  useMemoryDb,
  seedDemoData: isProd
    ? process.env.SEED_DEMO_DATA === 'true'
    : process.env.SEED_DEMO_DATA !== 'false',
  jwtSecret: rawJwtSecret || runtimeFallbackSecret,
  jwtExpiresIn: process.env.JWT_EXPIRES_IN || '7d',
  googleClientId: process.env.GOOGLE_CLIENT_ID || '',
  smtp: {
    host: process.env.SMTP_HOST || '',
    port: Number(process.env.SMTP_PORT) || 587,
    secure: process.env.SMTP_SECURE === 'true',
    user: process.env.SMTP_USER || '',
    pass: process.env.SMTP_PASS || '',
    from: process.env.EMAIL_FROM || 'CraftBridge Onboarding <no-reply@craftbridge.local>',
  },
  upload: {
    dir: resolvedUploadDir,
    maxPhotoBytes: (Number(process.env.MAX_PHOTO_SIZE_MB) || 5) * 1024 * 1024,
    maxDocBytes: (Number(process.env.MAX_DOC_SIZE_MB) || 10) * 1024 * 1024,
  },
} as const;
