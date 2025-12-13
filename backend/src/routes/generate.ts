import { Router, Request, Response, NextFunction } from 'express';
import { z } from 'zod';
import { markdownToPdf, textToPdf } from '../services/pdf-generator.js';

const router = Router();

/**
 * Validation schema for markdown to PDF conversion
 */
const markdownToPdfSchema = z.object({
  markdown: z.string().min(1, 'Markdown content is required').max(500000, 'Content too large'),
  options: z.object({
    title: z.string().optional(),
    author: z.string().optional(),
    fontSize: z.number().min(8).max(24).optional(),
    margin: z.number().min(36).max(144).optional(),
    pageSize: z.enum(['A4', 'LETTER', 'LEGAL']).optional(),
  }).optional(),
});

/**
 * POST /api/generate/md-to-pdf
 * Convert markdown content to PDF
 */
router.post('/md-to-pdf', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const validated = markdownToPdfSchema.parse(req.body);
    
    const pdfBuffer = await markdownToPdf(validated.markdown, validated.options);
    
    // Set response headers for PDF download
    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', 'attachment; filename="document.pdf"');
    res.setHeader('Content-Length', pdfBuffer.length);
    
    res.send(pdfBuffer);
  } catch (error) {
    next(error);
  }
});

/**
 * Validation schema for text to PDF conversion
 */
const textToPdfSchema = z.object({
  text: z.string().min(1, 'Text content is required').max(500000, 'Content too large'),
  options: z.object({
    title: z.string().optional(),
    author: z.string().optional(),
    fontSize: z.number().min(8).max(24).optional(),
    margin: z.number().min(36).max(144).optional(),
    pageSize: z.enum(['A4', 'LETTER', 'LEGAL']).optional(),
  }).optional(),
});

/**
 * POST /api/generate/text-to-pdf
 * Convert plain text to PDF
 */
router.post('/text-to-pdf', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const validated = textToPdfSchema.parse(req.body);
    
    const pdfBuffer = await textToPdf(validated.text, validated.options);
    
    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', 'attachment; filename="document.pdf"');
    res.setHeader('Content-Length', pdfBuffer.length);
    
    res.send(pdfBuffer);
  } catch (error) {
    next(error);
  }
});

export default router;
