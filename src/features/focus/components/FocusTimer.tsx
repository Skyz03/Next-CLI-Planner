'use client';

import { useState, useEffect } from 'react';
import { useCLIStore } from '@/features/cli/store';

export function FocusTimer() {
  const focusSession = useCLIStore((s) => s.focusSession);
  const [elapsed, setElapsed] = useState(0);

  useEffect(() => {
    if (!focusSession?.started_at) {
      setElapsed(0);
      return;
    }

    const start = new Date(focusSession.started_at).getTime();

    const update = () => {
      setElapsed(Math.floor((Date.now() - start) / 1000));
    };

    update();
    const interval = setInterval(update, 1000);
    return () => clearInterval(interval);
  }, [focusSession?.started_at]);

  if (!focusSession) return null;

  const mins = Math.floor(elapsed / 60);
  const secs = elapsed % 60;

  return (
    <span className="text-2xl font-bold text-[#4ec9b0] tabular-nums">
      {String(mins).padStart(2, '0')}:{String(secs).padStart(2, '0')}
    </span>
  );
}
