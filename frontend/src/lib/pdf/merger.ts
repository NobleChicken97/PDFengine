import { PDFDocument } from 'pdf-lib';
import { readFileAsArrayBuffer } from '@/lib/utils';
import type { PdfFile } from '@/types/pdf';

export interface MergeProgress {
  current: number;
  total: number;
  message: string;
}

/**
 * Merge multiple PDF files into a single document
 * @param files - Array of PdfFile objects to merge
 * @param pageSelections - Optional map of fileId -> selected page indices (0-based)
 * @param onProgress - Progress callback
 * @returns Merged PDF as Blob
 */
export async function mergePdfs(
  files: PdfFile[],
  pageSelections?: Map<string, number[]>,
  onProgress?: (progress: MergeProgress) => void
): Promise<Blob> {
  const mergedPdf = await PDFDocument.create();
  const total = files.length;

  for (let i = 0; i < files.length; i++) {
    const pdfFile = files[i];
    
    onProgress?.({
      current: i,
      total,
      message: `Processing ${pdfFile.name}...`,
    });

    const arrayBuffer = await readFileAsArrayBuffer(pdfFile.file);
    const pdf = await PDFDocument.load(arrayBuffer);
    
    // Get pages to copy (all pages if no selection specified)
    const totalPages = pdf.getPageCount();
    const selectedPages = pageSelections?.get(pdfFile.id) ?? 
      Array.from({ length: totalPages }, (_, i) => i);
    
    // Copy selected pages
    const copiedPages = await mergedPdf.copyPages(pdf, selectedPages);
    copiedPages.forEach((page) => mergedPdf.addPage(page));
  }

  onProgress?.({
    current: total,
    total,
    message: 'Finalizing PDF...',
  });

  const pdfBytes = await mergedPdf.save();
  return new Blob([pdfBytes.buffer as ArrayBuffer], { type: 'application/pdf' });
}

/**
 * Get page count of a PDF file
 */
export async function getPdfPageCount(file: File): Promise<number> {
  const arrayBuffer = await readFileAsArrayBuffer(file);
  const pdf = await PDFDocument.load(arrayBuffer);
  return pdf.getPageCount();
}

/**
 * Reorder pages within a single PDF
 */
export async function reorderPdfPages(
  file: File,
  newOrder: number[]
): Promise<Blob> {
  const arrayBuffer = await readFileAsArrayBuffer(file);
  const sourcePdf = await PDFDocument.load(arrayBuffer);
  const newPdf = await PDFDocument.create();
  
  const copiedPages = await newPdf.copyPages(sourcePdf, newOrder);
  copiedPages.forEach((page) => newPdf.addPage(page));
  
  const pdfBytes = await newPdf.save();
  return new Blob([pdfBytes.buffer as ArrayBuffer], { type: 'application/pdf' });
}
