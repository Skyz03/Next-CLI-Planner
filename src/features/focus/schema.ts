export interface FocusSession {
  id: string;
  user_id: string;
  task_id: string | null;
  started_at: string;
  ended_at: string | null;
  planned_mins: number | null;
  actual_mins: number | null;
}

export interface FocusStats {
  todayMins: number;
  todaySessions: number;
  streakDays: number;
  avgMinsPerDay: number;
}
