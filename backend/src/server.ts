import express from 'express';
import { createApp } from './app';
import { connectDatabase, disconnectDatabase } from './config/db';
import { env } from './config/env';
import { seedDemoDatabase } from './seeds/seedData';

const app: express.Express = createApp();

async function bootstrap() {
  await connectDatabase();

  if (env.seedDemoData) {
    await seedDemoDatabase();
  }

  const server = app.listen(env.port, () => {
    console.log(`[Server] CraftBridge API listening on http://localhost:${env.port}`);
    console.log(`[Swagger] Interactive API Docs at http://localhost:${env.port}/api-docs`);
  });

  const shutdown = async (signal: string) => {
    console.log(`[Server] Received ${signal}, shutting down gracefully...`);
    server.close(async () => {
      await disconnectDatabase();
      process.exit(0);
    });
  };

  process.on('SIGINT', () => shutdown('SIGINT'));
  process.on('SIGTERM', () => shutdown('SIGTERM'));
}

if (!env.isVercel && require.main === module) {
  bootstrap().catch((error) => {
    console.error('[Server] Fatal startup failure:', error);
    process.exit(1);
  });
}

export default app;
