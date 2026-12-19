import { connectDB, disconnectDB } from '../config/db.js';
import { env } from '../config/env.js';
import { runSeed } from './seedRunner.js';

async function main() {
  const forceProducts = process.argv.includes('--reset-products');
  await connectDB(env.mongodbUri);
  console.log('Connected to MongoDB for seeding.');
  await runSeed({ forceProducts });
  await disconnectDB();
  console.log('Seeding complete.');
}

main().catch((err) => {
  console.error('Seed failed:', err);
  process.exit(1);
});

