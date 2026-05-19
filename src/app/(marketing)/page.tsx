'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';

const demoCommands = [
  { cmd: 'sprint new "auth-refactor" --days 7', delay: 0 },
  { cmd: 'goal set "Ship auth module"', delay: 2000 },
  { cmd: 'task add "write unit tests" --priority high --estimate 90', delay: 4000 },
  { cmd: 'task add "setup CI pipeline" --priority mid', delay: 6000 },
  { cmd: 'focus start 45', delay: 8000 },
];

export default function LandingPage() {
  const [visibleLines, setVisibleLines] = useState<number>(0);
  const [currentCmd, setCurrentCmd] = useState(0);

  useEffect(() => {
    if (currentCmd >= demoCommands.length) {
      const timer = setTimeout(() => {
        setVisibleLines(0);
        setCurrentCmd(0);
      }, 3000);
      return () => clearTimeout(timer);
    }

    const timer = setTimeout(() => {
      setVisibleLines((v) => v + 1);
      setCurrentCmd((c) => c + 1);
    }, 2000);

    return () => clearTimeout(timer);
  }, [currentCmd]);

  return (
    <div className="min-h-screen bg-[#0d0f12] flex flex-col items-center justify-center p-4">
      <div className="max-w-2xl w-full text-center">
        {/* Title */}
        <h1 className="text-5xl font-bold text-[#4ec9b0] tracking-tight mb-3">
          DevFlow
        </h1>
        <p className="text-lg text-[#666] mb-12">
          Ship your week. One command at a time.
        </p>

        {/* Terminal demo */}
        <div className="bg-[#10131a] border border-[#1e2127] rounded-lg overflow-hidden text-left mb-12">
          {/* Terminal header */}
          <div className="flex items-center gap-2 px-4 py-2 border-b border-[#1e2127]">
            <div className="w-3 h-3 rounded-full bg-[#ff5f56]" />
            <div className="w-3 h-3 rounded-full bg-[#ffbd2e]" />
            <div className="w-3 h-3 rounded-full bg-[#27c93f]" />
            <span className="text-[10px] text-[#3a3d45] ml-2">devflow</span>
          </div>

          <div className="p-4 space-y-1.5 min-h-[200px]">
            {demoCommands.slice(0, visibleLines).map((demo, i) => (
              <div key={i}>
                <p className="text-amber-400 text-sm">
                  <span className="text-[#4ec9b0]">❯</span> {demo.cmd}
                </p>
                <p className="text-[#27c93f] text-sm ml-4">✓ Done</p>
              </div>
            ))}
            {visibleLines < demoCommands.length && (
              <p className="text-sm text-[#e0e0e0]">
                <span className="text-[#4ec9b0]">❯</span>{' '}
                <span className="cursor-blink">▋</span>
              </p>
            )}
          </div>
        </div>

        {/* CTA */}
        <Link
          href="/login"
          className="inline-block bg-[#4ec9b0] hover:bg-[#3db99e] text-[#0d0f12] text-sm font-semibold py-3 px-8 rounded-md transition-colors"
        >
          Start shipping
        </Link>

        <p className="text-[10px] text-[#3a3d45] mt-6">
          CLI-first developer productivity. Zero clicks. All commands.
        </p>
      </div>
    </div>
  );
}
