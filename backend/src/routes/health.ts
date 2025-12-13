import { Router, Request, Response } from 'express';
import { successResponse } from '../utils/api-response.js';
import { config } from '../config/index.js';
import { isAiAvailable } from '../services/ai-service.js';
import { isS3Available } from '../services/storage-service.js';

const router = Router();

/**
 * GET /api/health
 * Health check endpoint
 */
router.get('/', (_req: Request, res: Response) => {
  res.json(successResponse({
    status: 'healthy',
    uptime: process.uptime(),
    timestamp: new Date().toISOString(),
    environment: config.nodeEnv,
    services: {
      ai: isAiAvailable() ? 'configured' : 'not configured',
      storage: isS3Available() ? 'configured' : 'not configured',
    },
  }, 'Server is healthy'));
});

/**
 * GET /api/health/ready
 * Readiness probe - checks if server is ready to accept traffic
 */
router.get('/ready', (_req: Request, res: Response) => {
  // Check if critical services are available
  // For now, the server is always ready if it can respond
  res.json(successResponse({
    ready: true,
    timestamp: new Date().toISOString(),
  }, 'Server is ready'));
});

/**
 * GET /api/health/live
 * Liveness probe - checks if server is running
 */
router.get('/live', (_req: Request, res: Response) => {
  res.json(successResponse({
    live: true,
    timestamp: new Date().toISOString(),
  }, 'Server is live'));
});

export default router;
