import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import { config } from './config/index.js';
import { errorHandler, notFoundHandler, rateLimiter } from './middleware/index.js';
import { healthRouter, generateRouter, aiRouter, storageRouter, pdfRouter, chatRouter } from './routes/index.js';

/**
 * Create and configure Express application
 */
function createApp() {
  const app = express();

  // Security middleware
  app.use(helmet({
    crossOriginResourcePolicy: { policy: 'cross-origin' },
  }));

  // CORS configuration
  app.use(cors({
    origin: config.cors.origin,
    methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization'],
    credentials: true,
  }));

  // Rate limiting
  app.use(rateLimiter);

  // Body parsing
  app.use(express.json({ limit: '50mb' }));
  app.use(express.urlencoded({ extended: true, limit: '50mb' }));

  // API routes
  app.use('/api/health', healthRouter);
  app.use('/api/generate', generateRouter);
  app.use('/api/ai', aiRouter);
  app.use('/api/storage', storageRouter);
  app.use('/api/pdf', pdfRouter);
  app.use('/api/chat', chatRouter);

  // 404 handler
  app.use(notFoundHandler);

  // Global error handler
  app.use(errorHandler);

  return app;
}

/**
 * Start the server
 */
function main() {
  const app = createApp();

  const server = app.listen(config.port, () => {
    console.log(`
╔═══════════════════════════════════════════════════════════╗
║                                                           ║
║   🚀 LovePdfEngine API Server                             ║
║                                                           ║
║   Local:   http://localhost:${config.port}                     ║
║   Health:  http://localhost:${config.port}/api/health          ║
║                                                           ║
║   Environment: ${config.nodeEnv.padEnd(12)}                      ║
║   AI Service:  ${config.gemini.apiKey ? '✓ Configured' : '✗ Not configured'}                     ║
║   S3 Storage:  ${config.aws.accessKeyId ? '✓ Configured' : '✗ Not configured'}                     ║
║                                                           ║
╚═══════════════════════════════════════════════════════════╝
    `);
  });

  server.on('error', (error: NodeJS.ErrnoException) => {
    if (error.code === 'EADDRINUSE') {
      console.error(`Port ${config.port} is already in use`);
    } else {
      console.error('Server error:', error);
    }
    process.exit(1);
  });
}

// Start server
try {
  main();
} catch (error) {
  console.error('Failed to start server:', error);
  process.exit(1);
}

// Keep process alive and handle signals
process.on('SIGINT', () => {
  console.log('Received SIGINT, shutting down...');
  process.exit(0);
});

process.on('SIGTERM', () => {
  console.log('Received SIGTERM, shutting down...');
  process.exit(0);
});

process.on('uncaughtException', (error) => {
  console.error('Uncaught exception:', error);
  process.exit(1);
});

process.on('unhandledRejection', (reason) => {
  console.error('Unhandled rejection:', reason);
  process.exit(1);
});
