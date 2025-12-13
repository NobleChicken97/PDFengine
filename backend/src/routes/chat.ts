import { Router, Request, Response, NextFunction } from 'express';
import { z } from 'zod';
import { successResponse, ApiError } from '../utils/api-response.js';
import { getDocument } from '../services/pdf-service.js';
import { 
  chat, 
  getChatHistory, 
  clearChatHistory,
  isDocumentIndexed,
  searchSimilarChunks 
} from '../services/rag-service.js';

const router = Router();

// Validation schemas
const chatMessageSchema = z.object({
  documentId: z.string().uuid('Invalid document ID'),
  message: z.string().min(1, 'Message cannot be empty').max(2000, 'Message too long'),
});

const searchSchema = z.object({
  documentId: z.string().uuid('Invalid document ID'),
  query: z.string().min(1, 'Query cannot be empty'),
  topK: z.number().int().min(1).max(20).optional().default(5),
});

/**
 * POST /api/chat
 * Send a message and get an AI response based on document context
 */
router.post(
  '/',
  async (req: Request, res: Response, next: NextFunction) => {
    try {
      const { documentId, message } = chatMessageSchema.parse(req.body);

      // Check if document exists
      const document = getDocument(documentId);
      if (!document) {
        throw ApiError.notFound('Document not found');
      }

      // Check if document is indexed
      if (!isDocumentIndexed(documentId)) {
        throw ApiError.badRequest('Document not indexed. Please re-upload the document.');
      }

      // Generate response
      const response = await chat(documentId, message);

      res.json(
        successResponse({
          message: response.content,
          sources: response.sources,
          timestamp: response.timestamp,
        })
      );
    } catch (error) {
      if (error instanceof z.ZodError) {
        next(ApiError.badRequest(error.errors[0].message));
      } else {
        next(error);
      }
    }
  }
);

/**
 * GET /api/chat/:documentId/history
 * Get chat history for a document
 */
router.get(
  '/:documentId/history',
  async (req: Request, res: Response, next: NextFunction) => {
    try {
      const documentId = req.params.documentId;

      // Check if document exists
      const document = getDocument(documentId);
      if (!document) {
        throw ApiError.notFound('Document not found');
      }

      const history = getChatHistory(documentId);

      res.json(
        successResponse({
          documentId,
          filename: document.filename,
          messageCount: history.length,
          messages: history,
        })
      );
    } catch (error) {
      next(error);
    }
  }
);

/**
 * DELETE /api/chat/:documentId
 * Clear chat history for a document
 */
router.delete(
  '/:documentId',
  async (req: Request, res: Response, next: NextFunction) => {
    try {
      const documentId = req.params.documentId;

      // Check if document exists
      const document = getDocument(documentId);
      if (!document) {
        throw ApiError.notFound('Document not found');
      }

      clearChatHistory(documentId);

      res.json(
        successResponse(
          { documentId },
          'Chat history cleared'
        )
      );
    } catch (error) {
      next(error);
    }
  }
);

/**
 * POST /api/chat/search
 * Search for relevant chunks without generating a response
 * (Useful for debugging and understanding what context is being used)
 */
router.post(
  '/search',
  async (req: Request, res: Response, next: NextFunction) => {
    try {
      const { documentId, query, topK } = searchSchema.parse(req.body);

      // Check if document exists
      const document = getDocument(documentId);
      if (!document) {
        throw ApiError.notFound('Document not found');
      }

      // Check if document is indexed
      if (!isDocumentIndexed(documentId)) {
        throw ApiError.badRequest('Document not indexed. Please re-upload the document.');
      }

      // Search for similar chunks
      const results = await searchSimilarChunks(documentId, query, topK);

      res.json(
        successResponse({
          documentId,
          query,
          results: results.map(r => ({
            chunkId: r.chunkId,
            pageNumber: r.pageNumber,
            similarity: r.similarity.toFixed(4),
            text: r.text,
          })),
        })
      );
    } catch (error) {
      if (error instanceof z.ZodError) {
        next(ApiError.badRequest(error.errors[0].message));
      } else {
        next(error);
      }
    }
  }
);

export { router as chatRouter };
