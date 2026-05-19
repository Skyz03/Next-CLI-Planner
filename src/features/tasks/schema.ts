export type TaskStatus = 'backlog' | 'active' | 'done' | 'blocked';
export type TaskPriority = 'high' | 'mid' | 'low';

export interface Task {
  id: string;
  sprint_id: string;
  user_id: string;
  name: string;
  status: TaskStatus;
  priority: TaskPriority;
  estimate_mins: number | null;
  actual_mins: number | null;
  blocked_reason: string | null;
  created_at: string;
  completed_at: string | null;
}

export interface VelocityStats {
  tasksPerDay: number[];
  totalDone: number;
  totalBlocked: number;
  avgPerDay: number;
}
