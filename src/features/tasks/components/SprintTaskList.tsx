'use client';

import { useCLIStore } from '@/features/cli/store';
import { PriorityBadge } from './PriorityBadge';

const statusIcons: Record<string, string> = {
  active: '●',
  done: '✓',
  blocked: '⊘',
  backlog: '○',
};

const statusColors: Record<string, string> = {
  active: 'text-[#4ec9b0]',
  done: 'text-[#27c93f]',
  blocked: 'text-[#ff5f56]',
  backlog: 'text-[#3a3d45]',
};

export function SprintTaskList() {
  const tasks = useCLIStore((s) => s.tasks);

  const sorted = [...tasks].sort((a, b) => {
    const order: Record<string, number> = { active: 0, backlog: 1, blocked: 2, done: 3 };
    return (order[a.status] || 0) - (order[b.status] || 0);
  });

  if (tasks.length === 0) {
    return <div className="text-[#3a3d45] text-xs py-2">No tasks yet. Use: task add &lt;name&gt;</div>;
  }

  return (
    <div className="space-y-1.5">
      {sorted.map((task) => (
        <div key={task.id} className="flex items-center gap-2 text-xs">
          <span className={`${statusColors[task.status]} w-3 text-center`}>
            {statusIcons[task.status]}
          </span>
          <span className={`flex-1 truncate ${task.status === 'done' ? 'line-through text-[#666]' : 'text-[#e0e0e0]'}`}>
            {task.name}
          </span>
          <PriorityBadge priority={task.priority} />
        </div>
      ))}
    </div>
  );
}
