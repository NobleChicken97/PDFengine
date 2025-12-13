import { useState, useCallback } from 'react';
import type { ProcessingState } from '@/types/pdf';

const initialState: ProcessingState = {
  status: 'idle',
  progress: 0,
  message: '',
};

/**
 * Hook for managing processing state
 */
export function useProcessing() {
  const [state, setState] = useState<ProcessingState>(initialState);

  const startProcessing = useCallback((message: string = 'Processing...') => {
    setState({
      status: 'processing',
      progress: 0,
      message,
    });
  }, []);

  const updateProgress = useCallback((progress: number, message?: string) => {
    setState((prev) => ({
      ...prev,
      progress,
      message: message || prev.message,
    }));
  }, []);

  const complete = useCallback((message: string = 'Complete!') => {
    setState({
      status: 'completed',
      progress: 100,
      message,
    });
  }, []);

  const fail = useCallback((error: string) => {
    setState({
      status: 'error',
      progress: 0,
      message: 'Failed',
      error,
    });
  }, []);

  const reset = useCallback(() => {
    setState(initialState);
  }, []);

  return {
    ...state,
    isIdle: state.status === 'idle',
    isProcessing: state.status === 'processing',
    isCompleted: state.status === 'completed',
    isError: state.status === 'error',
    startProcessing,
    updateProgress,
    complete,
    fail,
    reset,
  };
}
