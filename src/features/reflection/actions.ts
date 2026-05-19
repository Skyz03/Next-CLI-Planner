'use server';

import { createClient } from '@/core/lib/supabase/server';
import { getSprintTasks, getSprintVelocity } from '@/features/tasks/actions';
import { generateReflectionNarrative } from '@/features/ai/actions';
import type { ReflectionReport } from './schema';

export async function generateWeeklyReflection(
  sprintId: string,
  userId: string
): Promise<ReflectionReport> {
  const supabase = await createClient();

  const tasks = await getSprintTasks(sprintId, userId);
  const velocity = await getSprintVelocity(sprintId, userId);

  const tasksDone = tasks.filter((t) => t.status === 'done').length;
  const tasksMissed = tasks.filter((t) => t.status !== 'done').length;

  // Calculate total focus time
  const { data: sessions } = await supabase
    .from('focus_sessions')
    .select('actual_mins')
    .eq('user_id', userId)
    .not('actual_mins', 'is', null);

  const totalFocusMins = (sessions || []).reduce((sum, s) => sum + (s.actual_mins || 0), 0);
  const avgFocusMinsPerDay = Math.round(totalFocusMins / 7);

  // Get sprint name
  const { data: sprint } = await supabase
    .from('sprints')
    .select('name')
    .eq('id', sprintId)
    .maybeSingle();

  const { narrative, recommendation } = await generateReflectionNarrative({
    sprintName: sprint?.name || 'Sprint',
    tasksDone,
    tasksMissed,
    totalFocusMins,
    avgFocusMinsPerDay,
    streakAtClose: 0,
  });

  // Save reflection
  const { data, error } = await supabase
    .from('reflections')
    .insert({
      sprint_id: sprintId,
      user_id: userId,
      tasks_done: tasksDone,
      tasks_missed: tasksMissed,
      total_focus_mins: totalFocusMins,
      ai_narrative: narrative,
      ai_recommendation: recommendation,
    })
    .select()
    .single();

  if (error) throw new Error(error.message);

  return {
    sprint_id: sprintId,
    tasks_done: tasksDone,
    tasks_missed: tasksMissed,
    total_focus_mins: totalFocusMins,
    ai_narrative: narrative,
    ai_recommendation: recommendation,
    generated_at: data.generated_at,
    velocity,
  };
}

export async function getPastReflections(userId: string): Promise<ReflectionReport[]> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from('reflections')
    .select('*')
    .eq('user_id', userId)
    .order('generated_at', { ascending: false });

  if (error) throw new Error(error.message);

  return (data || []).map((r) => ({
    sprint_id: r.sprint_id,
    tasks_done: r.tasks_done,
    tasks_missed: r.tasks_missed,
    total_focus_mins: r.total_focus_mins,
    ai_narrative: r.ai_narrative,
    ai_recommendation: r.ai_recommendation,
    generated_at: r.generated_at,
    velocity: { tasksPerDay: [], totalDone: r.tasks_done, totalBlocked: 0, avgPerDay: 0 },
  }));
}
