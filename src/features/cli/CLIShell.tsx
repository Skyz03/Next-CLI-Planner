'use client';

import { CLIOutputLog } from './CLIOutputLog';
import { CLIInputBar } from './CLIInputBar';

export function CLIShell() {
  return (
    <div className="flex flex-col h-full">
      <CLIOutputLog />
      <CLIInputBar />
    </div>
  );
}
