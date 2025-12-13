import { Router, Request, Response, NextFunction } from 'express';
import multer from 'multer';
import { successResponse, ApiError } from '../utils/api-response.js';
import { 
  parsePDF, 
  getDocument, 
  getAllDocuments, 
  deleteDocument,
  getDocumentSummary 
} from '../services/pdf-service.js';
import { 
  indexDocument, 
  isDocumentIndexed,
  deleteDocumentEmbeddings 
} from '../services/rag-service.js';

const router = Router();

// Configure multer for PDF uploads
const upload = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: 50 * 1024 * 1024, // 50MB limit
  },
  fileFilter: (_req, file, cb) => {
    if (file.mimetype === 'application/pdf') {
      cb(null, true);
    } else {
      cb(new Error('Only PDF files are allowed'));
    }
  },
});

/**
 * POST /api/pdf/upload
 * Upload and parse a PDF file, then index it for chat
 */
router.post(
  '/upload',
  upload.single('file'),
  async (req: Request, res: Response, next: NextFunction) => {
    try {
      if (!req.file) {
        throw ApiError.badRequest('No file uploaded');
      }

      // Parse the PDF
      const document = await parsePDF(req.file.buffer, req.file.originalname);
      
      // Index the document for RAG
      await indexDocument(document.id, document.chunks);

      res.status(201).json(
        successResponse(
          {
            id: document.id,
            filename: document.filename,
            pageCount: document.pageCount,
            chunkCount: document.chunks.length,
            metadata: document.metadata,
            textPreview: document.text.slice(0, 500) + (document.text.length > 500 ? '...' : ''),
          },
          'PDF uploaded and indexed successfully'
        )
      );
    } catch (error) {
      next(error);
    }
  }
);

/**
 * GET /api/pdf/documents
 * List all uploaded documents
 */
router.get(
  '/documents',
  async (_req: Request, res: Response, next: NextFunction) => {
    try {
      const documents = getAllDocuments().map(doc => ({
        ...getDocumentSummary(doc),
        indexed: isDocumentIndexed(doc.id),
      }));

      res.json(
        successResponse(documents, `Found ${documents.length} documents`)
      );
    } catch (error) {
      next(error);
    }
  }
);

/**
 * GET /api/pdf/:id
 * Get a specific document by ID
 */
router.get(
  '/:id',
  async (req: Request, res: Response, next: NextFunction) => {
    try {
      const document = getDocument(req.params.id);
      
      if (!document) {
        throw ApiError.notFound('Document not found');
      }

      res.json(
        successResponse({
          ...getDocumentSummary(document),
          indexed: isDocumentIndexed(document.id),
          fullText: document.text,
        })
      );
    } catch (error) {
      next(error);
    }
  }
);

/**
 * GET /api/pdf/:id/content
 * Get full extracted content of a document
 */
router.get(
  '/:id/content',
  async (req: Request, res: Response, next: NextFunction) => {
    try {
      const document = getDocument(req.params.id);
      
      if (!document) {
        throw ApiError.notFound('Document not found');
      }

      res.json(
        successResponse({
          id: document.id,
          filename: document.filename,
          text: document.text,
          pageCount: document.pageCount,
          metadata: document.metadata,
        })
      );
    } catch (error) {
      next(error);
    }
  }
);

/**
 * GET /api/pdf/:id/chunks
 * Get all chunks of a document
 */
router.get(
  '/:id/chunks',
  async (req: Request, res: Response, next: NextFunction) => {
    try {
      const document = getDocument(req.params.id);
      
      if (!document) {
        throw ApiError.notFound('Document not found');
      }

      res.json(
        successResponse({
          id: document.id,
          filename: document.filename,
          chunkCount: document.chunks.length,
          chunks: document.chunks.map(chunk => ({
            id: chunk.id,
            pageNumber: chunk.pageNumber,
            textPreview: chunk.text.slice(0, 200) + (chunk.text.length > 200 ? '...' : ''),
            length: chunk.text.length,
          })),
        })
      );
    } catch (error) {
      next(error);
    }
  }
);

/**
 * DELETE /api/pdf/:id
 * Delete a document and its embeddings
 */
router.delete(
  '/:id',
  async (req: Request, res: Response, next: NextFunction) => {
    try {
      const documentId = req.params.id;
      
      const document = getDocument(documentId);
      if (!document) {
        throw ApiError.notFound('Document not found');
      }

      // Delete document and embeddings
      deleteDocument(documentId);
      deleteDocumentEmbeddings(documentId);

      res.json(
        successResponse(
          { id: documentId },
          'Document deleted successfully'
        )
      );
    } catch (error) {
      next(error);
    }
  }
);

export { router as pdfRouter };
