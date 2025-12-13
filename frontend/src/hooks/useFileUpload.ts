import { useState, useCallback } from 'react';
import { getPdfPageCount } from '@/lib/pdf';
import { generateId } from '@/lib/utils';
import type { PdfFile } from '@/types/pdf';

/**
 * Hook for managing PDF file uploads and metadata
 */
export function useFileUpload() {
  const [files, setFiles] = useState<PdfFile[]>([]);
  const [loading, setLoading] = useState(false);

  const addFiles = useCallback(async (newFiles: File[]) => {
    setLoading(true);
    
    try {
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
    } finally {
      setLoading(false);
    }
  }, []);

  const removeFile = useCallback((index: number) => {
    setFiles((prev) => prev.filter((_, i) => i !== index));
  }, []);

  const removeFileById = useCallback((id: string) => {
    setFiles((prev) => prev.filter((f) => f.id !== id));
  }, []);

  const clearFiles = useCallback(() => {
    setFiles([]);
  }, []);

  const reorderFiles = useCallback((fromIndex: number, toIndex: number) => {
    setFiles((prev) => {
      const newFiles = [...prev];
      const [removed] = newFiles.splice(fromIndex, 1);
      newFiles.splice(toIndex, 0, removed);
      return newFiles;
    });
  }, []);

  return {
    files,
    loading,
    addFiles,
    removeFile,
    removeFileById,
    clearFiles,
    reorderFiles,
  };
}
