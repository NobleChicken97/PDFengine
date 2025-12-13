import { Router, Request, Response, NextFunction } from 'express';
import { z } from 'zod';
import { successResponse, ApiError } from '../utils/api-response.js';
import { getUploadUrl, getDownloadUrl, generateFileKey, isS3Available } from '../services/storage-service.js';

const router = Router();

/**
 * GET /api/storage/status
 * Check if storage service is available
 */
router.get('/status', (_req: Request, res: Response) => {
  res.json(successResponse({
    available: isS3Available(),
    provider: 'aws-s3',
  }, 'Storage service status'));
});

/**
 * Schema for upload URL request
 */
const uploadUrlSchema = z.object({
  filename: z.string().min(1, 'Filename is required').max(255),
  contentType: z.string().regex(/^[a-z]+\/[a-z0-9\-+.]+$/i, 'Invalid content type'),
  prefix: z.string().optional(),
});

/**
 * POST /api/storage/upload-url
 * Generate a presigned URL for file upload
 */
router.post('/upload-url', async (req: Request, res: Response, next: NextFunction) => {
  try {
    if (!isS3Available()) {
      throw ApiError.internal('Storage service not configured');
    }
    
    const validated = uploadUrlSchema.parse(req.body);
    const key = generateFileKey(validated.filename, validated.prefix);
    const uploadUrl = await getUploadUrl(key, validated.contentType);
    
    res.json(successResponse({
      key,
      uploadUrl,
      expiresIn: 3600, // 1 hour
    }, 'Upload URL generated'));
  } catch (error) {
    next(error);
  }
});

/**
 * Schema for download URL request
 */
const downloadUrlSchema = z.object({
  key: z.string().min(1, 'File key is required'),
});

/**
 * POST /api/storage/download-url
 * Generate a presigned URL for file download
 */
router.post('/download-url', async (req: Request, res: Response, next: NextFunction) => {
  try {
    if (!isS3Available()) {
      throw ApiError.internal('Storage service not configured');
    }
    
    const validated = downloadUrlSchema.parse(req.body);
    const downloadUrl = await getDownloadUrl(validated.key);
    
    res.json(successResponse({
      key: validated.key,
      downloadUrl,
      expiresIn: 3600, // 1 hour
    }, 'Download URL generated'));
  } catch (error) {
    next(error);
  }
});

export default router;
