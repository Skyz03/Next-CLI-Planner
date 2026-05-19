'use server';

import type { ParsedCommand, OutputLine } from './types';
import { commandRegistry } from './commandRegistry';
import { createClient } from '@/core/lib/supabase/server';
import { createSprint, getActiveSprint, getSprintStatus, closeSprint } from '@/features/planning/actions';
import { addTask, markTaskDone, markTaskBlocked, setActiveTask, removeTask, editTask, getSprintTasks, getSprintVelocity } from '@/features/tasks/actions';
import { startFocusSession, stopFocusSession, getTodayFocusStats, getActiveFocusSession } from '@/features/focus/actions';
import { addJournalEntry, getSprintJournal } from '@/features/journal/actions';
import { setSprintGoal, markGoalDone, getSprintGoal } from '@/features/goals/actions';
import { getNextTaskSuggestion } from '@/features/ai/actions';
import { buildAIContext } from '@/features/ai/AIContextEngine';
import { generateWeeklyReflection } from '@/features/reflection/actions';
import { formatDuration } from '@/core/lib/date';

function line(type: OutputLine['type'], text: string): OutputLine {
  return { id: '', type, text };
}

function getShortId(id: string): string {
  return id.slice(0, 4).toUpperCase();
}

async function getUserId(): Promise<string> {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) throw new Error('Not authenticated');
  return user.id;
}

export async function dispatchCommand(parsed: ParsedCommand): Promise<OutputLine[]> {
  const { command, subcommand, args, flags } = parsed;

  try {
    switch (command) {
      case 'task':
        return await handleTask(subcommand, args, flags);
      case 'sprint':
        return await handleSprint(subcommand, args, flags);
      case 'focus':
        return await handleFocus(subcommand, args, flags);
      case 'reflect':
        return await handleReflect(flags);
      case 'goal':
        return await handleGoal(subcommand, args, flags);
      case 'ai':
        return await handleAI(subcommand);
      case 'log':
        return await handleLog(args);
      case 'help':
        return handleHelp(args);
      case 'clear':
        return [line('info', '__CLEAR__')];
      default:
        return [line('error', `Unknown command: ${command}. Type 'help' for available commands.`)];
    }
  } catch (err: any) {
    return [line('error', err.message || 'An unexpected error occurred.')];
  }
}

async function handleTask(sub: string | null, args: string[], flags: Record<string, string | boolean>): Promise<OutputLine[]> {
  const userId = await getUserId();
  const sprint = await getActiveSprint(userId);

  if (!sprint) {
    return [line('warn', 'No active sprint. Create one with: sprint new <name>')];
  }

  switch (sub) {
    case 'add': {
      const name = args[0];
      if (!name) return [line('error', 'Usage: task add <name> [--priority high|mid|low] [--estimate <mins>]')];
      const priority = (flags.priority as string) || 'mid';
      const estimate = flags.estimate ? parseInt(flags.estimate as string) : null;
      const task = await addTask(sprint.id, userId, name, priority, estimate);
      return [
        line('success', `Task added: ${name}`),
        line('dim', `  ID: T-${getShortId(task.id)} | Priority: ${priority}${estimate ? ` | Estimate: ${formatDuration(estimate)}` : ''}`),
      ];
    }

    case 'done': {
      const idOrName = args[0];
      if (!idOrName) return [line('error', 'Usage: task done <name|id>')];
      const task = await markTaskDone(idOrName, sprint.id, userId);
      return [line('success', `Done: ${task.name}`)];
    }

    case 'start': {
      const idOrName = args[0];
      if (!idOrName) return [line('error', 'Usage: task start <name|id>')];
      const task = await setActiveTask(idOrName, sprint.id, userId);
      return [
        line('success', `Started: ${task.name}`),
        line('dim', 'Run `focus start` to begin a focus session.'),
      ];
    }

    case 'block': {
      const idOrName = args[0];
      const reason = flags.reason as string;
      if (!idOrName) return [line('error', 'Usage: task block <name|id> --reason <text>')];
      const task = await markTaskBlocked(idOrName, reason || 'No reason given', sprint.id, userId);
      return [line('warn', `Blocked: ${task.name} — ${task.blocked_reason}`)];
    }

    case 'list': {
      const tasks = await getSprintTasks(sprint.id, userId);
      if (tasks.length === 0) return [line('info', 'No tasks in this sprint. Add one with: task add <name>')];

      const filter = flags.filter as string;
      let filtered = tasks;
      if (filter) {
        filtered = tasks.filter((t) => t.status === filter);
      }

      const sorted = [...filtered].sort((a, b) => {
        const order: Record<string, number> = { active: 0, backlog: 1, blocked: 2, done: 3 };
        return (order[a.status] || 0) - (order[b.status] || 0);
      });

      const lines: OutputLine[] = [line('info', `Tasks in ${sprint.name} (${filtered.length}/${tasks.length})`)];
      sorted.forEach((t) => {
        const icon = t.status === 'done' ? '✓' : t.status === 'blocked' ? '⊘' : t.status === 'active' ? '●' : '○';
        const priorityBadge = t.priority === 'high' ? '[H]' : t.priority === 'low' ? '[L]' : '[M]';
        lines.push(line('dim', `  ${icon} T-${getShortId(t.id)} ${priorityBadge} ${t.name}${t.status === 'blocked' ? ` — ${t.blocked_reason}` : ''}`));
      });
      return lines;
    }

    case 'edit': {
      const id = args[0];
      if (!id) return [line('error', 'Usage: task edit <id> --<field> <value>')];
      const fields: any = {};
      if (flags.priority) fields.priority = flags.priority;
      if (flags.estimate) fields.estimate_mins = parseInt(flags.estimate as string);
      if (flags.name) fields.name = flags.name;
      const task = await editTask(id, userId, fields);
      return [line('success', `Updated: ${task.name}`)];
    }

    case 'remove': {
      const idOrName = args[0];
      if (!idOrName) return [line('error', 'Usage: task remove <id>')];
      await removeTask(idOrName, sprint.id, userId);
      return [line('success', `Removed: ${idOrName}`)];
    }

    default:
      return [line('error', `Unknown task subcommand: ${sub}. Type 'help task' for options.`)];
  }
}

