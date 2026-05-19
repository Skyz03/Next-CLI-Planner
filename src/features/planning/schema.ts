export type SprintStatus = 'active' | 'closed';
export type Pace = 'ahead' | 'on-track' | 'behind';

export interface Sprint {
  id: string;
  user_id: string;
  name: string;
  goal: string | null;
  status: SprintStatus;
  start_date: string;
  end_date: string;
  days_length: number;
  created_at: string;
}

export interface SprintStatusInfo {
  sprint: Sprint;
  daysCurrent: number;
  daysLeft: number;
  tasksDone: number;
  tasksTotal: number;
  tasksBlocked: number;
  pace: Pace;
}

export interface SprintEvent {
  id: string;
  sprint_id: string;
  event_type: string;
  description: string;
  created_at: string;
}
