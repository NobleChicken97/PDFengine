import { useState, useCallback } from 'react';
import { FileSearch, Copy, Check, FileText, User, Calendar } from 'lucide-react';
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
import type { ExtractedContent, ProcessingState } from '@/types/pdf';

export function Extract() {
  const [file, setFile] = useState<File | null>(null);
  const [processing, setProcessing] = useState<ProcessingState>({
    status: 'idle',
    progress: 0,
    message: '',
  });
  const [content, setContent] = useState<ExtractedContent | null>(null);
  const [copied, setCopied] = useState(false);
  const [activeTab, setActiveTab] = useState<'text' | 'metadata'>('text');
  const { addToast } = useToast();

  const handleFileSelected = useCallback(async (files: File[]) => {
    if (files.length > 0) {
      setFile(files[0]);
      setContent(null);
    }
  }, []);

  const handleRemoveFile = useCallback(() => {
    setFile(null);
    setContent(null);
    setProcessing({ status: 'idle', progress: 0, message: '' });
  }, []);

  const handleExtract = useCallback(async () => {
    if (!file) return;

    setProcessing({ status: 'processing', progress: 0, message: 'Starting extraction...' });
    setContent(null);

    try {
      const extractedContent = await extractTextFromPdf(file, (progress) => {
        setProcessing({
          status: 'processing',
          progress: (progress.current / progress.total) * 100,
          message: progress.message,
        });
      });

      setContent(extractedContent);
      setProcessing({
        status: 'completed',
        progress: 100,
        message: 'Extraction complete!',
      });
      addToast(`Extracted ${extractedContent.text.length.toLocaleString()} characters`, 'success');
    } catch (error) {
      setProcessing({
        status: 'error',
        progress: 0,
        message: 'Extraction failed',
        error: error instanceof Error ? error.message : 'Unknown error',
      });
      addToast('Failed to extract content. Please try again.', 'error');
    }
  }, [file, addToast]);

  const handleCopyText = useCallback(async () => {
    if (!content) return;
    await navigator.clipboard.writeText(content.text);
    setCopied(true);
    addToast('Text copied to clipboard!', 'success');
    setTimeout(() => setCopied(false), 2000);
  }, [content, addToast]);

  const handleDownloadText = useCallback(() => {
    if (!content || !file) return;
    const blob = new Blob([content.text], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = file.name.replace(/\.pdf$/i, '.txt');
    a.click();
    URL.revokeObjectURL(url);
  }, [content, file]);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold flex items-center gap-3">
          <FileSearch className="h-8 w-8 text-primary" />
          Extract Content
        </h1>
        <p className="text-muted-foreground mt-2">
          Extract text, metadata, and information from PDF files.
        </p>
      </div>

      {/* Upload Card */}
      <Card>
        <CardHeader>
          <CardTitle>Upload PDF File</CardTitle>
          <CardDescription>
            Select a PDF file to extract its content
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <FileDropzone
            onFilesSelected={handleFileSelected}
            files={file ? [file] : []}
            onRemoveFile={handleRemoveFile}
            multiple={false}
            maxFiles={1}
          />
          
          {file && (
            <Button
              onClick={handleExtract}
              disabled={processing.status === 'processing'}
              size="lg"
            >
              <FileSearch className="h-4 w-4 mr-2" />
              Extract Content
            </Button>
          )}
        </CardContent>
      </Card>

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

      {/* Results */}
      {content && (
        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <div>
                <CardTitle>Extracted Content</CardTitle>
                <CardDescription>
                  {content.totalPages} pages • {content.text.length.toLocaleString()} characters
                </CardDescription>
              </div>
              <div className="flex gap-2">
                <Button variant="outline" size="sm" onClick={handleCopyText}>
                  {copied ? (
                    <Check className="h-4 w-4 mr-2" />
                  ) : (
                    <Copy className="h-4 w-4 mr-2" />
                  )}
                  {copied ? 'Copied!' : 'Copy Text'}
                </Button>
                <Button variant="outline" size="sm" onClick={handleDownloadText}>
                  Download .txt
                </Button>
              </div>
            </div>
            
            {/* Tabs */}
            <div className="flex gap-2 mt-4">
              <button
                onClick={() => setActiveTab('text')}
                className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                  activeTab === 'text'
                    ? 'bg-primary text-primary-foreground'
                    : 'bg-muted hover:bg-muted/80'
                }`}
              >
                Text Content
              </button>
              <button
                onClick={() => setActiveTab('metadata')}
                className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                  activeTab === 'metadata'
                    ? 'bg-primary text-primary-foreground'
                    : 'bg-muted hover:bg-muted/80'
                }`}
              >
                Metadata
              </button>
            </div>
          </CardHeader>
          <CardContent>
            {activeTab === 'text' && (
              <div className="space-y-4">
                {/* Full text */}
                <div className="p-4 bg-muted rounded-lg max-h-96 overflow-y-auto">
                  <pre className="whitespace-pre-wrap font-mono text-sm">
                    {content.text || 'No text content found in this PDF.'}
                  </pre>
                </div>

                {/* Page breakdown */}
                <div>
                  <h4 className="text-sm font-medium mb-2">Page Breakdown</h4>
                  <div className="space-y-2 max-h-64 overflow-y-auto">
                    {content.pages.map((page) => (
                      <details
                        key={page.pageNumber}
                        className="bg-muted rounded-lg"
                      >
                        <summary className="p-3 cursor-pointer hover:bg-muted/80 flex items-center gap-2">
                          <FileText className="h-4 w-4" />
                          <span className="font-medium">Page {page.pageNumber}</span>
                          <span className="text-xs text-muted-foreground">
                            ({page.text.length.toLocaleString()} chars)
                          </span>
                        </summary>
                        <div className="p-3 pt-0">
                          <pre className="whitespace-pre-wrap font-mono text-xs text-muted-foreground">
                            {page.text.substring(0, 500)}
                            {page.text.length > 500 && '...'}
                          </pre>
                        </div>
                      </details>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {activeTab === 'metadata' && (
              <div className="space-y-4">
                <div className="grid gap-4 md:grid-cols-2">
                  {content.metadata.title && (
                    <div className="p-4 bg-muted rounded-lg">
                      <div className="flex items-center gap-2 text-sm text-muted-foreground mb-1">
                        <FileText className="h-4 w-4" />
                        Title
                      </div>
                      <p className="font-medium">{content.metadata.title}</p>
                    </div>
                  )}
                  {content.metadata.author && (
                    <div className="p-4 bg-muted rounded-lg">
                      <div className="flex items-center gap-2 text-sm text-muted-foreground mb-1">
                        <User className="h-4 w-4" />
                        Author
                      </div>
                      <p className="font-medium">{content.metadata.author}</p>
                    </div>
                  )}
                  {content.metadata.creationDate && (
                    <div className="p-4 bg-muted rounded-lg">
                      <div className="flex items-center gap-2 text-sm text-muted-foreground mb-1">
                        <Calendar className="h-4 w-4" />
                        Created
                      </div>
                      <p className="font-medium">
                        {content.metadata.creationDate.toLocaleDateString()}
                      </p>
                    </div>
                  )}
                  {content.metadata.producer && (
                    <div className="p-4 bg-muted rounded-lg">
                      <div className="flex items-center gap-2 text-sm text-muted-foreground mb-1">
                        Producer
                      </div>
                      <p className="font-medium text-sm">{content.metadata.producer}</p>
                    </div>
                  )}
                </div>
                
                {!content.metadata.title && !content.metadata.author && (
                  <p className="text-muted-foreground text-center py-8">
                    No metadata found in this PDF.
                  </p>
                )}
              </div>
            )}
          </CardContent>
        </Card>
      )}
    </div>
  );
}
