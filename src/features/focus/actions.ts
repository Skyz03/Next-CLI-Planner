'use server';

import { createClient } from '@/core/lib/supabase/server';
import type { FocusSession, FocusStats } from './schema';

export async function startFocusSession(
  userId: string,
  taskId: string | null = null,
  durationMins: number | null = null
): Promise<FocusSession> {
  const supabase = await createClient();

  // Check for existing active session
  const { data: active } = await supabase
    .from('focus_sessions')
    .select('*')
    .eq('user_id', userId)
    .is('ended_at', null)
    .maybeSingle();

  if (active) throw new Error('A focus session is already active. Run `focus stop` first.');

  const { data, error } = await supabase
    .from('focus_sessions')
    .insert({
      user_id: userId,
      task_id: taskId,
      started_at: new Date().toISOString(),
      planned_mins: durationMins,
    })
    .select()
    .single();

  if (error) throw new Error(error.message);
  return data;
}

export async function stopFocusSession(userId: string): Promise<FocusSession> {
  const supabase = await createClient();

  const { data: active } = await supabase
    .from('focus_sessions')
    .select('*')
    .eq('user_id', userId)
    .is('ended_at', null)
    .maybeSingle();

  if (!active) throw new Error('No active focus session.');

  const endedAt = new Date();
  const startedAt = new Date(active.started_at);
  const actualMins = Math.round((endedAt.getTime() - startedAt.getTime()) / 60000);

  const { data, error } = await supabase
    .from('focus_sessions')
    .update({
      ended_at: endedAt.toISOString(),
      actual_mins: actualMins,
    })
    .eq('id', active.id)
    .eq('user_id', userId)
    .select()
    .single();

  if (error) throw new Error(error.message);

  // Update task actual_mins if linked
  if (data.task_id) {
    const { data: taskSessions } = await supabase
      .from('focus_sessions')
      .select('actual_mins')
      .eq('task_id', data.task_id)
      .not('actual_mins', 'is', null);

    const totalMins = (taskSessions || []).reduce((sum, s) => sum + (s.actual_mins || 0), 0);
    await supabase
      .from('tasks')
      .update({ actual_mins: totalMins })
      .eq('id', data.task_id);
  }

  return data;
}

export async function getTodayFocusStats(userId: string): Promise<FocusStats> {
  const supabase = await createClient();
  const today = new Date().toISOString().split('T')[0];

  const { data: sessions } = await supabase
    .from('focus_sessions')
    .select('*')
    .eq('user_id', userId)
    .gte('started_at', `${today}T00:00:00`)
    .lte('started_at', `${today}T23:59:59`);

  const completedSessions = (sessions || []).filter((s) => s.ended_at);
  const todayMins = completedSessions.reduce((sum, s) => sum + (s.actual_mins || 0), 0);
  const todaySessions = completedSessions.length;

  // Calculate streak
  const streakDays = await getFocusStreak(userId);

  // Average focus per day (last 7 days)
  const sevenDaysAgo = new Date();
  sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);
  const { data: weekSessions } = await supabase
    .from('focus_sessions')
    .select('actual_mins')
    .eq('user_id', userId)
    .gte('started_at', sevenDaysAgo.toISOString())
    .not('actual_mins', 'is', null);

  const weekMins = (weekSessions || []).reduce((sum, s) => sum + (s.actual_mins || 0), 0);
  const avgMinsPerDay = Math.round(weekMins / 7);

  return { todayMins, todaySessions, streakDays, avgMinsPerDay };
}

async function getFocusStreak(userId: string): Promise<number> {
  const supabase = await createClient();
  let streak = 0;
  const date = new Date();

  for (let i = 0; i < 30; i++) {
    const dayStr = date.toISOString().split('T')[0];
    const { data } = await supabase
      .from('focus_sessions')
      .select('id')
      .eq('user_id', userId)
      .gte('started_at', `${dayStr}T00:00:00`)
      .lte('started_at', `${dayStr}T23:59:59`)
      .not('actual_mins', 'is', null)
      .limit(1);

    if (data && data.length > 0) {
      streak++;
    } else if (i > 0) {
      break;
    }
    date.setDate(date.getDate() - 1);
  }

  return streak;
}

export async function getActiveFocusSession(userId: string): Promise<FocusSession | null> {
  const supabase = await createClient();
  const { data } = await supabase
    .from('focus_sessions')
    .select('*')
    .eq('user_id', userId)
    .is('ended_at', null)
    .maybeSingle();
  return data;
}
