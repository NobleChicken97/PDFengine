/**
 * API client for LovePdfEngine backend
 */

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:3001';

/**
 * Standard API response format
 */
export interface ApiResponse<T = unknown> {
  success: boolean;
  message: string;
  data?: T;
  error?: {
    code: string;
    details?: string;
  };
  timestamp: string;
}

/**
 * API error class
 */
export class ApiError extends Error {
  code: string;
  details?: string;

  constructor(message: string, code: string, details?: string) {
    super(message);
    this.name = 'ApiError';
    this.code = code;
    this.details = details;
  }
}

/**
 * Make an API request
 */
async function apiRequest<T>(
  endpoint: string,
  options: RequestInit = {}
): Promise<T> {
  const url = `${API_BASE_URL}${endpoint}`;
  
  const response = await fetch(url, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...options.headers,
    },
  });

  // Handle non-JSON responses (like PDF files)
  const contentType = response.headers.get('content-type');
  if (contentType?.includes('application/pdf')) {
    if (!response.ok) {
      throw new ApiError('Failed to generate PDF', 'PDF_GENERATION_FAILED');
    }
    return response.blob() as Promise<T>;
  }

  const data: ApiResponse<T> = await response.json();

  if (!response.ok || !data.success) {
    throw new ApiError(
      data.message || 'Request failed',
      data.error?.code || 'UNKNOWN_ERROR',
      data.error?.details
    );
  }

  return data.data as T;
}

/**
 * Health check response
 */
export interface HealthStatus {
  status: string;
  uptime: number;
  timestamp: string;
  environment: string;
  services: {
    ai: string;
    storage: string;
  };
}

/**
 * Check API health
 */
export async function checkHealth(): Promise<HealthStatus> {
  return apiRequest<HealthStatus>('/api/health');
}

/**
 * PDF generation options
 */
export interface PdfOptions {
  title?: string;
  author?: string;
  fontSize?: number;
  margin?: number;
  pageSize?: 'A4' | 'LETTER' | 'LEGAL';
}

/**
 * Convert markdown to PDF
 */
export async function markdownToPdf(
  markdown: string,
  options?: PdfOptions
): Promise<Blob> {
  return apiRequest<Blob>('/api/generate/md-to-pdf', {
    method: 'POST',
    body: JSON.stringify({ markdown, options }),
  });
}

/**
 * Convert plain text to PDF
 */
export async function textToPdf(
  text: string,
  options?: PdfOptions
): Promise<Blob> {
  return apiRequest<Blob>('/api/generate/text-to-pdf', {
    method: 'POST',
    body: JSON.stringify({ text, options }),
  });
}

/**
 * AI service status
 */
export interface AiStatus {
  available: boolean;
  model: string;
}

/**
 * Check AI service availability
 */
export async function checkAiStatus(): Promise<AiStatus> {
  return apiRequest<AiStatus>('/api/ai/status');
}

/**
 * Enhanced markdown response
 */
export interface EnhancedMarkdown {
  original: string;
  enhanced: string;
}

/**
 * Enhance markdown content using AI
 */
export async function enhanceMarkdown(markdown: string): Promise<EnhancedMarkdown> {
  return apiRequest<EnhancedMarkdown>('/api/ai/enhance', {
    method: 'POST',
    body: JSON.stringify({ markdown }),
  });
}

/**
 * Generated markdown response
 */
export interface GeneratedMarkdown {
  markdown: string;
}

/**
 * Generate markdown from a prompt
 */
export async function generateMarkdown(prompt: string): Promise<GeneratedMarkdown> {
  return apiRequest<GeneratedMarkdown>('/api/ai/generate', {
    method: 'POST',
    body: JSON.stringify({ prompt }),
  });
}

/**
 * Summarized text response
 */
export interface SummarizedText {
  original: string;
  summary: string;
}

/**
 * Summarize text using AI
 */
export async function summarizeText(
  text: string,
  maxLength?: number
): Promise<SummarizedText> {
  return apiRequest<SummarizedText>('/api/ai/summarize', {
    method: 'POST',
    body: JSON.stringify({ text, maxLength }),
  });
}

