import { createApp } from './app.js';
import { connectDB, disconnectDB } from './config/db.js';
import { env } from './config/env.js';

async function start() {
  try {
    await connectDB(env.mongodbUri);
    console.log(`Connected to MongoDB at ${env.mongodbUri.replace(/\/\/.*@/, '//***@')}`);

    const app = createApp();
    const server = app.listen(env.port, () => {
      console.log(`KOVA API server listening on http://localhost:${env.port} (${env.nodeEnv})`);
    });

    const shutdown = async (signal) => {
      console.log(`\nReceived ${signal}. Closing server gracefully...`);
      server.close(async () => {
        await disconnectDB();
        process.exit(0);
      });
    };

    process.on('SIGINT', () => shutdown('SIGINT'));
    process.on('SIGTERM', () => shutdown('SIGTERM'));
  } catch (err) {
    console.error('Failed to start server:', err.message);
    process.exit(1);
  }
}

start();

