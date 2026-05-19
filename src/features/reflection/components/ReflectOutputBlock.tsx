'use client';

import type { ReflectionReport } from '../schema';
import { formatDuration } from '@/core/lib/date';
import { VelocityChart } from './VelocityChart';

export function ReflectOutputBlock({ report }: { report: ReflectionReport }) {
  return (
    <div className="space-y-2 py-2">
      {/* Stats grid */}
      <div className="grid grid-cols-3 gap-3 text-xs">
        <div className="bg-[#10131a] border border-[#1e2127] rounded p-2">
          <div className="text-[#27c93f] font-bold">{report.tasks_done}</div>
          <div className="text-[#666]">Done</div>
        </div>
        <div className="bg-[#10131a] border border-[#1e2127] rounded p-2">
          <div className="text-[#ff5f56] font-bold">{report.tasks_missed}</div>
          <div className="text-[#666]">Missed</div>
        </div>
        <div className="bg-[#10131a] border border-[#1e2127] rounded p-2">
          <div className="text-[#4ec9b0] font-bold">{formatDuration(report.total_focus_mins)}</div>
          <div className="text-[#666]">Focus</div>
        </div>
      </div>

      {/* AI narrative */}
      {report.ai_narrative && (
        <div className="text-[#b48aff] text-sm leading-relaxed">
          ◆ {report.ai_narrative}
        </div>
      )}

      {/* AI recommendation */}
      {report.ai_recommendation && (
        <div className="text-[#4ec9b0] text-sm leading-relaxed">
          → {report.ai_recommendation}
        </div>
      )}

      {/* Velocity chart */}
      <VelocityChart velocity={report.velocity} />
    </div>
  );
}
