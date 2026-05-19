'use client';

import type { TaskPriority } from '../schema';

const priorityColors: Record<TaskPriority, string> = {
  high: 'text-[#ff5f56] border-[#ff5f56]/30',
  mid: 'text-[#ffbd2e] border-[#ffbd2e]/30',
  low: 'text-[#27c93f] border-[#27c93f]/30',
};

export function PriorityBadge({ priority }: { priority: TaskPriority }) {
  return (
    <span className={`text-[10px] font-semibold px-1.5 py-0.5 border rounded ${priorityColors[priority]}`}>
      {priority.toUpperCase()}
    </span>
  );
}
