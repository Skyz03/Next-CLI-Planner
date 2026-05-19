'use server';

import { createClient } from '@/core/lib/supabase/server';

export async function setSprintGoal(sprintId: string, goal: string, userId: string): Promise<void> {
  const supabase = await createClient();
  const { error } = await supabase
    .from('sprints')
    .update({ goal })
    .eq('id', sprintId)
    .eq('user_id', userId);

  if (error) throw new Error(error.message);
}

export async function markGoalDone(sprintId: string, userId: string): Promise<void> {
  // We store goal achievement as appending " [ACHIEVED]" to the goal text
  const supabase = await createClient();
  const { data: sprint } = await supabase
    .from('sprints')
    .select('goal')
    .eq('id', sprintId)
    .eq('user_id', userId)
    .maybeSingle();

  if (!sprint?.goal) throw new Error('No goal set for this sprint.');

  const { error } = await supabase
    .from('sprints')
    .update({ goal: `${sprint.goal} [ACHIEVED]` })
    .eq('id', sprintId)
    .eq('user_id', userId);

  if (error) throw new Error(error.message);
}

export async function getSprintGoal(sprintId: string, userId: string): Promise<string | null> {
  const supabase = await createClient();
  const { data } = await supabase
    .from('sprints')
    .select('goal')
    .eq('id', sprintId)
    .eq('user_id', userId)
    .maybeSingle();

  return data?.goal || null;
}
