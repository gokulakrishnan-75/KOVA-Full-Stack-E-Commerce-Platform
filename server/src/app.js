import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import { env } from './config/env.js';
import authRoutes from './routes/authRoutes.js';
import productRoutes from './routes/productRoutes.js';
import orderRoutes from './routes/orderRoutes.js';
import adminRoutes from './routes/adminRoutes.js';
import { notFoundHandler, errorHandler } from './middleware/errorHandler.js';

export function createApp({ isDbReady = () => true, getDbStatusMessage = () => 'Database is starting up. Please retry in a moment.' } = {}) {
  const app = express();

  app.use(helmet());

  const allowedOrigins = env.clientUrl.split(',').map((o) => o.trim());
  app.use(
    cors({
      origin(origin, callback) {
        if (!origin || allowedOrigins.includes(origin)) {
          return callback(null, true);
        }
        return callback(null, false);
      },
      credentials: true,
    })
  );

  app.use(express.json({ limit: '200kb' }));
  app.use(express.urlencoded({ extended: false }));

  app.get('/api/health', (_req, res) => {
    const ready = isDbReady();
    res.status(ready ? 200 : 503).json({
      success: ready,
      data: {
        status: ready ? 'ok' : 'starting_db',
        service: 'kova-ecommerce-api',
        timestamp: new Date().toISOString(),
      },
      ...(ready ? {} : { message: getDbStatusMessage() }),
    });
  });

  app.use('/api', (req, res, next) => {
    if (req.path === '/health' || isDbReady()) return next();
    return res.status(503).json({
      success: false,
      message: getDbStatusMessage(),
    });
  });

  app.use('/api/auth', authRoutes);
  app.use('/api/products', productRoutes);
  app.use('/api/orders', orderRoutes);
  app.use('/api/admin', adminRoutes);

  app.use(notFoundHandler);
  app.use(errorHandler);

  return app;
}

