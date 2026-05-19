'use client';

import type { VelocityStats } from '@/features/tasks/schema';

export function VelocityChart({ velocity }: { velocity: VelocityStats }) {
  const maxVal = Math.max(...velocity.tasksPerDay, 1);

  return (
    <div className="space-y-1">
      <div className="text-[10px] text-[#666]">Velocity</div>
      <div className="flex items-end gap-1 h-8">
        {Array.from({ length: 7 }, (_, i) => {
          const val = velocity.tasksPerDay[i] || 0;
          const height = Math.max((val / maxVal) * 100, 4);
          return (
            <div
              key={i}
              className="flex-1 bg-[#4ec9b0]/60 rounded-t"
              style={{ height: `${height}%` }}
              title={`Day ${i + 1}: ${val} tasks`}
            />
          );
        })}
      </div>
      <div className="flex gap-1 text-[8px] text-[#3a3d45]">
        {['M', 'T', 'W', 'T', 'F', 'S', 'S'].map((d, i) => (
          <span key={i} className="flex-1 text-center">{d}</span>
        ))}
      </div>
    </div>
  );
}