async function handleSprint(sub: string | null, args: string[], flags: Record<string, string | boolean>): Promise<OutputLine[]> {
  const userId = await getUserId();

  switch (sub) {
    case 'new': {
      const name = args[0];
      if (!name) return [line('error', 'Usage: sprint new <name> [--days 7]')];
      const days = flags.days ? parseInt(flags.days as string) : 7;
      const sprint = await createSprint(userId, name, days);
      return [
        line('success', `Sprint created: ${name}`),
        line('dim', `  ${days} days | ${sprint.start_date} → ${sprint.end_date}`),
        line('dim', 'Set a goal with: goal set <name>'),
        line('dim', 'Add tasks with: task add <name>'),
      ];
    }

    case 'status': {
      const sprint = await getActiveSprint(userId);
      if (!sprint) return [line('warn', 'No active sprint. Create one with: sprint new <name>')];

      const status = await getSprintStatus(sprint.id, userId);
      if (!status) return [line('error', 'Could not load sprint status.')];

      const paceEmoji = status.pace === 'ahead' ? '▲' : status.pace === 'behind' ? '▼' : '▶';
      const progressBar = buildProgressBar(status.daysCurrent, status.daysLeft + status.daysCurrent);

      return [
        line('info', `Sprint: ${sprint.name}`),
        line('dim', `  Day ${status.daysCurrent} of ${sprint.days_length} ${progressBar}`),
        line('dim', `  Tasks: ${status.tasksDone}/${status.tasksTotal} done | ${status.tasksBlocked} blocked | Pace: ${paceEmoji} ${status.pace}`),
        ...(sprint.goal ? [line('dim', `  Goal: ${sprint.goal}`)] : []),
      ];
    }

    case 'close': {
      const sprint = await getActiveSprint(userId);
      if (!sprint) return [line('warn', 'No active sprint to close.')];
      await closeSprint(sprint.id, userId);
      return [
        line('success', `Sprint closed: ${sprint.name}`),
        line('dim', 'Run `reflect --sprint` to generate a reflection report.'),
      ];
    }

    case 'log': {
      const sprint = await getActiveSprint(userId);
      if (!sprint) return [line('warn', 'No active sprint.')];
      const entries = await getSprintJournal(sprint.id, userId);
      if (entries.length === 0) return [line('info', 'No journal entries for this sprint.')];
      return [
        line('info', `Journal for ${sprint.name}:`),
        ...entries.map((e) => line('dim', `  ${new Date(e.created_at).toLocaleDateString()} — ${e.note}`)),
      ];
    }

    default:
      return [line('error', `Unknown sprint subcommand: ${sub}. Type 'help sprint' for options.`)];
  }
}

