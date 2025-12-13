import { create } from 'zustand';
import type { PdfFile, ProcessingState } from '@/types/pdf';

interface PdfStore {
  // Files
  files: PdfFile[];
  addFiles: (files: PdfFile[]) => void;
  removeFile: (id: string) => void;
  clearFiles: () => void;
  reorderFiles: (fromIndex: number, toIndex: number) => void;
  
  // Processing state
  processing: ProcessingState;
  setProcessing: (state: Partial<ProcessingState>) => void;
  resetProcessing: () => void;
  
  // Result
  resultBlob: Blob | null;
  setResultBlob: (blob: Blob | null) => void;
}

const initialProcessingState: ProcessingState = {
  status: 'idle',
  progress: 0,
  message: '',
};

export const usePdfStore = create<PdfStore>((set) => ({
  // Files
  files: [],
  addFiles: (newFiles) =>
    set((state) => ({ files: [...state.files, ...newFiles] })),
  removeFile: (id) =>
    set((state) => ({ files: state.files.filter((f) => f.id !== id) })),
  clearFiles: () => set({ files: [], resultBlob: null }),
  reorderFiles: (fromIndex, toIndex) =>
    set((state) => {
      const newFiles = [...state.files];
      const [removed] = newFiles.splice(fromIndex, 1);
      newFiles.splice(toIndex, 0, removed);
      return { files: newFiles };
    }),

  // Processing
  processing: initialProcessingState,
  setProcessing: (newState) =>
    set((state) => ({ processing: { ...state.processing, ...newState } })),
  resetProcessing: () => set({ processing: initialProcessingState }),

  // Result
  resultBlob: null,
  setResultBlob: (blob) => set({ resultBlob: blob }),
}));
