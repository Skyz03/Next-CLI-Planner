'use client';

import { DashboardShell } from '@/core/layout/DashboardShell';
import { useEffect } from 'react';
import { useCLIStore } from '@/features/cli/store';
import { createClient } from '@/core/lib/supabase/client';
import { getActiveSprint } from '@/features/planning/actions';
import { getSprintTasks } from '@/features/tasks/actions';
import { getActiveFocusSession } from '@/features/focus/actions';
import { useAISuggestion } from '@/features/ai/useAISuggestion';

export default function PlatformLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const setSprint = useCLIStore((s) => s.setSprint);
  const setTasks = useCLIStore((s) => s.setTasks);
  const setFocusSession = useCLIStore((s) => s.setFocusSession);
  const appendOutput = useCLIStore((s) => s.appendOutput);

  // Enable AI suggestion polling
  useAISuggestion();

  useEffect(() => {
    async function loadInitialData() {
      try {
        const supabase = createClient();
        const { data: { user } } = await supabase.auth.getUser();
        if (!user) return;

        const sprint = await getActiveSprint(user.id);
        setSprint(sprint);

        if (sprint) {
          const tasks = await getSprintTasks(sprint.id, user.id);
          setTasks(tasks);

          // Set goal from sprint
          if (sprint.goal) {
            useCLIStore.getState().setGoal(sprint.goal);
            useCLIStore.getState().setGoalAchieved(sprint.goal.includes('[ACHIEVED]'));
          }

          // Check for active focus session
          const focusSession = await getActiveFocusSession(user.id);
          setFocusSession(focusSession);

          // Set active task
          const activeTask = tasks.find((t) => t.status === 'active') || null;
          useCLIStore.getState().setActiveTask(activeTask);
        } else {
          appendOutput([
            { id: '', type: 'info', text: 'Welcome to DevFlow.' },
            { id: '', type: 'dim', text: 'No active sprint. Get started with: sprint new <name>' },
          ]);
        }
      } catch (err) {
        // Silently fail — user might not be authenticated yet
      }
    }

    loadInitialData();
  }, [setSprint, setTasks, setFocusSession, appendOutput]);

  return <DashboardShell />;
}
