import type { ParsedCommand } from './types';

export function parseCommand(input: string): ParsedCommand {
  const tokens = tokenize(input);
  if (tokens.length === 0) {
    return { command: '', subcommand: null, args: [], flags: {} };
  }

  const command = tokens[0];
  let subcommand: string | null = null;
  const args: string[] = [];
  const flags: Record<string, string | boolean> = {};

  let i = 1;
  // Check if second token is a subcommand (no -- prefix)
  if (i < tokens.length && !tokens[i].startsWith('--')) {
    subcommand = tokens[i];
    i++;
  }

  while (i < tokens.length) {
    const token = tokens[i];
    if (token.startsWith('--')) {
      const flagName = token.slice(2);
      // Check if next token is a value (not another flag)
      if (i + 1 < tokens.length && !tokens[i + 1].startsWith('--')) {
        flags[flagName] = tokens[i + 1];
        i += 2;
      } else {
        flags[flagName] = true;
        i++;
      }
    } else {
      args.push(token);
      i++;
    }
  }

  return { command, subcommand, args, flags };
}

function tokenize(input: string): string[] {
  const tokens: string[] = [];
  let current = '';
  let inQuotes = false;
  let quoteChar = '';

  for (let i = 0; i < input.length; i++) {
    const ch = input[i];

    if (inQuotes) {
      if (ch === quoteChar) {
        inQuotes = false;
        quoteChar = '';
      } else {
        current += ch;
      }
    } else if (ch === '"' || ch === "'") {
      inQuotes = true;
      quoteChar = ch;
    } else if (ch === ' ' || ch === '\t') {
      if (current.length > 0) {
        tokens.push(current);
        current = '';
      }
    } else {
      current += ch;
    }
  }

  if (current.length > 0) {
    tokens.push(current);
  }

  return tokens;
}
