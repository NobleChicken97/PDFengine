import { useState, useCallback } from 'react';
import { Combine, GripVertical, Trash2 } from 'lucide-react';
import {
  Card,
  CardHeader,
  CardTitle,
  CardDescription,
  CardContent,
  Button,
  FileDropzone,
  Progress,
  DownloadButton,
  useToast,
} from '@/components/ui';
import { mergePdfs, getPdfPageCount } from '@/lib/pdf';
import { downloadBlob, generateId } from '@/lib/utils';
import type { PdfFile, ProcessingState } from '@/types/pdf';

export function Merge() {
  const [files, setFiles] = useState<PdfFile[]>([]);
  const [processing, setProcessing] = useState<ProcessingState>({
    status: 'idle',
    progress: 0,
    message: '',
  });
  const [resultBlob, setResultBlob] = useState<Blob | null>(null);
  const { addToast } = useToast();

  const handleFilesSelected = useCallback(async (newFiles: File[]) => {
    const pdfFiles: PdfFile[] = await Promise.all(
      newFiles.map(async (file) => {
        const pageCount = await getPdfPageCount(file);
        return {
          id: generateId(),
          file,
          name: file.name,
          size: file.size,
          pageCount,
        };
      })
    );
    setFiles((prev) => [...prev, ...pdfFiles]);
    setResultBlob(null);
  }, []);

  const handleRemoveFile = useCallback((index: number) => {
    setFiles((prev) => prev.filter((_, i) => i !== index));
    setResultBlob(null);
  }, []);

  const handleClearAll = useCallback(() => {
    setFiles([]);
    setResultBlob(null);
    setProcessing({ status: 'idle', progress: 0, message: '' });
  }, []);

  const handleMoveFile = useCallback((fromIndex: number, toIndex: number) => {
    setFiles((prev) => {
      const newFiles = [...prev];
      const [removed] = newFiles.splice(fromIndex, 1);
      newFiles.splice(toIndex, 0, removed);
      return newFiles;
    });
    setResultBlob(null);
  }, []);

  const handleMerge = useCallback(async () => {
    if (files.length < 2) return;

    setProcessing({ status: 'processing', progress: 0, message: 'Starting merge...' });
    setResultBlob(null);

    try {
      const blob = await mergePdfs(files, undefined, (progress) => {
        setProcessing({
          status: 'processing',
          progress: (progress.current / progress.total) * 100,
          message: progress.message,
        });
      });

      setResultBlob(blob);
      setProcessing({
        status: 'completed',
        progress: 100,
        message: 'Merge complete!',
      });
      addToast('PDFs merged successfully! Click download to save.', 'success');
    } catch (error) {
      setProcessing({
        status: 'error',
        progress: 0,
        message: 'Merge failed',
        error: error instanceof Error ? error.message : 'Unknown error',
      });
      addToast('Failed to merge PDFs. Please try again.', 'error');
    }
  }, [files, addToast]);

  const handleDownload = useCallback(() => {
    if (resultBlob) {
      downloadBlob(resultBlob, 'merged.pdf');
      addToast('Download started!', 'success');
    }
  }, [resultBlob, addToast]);

  const totalPages = files.reduce((acc, f) => acc + (f.pageCount || 0), 0);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold flex items-center gap-3">
          <Combine className="h-8 w-8 text-primary" />
          Merge PDFs
        </h1>
        <p className="text-muted-foreground mt-2">
          Combine multiple PDF files into a single document. Drag to reorder.
        </p>
      </div>

      {/* Upload Card */}
      <Card>
        <CardHeader>
          <CardTitle>Upload PDF Files</CardTitle>
          <CardDescription>
            Select or drag multiple PDF files to merge them together
          </CardDescription>
        </CardHeader>
        <CardContent>
          <FileDropzone
            onFilesSelected={handleFilesSelected}
            files={files.map((f) => f.file)}
            onRemoveFile={handleRemoveFile}
            multiple
            maxFiles={20}
          />
        </CardContent>
      </Card>

      {/* File List with Reorder */}
      {files.length > 0 && (
        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <div>
                <CardTitle>Files to Merge ({files.length})</CardTitle>
                <CardDescription>
                  Total: {totalPages} pages • Drag to reorder
                </CardDescription>
              </div>
              <Button variant="outline" size="sm" onClick={handleClearAll}>
                <Trash2 className="h-4 w-4 mr-2" />
                Clear All
              </Button>
            </div>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              {files.map((file, index) => (
                <div
                  key={file.id}
                  className="flex items-center gap-3 p-3 bg-muted rounded-lg group"
                >
                  <button
                    className="cursor-grab hover:bg-background p-1 rounded"
                    title="Drag to reorder"
                  >
                    <GripVertical className="h-4 w-4 text-muted-foreground" />
                  </button>
                  <span className="flex items-center justify-center w-6 h-6 rounded-full bg-primary text-primary-foreground text-xs font-medium">
                    {index + 1}
                  </span>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium truncate">{file.name}</p>
                    <p className="text-xs text-muted-foreground">
                      {file.pageCount} page{file.pageCount !== 1 ? 's' : ''}
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    {index > 0 && (
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => handleMoveFile(index, index - 1)}
                      >
                        ↑
                      </Button>
                    )}
                    {index < files.length - 1 && (
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => handleMoveFile(index, index + 1)}
                      >
                        ↓
                      </Button>
                    )}
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={() => handleRemoveFile(index)}
                      className="opacity-0 group-hover:opacity-100"
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Processing & Download */}
      {files.length >= 2 && (
        <Card>
          <CardContent className="pt-6">
            {processing.status === 'processing' && (
              <div className="space-y-2 mb-4">
                <Progress value={processing.progress} showLabel />
                <p className="text-sm text-muted-foreground">{processing.message}</p>
              </div>
            )}

            {processing.status === 'error' && (
              <div className="p-4 bg-destructive/10 text-destructive rounded-lg mb-4">
                <p className="font-medium">Error: {processing.error}</p>
              </div>
            )}

            <div className="flex items-center gap-4">
              <Button
                onClick={handleMerge}
                disabled={processing.status === 'processing'}
                size="lg"
              >
                <Combine className="h-4 w-4 mr-2" />
                Merge {files.length} PDFs
              </Button>

              {resultBlob && (
                <DownloadButton
                  onDownload={handleDownload}
                  size="lg"
                  variant="secondary"
                >
                  Download Merged PDF
                </DownloadButton>
              )}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
