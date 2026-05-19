'use client';

import { useCLIStore } from '@/features/cli/store';
import { GoalBanner } from '@/features/goals/components/GoalBanner';
import { SprintTaskList } from '@/features/tasks/components/SprintTaskList';
import { getDayOfSprint } from '@/core/lib/date';

export function SprintPanel() {
  const sprint = useCLIStore((s) => s.activeSprint);
  const tasks = useCLIStore((s) => s.tasks);

  if (!sprint) {
    return (
      <div className="bg-[#10131a] border border-[#1e2127] rounded-lg p-4 h-full flex flex-col">
        <h2 className="text-sm font-semibold text-[#4ec9b0] mb-2">Sprint</h2>
        <div className="flex-1 flex items-center justify-center">
          <p className="text-[#3a3d45] text-xs">No active sprint. Use: sprint new &lt;name&gt;</p>
        </div>
      </div>
    );
  }

  const dayCurrent = Math.min(getDayOfSprint(sprint.start_date), sprint.days_length);
  const daysLeft = Math.max(sprint.days_length - dayCurrent, 0);
  const tasksDone = tasks.filter((t) => t.status === 'done').length;
  const tasksTotal = tasks.length;
  const progress = tasksTotal > 0 ? Math.round((tasksDone / tasksTotal) * 100) : 0;

  return (
    <div className="bg-[#10131a] border border-[#1e2127] rounded-lg p-4 h-full flex flex-col">
      <div className="flex items-center justify-between mb-1">
        <h2 className="text-sm font-semibold text-[#4ec9b0]">{sprint.name}</h2>
        <span className="text-[10px] text-[#666]">Day {dayCurrent}/{sprint.days_length}</span>
      </div>

      <GoalBanner />

      {/* Progress bar */}
      <div className="mt-2 mb-3">
        <div className="flex items-center justify-between text-[10px] text-[#666] mb-1">
          <span>{tasksDone}/{tasksTotal} tasks</span>
          <span>{daysLeft}d left</span>
        </div>
        <div className="h-1.5 bg-[#1e2127] rounded-full overflow-hidden">
          <div
            className="h-full bg-[#4ec9b0] rounded-full transition-all duration-500"
            style={{ width: `${progress}%` }}
          />
        </div>
      </div>

      <div className="flex-1 overflow-y-auto">
        <SprintTaskList />
      </div>
    </div>
  );
}
