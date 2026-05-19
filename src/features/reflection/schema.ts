import type { VelocityStats } from '@/features/tasks/schema';

export interface ReflectionReport {
  sprint_id: string;
  tasks_done: number;
  tasks_missed: number;
  total_focus_mins: number;
  ai_narrative: string;
  ai_recommendation: string;
  generated_at: string;
  velocity: VelocityStats;
}
