import { Request, Response, NextFunction } from 'express';
import { ApiError, errorResponse } from '../utils/api-response.js';
import { config } from '../config/index.js';

/**
 * Global error handling middleware
 * Catches all errors and returns consistent JSON responses
 */
export function errorHandler(
  err: Error | ApiError,
  _req: Request,
  res: Response,
  _next: NextFunction
): void {
  // Log error in development
  if (!config.isProduction) {
    console.error('Error:', err);
  }

  // Handle API errors
  if (err instanceof ApiError) {
    res.status(err.statusCode).json(
      errorResponse(err.message, err.name, err.details)
    );
    return;
  }

  // Handle validation errors from Zod
  if (err.name === 'ZodError') {
    res.status(400).json(
      errorResponse('Validation error', 'VALIDATION_ERROR', err.message)
    );
    return;
  }

  // Handle multer file upload errors
  if (err.name === 'MulterError') {
    res.status(400).json(
      errorResponse('File upload error', 'FILE_UPLOAD_ERROR', err.message)
    );
    return;
  }

  // Default to 500 internal server error
  res.status(500).json(
    errorResponse(
      config.isProduction ? 'Internal server error' : err.message,
      'INTERNAL_ERROR',
      config.isProduction ? undefined : err.stack
    )
  );
}

/**
 * 404 handler for undefined routes
 */
export function notFoundHandler(req: Request, res: Response): void {
  res.status(404).json(
    errorResponse(`Route ${req.method} ${req.path} not found`, 'NOT_FOUND')
  );
}
