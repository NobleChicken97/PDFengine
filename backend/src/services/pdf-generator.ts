import PDFDocument from 'pdfkit';
import MarkdownIt from 'markdown-it';

const md = new MarkdownIt({
  html: true,
  breaks: true,
  linkify: true,
});

/**
 * Configuration options for PDF generation
 */
export interface PdfGenerationOptions {
  title?: string;
  author?: string;
  fontSize?: number;
  margin?: number;
  pageSize?: 'A4' | 'LETTER' | 'LEGAL';
}

/**
 * Convert Markdown content to PDF
 * @param markdown - Raw markdown string
 * @param options - PDF generation options
 * @returns Buffer containing the PDF data
 */
export async function markdownToPdf(
  markdown: string,
  options: PdfGenerationOptions = {}
): Promise<Buffer> {
  const {
    title,
    author,
    fontSize = 12,
    margin = 72,
    pageSize = 'A4',
  } = options;

  return new Promise((resolve, reject) => {
    const chunks: Buffer[] = [];
    
    // Create PDF document
    const doc = new PDFDocument({
      size: pageSize,
      margins: { top: margin, bottom: margin, left: margin, right: margin },
      info: {
        Title: title || 'Document',
        Author: author || 'LovePdfEngine',
        Creator: 'LovePdfEngine API',
      },
    });

    // Collect data chunks
    doc.on('data', (chunk) => chunks.push(chunk));
    doc.on('end', () => resolve(Buffer.concat(chunks)));
    doc.on('error', reject);

    // Parse markdown to tokens
    const tokens = md.parse(markdown, {});
    
    // Process tokens and render to PDF
    renderTokens(doc, tokens, fontSize);
    
    // Finalize the PDF
    doc.end();
  });
}

/**
 * Render markdown tokens to PDF document
 */
function renderTokens(doc: PDFKit.PDFDocument, tokens: MarkdownIt.Token[], baseFontSize: number): void {
  let inList = false;
  let listDepth = 0;
  
  for (let i = 0; i < tokens.length; i++) {
    const token = tokens[i];
    
    switch (token.type) {
      case 'heading_open': {
        const level = parseInt(token.tag.slice(1));
        const sizes: Record<number, number> = {
          1: baseFontSize * 2,
          2: baseFontSize * 1.75,
          3: baseFontSize * 1.5,
          4: baseFontSize * 1.25,
          5: baseFontSize * 1.1,
          6: baseFontSize,
        };
        doc.fontSize(sizes[level] || baseFontSize).font('Helvetica-Bold');
        doc.moveDown(0.5);
        break;
      }
      
      case 'heading_close':
        doc.fontSize(baseFontSize).font('Helvetica');
        doc.moveDown(0.5);
        break;
      
      case 'paragraph_open':
        if (!inList) {
          doc.fontSize(baseFontSize).font('Helvetica');
        }
        break;
      
      case 'paragraph_close':
        if (!inList) {
          doc.moveDown(0.5);
        }
        break;
      
      case 'bullet_list_open':
      case 'ordered_list_open':
        inList = true;
        listDepth++;
        break;
      
      case 'bullet_list_close':
      case 'ordered_list_close':
        listDepth--;
        if (listDepth === 0) {
          inList = false;
          doc.moveDown(0.5);
        }
        break;
      
      case 'list_item_open':
        doc.fontSize(baseFontSize).font('Helvetica');
        break;
      
      case 'list_item_close':
        break;
      
      case 'code_block':
      case 'fence':
        doc.fontSize(baseFontSize * 0.9).font('Courier');
        doc.fillColor('#333333');
        
        // Draw background
        const codeHeight = doc.heightOfString(token.content, { width: 450 }) + 20;
        doc.rect(doc.x - 10, doc.y - 5, 470, codeHeight)
           .fill('#f5f5f5');
        
        doc.fillColor('#000000');
        doc.text(token.content.trim(), { indent: 0 });
        doc.moveDown(0.5);
        doc.font('Helvetica').fontSize(baseFontSize);
        break;
      
      case 'inline':
        if (token.children) {
          renderInlineTokens(doc, token.children, baseFontSize, inList, listDepth);
        }
        break;
      
      case 'hr':
        doc.moveDown(0.5);
        doc.moveTo(doc.x, doc.y)
           .lineTo(doc.x + 450, doc.y)
           .stroke('#cccccc');
        doc.moveDown(0.5);
        break;
      
      case 'blockquote_open':
        doc.fillColor('#666666');
        doc.x += 20;
        break;
      
      case 'blockquote_close':
        doc.fillColor('#000000');
        doc.x -= 20;
        doc.moveDown(0.5);
        break;
    }
  }
}

