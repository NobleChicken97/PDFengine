import { useCallback } from 'react';
import { useDropzone, type Accept } from 'react-dropzone';
import { Upload, FileText, X } from 'lucide-react';
import { cn, formatFileSize } from '@/lib/utils';
import { Button } from './button';

export interface FileDropzoneProps {
  onFilesSelected: (files: File[]) => void;
  files?: File[];
  onRemoveFile?: (index: number) => void;
  accept?: Accept;
  multiple?: boolean;
  maxFiles?: number;
  disabled?: boolean;
  className?: string;
}

export function FileDropzone({
  onFilesSelected,
  files = [],
  onRemoveFile,
  accept = { 'application/pdf': ['.pdf'] },
  multiple = true,
  maxFiles = 20,
  disabled = false,
  className,
}: FileDropzoneProps) {
  const onDrop = useCallback(
    (acceptedFiles: File[]) => {
      if (!disabled) {
        onFilesSelected(acceptedFiles);
      }
    },
    [onFilesSelected, disabled]
  );

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept,
    multiple,
    maxFiles,
    disabled,
  });

  return (
    <div className={cn('space-y-4', className)}>
      {/* Dropzone Area */}
      <div
        {...getRootProps()}
        className={cn(
          'border-2 border-dashed rounded-lg p-8 text-center transition-colors',
          disabled
            ? 'border-muted-foreground/10 bg-muted/20 cursor-not-allowed opacity-50'
            : isDragActive
              ? 'border-primary bg-primary/5 cursor-pointer'
              : 'border-muted-foreground/25 hover:border-primary/50 hover:bg-muted/50 cursor-pointer'
        )}
      >
        <input {...getInputProps()} />
        <Upload className="mx-auto h-12 w-12 text-muted-foreground mb-4" />
        {isDragActive ? (
          <p className="text-lg font-medium text-primary">Drop the files here...</p>
        ) : (
          <>
            <p className="text-lg font-medium">Drag & drop PDF files here</p>
            <p className="text-sm text-muted-foreground mt-1">
              or click to select files (max {maxFiles} files)
            </p>
          </>
        )}
      </div>

      {/* File List */}
      {files.length > 0 && onRemoveFile && (
        <div className="space-y-2">
          <p className="text-sm font-medium text-muted-foreground">
            {files.length} file{files.length > 1 ? 's' : ''} selected
          </p>
          <div className="space-y-2 max-h-64 overflow-y-auto">
            {files.map((file, index) => (
              <div
                key={`${file.name}-${index}`}
                className="flex items-center justify-between p-3 bg-muted rounded-lg"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <FileText className="h-5 w-5 text-primary flex-shrink-0" />
                  <div className="min-w-0">
                    <p className="text-sm font-medium truncate">{file.name}</p>
                    <p className="text-xs text-muted-foreground">{formatFileSize(file.size)}</p>
                  </div>
                </div>
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={(e) => {
                    e.stopPropagation();
                    onRemoveFile(index);
                  }}
                  className="flex-shrink-0 h-8 w-8"
                >
                  <X className="h-4 w-4" />
                </Button>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
