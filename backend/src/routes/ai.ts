import { Router, Request, Response, NextFunction } from 'express';
import { z } from 'zod';
import { successResponse, ApiError } from '../utils/api-response.js';
import { enhanceMarkdown, generateMarkdown, summarizeText, isAiAvailable } from '../services/ai-service.js';
import { aiRateLimiter } from '../middleware/rate-limiter.js';

const router = Router();

// Apply stricter rate limiting to all AI routes
router.use(aiRateLimiter);

/**
 * GET /api/ai/status
 * Check if AI service is available
 */
router.get('/status', (_req: Request, res: Response) => {
  res.json(successResponse({
    available: isAiAvailable(),
    model: 'gemini-pro',
  }, 'AI service status'));
});

/**
 * Schema for enhance endpoint
 */
const enhanceSchema = z.object({
  markdown: z.string().min(1, 'Markdown content is required').max(100000, 'Content too large'),
});

/**
 * POST /api/ai/enhance
 * Enhance markdown content using AI
 */
router.post('/enhance', async (req: Request, res: Response, next: NextFunction) => {
  try {
    if (!isAiAvailable()) {
      throw ApiError.internal('AI service not configured');
    }
    
    const validated = enhanceSchema.parse(req.body);
    const enhanced = await enhanceMarkdown(validated.markdown);
    
    res.json(successResponse({
      original: validated.markdown,
      enhanced,
    }, 'Markdown enhanced successfully'));
  } catch (error) {
    next(error);
  }
});

/**
 * Schema for generate endpoint
 */
const generateSchema = z.object({
  prompt: z.string().min(1, 'Prompt is required').max(10000, 'Prompt too long'),
});

/**
 * POST /api/ai/generate
 * Generate markdown content from a prompt
 */
router.post('/generate', async (req: Request, res: Response, next: NextFunction) => {
  try {
    if (!isAiAvailable()) {
      throw ApiError.internal('AI service not configured');
    }
    
    const validated = generateSchema.parse(req.body);
    const markdown = await generateMarkdown(validated.prompt);
    
    res.json(successResponse({
      markdown,
    }, 'Content generated successfully'));
  } catch (error) {
    next(error);
  }
});

/**
 * Schema for summarize endpoint
 */
const summarizeSchema = z.object({
  text: z.string().min(1, 'Text is required').max(100000, 'Text too large'),
  maxLength: z.number().min(50).max(5000).optional(),
});

/**
 * POST /api/ai/summarize
 * Summarize text content
 */
router.post('/summarize', async (req: Request, res: Response, next: NextFunction) => {
  try {
    if (!isAiAvailable()) {
      throw ApiError.internal('AI service not configured');
    }
    
    const validated = summarizeSchema.parse(req.body);
    const summary = await summarizeText(validated.text, validated.maxLength);
    
    res.json(successResponse({
      original: validated.text,
      summary,
    }, 'Text summarized successfully'));
  } catch (error) {
    next(error);
  }
});

export default router;
