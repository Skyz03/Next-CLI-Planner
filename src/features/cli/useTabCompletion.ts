'use client';

import { useCallback } from 'react';
import { getCompletions } from './commandRegistry';
import { useCLIStore } from './store';

export function useTabCompletion() {
  const tasks = useCLIStore((s) => s.tasks);

  const complete = useCallback(
    (input: string): string => {
      if (!input) return input;

      // Try command completions first
      const commandCompletions = getCompletions(input.trim());
      if (commandCompletions.length === 1) {
        return commandCompletions[0] + ' ';
      }

      // Try task name completions for task subcommands
      const parts = input.trim().split(/\s+/);
      if (parts.length >= 2 && parts[0] === 'task') {
        const lastPart = parts[parts.length - 1];
        if (!lastPart.startsWith('--')) {
          const taskMatch = tasks.find(
            (t) =>
              t.name.toLowerCase().startsWith(lastPart.toLowerCase()) ||
              t.id.startsWith(lastPart)
          );
          if (taskMatch) {
            parts[parts.length - 1] = taskMatch.name;
            return parts.join(' ') + ' ';
          }
        }
      }

      return input;
    },
    [tasks]
  );

  return { complete };
}
