export interface CommandDef {
  cmd: string;
  syntax: string;
  description: string;
  aliases?: string[];
  example?: string;
}

export const commandRegistry: CommandDef[] = [
  { cmd: 'task add', syntax: 'task add <name> [--priority high|mid|low] [--estimate <mins>]', description: 'Add a task to the active sprint', example: 'task add "write unit tests" --priority high --estimate 90' },
  { cmd: 'task done', syntax: 'task done <name|id>', description: 'Mark a task complete', example: 'task done T-04' },
  { cmd: 'task start', syntax: 'task start <name|id>', description: 'Set a task as in-progress and start focus timer', example: 'task start "write unit tests"' },
  { cmd: 'task block', syntax: 'task block <name|id> --reason <text>', description: 'Mark a task blocked with a reason', example: 'task block T-02 --reason "waiting on API access"' },
  { cmd: 'task list', syntax: 'task list [--filter active|done|blocked]', description: 'List sprint tasks', example: 'task list --filter active' },
  { cmd: 'task edit', syntax: 'task edit <id> --<field> <value>', description: 'Edit a task field', example: 'task edit T-01 --priority high' },
  { cmd: 'task remove', syntax: 'task remove <id>', description: 'Remove a task from the sprint', example: 'task remove T-05' },
  { cmd: 'sprint new', syntax: 'sprint new <name> [--days 7]', description: 'Create a new sprint', example: 'sprint new "auth-refactor" --days 7' },
  { cmd: 'sprint status', syntax: 'sprint status', description: 'Show active sprint progress summary' },
  { cmd: 'sprint close', syntax: 'sprint close', description: 'Close the active sprint and trigger reflect prompt' },
  { cmd: 'sprint log', syntax: 'sprint log', description: 'Show full sprint event log' },
  { cmd: 'focus start', syntax: 'focus start [mins]', description: 'Start a focus session, optionally timed', example: 'focus start 45' },
  { cmd: 'focus stop', syntax: 'focus stop', description: 'End the current focus session' },
  { cmd: 'focus status', syntax: 'focus status', description: "Show today's focus time and streak" },
  { cmd: 'reflect', syntax: 'reflect [--week] [--sprint]', description: 'Generate AI reflection report' },
  { cmd: 'goal set', syntax: 'goal set <name>', description: 'Set the sprint north star goal', example: 'goal set "Ship auth module"' },
  { cmd: 'goal done', syntax: 'goal done', description: 'Mark the sprint goal achieved' },
  { cmd: 'ai next', syntax: 'ai next', description: 'Ask AI for the best next task given current context' },
  { cmd: 'log', syntax: 'log <note>', description: 'Write a quick note to the sprint journal', example: 'log "Decided to use Redis for caching"' },
  { cmd: 'help', syntax: 'help [command]', description: 'Show all commands or detailed help for one' },
  { cmd: 'clear', syntax: 'clear', description: 'Clear the terminal output' },
];

export function findCommand(partial: string): CommandDef | undefined {
  return commandRegistry.find((c) => c.cmd === partial || c.cmd.startsWith(partial + ' '));
}

export function getCompletions(partial: string): string[] {
  if (!partial) return commandRegistry.map((c) => c.cmd);
  return commandRegistry
    .filter((c) => c.cmd.startsWith(partial))
    .map((c) => c.cmd);
}
