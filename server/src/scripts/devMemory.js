/**
 * Opt-in local development helper for machines without a standalone MongoDB daemon.
 * Starts the Express API immediately (reporting HTTP 503 until MongoDB finishes booting
 * so the frontend receives a clear status message instead of a proxy 500 error),
 * launches a real MongoDB binary via mongodb-memory-server, connects Mongoose, and seeds
 * initial catalog products and demo accounts.
 *
 * Usage: npm run dev:memory
 * Note: Data is ephemeral and resets when the process stops.
 */
import { MongoMemoryServer } from 'mongodb-memory-server';
import { connectDB, disconnectDB } from '../config/db.js';
import { createApp } from '../app.js';
import { env } from '../config/env.js';
import { runSeed } from './seedRunner.js';

// Default to MongoDB 4.4.29 (277 MB vs 600 MB for 7.0.x) for faster first-time download
const DEFAULT_BINARY_VERSION = '4.4.29';

async function startInMemory() {
  let dbReady = false;
  let statusMessage =
    'Local in-memory MongoDB is starting (first run downloads the binary once). Please wait a moment and click Retry.';

  const app = createApp({
    isDbReady: () => dbReady,
    getDbStatusMessage: () => statusMessage,
  });

  const server = app.listen(env.port, () => {
    console.log(`KOVA API listening on http://localhost:${env.port} (waiting for MongoDB...)`);
  });

  const version = process.env.MONGOMS_VERSION || DEFAULT_BINARY_VERSION;
  console.log(`Starting ephemeral MongoDB ${version} for local development...`);
  console.log('(First run downloads the MongoDB binary once; subsequent starts are instant.)');

  let mongod;
  try {
    mongod = await MongoMemoryServer.create({
      binary: {
        version,
      },
    });
    const uri = mongod.getUri();

    await connectDB(uri);
    await runSeed();

    dbReady = true;
    statusMessage = 'Ready';
    console.log(`\nMongoDB ready! KOVA API is live at http://localhost:${env.port}`);
    console.log(`Demo Admin:    ${env.adminEmail} / ${env.adminPassword}`);
    console.log('Demo Customer: alex@kovastore.example / CustomerPassword123!\n');
  } catch (err) {
    statusMessage = `Failed to start in-memory MongoDB: ${err.message}. Configure MONGODB_URI in server/.env and run "npm run dev" instead.`;
    console.error(statusMessage);
  }

  const shutdown = async () => {
    server.close(async () => {
      await disconnectDB().catch(() => {});
      if (mongod) await mongod.stop().catch(() => {});
      process.exit(0);
    });
  };

  process.on('SIGINT', shutdown);
  process.on('SIGTERM', shutdown);
}

startInMemory().catch((err) => {
  console.error('Failed to start dev:memory server:', err);
  process.exit(1);
});
