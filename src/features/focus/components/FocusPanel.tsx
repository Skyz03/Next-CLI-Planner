'use client';

import { useCLIStore } from '@/features/cli/store';
import { FocusTimer } from './FocusTimer';
import { formatDuration } from '@/core/lib/date';

export function FocusPanel() {
  const focusSession = useCLIStore((s) => s.focusSession);
  const activeTask = useCLIStore((s) => s.activeTask);

  // We'll compute stats from the store or show defaults
  const todayMins = 0; // Will be populated from server data
  const streakDays = 0;
  const dailyTarget = 240; // 4 hours

  const progressPercent = Math.min(Math.round((todayMins / dailyTarget) * 100), 100);

  return (
    <div className="bg-[#10131a] border border-[#1e2127] rounded-lg p-4 h-full flex flex-col">
      <h2 className="text-sm font-semibold text-[#4ec9b0] mb-3">Focus</h2>

      {focusSession ? (
        <div className="flex-1 flex flex-col items-center justify-center gap-2">
          <FocusTimer />
          {activeTask && (
            <p className="text-xs text-[#666] truncate max-w-full">
              Working on: {activeTask.name}
            </p>
          )}
          {focusSession.planned_mins && (
            <p className="text-[10px] text-[#3a3d45]">
              Target: {formatDuration(focusSession.planned_mins)}
            </p>
          )}
        </div>
      ) : (
        <div className="flex-1 flex flex-col items-center justify-center gap-2">
          <span className="text-2xl font-bold text-[#3a3d45] tabular-nums">00:00</span>
          <p className="text-xs text-[#3a3d45]">Use: focus start [mins]</p>
        </div>
      )}

      {/* Daily progress */}
      <div className="mt-3 pt-3 border-t border-[#1e2127]">
        <div className="flex items-center justify-between text-[10px] text-[#666] mb-1">
          <span>Today: {formatDuration(todayMins)}</span>
          <span>Streak: {streakDays}d</span>
        </div>
        <div className="h-1 bg-[#1e2127] rounded-full overflow-hidden">
          <div
            className="h-full bg-[#4ec9b0] rounded-full transition-all duration-500"
            style={{ width: `${progressPercent}%` }}
          />
        </div>
        <p className="text-[10px] text-[#3a3d45] mt-1">
          {formatDuration(dailyTarget - todayMins)} to daily target
        </p>
      </div>
    </div>
  );
}
