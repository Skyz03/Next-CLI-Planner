import type { Task } from '@/features/tasks/schema';

export type Pace = 'ahead' | 'on-track' | 'behind';

export function computeSprintPace(
  tasksDone: number,
  tasksTotal: number,
  daysCurrent: number,
  daysLength: number
): Pace {
  if (tasksTotal === 0) return 'on-track';
  const expectedProgress = daysCurrent / daysLength;
  const actualProgress = tasksDone / tasksTotal;
  if (actualProgress > expectedProgress + 0.1) return 'ahead';
  if (actualProgress < expectedProgress - 0.1) return 'behind';
  return 'on-track';
}

export function computeAvgFocusPerDay(totalMins: number, days: number): number {
  if (days === 0) return 0;
  return Math.round(totalMins / days);
}

export function computeTaskCompletionRate(tasks: Task[]): number {
  if (tasks.length === 0) return 0;
  const done = tasks.filter((t) => t.status === 'done').length;
  return Math.round((done / tasks.length) * 100);
}
