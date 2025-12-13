import rateLimit from 'express-rate-limit';
import { config } from '../config/index.js';
import { errorResponse } from '../utils/api-response.js';

/**
 * Rate limiting middleware
 * Limits requests per IP to prevent abuse
 */
export const rateLimiter = rateLimit({
  windowMs: config.rateLimit.windowMs, // Default: 1 minute
  max: config.rateLimit.maxRequests,   // Default: 100 requests per window
  standardHeaders: true,
  legacyHeaders: false,
  message: errorResponse(
    'Too many requests, please try again later',
    'RATE_LIMIT_EXCEEDED'
  ),
});

/**
 * Stricter rate limiter for AI endpoints
 * AI calls are expensive, so we limit more aggressively
 */
export const aiRateLimiter = rateLimit({
  windowMs: 60000, // 1 minute
  max: 10,         // 10 AI requests per minute
  standardHeaders: true,
  legacyHeaders: false,
  message: errorResponse(
    'AI rate limit exceeded, please try again in a minute',
    'AI_RATE_LIMIT_EXCEEDED'
  ),
});
