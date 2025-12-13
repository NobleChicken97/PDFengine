import { useState, useCallback } from 'react';
import { Scissors, FileText, Download } from 'lucide-react';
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
import { splitPdf, createZipFromResults, getPdfPageCount } from '@/lib/pdf';
import { downloadBlob } from '@/lib/utils';
import type { SplitOptions, SplitResult, ProcessingState } from '@/types/pdf';

type SplitMode = SplitOptions['mode'];

export function Split() {
  const [file, setFile] = useState<File | null>(null);
  const [pageCount, setPageCount] = useState(0);
  const [mode, setMode] = useState<SplitMode>('each-page');
  const [everyN, setEveryN] = useState(1);
  const [customRanges, setCustomRanges] = useState('1-3, 4-6');
  const [processing, setProcessing] = useState<ProcessingState>({
    status: 'idle',
    progress: 0,
    message: '',
  });
  const [results, setResults] = useState<SplitResult[]>([]);
  const { addToast } = useToast();

  const handleFileSelected = useCallback(async (files: File[]) => {
    if (files.length > 0) {
      const selectedFile = files[0];
      setFile(selectedFile);
      const count = await getPdfPageCount(selectedFile);
      setPageCount(count);
      setResults([]);
    }
  }, []);

  const handleRemoveFile = useCallback(() => {
    setFile(null);
    setPageCount(0);
    setResults([]);
    setProcessing({ status: 'idle', progress: 0, message: '' });
  }, []);

  const handleSplit = useCallback(async () => {
    if (!file) return;

    setProcessing({ status: 'processing', progress: 0, message: 'Starting split...' });
    setResults([]);

    try {
      const options: SplitOptions = { mode };
      
      if (mode === 'every-n') {
        options.everyN = everyN;
      } else if (mode === 'ranges') {
        options.ranges = customRanges.split('\n').filter((r) => r.trim());
      }

      const splitResults = await splitPdf(file, options, (progress) => {
        setProcessing({
          status: 'processing',
          progress: (progress.current / progress.total) * 100,
          message: progress.message,
        });
      });

      setResults(splitResults);
      setProcessing({
        status: 'completed',
        progress: 100,
        message: `Split into ${splitResults.length} files!`,
      });
      addToast(`PDF split into ${splitResults.length} files successfully!`, 'success');
    } catch (error) {
      setProcessing({
        status: 'error',
        progress: 0,
        message: 'Split failed',
        error: error instanceof Error ? error.message : 'Unknown error',
      });
      addToast('Failed to split PDF. Please try again.', 'error');
    }
  }, [file, mode, everyN, customRanges, addToast]);

  const handleDownloadSingle = useCallback((result: SplitResult) => {
    downloadBlob(result.blob, result.name);
    addToast(`Downloading ${result.name}`, 'success');
  }, [addToast]);

  const handleDownloadAll = useCallback(async () => {
    if (results.length === 0) return;
    const zip = await createZipFromResults(results);
    const baseName = file?.name.replace(/\.pdf$/i, '') || 'split';
    downloadBlob(zip, `${baseName}_split.zip`);
    addToast('Downloading all files as ZIP', 'success');
  }, [results, file, addToast]);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold flex items-center gap-3">
          <Scissors className="h-8 w-8 text-primary" />
          Split PDF
        </h1>
        <p className="text-muted-foreground mt-2">
          Divide a PDF into multiple documents by pages or custom ranges.
        </p>
      </div>

      {/* Upload Card */}
      <Card>
        <CardHeader>
          <CardTitle>Upload PDF File</CardTitle>
          <CardDescription>
            Select a PDF file to split into multiple documents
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
          {pageCount > 0 && (
            <p className="mt-2 text-sm text-muted-foreground">
              This PDF has <span className="font-medium">{pageCount}</span> pages
            </p>
          )}
        </CardContent>
      </Card>

      {/* Split Options */}
      {file && (
        <Card>
          <CardHeader>
            <CardTitle>Split Options</CardTitle>
            <CardDescription>Choose how to split your PDF</CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            {/* Mode Selection */}
            <div className="space-y-3">
              <label className="text-sm font-medium">Split Mode</label>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                <button
                  onClick={() => setMode('each-page')}
                  className={`p-4 rounded-lg border text-left transition-colors ${
                    mode === 'each-page'
                      ? 'border-primary bg-primary/5'
                      : 'border-muted hover:border-primary/50'
                  }`}
                >
                  <p className="font-medium">Each Page</p>
                  <p className="text-sm text-muted-foreground">
                    One PDF per page
                  </p>
                </button>
                <button
                  onClick={() => setMode('every-n')}
                  className={`p-4 rounded-lg border text-left transition-colors ${
                    mode === 'every-n'
                      ? 'border-primary bg-primary/5'
                      : 'border-muted hover:border-primary/50'
                  }`}
                >
                  <p className="font-medium">Every N Pages</p>
                  <p className="text-sm text-muted-foreground">
                    Split into chunks
                  </p>
                </button>
                <button
                  onClick={() => setMode('ranges')}
                  className={`p-4 rounded-lg border text-left transition-colors ${
                    mode === 'ranges'
                      ? 'border-primary bg-primary/5'
                      : 'border-muted hover:border-primary/50'
                  }`}
                >
                  <p className="font-medium">Custom Ranges</p>
                  <p className="text-sm text-muted-foreground">
                    Specify page ranges
                  </p>
                </button>
              </div>
            </div>

            {/* Mode-specific options */}
            {mode === 'every-n' && (
              <div className="space-y-2">
                <label className="text-sm font-medium">Pages per file</label>
                <input
                  type="number"
                  min={1}
                  max={pageCount}
                  value={everyN}
                  onChange={(e) => setEveryN(Math.max(1, parseInt(e.target.value) || 1))}
                  className="w-32 px-3 py-2 border rounded-md bg-background"
                />
                <p className="text-xs text-muted-foreground">
                  Will create {Math.ceil(pageCount / everyN)} files
                </p>
              </div>
            )}

            {mode === 'ranges' && (
              <div className="space-y-2">
                <label className="text-sm font-medium">
                  Page Ranges (one per line)
                </label>
                <textarea
                  value={customRanges}
                  onChange={(e) => setCustomRanges(e.target.value)}
                  placeholder="1-3&#10;4-6&#10;7-10"
                  rows={4}
                  className="w-full px-3 py-2 border rounded-md bg-background font-mono text-sm"
                />
                <p className="text-xs text-muted-foreground">
                  Examples: "1-3", "5", "7-10". Enter each range on a new line.
                </p>
              </div>
            )}

            {/* Split Button */}
            <Button
              onClick={handleSplit}
              disabled={processing.status === 'processing'}
              size="lg"
            >
              <Scissors className="h-4 w-4 mr-2" />
              Split PDF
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

      {/* Results */}
      {results.length > 0 && (
        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <div>
                <CardTitle>Split Results ({results.length} files)</CardTitle>
                <CardDescription>
                  Download individual files or all as ZIP
                </CardDescription>
              </div>
              <Button onClick={handleDownloadAll} variant="default">
                <Download className="h-4 w-4 mr-2" />
                Download All (ZIP)
              </Button>
            </div>
          </CardHeader>
          <CardContent>
            <div className="space-y-2 max-h-80 overflow-y-auto">
              {results.map((result, index) => (
                <div
                  key={index}
                  className="flex items-center justify-between p-3 bg-muted rounded-lg"
                >
                  <div className="flex items-center gap-3">
                    <FileText className="h-5 w-5 text-primary" />
                    <div>
                      <p className="text-sm font-medium">{result.name}</p>
                      <p className="text-xs text-muted-foreground">
                        {result.pageCount} page{result.pageCount !== 1 ? 's' : ''}
                      </p>
                    </div>
                  </div>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => handleDownloadSingle(result)}
                  >
                    <Download className="h-4 w-4" />
                  </Button>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
