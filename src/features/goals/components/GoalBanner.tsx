'use client';

import { useCLIStore } from '@/features/cli/store';

export function GoalBanner() {
  const goal = useCLIStore((s) => s.goal);
  const goalAchieved = useCLIStore((s) => s.goalAchieved);

  if (!goal) {
    return (
      <div className="text-[#3a3d45] text-xs py-1">
        ◎ No goal set — use: goal set &lt;name&gt;
      </div>
    );
  }

  return (
    <div className={`text-xs py-1 ${goalAchieved ? 'text-[#27c93f]' : 'text-[#4ec9b0]'}`}>
      ◎ {goal} {goalAchieved ? '✓' : ''}
    </div>
  );
}
