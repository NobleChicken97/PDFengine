/**
 * PDF-related type definitions
 */

export interface PdfFile {
  id: string;
  file: File;
  name: string;
  size: number;
  pageCount?: number;
  thumbnail?: string;
}

export interface PageRange {
  start: number;
  end: number;
}

export interface SplitOptions {
  mode: 'ranges' | 'every-n' | 'each-page';
  ranges?: string[]; // e.g., ['1-3', '5-7', '10']
  everyN?: number;
}

export interface MergeOptions {
  files: PdfFile[];
  pageSelections?: Map<string, number[]>; // fileId -> selected pages
}

export interface ExtractedContent {
  text: string;
  pages: PageContent[];
  metadata: PdfMetadata;
  totalPages: number;
}

export interface PageContent {
  pageNumber: number;
  text: string;
  textItems?: TextItem[];
}

export interface TextItem {
  str: string;
  x: number;
  y: number;
  width: number;
  height: number;
  fontSize: number;
}

export interface PdfMetadata {
  title?: string;
  author?: string;
  subject?: string;
  keywords?: string;
  creator?: string;
  producer?: string;
  creationDate?: Date;
  modificationDate?: Date;
}

export interface SplitResult {
  name: string;
  blob: Blob;
  pageCount: number;
}

export type ProcessingStatus = 'idle' | 'processing' | 'completed' | 'error';

export interface ProcessingState {
  status: ProcessingStatus;
  progress: number;
  message: string;
  error?: string;
}
