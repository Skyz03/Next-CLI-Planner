import { create } from 'zustand';
import type { OutputLine } from './types';
import type { Task } from '@/features/tasks/schema';
import type { Sprint } from '@/features/planning/schema';
import type { FocusSession } from '@/features/focus/schema';

interface CLIStoreState {
  outputLines: OutputLine[];
  activeSprint: Sprint | null;
  tasks: Task[];
  activeTask: Task | null;
  focusSession: FocusSession | null;
  goal: string | null;
  goalAchieved: boolean;
  aiSuggestion: string | null;
  isAILoading: boolean;
  isCommandProcessing: boolean;

  appendOutput: (lines: OutputLine[]) => void;
  clearOutput: () => void;
  setSprint: (sprint: Sprint | null) => void;
  setTasks: (tasks: Task[]) => void;
  setActiveTask: (task: Task | null) => void;
  setFocusSession: (session: FocusSession | null) => void;
  setGoal: (goal: string | null) => void;
  setGoalAchieved: (achieved: boolean) => void;
  setAISuggestion: (text: string | null) => void;
  setIsAILoading: (loading: boolean) => void;
  setIsCommandProcessing: (processing: boolean) => void;
}

let lineId = 0;
function nextId() {
  return `line-${++lineId}`;
}

export const useCLIStore = create<CLIStoreState>((set) => ({
  outputLines: [],
  activeSprint: null,
  tasks: [],
  activeTask: null,
  focusSession: null,
  goal: null,
  goalAchieved: false,
  aiSuggestion: null,
  isAILoading: false,
  isCommandProcessing: false,

  appendOutput: (lines) =>
    set((state) => ({
      outputLines: [
        ...state.outputLines,
        ...lines.map((l) => ({ ...l, id: l.id || nextId() })),
      ],
    })),

  clearOutput: () => set({ outputLines: [] }),

  setSprint: (sprint) => set({ activeSprint: sprint }),

  setTasks: (tasks) => set({ tasks }),

  setActiveTask: (task) => set({ activeTask: task }),

  setFocusSession: (session) => set({ focusSession: session }),

  setGoal: (goal) => set({ goal }),

  setGoalAchieved: (achieved) => set({ goalAchieved: achieved }),

  setAISuggestion: (text) => set({ aiSuggestion: text }),

  setIsAILoading: (loading) => set({ isAILoading: loading }),

  setIsCommandProcessing: (processing) => set({ isCommandProcessing: processing }),
}));
