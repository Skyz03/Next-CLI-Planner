'use server';

import { createClient } from '@/core/lib/supabase/server';
import type { Task, VelocityStats } from './schema';

export async function addTask(
  sprintId: string,
  userId: string,
  name: string,
  priority: string = 'mid',
  estimateMins: number | null = null
): Promise<Task> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from('tasks')
    .insert({
      sprint_id: sprintId,
      user_id: userId,
      name,
      status: 'backlog',
      priority,
      estimate_mins: estimateMins,
    })
    .select()
    .single();

  if (error) throw new Error(error.message);
  return data;
}

export async function markTaskDone(taskIdOrName: string, sprintId: string, userId: string): Promise<Task> {
  const supabase = await createClient();
  const task = await findTask(taskIdOrName, sprintId, userId);
  if (!task) throw new Error(`Task not found: ${taskIdOrName}`);

  const { data, error } = await supabase
    .from('tasks')
    .update({ status: 'done', completed_at: new Date().toISOString() })
    .eq('id', task.id)
    .eq('user_id', userId)
    .select()
    .single();

  if (error) throw new Error(error.message);
  return data;
}

export async function markTaskBlocked(
  taskIdOrName: string,
  reason: string,
  sprintId: string,
  userId: string
): Promise<Task> {
  const supabase = await createClient();
  const task = await findTask(taskIdOrName, sprintId, userId);
  if (!task) throw new Error(`Task not found: ${taskIdOrName}`);

  const { data, error } = await supabase
    .from('tasks')
    .update({ status: 'blocked', blocked_reason: reason })
    .eq('id', task.id)
    .eq('user_id', userId)
    .select()
    .single();

  if (error) throw new Error(error.message);
  return data;
}

export async function setActiveTask(taskIdOrName: string, sprintId: string, userId: string): Promise<Task> {
  const supabase = await createClient();
  const task = await findTask(taskIdOrName, sprintId, userId);
  if (!task) throw new Error(`Task not found: ${taskIdOrName}`);

  // Set all other active tasks back to backlog
  await supabase
    .from('tasks')
    .update({ status: 'backlog' })
    .eq('sprint_id', sprintId)
    .eq('user_id', userId)
    .eq('status', 'active');

  const { data, error } = await supabase
    .from('tasks')
    .update({ status: 'active' })
    .eq('id', task.id)
    .eq('user_id', userId)
    .select()
    .single();

  if (error) throw new Error(error.message);
  return data;
}

export async function removeTask(taskIdOrName: string, sprintId: string, userId: string): Promise<void> {
  const supabase = await createClient();
  const task = await findTask(taskIdOrName, sprintId, userId);
  if (!task) throw new Error(`Task not found: ${taskIdOrName}`);

  const { error } = await supabase
    .from('tasks')
    .delete()
    .eq('id', task.id)
    .eq('user_id', userId);

  if (error) throw new Error(error.message);
}

export async function editTask(
  taskId: string,
  userId: string,
  fields: Partial<Pick<Task, 'priority' | 'estimate_mins' | 'name' | 'blocked_reason'>>
): Promise<Task> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from('tasks')
    .update(fields)
    .eq('id', taskId)
    .eq('user_id', userId)
    .select()
    .single();

  if (error) throw new Error(error.message);
  return data;
}

export async function getSprintTasks(sprintId: string, userId: string): Promise<Task[]> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from('tasks')
    .select('*')
    .eq('sprint_id', sprintId)
    .eq('user_id', userId)
    .order('created_at', { ascending: true });

  if (error) throw new Error(error.message);
  return data || [];
}

export async function getSprintVelocity(sprintId: string, userId: string): Promise<VelocityStats> {
  const supabase = await createClient();
  const { data: tasks } = await supabase
    .from('tasks')
    .select('status, completed_at, created_at')
    .eq('sprint_id', sprintId)
    .eq('user_id', userId);

  const doneTasks = (tasks || []).filter((t) => t.status === 'done');
  const totalDone = doneTasks.length;
  const totalBlocked = (tasks || []).filter((t) => t.status === 'blocked').length;

  // Group by day
  const tasksPerDay: number[] = [];
  doneTasks.forEach((t) => {
    if (t.completed_at) {
      const day = new Date(t.completed_at).getDay();
      tasksPerDay[day] = (tasksPerDay[day] || 0) + 1;
    }
  });

  const avgPerDay = totalDone > 0 ? Math.round(totalDone / 7) : 0;

  return { tasksPerDay, totalDone, totalBlocked, avgPerDay };
}

async function findTask(idOrName: string, sprintId: string, userId: string): Promise<Task | null> {
  const supabase = await createClient();

  // Try by ID prefix first
  const { data: byId } = await supabase
    .from('tasks')
    .select('*')
    .eq('sprint_id', sprintId)
    .eq('user_id', userId)
    .ilike('id', `${idOrName}%`)
    .maybeSingle();

  if (byId) return byId;

  // Try by name
  const { data: byName } = await supabase
    .from('tasks')
    .select('*')
    .eq('sprint_id', sprintId)
    .eq('user_id', userId)
    .ilike('name', idOrName)
    .maybeSingle();

  return byName;
}
