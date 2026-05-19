'use client';

import { useState, useRef, useCallback, useEffect } from 'react';
import { useCLIStore } from './store';
import { parseCommand } from './CommandParser';
import { useCommandHistory } from './useCommandHistory';
import { useTabCompletion } from './useTabCompletion';
import { dispatchCommand } from './CommandDispatcher';

export function CLIInputBar() {
  const [input, setInput] = useState('');
  const inputRef = useRef<HTMLInputElement>(null);
  const { add: addHistory, navigate: navigateHistory, reset: resetHistory } = useCommandHistory();
  const { complete } = useTabCompletion();
  const appendOutput = useCLIStore((s) => s.appendOutput);
  const clearOutput = useCLIStore((s) => s.clearOutput);
  const isCommandProcessing = useCLIStore((s) => s.isCommandProcessing);
  const setIsCommandProcessing = useCLIStore((s) => s.setIsCommandProcessing);

  // Auto-focus on mount
  useEffect(() => {
    inputRef.current?.focus();
  }, []);

  const handleSubmit = useCallback(async (value: string) => {
    const trimmed = value.trim();
    if (!trimmed) return;

    setInput('');
    addHistory(trimmed);

    // Echo the command
    appendOutput([{ id: '', type: 'command', text: `❯ ${trimmed}` }]);

    const parsed = parseCommand(trimmed);

    // Handle clear locally
    if (parsed.command === 'clear') {
      clearOutput();
      return;
    }

    setIsCommandProcessing(true);
    try {
      const output = await dispatchCommand(parsed);
      // Filter out the clear signal
      const filtered = output.filter((l) => l.text !== '__CLEAR__');
      if (filtered.length < output.length) {
        clearOutput();
      } else if (filtered.length > 0) {
        appendOutput(filtered);
      }
    } catch (err: any) {
      appendOutput([{ id: '', type: 'error', text: err.message || 'Command failed.' }]);
    } finally {
      setIsCommandProcessing(false);
    }
  }, [addHistory, appendOutput, clearOutput, setIsCommandProcessing]);

  const handleKeyDown = useCallback(
    (e: React.KeyboardEvent<HTMLInputElement>) => {
      if (e.key === 'Enter') {
        e.preventDefault();
        handleSubmit(input);
        return;
      }

      if (e.key === 'ArrowUp') {
        e.preventDefault();
        const prev = navigateHistory('up');
        if (prev) setInput(prev);
        return;
      }

      if (e.key === 'ArrowDown') {
        e.preventDefault();
        const next = navigateHistory('down');
        setInput(next);
        return;
      }

      if (e.key === 'Tab') {
        e.preventDefault();
        const completed = complete(input);
        setInput(completed);
        return;
      }

      if (e.key === 'c' && e.ctrlKey) {
        e.preventDefault();
        setInput('');
        resetHistory();
        return;
      }

      if (e.key === 'l' && e.ctrlKey) {
        e.preventDefault();
        clearOutput();
        return;
      }

      if (e.key === 'Escape') {
        setInput('');
        resetHistory();
        return;
      }
    },
    [input, handleSubmit, navigateHistory, complete, resetHistory, clearOutput]
  );

  return (
    <div className="flex items-center border-t border-[#1e2127] bg-[#10131a] px-4 py-3">
      <span className="text-[#4ec9b0] text-sm mr-2 select-none whitespace-nowrap">
        user@devflow ❯
      </span>
      <input
        ref={inputRef}
        type="text"
        value={input}
        onChange={(e) => setInput(e.target.value)}
        onKeyDown={handleKeyDown}
        disabled={isCommandProcessing}
        className="flex-1 bg-transparent text-[#e0e0e0] text-sm outline-none placeholder:text-[#3a3d45] caret-[#4ec9b0] disabled:opacity-50"
        placeholder={isCommandProcessing ? 'processing...' : 'type a command...'}
        spellCheck={false}
        autoComplete="off"
        autoCapitalize="off"
      />
    </div>
  );
}
