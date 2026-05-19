'use client';

import { useEffect, useRef } from 'react';
import { useCLIStore } from '@/features/cli/store';
import { getNextTaskSuggestion } from './actions';
import { buildAIContext } from './AIContextEngine';

export function useAISuggestion() {
  const tasks = useCLIStore((s) => s.tasks);
  const sprint = useCLIStore((s) => s.activeSprint);
  const focusSession = useCLIStore((s) => s.focusSession);
  const goal = useCLIStore((s) => s.goal);
  const setAISuggestion = useCLIStore((s) => s.setAISuggestion);
  const setIsAILoading = useCLIStore((s) => s.setIsAILoading);
  const debounceRef = useRef<NodeJS.Timeout | null>(null);

  useEffect(() => {
    if (!sprint) {
      setAISuggestion(null);
      return;
    }

    if (debounceRef.current) clearTimeout(debounceRef.current);

    debounceRef.current = setTimeout(async () => {
      setIsAILoading(true);
      try {
        const context = buildAIContext({
          sprint,
          tasks,
          focusSession,
          goal,
          recentLogs: [],
          todayFocusMins: 0,
          focusStreak: 0,
        });

        const suggestion = await getNextTaskSuggestion(context);
        setAISuggestion(suggestion);
      } catch {
        setAISuggestion(null);
      } finally {
        setIsAILoading(false);
      }
    }, 2000);

    return () => {
      if (debounceRef.current) clearTimeout(debounceRef.current);
    };
  }, [tasks, sprint, focusSession, goal, setAISuggestion, setIsAILoading]);
}
