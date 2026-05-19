'use client';

import { SprintPanel } from '@/features/planning/components/SprintPanel';
import { FocusPanel } from '@/features/focus/components/FocusPanel';
import { WeekMap } from '@/features/planning/components/WeekMap';
import { AISuggestionBar } from '@/features/ai/AISuggestionBar';
import { CLIInputBar } from '@/features/cli/CLIInputBar';
import { CLIOutputLog } from '@/features/cli/CLIOutputLog';

export function DashboardShell() {
  return (
    <div className="h-screen flex flex-col bg-[#0d0f12]">
      {/* Top: Panel grid */}
      <div className="flex-1 min-h-0 grid grid-cols-1 md:grid-cols-[1fr_1fr] gap-3 p-3 overflow-hidden">
        {/* Left: Sprint panel (tall) */}
        <div className="row-span-1 md:row-span-2 min-h-0 overflow-hidden">
          <SprintPanel />
        </div>

        {/* Top right: Focus panel */}
        <div className="min-h-0 overflow-hidden">
          <FocusPanel />
        </div>

        {/* Bottom right: Week map */}
        <div className="min-h-0 overflow-hidden hidden md:block">
          <WeekMap />
        </div>
      </div>

      {/* Middle: AI suggestion bar */}
      <AISuggestionBar />

      {/* Bottom: CLI */}
      <div className="h-[200px] md:h-[240px] flex flex-col border-t border-[#1e2127] bg-[#0d0f12]">
        <CLIOutputLog />
        <CLIInputBar />
      </div>
    </div>
  );
}