/**
 * Render inline tokens (text, bold, italic, links, code)
 */
function renderInlineTokens(
  doc: PDFKit.PDFDocument,
  tokens: MarkdownIt.Token[],
  baseFontSize: number,
  inList: boolean,
  listDepth: number
): void {
  let isBold = false;
  let isItalic = false;
  let isCode = false;
  
  // Add list bullet/number
  if (inList) {
    const indent = (listDepth - 1) * 20;
    doc.text('• ', { continued: true, indent });
  }
  
  for (const token of tokens) {
    switch (token.type) {
      case 'text':
        doc.text(token.content, { continued: true });
        break;
      
      case 'softbreak':
        doc.text('', { continued: false });
        break;
      
      case 'hardbreak':
        doc.text('', { continued: false });
        doc.moveDown(0.5);
        break;
      
      case 'strong_open':
        isBold = true;
        updateFont(doc, isBold, isItalic, isCode, baseFontSize);
        break;
      
      case 'strong_close':
        isBold = false;
        updateFont(doc, isBold, isItalic, isCode, baseFontSize);
        break;
      
      case 'em_open':
        isItalic = true;
        updateFont(doc, isBold, isItalic, isCode, baseFontSize);
        break;
      
      case 'em_close':
        isItalic = false;
        updateFont(doc, isBold, isItalic, isCode, baseFontSize);
        break;
      
      case 'code_inline':
        doc.font('Courier').fontSize(baseFontSize * 0.9);
        doc.text(token.content, { continued: true });
        doc.font('Helvetica').fontSize(baseFontSize);
        break;
      
      case 'link_open': {
        const href = token.attrGet('href');
        doc.fillColor('#0066cc');
        if (href) {
          // Note: pdfkit doesn't support clickable links in text easily
          // We just color the text for now
        }
        break;
      }
      
      case 'link_close':
        doc.fillColor('#000000');
        break;
    }
  }
  
  // End the line
  doc.text('', { continued: false });
}

/**
 * Update font based on bold/italic state
 */
function updateFont(
  doc: PDFKit.PDFDocument,
  isBold: boolean,
  isItalic: boolean,
  isCode: boolean,
  baseFontSize: number
): void {
  if (isCode) {
    doc.font('Courier').fontSize(baseFontSize * 0.9);
  } else if (isBold && isItalic) {
    doc.font('Helvetica-BoldOblique').fontSize(baseFontSize);
  } else if (isBold) {
    doc.font('Helvetica-Bold').fontSize(baseFontSize);
  } else if (isItalic) {
    doc.font('Helvetica-Oblique').fontSize(baseFontSize);
  } else {
    doc.font('Helvetica').fontSize(baseFontSize);
  }
}

/**
 * Generate a simple PDF from plain text
 * @param text - Plain text content
 * @param options - PDF generation options
 * @returns Buffer containing the PDF data
 */
export async function textToPdf(
  text: string,
  options: PdfGenerationOptions = {}
): Promise<Buffer> {
  const {
    title,
    author,
    fontSize = 12,
    margin = 72,
    pageSize = 'A4',
  } = options;

  return new Promise((resolve, reject) => {
    const chunks: Buffer[] = [];
    
    const doc = new PDFDocument({
      size: pageSize,
      margins: { top: margin, bottom: margin, left: margin, right: margin },
      info: {
        Title: title || 'Document',
        Author: author || 'LovePdfEngine',
        Creator: 'LovePdfEngine API',
      },
    });

    doc.on('data', (chunk) => chunks.push(chunk));
    doc.on('end', () => resolve(Buffer.concat(chunks)));
    doc.on('error', reject);

    doc.fontSize(fontSize).font('Helvetica');
    doc.text(text);
    
    doc.end();
  });
}
