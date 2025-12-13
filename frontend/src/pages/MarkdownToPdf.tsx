import { useState } from 'react';
import { FileText, Download, Sparkles, AlertCircle, Loader2 } from 'lucide-react';
import { Button } from '../components/ui/button';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '../components/ui/card';
import { Progress } from '../components/ui/progress';
import { useToast } from '../components/ui/toast';
import { markdownToPdf, enhanceMarkdown, checkAiStatus, ApiError } from '../lib/api';

/**
 * Markdown to PDF conversion page
 * Converts markdown content to PDF using the backend API
 */
export function MarkdownToPdf() {
  const [markdown, setMarkdown] = useState<string>('');
  const [isConverting, setIsConverting] = useState(false);
  const [isEnhancing, setIsEnhancing] = useState(false);
  const [aiAvailable, setAiAvailable] = useState<boolean | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [progress, setProgress] = useState(0);
  const { addToast } = useToast();

  // Check AI availability on component mount
  useState(() => {
    checkAiStatus()
      .then((status) => setAiAvailable(status.available))
      .catch(() => setAiAvailable(false));
  });

  /**
   * Convert markdown to PDF
   */
  const handleConvert = async () => {
    if (!markdown.trim()) {
      setError('Please enter some markdown content');
      return;
    }

    setIsConverting(true);
    setError(null);
    setProgress(20);

    try {
      setProgress(50);
      const pdfBlob = await markdownToPdf(markdown, {
        title: 'Generated Document',
        author: 'LovePdfEngine',
      });

      setProgress(80);

      // Create download link
      const url = URL.createObjectURL(pdfBlob);
      const link = document.createElement('a');
      link.href = url;
      link.download = 'document.pdf';
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);

      setProgress(100);
      addToast('PDF generated and download started!', 'success');
    } catch (err) {
      if (err instanceof ApiError) {
        setError(err.message);
        addToast(err.message, 'error');
      } else {
        setError('Failed to convert markdown to PDF. Make sure the backend server is running.');
        addToast('Failed to convert markdown to PDF', 'error');
      }
    } finally {
      setIsConverting(false);
      setProgress(0);
    }
  };

  /**
   * Enhance markdown using AI
   */
  const handleEnhance = async () => {
    if (!markdown.trim()) {
      setError('Please enter some markdown content to enhance');
      return;
    }

    setIsEnhancing(true);
    setError(null);

    try {
      const result = await enhanceMarkdown(markdown);
      setMarkdown(result.enhanced);
      addToast('Markdown enhanced with AI!', 'success');
    } catch (err) {
      if (err instanceof ApiError) {
        setError(err.message);
        addToast(err.message, 'error');
      } else {
        setError('Failed to enhance markdown. Make sure the backend server is running and AI is configured.');
        addToast('Failed to enhance markdown', 'error');
      }
    } finally {
      setIsEnhancing(false);
    }
  };

  /**
   * Insert sample markdown
   */
  const insertSample = () => {
    setMarkdown(`# Welcome to LovePdfEngine

## Features

This is a **powerful** PDF engine that supports:

- Merge multiple PDFs
- Split PDFs into pages
- Extract text and metadata
- Convert to various formats
- **AI-powered** markdown enhancement

## Code Example

\`\`\`javascript
const pdf = await mergePdfs(files);
console.log('Merged successfully!');
\`\`\`

## Getting Started

1. Upload your files
2. Choose an operation
3. Download the result

> LovePdfEngine makes PDF manipulation easy!

---

*Created with ❤️ using LovePdfEngine*
`);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Markdown to PDF</h1>
        <p className="text-muted-foreground mt-2">
          Convert your markdown content to a beautifully formatted PDF document
        </p>
      </div>

      {/* Editor Card */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <FileText className="h-5 w-5" />
            Markdown Editor
          </CardTitle>
          <CardDescription>
            Enter or paste your markdown content below
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          {/* Toolbar */}
          <div className="flex gap-2 flex-wrap">
            <Button variant="outline" size="sm" onClick={insertSample}>
              Insert Sample
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={handleEnhance}
              disabled={isEnhancing || !aiAvailable}
            >
              {isEnhancing ? (
                <Loader2 className="h-4 w-4 mr-2 animate-spin" />
              ) : (
                <Sparkles className="h-4 w-4 mr-2" />
              )}
              Enhance with AI
            </Button>
            {aiAvailable === false && (
              <span className="text-xs text-muted-foreground self-center">
                (AI not configured)
              </span>
            )}
          </div>

          {/* Markdown textarea */}
          <textarea
            value={markdown}
            onChange={(e) => setMarkdown(e.target.value)}
            placeholder="# Enter your markdown here...

Use **bold**, *italic*, and `code` formatting.

- Create lists
- Add headings
- Include code blocks

The markdown will be converted to a professional PDF document."
            className="w-full h-[400px] p-4 rounded-md border bg-background font-mono text-sm resize-y focus:outline-none focus:ring-2 focus:ring-ring"
          />

          {/* Character count */}
          <div className="text-sm text-muted-foreground">
            {markdown.length.toLocaleString()} characters
          </div>

          {/* Error message */}
          {error && (
            <div className="flex items-center gap-2 p-3 rounded-md bg-destructive/10 text-destructive">
              <AlertCircle className="h-4 w-4" />
              <span>{error}</span>
            </div>
          )}

          {/* Progress */}
          {isConverting && (
            <div className="space-y-2">
              <Progress value={progress} />
              <p className="text-sm text-muted-foreground">Converting to PDF...</p>
            </div>
          )}

          {/* Convert button */}
          <Button
            onClick={handleConvert}
            disabled={isConverting || !markdown.trim()}
            className="w-full"
          >
            {isConverting ? (
              <Loader2 className="h-4 w-4 mr-2 animate-spin" />
            ) : (
              <Download className="h-4 w-4 mr-2" />
            )}
            {isConverting ? 'Converting...' : 'Convert to PDF'}
          </Button>
        </CardContent>
      </Card>

      {/* Help Card */}
      <Card>
        <CardHeader>
          <CardTitle>Markdown Syntax Guide</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
            <div className="space-y-2">
              <h4 className="font-medium">Text Formatting</h4>
              <ul className="space-y-1 text-muted-foreground">
                <li><code className="bg-muted px-1">**bold**</code> → <strong>bold</strong></li>
                <li><code className="bg-muted px-1">*italic*</code> → <em>italic</em></li>
                <li><code className="bg-muted px-1">`code`</code> → <code>code</code></li>
              </ul>
            </div>
            <div className="space-y-2">
              <h4 className="font-medium">Headings</h4>
              <ul className="space-y-1 text-muted-foreground">
                <li><code className="bg-muted px-1"># Heading 1</code></li>
                <li><code className="bg-muted px-1">## Heading 2</code></li>
                <li><code className="bg-muted px-1">### Heading 3</code></li>
              </ul>
            </div>
            <div className="space-y-2">
              <h4 className="font-medium">Lists</h4>
              <ul className="space-y-1 text-muted-foreground">
                <li><code className="bg-muted px-1">- Item</code> (bullet list)</li>
                <li><code className="bg-muted px-1">1. Item</code> (numbered list)</li>
              </ul>
            </div>
            <div className="space-y-2">
              <h4 className="font-medium">Other</h4>
              <ul className="space-y-1 text-muted-foreground">
                <li><code className="bg-muted px-1">&gt; Quote</code> (blockquote)</li>
                <li><code className="bg-muted px-1">---</code> (horizontal rule)</li>
              </ul>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
