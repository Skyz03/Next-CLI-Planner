'use client';

import { useRef, useEffect } from 'react';
import { useCLIStore } from './store';
import type { OutputLine } from './types';

const lineStyles: Record<OutputLine['type'], string> = {
  command: 'text-amber-400',
  success: 'text-[#27c93f]',
  error: 'text-[#ff5f56]',
  warn: 'text-[#ffbd2e]',
  info: 'text-[#4ec9b0]',
  ai: 'text-[#b48aff]',
  dim: 'text-[#666]',
  divider: 'text-[#3a3d45]',
};

const linePrefixes: Partial<Record<OutputLine['type'], string>> = {
  success: '✓ ',
  error: '✗ ',
  warn: '⚠ ',
  ai: '◆ ',
};

export function CLIOutputLog() {
  const outputLines = useCLIStore((s) => s.outputLines);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [outputLines]);

  return (
    <div
      ref={scrollRef}
      className="flex-1 overflow-y-auto px-4 py-3 space-y-0.5"
    >
      {outputLines.map((line) => (
        <div key={line.id} className={lineStyles[line.type]}>
          {line.type === 'divider' ? (
            <div className="border-t border-[#1e2127] my-1" />
          ) : (
            <span className="whitespace-pre-wrap break-words text-sm leading-relaxed">
              {linePrefixes[line.type]}
              {line.text}
            </span>
          )}
        </div>
      ))}
    </div>
  );
}
