'use server';

import { createClient } from '@/core/lib/supabase/server';
import type { JournalEntry } from './schema';

export async function addJournalEntry(
  sprintId: string,
  userId: string,
  note: string
): Promise<JournalEntry> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from('journal_entries')
    .insert({
      sprint_id: sprintId,
      user_id: userId,
      note,
    })
    .select()
    .single();

  if (error) throw new Error(error.message);
  return data;
}

export async function getSprintJournal(sprintId: string, userId: string): Promise<JournalEntry[]> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from('journal_entries')
    .select('*')
    .eq('sprint_id', sprintId)
    .eq('user_id', userId)
    .order('created_at', { ascending: false });

  if (error) throw new Error(error.message);
  return data || [];
}
