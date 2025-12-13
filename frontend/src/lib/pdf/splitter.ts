import { PDFDocument } from 'pdf-lib';
import JSZip from 'jszip';
import { readFileAsArrayBuffer } from '@/lib/utils';
import type { SplitOptions, SplitResult } from '@/types/pdf';

export interface SplitProgress {
  current: number;
  total: number;
  message: string;
}

/**
 * Parse page range string (e.g., "1-3, 5, 7-10") into array of page indices (0-based)
 */
export function parsePageRanges(rangeStr: string, maxPages: number): number[] {
  const pages = new Set<number>();
  const parts = rangeStr.split(',').map((s) => s.trim());

  for (const part of parts) {
    if (part.includes('-')) {
      const [start, end] = part.split('-').map((n) => parseInt(n.trim(), 10));
      for (let i = Math.max(1, start); i <= Math.min(maxPages, end); i++) {
        pages.add(i - 1); // Convert to 0-based
      }
    } else {
      const pageNum = parseInt(part, 10);
      if (pageNum >= 1 && pageNum <= maxPages) {
        pages.add(pageNum - 1); // Convert to 0-based
      }
    }
  }

  return Array.from(pages).sort((a, b) => a - b);
}

/**
 * Split a PDF file according to the specified options
 */
export async function splitPdf(
  file: File,
  options: SplitOptions,
  onProgress?: (progress: SplitProgress) => void
): Promise<SplitResult[]> {
  const arrayBuffer = await readFileAsArrayBuffer(file);
  const pdf = await PDFDocument.load(arrayBuffer);
  const totalPages = pdf.getPageCount();
  const results: SplitResult[] = [];
  const baseName = file.name.replace(/\.pdf$/i, '');

  if (options.mode === 'each-page') {
    // Split into individual pages
    for (let i = 0; i < totalPages; i++) {
      onProgress?.({
        current: i,
        total: totalPages,
        message: `Extracting page ${i + 1}...`,
      });

      const newPdf = await PDFDocument.create();
      const [page] = await newPdf.copyPages(pdf, [i]);
      newPdf.addPage(page);

      const pdfBytes = await newPdf.save();
      results.push({
        name: `${baseName}_page_${i + 1}.pdf`,
        blob: new Blob([pdfBytes.buffer as ArrayBuffer], { type: 'application/pdf' }),
        pageCount: 1,
      });
    }
  } else if (options.mode === 'every-n' && options.everyN) {
    // Split every N pages
    const n = options.everyN;
    const chunks = Math.ceil(totalPages / n);

    for (let chunk = 0; chunk < chunks; chunk++) {
      const startPage = chunk * n;
      const endPage = Math.min(startPage + n, totalPages);

      onProgress?.({
        current: chunk,
        total: chunks,
        message: `Creating chunk ${chunk + 1}...`,
      });

      const newPdf = await PDFDocument.create();
      const pageIndices = Array.from(
        { length: endPage - startPage },
        (_, i) => startPage + i
      );
      const pages = await newPdf.copyPages(pdf, pageIndices);
      pages.forEach((page) => newPdf.addPage(page));

      const pdfBytes = await newPdf.save();
      results.push({
        name: `${baseName}_${startPage + 1}-${endPage}.pdf`,
        blob: new Blob([pdfBytes.buffer as ArrayBuffer], { type: 'application/pdf' }),
        pageCount: pages.length,
      });
    }
  } else if (options.mode === 'ranges' && options.ranges) {
    // Split by custom ranges
    for (let i = 0; i < options.ranges.length; i++) {
      const range = options.ranges[i];
      const pageIndices = parsePageRanges(range, totalPages);

      if (pageIndices.length === 0) continue;

      onProgress?.({
        current: i,
        total: options.ranges.length,
        message: `Creating range ${range}...`,
      });

      const newPdf = await PDFDocument.create();
      const pages = await newPdf.copyPages(pdf, pageIndices);
      pages.forEach((page) => newPdf.addPage(page));

      const pdfBytes = await newPdf.save();
      results.push({
        name: `${baseName}_${range.replace(/[,\s]/g, '_')}.pdf`,
        blob: new Blob([pdfBytes.buffer as ArrayBuffer], { type: 'application/pdf' }),
        pageCount: pages.length,
      });
    }
  }

  onProgress?.({
    current: results.length,
    total: results.length,
    message: 'Split complete!',
  });

  return results;
}

/**
 * Extract specific pages from a PDF
 */
export async function extractPages(
  file: File,
  pageIndices: number[]
): Promise<Blob> {
  const arrayBuffer = await readFileAsArrayBuffer(file);
  const pdf = await PDFDocument.load(arrayBuffer);
  const newPdf = await PDFDocument.create();

  const pages = await newPdf.copyPages(pdf, pageIndices);
  pages.forEach((page) => newPdf.addPage(page));

  const pdfBytes = await newPdf.save();
  return new Blob([pdfBytes.buffer as ArrayBuffer], { type: 'application/pdf' });
}

/**
 * Package multiple split results into a ZIP file
 */
export async function createZipFromResults(results: SplitResult[]): Promise<Blob> {
  const zip = new JSZip();

  for (const result of results) {
    zip.file(result.name, result.blob);
  }

  return zip.generateAsync({ type: 'blob' });
}
