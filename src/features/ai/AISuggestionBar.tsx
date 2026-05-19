'use client';

import { useCLIStore } from '@/features/cli/store';

export function AISuggestionBar() {
  const aiSuggestion = useCLIStore((s) => s.aiSuggestion);
  const isAILoading = useCLIStore((s) => s.isAILoading);

  if (!aiSuggestion && !isAILoading) return null;

  return (
    <div className="flex items-center gap-2 px-4 py-2 bg-[#10131a] border-t border-[#1e2127]">
      {isAILoading ? (
        <>
          <span className="w-2 h-2 rounded-full bg-[#b48aff] pulse-dot" />
          <span className="text-xs text-[#b48aff]">AI thinking...</span>
        </>
      ) : (
        <>
          <span className="text-[#b48aff] text-xs">◆</span>
          <span className="text-xs text-[#b48aff]">{aiSuggestion}</span>
        </>
      )}
    </div>
  );
}
