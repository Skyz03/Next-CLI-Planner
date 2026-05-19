'use client';

import { useRef, useCallback } from 'react';

const STORAGE_KEY = 'devflow:cmdHistory';
const MAX_HISTORY = 50;

export function useCommandHistory() {
  const indexRef = useRef(-1);

  const getHistory = useCallback((): string[] => {
    if (typeof window === 'undefined') return [];
    try {
      return JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]');
    } catch {
      return [];
    }
  }, []);

  const add = useCallback((cmd: string) => {
    if (!cmd.trim()) return;
    const history = getHistory();
    // Don't add duplicates in a row
    if (history[0] === cmd) return;
    const updated = [cmd, ...history].slice(0, MAX_HISTORY);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
    indexRef.current = -1;
  }, [getHistory]);

  const navigate = useCallback((direction: 'up' | 'down'): string => {
    const history = getHistory();
    if (history.length === 0) return '';

    if (direction === 'up') {
      if (indexRef.current < history.length - 1) {
        indexRef.current++;
      }
    } else {
      if (indexRef.current > 0) {
        indexRef.current--;
      } else {
        indexRef.current = -1;
        return '';
      }
    }

    return history[indexRef.current] || '';
  }, [getHistory]);

  const reset = useCallback(() => {
    indexRef.current = -1;
  }, []);

  return { add, navigate, reset };
}
