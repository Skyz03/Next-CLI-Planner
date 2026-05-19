export type OutputLineType = 'command' | 'success' | 'error' | 'warn' | 'info' | 'ai' | 'dim' | 'divider';

export interface OutputLine {
  id: string;
  type: OutputLineType;
  text: string;
}

export interface ParsedCommand {
  command: string;
  subcommand: string | null;
  args: string[];
  flags: Record<string, string | boolean>;
}
