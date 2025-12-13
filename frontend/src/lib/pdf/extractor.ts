import * as pdfjsLib from 'pdfjs-dist';
import { readFileAsArrayBuffer } from '@/lib/utils';
import type { ExtractedContent, PageContent, PdfMetadata, TextItem } from '@/types/pdf';

// Type for pdf.js text content item
interface PdfTextItem {
  str: string;
  transform: number[];
  width: number;
  height: number;
}

export interface ExtractProgress {
  current: number;
  total: number;
  message: string;
}

/**
 * Extract all text content from a PDF file
 */
export async function extractTextFromPdf(
  file: File,
  onProgress?: (progress: ExtractProgress) => void
): Promise<ExtractedContent> {
  const arrayBuffer = await readFileAsArrayBuffer(file);
  const pdf = await pdfjsLib.getDocument(arrayBuffer).promise;
  const totalPages = pdf.numPages;
  
  const pages: PageContent[] = [];
  let fullText = '';

  // Get metadata
  const metadataObj = await pdf.getMetadata();
  const info = metadataObj.info as Record<string, unknown>;
  
  const metadata: PdfMetadata = {
    title: info?.Title as string | undefined,
    author: info?.Author as string | undefined,
    subject: info?.Subject as string | undefined,
    keywords: info?.Keywords as string | undefined,
    creator: info?.Creator as string | undefined,
    producer: info?.Producer as string | undefined,
    creationDate: info?.CreationDate ? new Date(info.CreationDate as string) : undefined,
    modificationDate: info?.ModDate ? new Date(info.ModDate as string) : undefined,
  };

  // Extract text from each page
  for (let i = 1; i <= totalPages; i++) {
    onProgress?.({
      current: i,
      total: totalPages,
      message: `Extracting page ${i} of ${totalPages}...`,
    });

    const page = await pdf.getPage(i);
    const textContent = await page.getTextContent();
    
    const textItems: TextItem[] = [];
    const pageText: string[] = [];

    for (const item of textContent.items as PdfTextItem[]) {
      if ('str' in item && item.str) {
        pageText.push(item.str);
        
        // Get position info from transform matrix [scaleX, skewX, skewY, scaleY, translateX, translateY]
        const [, , , , x, y] = item.transform;
        
        textItems.push({
          str: item.str,
          x,
          y,
          width: item.width,
          height: item.height,
          fontSize: Math.abs(item.transform[0]) || 12,
        });
      }
    }

    const text = pageText.join(' ');
    pages.push({
      pageNumber: i,
      text,
      textItems,
    });

    fullText += text + '\n\n';
  }

  onProgress?.({
    current: totalPages,
    total: totalPages,
    message: 'Extraction complete!',
  });

  return {
    text: fullText.trim(),
    pages,
    metadata,
    totalPages,
  };
}

/**
 * Extract text from specific pages only
 */
export async function extractTextFromPages(
  file: File,
  pageNumbers: number[]
): Promise<PageContent[]> {
  const arrayBuffer = await readFileAsArrayBuffer(file);
  const pdf = await pdfjsLib.getDocument(arrayBuffer).promise;
  
  const pages: PageContent[] = [];

  for (const pageNum of pageNumbers) {
    if (pageNum < 1 || pageNum > pdf.numPages) continue;
    
    const page = await pdf.getPage(pageNum);
    const textContent = await page.getTextContent();
    
    const pageText = (textContent.items as PdfTextItem[])
      .filter((item) => 'str' in item)
      .map((item) => item.str)
      .join(' ');

    pages.push({
      pageNumber: pageNum,
      text: pageText,
    });
  }

  return pages;
}

/**
 * Get PDF metadata only (faster than full extraction)
 */
export async function getPdfMetadata(file: File): Promise<PdfMetadata & { pageCount: number }> {
  const arrayBuffer = await readFileAsArrayBuffer(file);
  const pdf = await pdfjsLib.getDocument(arrayBuffer).promise;
  
  const metadataObj = await pdf.getMetadata();
  const info = metadataObj.info as Record<string, unknown>;

  return {
    title: info?.Title as string | undefined,
    author: info?.Author as string | undefined,
    subject: info?.Subject as string | undefined,
    keywords: info?.Keywords as string | undefined,
    creator: info?.Creator as string | undefined,
    producer: info?.Producer as string | undefined,
    creationDate: info?.CreationDate ? new Date(info.CreationDate as string) : undefined,
    modificationDate: info?.ModDate ? new Date(info.ModDate as string) : undefined,
    pageCount: pdf.numPages,
  };
}

/**
 * Render a PDF page to canvas and return as data URL
 */
export async function renderPageToImage(
  file: File,
  pageNumber: number,
  scale: number = 1
): Promise<string> {
  const arrayBuffer = await readFileAsArrayBuffer(file);
  const pdf = await pdfjsLib.getDocument(arrayBuffer).promise;
  const page = await pdf.getPage(pageNumber);
  
  const viewport = page.getViewport({ scale });
  const canvas = document.createElement('canvas');
  const context = canvas.getContext('2d')!;
  
  canvas.height = viewport.height;
  canvas.width = viewport.width;

  await page.render({
    canvasContext: context,
    viewport,
  }).promise;

  return canvas.toDataURL('image/png');
}

/**
 * Generate thumbnails for all pages
 */
export async function generateThumbnails(
  file: File,
  scale: number = 0.2,
  onProgress?: (progress: ExtractProgress) => void
): Promise<string[]> {
  const arrayBuffer = await readFileAsArrayBuffer(file);
  const pdf = await pdfjsLib.getDocument(arrayBuffer).promise;
  const thumbnails: string[] = [];

  for (let i = 1; i <= pdf.numPages; i++) {
    onProgress?.({
      current: i,
      total: pdf.numPages,
      message: `Generating thumbnail ${i}...`,
    });

    const page = await pdf.getPage(i);
    const viewport = page.getViewport({ scale });
    const canvas = document.createElement('canvas');
    const context = canvas.getContext('2d')!;
    
    canvas.height = viewport.height;
    canvas.width = viewport.width;

    await page.render({
      canvasContext: context,
      viewport,
    }).promise;

    thumbnails.push(canvas.toDataURL('image/png'));
  }

  return thumbnails;
}
