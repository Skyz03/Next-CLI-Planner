'use client';

import { useCLIStore } from '@/features/cli/store';
import { getDayOfSprint } from '@/core/lib/date';

export function WeekMap() {
  const sprint = useCLIStore((s) => s.activeSprint);
  const tasks = useCLIStore((s) => s.tasks);

  if (!sprint) {
    return (
      <div className="bg-[#10131a] border border-[#1e2127] rounded-lg p-4">
        <h3 className="text-xs font-semibold text-[#4ec9b0] mb-2">Week Map</h3>
        <div className="text-[#3a3d45] text-xs">No sprint data</div>
      </div>
    );
  }

  const currentDay = Math.min(getDayOfSprint(sprint.start_date), sprint.days_length);
  const days = Array.from({ length: sprint.days_length }, (_, i) => i + 1);

  // Group tasks by completion day
  const tasksByDay: Record<number, number> = {};
  tasks.forEach((t) => {
    if (t.status === 'done' && t.completed_at) {
      const day = getDayOfSprint(sprint.start_date);
      // Approximate: use created_at ordering
      const completedDay = Math.min(
        Math.ceil(
          (new Date(t.completed_at).getTime() - new Date(sprint.start_date).getTime()) /
            (1000 * 60 * 60 * 24)
        ) + 1,
        sprint.days_length
      );
      tasksByDay[completedDay] = (tasksByDay[completedDay] || 0) + 1;
    }
  });

  return (
    <div className="bg-[#10131a] border border-[#1e2127] rounded-lg p-4">
      <h3 className="text-xs font-semibold text-[#4ec9b0] mb-2">Week Map</h3>
      <div className="grid grid-cols-7 gap-1.5">
        {days.map((day) => {
          const count = tasksByDay[day] || 0;
          const isCurrent = day === currentDay;
          const isFuture = day > currentDay;

          let bg = 'bg-[#1e2127]';
          if (isFuture) bg = 'bg-[#0d0f12]';
          else if (count >= 3) bg = 'bg-[#27c93f]/60';
          else if (count >= 2) bg = 'bg-[#27c93f]/40';
          else if (count >= 1) bg = 'bg-[#ffbd2e]/40';
          else if (count === 0 && !isFuture) bg = 'bg-[#1e2127]';

          return (
            <div
              key={day}
              className={`aspect-square rounded-sm flex items-center justify-center text-[10px] ${bg} ${
                isCurrent ? 'ring-1 ring-[#4ec9b0]' : ''
              } ${isFuture ? 'text-[#3a3d45]' : 'text-[#666]'}`}
              title={`Day ${day}: ${count} tasks`}
            >
              {day}
            </div>
          );
        })}
      </div>
    </div>
  );
}