async function handleFocus(sub: string | null, args: string[], flags: Record<string, string | boolean>): Promise<OutputLine[]> {
  const userId = await getUserId();

  switch (sub) {
    case 'start': {
      const mins = args[0] ? parseInt(args[0]) : null;
      const sprint = await getActiveSprint(userId);
      const taskId = sprint ? (await getSprintTasks(sprint.id, userId)).find((t) => t.status === 'active')?.id || null : null;
      const session = await startFocusSession(userId, taskId, mins);
      return [
        line('success', `Focus session started${mins ? ` (${formatDuration(mins)} target)` : ''}`),
        line('dim', 'Run `focus stop` when you\'re done.'),
      ];
    }

    case 'stop': {
      const session = await stopFocusSession(userId);
      return [
        line('success', `Focus session ended: ${formatDuration(session.actual_mins || 0)}`),
      ];
    }

    case 'status': {
      const stats = await getTodayFocusStats(userId);
      const active = await getActiveFocusSession(userId);
      const lines: OutputLine[] = [
        line('info', `Today: ${formatDuration(stats.todayMins)} across ${stats.todaySessions} sessions`),
        line('dim', `  Streak: ${stats.streakDays} days | Avg: ${formatDuration(stats.avgMinsPerDay)}/day`),
      ];
      if (active) {
        lines.unshift(line('info', `Focus active since ${new Date(active.started_at).toLocaleTimeString()}`));
      }
      return lines;
    }

    default:
      return [line('error', `Unknown focus subcommand: ${sub}. Type 'help focus' for options.`)];
  }
}

async function handleReflect(flags: Record<string, string | boolean>): Promise<OutputLine[]> {
  const userId = await getUserId();
  const sprint = await getActiveSprint(userId);

  if (!sprint) {
    return [line('warn', 'No active sprint to reflect on.')];
  }

  try {
    const report = await generateWeeklyReflection(sprint.id, userId);
    return [
      line('info', `Reflection for ${sprint.name}`),
      line('divider', ''),
      line('dim', `  Tasks done: ${report.tasks_done} | Missed: ${report.tasks_missed} | Focus: ${formatDuration(report.total_focus_mins)}`),
      line('divider', ''),
      line('ai', `◆ ${report.ai_narrative}`),
      line('info', `→ ${report.ai_recommendation}`),
    ];
  } catch (err: any) {
    return [line('error', `Reflection failed: ${err.message}`)];
  }
}

async function handleGoal(sub: string | null, args: string[], flags: Record<string, string | boolean>): Promise<OutputLine[]> {
  const userId = await getUserId();
  const sprint = await getActiveSprint(userId);
  if (!sprint) return [line('warn', 'No active sprint. Create one with: sprint new <name>')];

  switch (sub) {
    case 'set': {
      const goal = args.join(' ');
      if (!goal) return [line('error', 'Usage: goal set <name>')];
      await setSprintGoal(sprint.id, goal, userId);
      return [line('success', `Goal set: ${goal}`)];
    }

    case 'done': {
      await markGoalDone(sprint.id, userId);
      return [line('success', 'Goal achieved! Great work this sprint.')];
    }

    default:
      return [line('error', `Unknown goal subcommand: ${sub}. Type 'help goal' for options.`)];
  }
}

async function handleAI(sub: string | null): Promise<OutputLine[]> {
  const userId = await getUserId();
  const sprint = await getActiveSprint(userId);

  if (!sprint) {
    return [line('warn', 'No active sprint. Create one first: sprint new <name>')];
  }

  if (sub === 'next') {
    const tasks = await getSprintTasks(sprint.id, userId);
    const focusSession = await getActiveFocusSession(userId);
    const goal = sprint.goal || null;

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
    return [line('ai', `◆ ${suggestion}`)];
  }

  return [line('error', 'Usage: ai next')];
}

async function handleLog(args: string[]): Promise<OutputLine[]> {
  const userId = await getUserId();
  const sprint = await getActiveSprint(userId);
  if (!sprint) return [line('warn', 'No active sprint. Create one with: sprint new <name>')];

  const note = args.join(' ');
  if (!note) return [line('error', 'Usage: log <note>')];

  await addJournalEntry(sprint.id, userId, note);
  return [line('success', `Logged: ${note}`)];
}

function handleHelp(args: string[]): OutputLine[] {
  const specific = args[0];
  if (specific) {
    const cmd = commandRegistry.find((c) => c.cmd === specific || c.cmd.startsWith(specific + ' '));
    if (!cmd) return [line('error', `No help for: ${specific}`)];
    return [
      line('info', cmd.cmd),
      line('dim', `  ${cmd.description}`),
      line('dim', `  Syntax: ${cmd.syntax}`),
      ...(cmd.example ? [line('dim', `  Example: ${cmd.example}`)] : []),
    ];
  }

  const lines: OutputLine[] = [line('info', 'DevFlow Commands:')];
  commandRegistry.forEach((cmd) => {
    lines.push(line('dim', `  ${cmd.cmd.padEnd(14)} ${cmd.description}`));
  });
  lines.push(line('dim', ''));
  lines.push(line('dim', 'Type help <command> for detailed usage.'));
  return lines;
}

function buildProgressBar(current: number, total: number): string {
  const width = 20;
  const filled = Math.round((current / total) * width);
  const empty = width - filled;
  return `[${'█'.repeat(filled)}${'░'.repeat(empty)}]`;
}
