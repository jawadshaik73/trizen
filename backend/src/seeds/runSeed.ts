import { connectDatabase, disconnectDatabase } from '../config/db';
import { seedDemoDatabase } from './seedData';

async function main() {
  try {
    await connectDatabase();
    await seedDemoDatabase();
  } finally {
    await disconnectDatabase();
  }
}

main().catch((err) => {
  console.error('[Seed] Failed:', err);
  process.exit(1);
});
