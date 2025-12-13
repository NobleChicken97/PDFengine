import { createRequire } from 'module';
import { v4 as uuidv4 } from 'uuid';
import { ApiError } from '../utils/api-response.js';

// pdf-parse doesn't support ESM properly, use require
const require = createRequire(import.meta.url);
const pdfParse = require('pdf-parse');

/**
 * Represents a chunk of text from a PDF with metadata
 */
export interface PDFChunk {
  id: string;
  text: string;
  pageNumber: number;
  startIndex: number;
  endIndex: number;
}

/**
 * Represents a parsed PDF document
 */
export interface ParsedPDFDocument {
  id: string;
  filename: string;
  text: string;
  pageCount: number;
  metadata: {
    title?: string;
    author?: string;
    subject?: string;
    creator?: string;
    producer?: string;
    creationDate?: string;
    modificationDate?: string;
  };
  chunks: PDFChunk[];
}

/**
 * In-memory store for PDF documents (for personal use)
 * For production, this would be persisted to S3 or a database
 */
const documentStore = new Map<string, ParsedPDFDocument>();

/**
 * Parse a PDF buffer and extract text content
 * 
 * @param buffer - PDF file buffer
 * @param filename - Original filename
 * @returns Parsed PDF document with text and metadata
 */
export async function parsePDF(buffer: Buffer, filename: string): Promise<ParsedPDFDocument> {
  try {
    const data = await pdfParse(buffer);
    
    const documentId = uuidv4();
    
    // Extract metadata
    const metadata = {
      title: data.info?.Title || undefined,
      author: data.info?.Author || undefined,
      subject: data.info?.Subject || undefined,
      creator: data.info?.Creator || undefined,
      producer: data.info?.Producer || undefined,
      creationDate: data.info?.CreationDate || undefined,
      modificationDate: data.info?.ModDate || undefined,
    };
    
    // Create chunks from the text
    const chunks = createChunks(data.text, documentId);
    
    const document: ParsedPDFDocument = {
      id: documentId,
      filename,
      text: data.text,
      pageCount: data.numpages,
      metadata,
      chunks,
    };
    
    // Store in memory
    documentStore.set(documentId, document);
    
    return document;
  } catch (error) {
    console.error('PDF parsing error:', error);
    throw ApiError.badRequest('Failed to parse PDF file. The file may be corrupted or password-protected.');
  }
}

/**
 * Split text into chunks with overlap for RAG
 * 
 * @param text - Full text content
 * @param documentId - Parent document ID
 * @param chunkSize - Target size of each chunk in characters (~500 tokens ≈ 2000 chars)
 * @param overlap - Overlap between chunks in characters
 * @returns Array of text chunks
 */
export function createChunks(
  text: string,
  documentId: string,
  chunkSize: number = 2000,
  overlap: number = 200
): PDFChunk[] {
  const chunks: PDFChunk[] = [];
  
  // Clean up the text - remove excessive whitespace
  const cleanText = text.replace(/\s+/g, ' ').trim();
  
  if (cleanText.length === 0) {
    return chunks;
  }
  
  let startIndex = 0;
  let chunkNumber = 0;
  
  while (startIndex < cleanText.length) {
    // Calculate end index
    let endIndex = Math.min(startIndex + chunkSize, cleanText.length);
    
    // Try to break at a sentence boundary if not at the end
    if (endIndex < cleanText.length) {
      const searchStart = endIndex - 100;
      const searchEnd = endIndex + 100;
      const searchText = cleanText.slice(searchStart, Math.min(searchEnd, cleanText.length));
      
      // Find sentence boundaries (., !, ?, newline)
      const sentenceEnd = searchText.search(/[.!?]\s/);
      if (sentenceEnd !== -1) {
        endIndex = searchStart + sentenceEnd + 2; // +2 to include the punctuation and space
      }
    }
    
    const chunkText = cleanText.slice(startIndex, endIndex).trim();
    
    if (chunkText.length > 0) {
      chunks.push({
        id: `${documentId}-chunk-${chunkNumber}`,
        text: chunkText,
        pageNumber: estimatePageNumber(startIndex, cleanText.length),
        startIndex,
        endIndex,
      });
      chunkNumber++;
    }
    
    // Move to next chunk with overlap
    startIndex = endIndex - overlap;
    
    // Prevent infinite loop
    if (startIndex >= cleanText.length - overlap) {
      break;
    }
  }
  
  return chunks;
}

/**
 * Estimate page number based on character position
 * This is a rough estimate - actual page detection would need PDF structure analysis
 */
function estimatePageNumber(charPosition: number, _totalChars?: number): number {
  // Assume ~3000 characters per page (rough average)
  const charsPerPage = 3000;
  return Math.floor(charPosition / charsPerPage) + 1;
}

/**
 * Get a stored document by ID
 */
export function getDocument(documentId: string): ParsedPDFDocument | undefined {
  return documentStore.get(documentId);
}

/**
 * Get all stored documents
 */
export function getAllDocuments(): ParsedPDFDocument[] {
  return Array.from(documentStore.values());
}

/**
 * Delete a document from the store
 */
export function deleteDocument(documentId: string): boolean {
  return documentStore.delete(documentId);
}

/**
 * Get document summary (without full text for listing)
 */
export function getDocumentSummary(doc: ParsedPDFDocument) {
  return {
    id: doc.id,
    filename: doc.filename,
    pageCount: doc.pageCount,
    chunkCount: doc.chunks.length,
    metadata: doc.metadata,
    textPreview: doc.text.slice(0, 500) + (doc.text.length > 500 ? '...' : ''),
  };
}
