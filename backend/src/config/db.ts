import fs from 'fs';
import mongoose from 'mongoose';
import path from 'path';
import { seedDemoDatabase } from '../seeds/seedData';
import { ApiError } from '../utils/ApiError';
import { env } from './env';

interface ServerlessDbCache {
  connPromise: Promise<typeof mongoose> | null;
  seedPromise: Promise<void> | null;
  seeded: boolean;
}

const globalForDb = globalThis as typeof globalThis & {
  __craftbridgeDbCache?: ServerlessDbCache;
};

const dbCache: ServerlessDbCache =
  globalForDb.__craftbridgeDbCache ||
  (globalForDb.__craftbridgeDbCache = {
    connPromise: null,
    seedPromise: null,
    seeded: false,
  });

let memoryServerInstance: { stop: () => Promise<unknown>; getUri: () => string } | null = null;
let connectionMode: 'mongodb' | 'memory' | 'unconfigured' | 'disconnected' = 'disconnected';

function findExistingMongoCacheDir(): string | undefined {
  const candidates = [
    path.resolve(process.cwd(), 'node_modules/.cache/mongodb-memory-server'),
    path.resolve(process.cwd(), '../node_modules/.cache/mongodb-memory-server'),
  ];
  return candidates.find((dir) => {
    if (!fs.existsSync(dir)) return false;
    return fs.readdirSync(dir).some((entry) => entry.startsWith('mongod'));
  });
}

export async function connectDatabase(): Promise<void> {
  if (mongoose.connection.readyState === 1) {
    return;
  }

  if (dbCache.connPromise) {
    await dbCache.connPromise;
    return;
  }

  if (env.useMemoryDb || env.isTest) {
    dbCache.connPromise = (async () => {
      const { MongoMemoryServer } = await import('mongodb-memory-server');
      const cachedDir = findExistingMongoCacheDir();
      const instance = await MongoMemoryServer.create(
        cachedDir ? { binary: { downloadDir: cachedDir } } : undefined
      );
      memoryServerInstance = instance;
      const memUri = instance.getUri();
      const conn = await mongoose.connect(memUri);
      connectionMode = 'memory';
      console.log(`[DB] Connected to in-memory MongoDB (${memUri})`);
      return conn;
    })();
    try {
      await dbCache.connPromise;
    } catch (err) {
      dbCache.connPromise = null;
      throw err;
    }
    return;
  }

  if (!env.hasMongoUriConfigured) {
    connectionMode = 'unconfigured';
    throw ApiError.serviceUnavailable(
      'Database is not configured. Set MONGODB_URI in Vercel Environment Variables to enable accounts and profiles.',
      'DATABASE_NOT_CONFIGURED'
    );
  }

  // Serverless-tuned Mongoose pool options: reuse cached client across warm invocations,
  // cap per-instance pool size, and release idle sockets promptly.
  const connectOptions: mongoose.ConnectOptions = env.isVercel
    ? {
        maxPoolSize: 5,
        minPoolSize: 0,
        maxIdleTimeMS: 15000,
        serverSelectionTimeoutMS: 5000,
        connectTimeoutMS: 5000,
        socketTimeoutMS: 30000,
      }
    : {
        maxPoolSize: 20,
        minPoolSize: 2,
        maxIdleTimeMS: 60000,
        serverSelectionTimeoutMS: 5000,
        connectTimeoutMS: 5000,
        socketTimeoutMS: 30000,
      };

  dbCache.connPromise = mongoose
    .connect(env.mongodbUri, connectOptions)
    .then((conn) => {
      connectionMode = 'mongodb';
      console.log(`[DB] Connected to MongoDB at ${env.mongodbUri.replace(/\/\/.*@/, '//***@')}`);
      return conn;
    })
    .catch(async (err) => {
      dbCache.connPromise = null;
      if (!env.isProd && process.env.ALLOW_MEMORY_DB_FALLBACK === 'true') {
        console.warn('[DB] Primary MongoDB unreachable, starting development in-memory fallback...');
        const { MongoMemoryServer } = await import('mongodb-memory-server');
        const cachedDir = findExistingMongoCacheDir();
        const instance = await MongoMemoryServer.create(
          cachedDir ? { binary: { downloadDir: cachedDir } } : undefined
        );
        memoryServerInstance = instance;
        const conn = await mongoose.connect(instance.getUri());
        connectionMode = 'memory';
        console.log('[DB] Connected to development in-memory MongoDB fallback');
        return conn;
      }
      throw err;
    });

  await dbCache.connPromise;
}

export async function ensureDatabaseReady(options: { seedIfEnabled?: boolean } = {}): Promise<void> {
  await connectDatabase();

  const shouldSeed = options.seedIfEnabled ?? true;
  if (shouldSeed && env.seedDemoData && !dbCache.seeded) {
    if (!dbCache.seedPromise) {
      dbCache.seedPromise = seedDemoDatabase()
        .then(() => {
          dbCache.seeded = true;
        })
        .catch((err) => {
          dbCache.seedPromise = null;
          throw err;
        });
    }
    await dbCache.seedPromise;
  }
}

export async function disconnectDatabase(): Promise<void> {
  await mongoose.disconnect();
  dbCache.connPromise = null;
  dbCache.seedPromise = null;
  dbCache.seeded = false;
  if (memoryServerInstance) {
    await memoryServerInstance.stop();
    memoryServerInstance = null;
  }
  connectionMode = 'disconnected';
}

export function getDatabaseStatus() {
  const states: Record<number, string> = {
    0: 'disconnected',
    1: 'connected',
    2: 'connecting',
    3: 'disconnecting',
  };
  const resolvedMode =
    !env.hasMongoUriConfigured && !env.useMemoryDb && !env.isTest ? 'unconfigured' : connectionMode;
  return {
    state: states[mongoose.connection.readyState] || 'unknown',
    mode: resolvedMode,
  };
}
