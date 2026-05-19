'use server';

import { createClient } from '@/core/lib/supabase/server';
import type { Sprint, SprintStatusInfo } from './schema';
import { computeSprintPace } from '@/core/lib/stats';
import { getDayOfSprint } from '@/core/lib/date';

export async function createSprint(userId: string, name: string, daysLength: number = 7): Promise<Sprint> {
  const supabase = await createClient();

  // Close any existing active sprint
  const { data: activeSprints } = await supabase
    .from('sprints')
    .select('id')
    .eq('user_id', userId)
    .eq('status', 'active');

  if (activeSprints && activeSprints.length > 0) {
    await supabase
      .from('sprints')
      .update({ status: 'closed' })
      .eq('id', activeSprints[0].id);
  }

  const startDate = new Date();
  const endDate = new Date();
  endDate.setDate(endDate.getDate() + daysLength - 1);

  const { data, error } = await supabase
    .from('sprints')
    .insert({
      user_id: userId,
      name,
      status: 'active',
      start_date: startDate.toISOString().split('T')[0],
      end_date: endDate.toISOString().split('T')[0],
      days_length: daysLength,
    })
    .select()
    .single();

  if (error) throw new Error(error.message);
  return data;
}

export async function getActiveSprint(userId: string): Promise<Sprint | null> {
  const supabase = await createClient();
  const { data } = await supabase
    .from('sprints')
    .select('*')
    .eq('user_id', userId)
    .eq('status', 'active')
    .maybeSingle();
  return data;
}

export async function getSprintStatus(sprintId: string, userId: string): Promise<SprintStatusInfo | null> {
  const supabase = await createClient();

  const { data: sprint } = await supabase
    .from('sprints')
    .select('*')
    .eq('id', sprintId)
    .eq('user_id', userId)
    .maybeSingle();

  if (!sprint) return null;

  const { data: tasks } = await supabase
    .from('tasks')
    .select('status')
    .eq('sprint_id', sprintId)
    .eq('user_id', userId);

  const tasksDone = tasks?.filter((t) => t.status === 'done').length || 0;
  const tasksBlocked = tasks?.filter((t) => t.status === 'blocked').length || 0;
  const tasksTotal = tasks?.length || 0;

  const daysCurrent = Math.min(getDayOfSprint(sprint.start_date), sprint.days_length);
  const daysLeft = Math.max(sprint.days_length - daysCurrent, 0);
  const pace = computeSprintPace(tasksDone, tasksTotal, daysCurrent, sprint.days_length);

  return {
    sprint,
    daysCurrent,
    daysLeft,
    tasksDone,
    tasksTotal,
    tasksBlocked,
    pace,
  };
}

export async function closeSprint(sprintId: string, userId: string): Promise<Sprint> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from('sprints')
    .update({ status: 'closed' })
    .eq('id', sprintId)
    .eq('user_id', userId)
    .select()
    .single();

  if (error) throw new Error(error.message);
  return data;
}

export async function updateSprintGoal(sprintId: string, goal: string, userId: string): Promise<void> {
  const supabase = await createClient();
  const { error } = await supabase
    .from('sprints')
    .update({ goal })
    .eq('id', sprintId)
    .eq('user_id', userId);

  if (error) throw new Error(error.message);
}