/**
 * Storage service status
 */
export interface StorageStatus {
  available: boolean;
  provider: string;
}

/**
 * Check storage service availability
 */
export async function checkStorageStatus(): Promise<StorageStatus> {
  return apiRequest<StorageStatus>('/api/storage/status');
}

/**
 * Upload URL response
 */
export interface UploadUrl {
  key: string;
  uploadUrl: string;
  expiresIn: number;
}

/**
 * Get presigned URL for file upload
 */
export async function getUploadUrl(
  filename: string,
  contentType: string,
  prefix?: string
): Promise<UploadUrl> {
  return apiRequest<UploadUrl>('/api/storage/upload-url', {
    method: 'POST',
    body: JSON.stringify({ filename, contentType, prefix }),
  });
}

/**
 * Download URL response
 */
export interface DownloadUrl {
  key: string;
  downloadUrl: string;
  expiresIn: number;
}

/**
 * Get presigned URL for file download
 */
export async function getDownloadUrl(key: string): Promise<DownloadUrl> {
  return apiRequest<DownloadUrl>('/api/storage/download-url', {
    method: 'POST',
    body: JSON.stringify({ key }),
  });
}

// ============================================
// PDF Document & Chat API
// ============================================

/**
 * Uploaded PDF document response
 */
export interface PDFDocument {
  id: string;
  filename: string;
  pageCount: number;
  chunkCount: number;
  metadata: {
    title?: string;
    author?: string;
    subject?: string;
    creator?: string;
    creationDate?: string;
  };
  textPreview: string;
  indexed?: boolean;
}

/**
 * Upload a PDF file for chat
 */
export async function uploadPDF(file: File): Promise<PDFDocument> {
  const formData = new FormData();
  formData.append('file', file);

  const url = `${API_BASE_URL}/api/pdf/upload`;
  const response = await fetch(url, {
    method: 'POST',
    body: formData,
  });

  const data: ApiResponse<PDFDocument> = await response.json();

  if (!response.ok || !data.success) {
    throw new ApiError(
      data.message || 'Failed to upload PDF',
      data.error?.code || 'UPLOAD_FAILED',
      data.error?.details
    );
  }

  return data.data as PDFDocument;
}

/**
 * List all uploaded documents
 */
export async function listDocuments(): Promise<PDFDocument[]> {
  return apiRequest<PDFDocument[]>('/api/pdf/documents');
}

/**
 * Get a specific document
 */
export async function getDocument(documentId: string): Promise<PDFDocument & { fullText: string }> {
  return apiRequest<PDFDocument & { fullText: string }>(`/api/pdf/${documentId}`);
}

/**
 * Delete a document
 */
export async function deleteDocument(documentId: string): Promise<void> {
  await apiRequest(`/api/pdf/${documentId}`, { method: 'DELETE' });
}

/**
 * Chat message
 */
export interface ChatMessage {
  role: 'user' | 'assistant';
  content: string;
  timestamp: string;
  sources?: Array<{ pageNumber: number; text: string }>;
}

/**
 * Chat response
 */
export interface ChatResponse {
  message: string;
  sources?: Array<{ pageNumber: number; text: string }>;
  timestamp: string;
}

/**
 * Send a chat message
 */
export async function sendChatMessage(
  documentId: string,
  message: string
): Promise<ChatResponse> {
  return apiRequest<ChatResponse>('/api/chat', {
    method: 'POST',
    body: JSON.stringify({ documentId, message }),
  });
}

/**
 * Chat history response
 */
export interface ChatHistory {
  documentId: string;
  filename: string;
  messageCount: number;
  messages: ChatMessage[];
}

/**
 * Get chat history for a document
 */
export async function getChatHistory(documentId: string): Promise<ChatHistory> {
  return apiRequest<ChatHistory>(`/api/chat/${documentId}/history`);
}

/**
 * Clear chat history
 */
export async function clearChatHistory(documentId: string): Promise<void> {
  await apiRequest(`/api/chat/${documentId}`, { method: 'DELETE' });
}
