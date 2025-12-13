import { useState, useCallback } from 'react';
import { FileOutput, FileText, Download } from 'lucide-react';
import {
  Card,
  CardHeader,
  CardTitle,
  CardDescription,
  CardContent,
  Button,
  FileDropzone,
  Progress,
  useToast,
} from '@/components/ui';
import { extractTextFromPdf } from '@/lib/pdf';
import { downloadBlob } from '@/lib/utils';
import type { ProcessingState } from '@/types/pdf';

type ConversionFormat = 'txt' | 'html' | 'json';

export function Convert() {
  const [file, setFile] = useState<File | null>(null);
  const [format, setFormat] = useState<ConversionFormat>('txt');
  const [processing, setProcessing] = useState<ProcessingState>({
    status: 'idle',
    progress: 0,
    message: '',
  });
  const [resultBlob, setResultBlob] = useState<Blob | null>(null);
  const { addToast } = useToast();

  const handleFileSelected = useCallback(async (files: File[]) => {
    if (files.length > 0) {
      setFile(files[0]);
      setResultBlob(null);
    }
  }, []);

  const handleRemoveFile = useCallback(() => {
    setFile(null);
    setResultBlob(null);
    setProcessing({ status: 'idle', progress: 0, message: '' });
  }, []);

  const handleConvert = useCallback(async () => {
    if (!file) return;

    setProcessing({ status: 'processing', progress: 0, message: 'Extracting content...' });
    setResultBlob(null);

    try {
      const content = await extractTextFromPdf(file, (progress) => {
        setProcessing({
          status: 'processing',
          progress: (progress.current / progress.total) * 80,
          message: progress.message,
        });
      });

      setProcessing({
        status: 'processing',
        progress: 90,
        message: `Converting to ${format.toUpperCase()}...`,
      });

      let blob: Blob;

      switch (format) {
        case 'txt':
          blob = new Blob([content.text], { type: 'text/plain' });
          break;

        case 'html':
          const html = generateHtml(content.pages, content.metadata.title || file.name);
          blob = new Blob([html], { type: 'text/html' });
          break;

        case 'json':
          const json = JSON.stringify(content, null, 2);
          blob = new Blob([json], { type: 'application/json' });
          break;

        default:
          throw new Error('Unsupported format');
      }

      setResultBlob(blob);
      setProcessing({
        status: 'completed',
        progress: 100,
        message: 'Conversion complete!',
      });
      addToast(`Converted to ${format.toUpperCase()} successfully!`, 'success');
    } catch (error) {
      setProcessing({
        status: 'error',
        progress: 0,
        message: 'Conversion failed',
        error: error instanceof Error ? error.message : 'Unknown error',
      });
      addToast('Failed to convert PDF. Please try again.', 'error');
    }
  }, [file, format, addToast]);

  const handleDownload = useCallback(() => {
    if (!resultBlob || !file) return;
    const baseName = file.name.replace(/\.pdf$/i, '');
    downloadBlob(resultBlob, `${baseName}.${format}`);
    addToast('Download started!', 'success');
  }, [resultBlob, file, format, addToast]);

  const formatOptions: { value: ConversionFormat; label: string; description: string }[] = [
    { value: 'txt', label: 'Plain Text (.txt)', description: 'Simple text extraction' },
    { value: 'html', label: 'HTML (.html)', description: 'Formatted web document' },
    { value: 'json', label: 'JSON (.json)', description: 'Structured data format' },
  ];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold flex items-center gap-3">
          <FileOutput className="h-8 w-8 text-primary" />
          Convert PDF
        </h1>
        <p className="text-muted-foreground mt-2">
          Convert PDF files to different formats like text, HTML, or JSON.
        </p>
      </div>

      {/* Upload Card */}
      <Card>
        <CardHeader>
          <CardTitle>Upload PDF File</CardTitle>
          <CardDescription>
            Select a PDF file to convert to another format
          </CardDescription>
        </CardHeader>
        <CardContent>
          <FileDropzone
            onFilesSelected={handleFileSelected}
            files={file ? [file] : []}
            onRemoveFile={handleRemoveFile}
            multiple={false}
            maxFiles={1}
          />
        </CardContent>
      </Card>

      {/* Format Selection */}
      {file && (
        <Card>
          <CardHeader>
            <CardTitle>Output Format</CardTitle>
            <CardDescription>Choose the format to convert to</CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
              {formatOptions.map((option) => (
                <button
                  key={option.value}
                  onClick={() => setFormat(option.value)}
                  className={`p-4 rounded-lg border text-left transition-colors ${
                    format === option.value
                      ? 'border-primary bg-primary/5'
                      : 'border-muted hover:border-primary/50'
                  }`}
                >
                  <p className="font-medium">{option.label}</p>
                  <p className="text-sm text-muted-foreground">{option.description}</p>
                </button>
              ))}
            </div>

            <Button
              onClick={handleConvert}
              disabled={processing.status === 'processing'}
              size="lg"
            >
              <FileOutput className="h-4 w-4 mr-2" />
              Convert to {format.toUpperCase()}
            </Button>
          </CardContent>
        </Card>
      )}

      {/* Progress */}
      {processing.status === 'processing' && (
        <Card>
          <CardContent className="pt-6">
            <Progress value={processing.progress} showLabel />
            <p className="text-sm text-muted-foreground mt-2">{processing.message}</p>
          </CardContent>
        </Card>
      )}

      {/* Error */}
      {processing.status === 'error' && (
        <Card>
          <CardContent className="pt-6">
            <div className="p-4 bg-destructive/10 text-destructive rounded-lg">
              <p className="font-medium">Error: {processing.error}</p>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Result */}
      {resultBlob && (
        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <div>
                <CardTitle>Conversion Complete!</CardTitle>
                <CardDescription>
                  Your file has been converted to {format.toUpperCase()}
                </CardDescription>
              </div>
            </div>
          </CardHeader>
          <CardContent>
            <div className="flex items-center gap-4 p-4 bg-muted rounded-lg">
              <FileText className="h-10 w-10 text-primary" />
              <div className="flex-1">
                <p className="font-medium">
                  {file?.name.replace(/\.pdf$/i, '')}.{format}
                </p>
                <p className="text-sm text-muted-foreground">
                  Ready to download
                </p>
              </div>
              <Button onClick={handleDownload}>
                <Download className="h-4 w-4 mr-2" />
                Download
              </Button>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}

/**
 * Generate HTML document from extracted pages
 */
function generateHtml(
  pages: { pageNumber: number; text: string }[],
  title: string
): string {
  const pageContent = pages
    .map(
      (page) => `
    <section class="page" id="page-${page.pageNumber}">
      <h2>Page ${page.pageNumber}</h2>
      <div class="content">
        ${page.text
          .split('\n')
          .map((line) => `<p>${escapeHtml(line)}</p>`)
          .join('\n')}
      </div>
    </section>
  `
    )
    .join('\n');

  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>${escapeHtml(title)}</title>
  <style>
    * { box-sizing: border-box; margin: 0; padding: 0; }
    body {
      font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
      line-height: 1.6;
      color: #333;
      max-width: 800px;
      margin: 0 auto;
      padding: 2rem;
    }
    h1 { margin-bottom: 2rem; color: #111; }
    .page {
      margin-bottom: 3rem;
      padding-bottom: 2rem;
      border-bottom: 1px solid #eee;
    }
    .page h2 {
      font-size: 1rem;
      color: #666;
      margin-bottom: 1rem;
    }
    .content p {
      margin-bottom: 0.5rem;
    }
  </style>
</head>
<body>
  <h1>${escapeHtml(title)}</h1>
  ${pageContent}
</body>
</html>`;
}

function escapeHtml(text: string): string {
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;');
}
