import type { Task } from '@/features/tasks/schema';
import type { Sprint } from '@/features/planning/schema';
import type { FocusSession } from '@/features/focus/schema';

export interface AIContext {
  sprintName: string;
  sprintGoal: string | null;
  daysLeft: number;
  tasksDone: Task[];
  tasksRemaining: Task[];
  tasksBlocked: Task[];
  focusTodayMins: number;
  focusStreakDays: number;
  recentLogs: string[];
}

export function buildAIContext(params: {
  sprint: Sprint | null;
  tasks: Task[];
  focusSession: FocusSession | null;
  goal: string | null;
  recentLogs: string[];
  todayFocusMins: number;
  focusStreak: number;
}): AIContext {
  const { sprint, tasks, goal, recentLogs, todayFocusMins, focusStreak } = params;

  const tasksDone = tasks.filter((t) => t.status === 'done');
  const tasksRemaining = tasks.filter((t) => t.status === 'active' || t.status === 'backlog');
  const tasksBlocked = tasks.filter((t) => t.status === 'blocked');

  const daysLeft = sprint
    ? Math.max(
        sprint.days_length -
          Math.floor(
            (Date.now() - new Date(sprint.start_date).getTime()) /
              (1000 * 60 * 60 * 24)
          ),
        0
      )
    : 0;

  return {
    sprintName: sprint?.name || 'No sprint',
    sprintGoal: goal,
    daysLeft,
    tasksDone,
    tasksRemaining,
    tasksBlocked,
    focusTodayMins: todayFocusMins,
    focusStreakDays: focusStreak,
    recentLogs,
  };
}
