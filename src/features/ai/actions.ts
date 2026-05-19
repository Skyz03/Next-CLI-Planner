'use server';

import type { AIContext } from './AIContextEngine';

const SYSTEM_PROMPT_NEXT_TASK = `You are a developer productivity assistant. Given the current sprint context, suggest the single best next task to work on. Be specific and concise. Reply in one sentence starting with the task name.`;

const SYSTEM_PROMPT_REFLECT = `You are a developer productivity coach. Given sprint data, write a 2-3 sentence honest summary of the week, then one concrete recommendation for the next sprint. Be direct, not generic.`;

export async function getNextTaskSuggestion(context: AIContext): Promise<string> {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    return 'Set GEMINI_API_KEY to enable AI suggestions.';
  }

  const prompt = `Sprint: ${context.sprintName}
Goal: ${context.sprintGoal || 'None'}
Days left: ${context.daysLeft}
Tasks done: ${context.tasksDone.map((t) => t.name).join(', ') || 'None'}
Tasks remaining: ${context.tasksRemaining.map((t) => t.name).join(', ') || 'None'}
Tasks blocked: ${context.tasksBlocked.map((t) => `${t.name} (${t.blocked_reason})`).join(', ') || 'None'}
Focus today: ${context.focusTodayMins}m
Streak: ${context.focusStreakDays} days

What should I work on next?`;

  try {
    const response = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${apiKey}`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          system_instruction: { parts: [{ text: SYSTEM_PROMPT_NEXT_TASK }] },
          contents: [{ parts: [{ text: prompt }] }],
          generationConfig: { maxOutputTokens: 300, temperature: 0.7 },
        }),
      }
    );

    const data = await response.json();
    const text = data.candidates?.[0]?.content?.parts?.[0]?.text;
    return text || 'Could not generate suggestion.';
  } catch {
    return 'AI suggestion unavailable. Check your API key.';
  }
}

export async function generateReflectionNarrative(sprintData: {
  sprintName: string;
  tasksDone: number;
  tasksMissed: number;
  totalFocusMins: number;
  avgFocusMinsPerDay: number;
  streakAtClose: number;
}): Promise<{ narrative: string; recommendation: string }> {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    return {
      narrative: 'Set GEMINI_API_KEY to enable AI reflections.',
      recommendation: 'Configure your API key to get personalized recommendations.',
    };
  }

  const prompt = `Sprint: ${sprintData.sprintName}
Tasks completed: ${sprintData.tasksDone}
Tasks missed: ${sprintData.tasksMissed}
Total focus time: ${sprintData.totalFocusMins} minutes
Average focus per day: ${sprintData.avgFocusMinsPerDay} minutes
Focus streak at close: ${sprintData.streakAtClose} days

Write a reflection summary and recommendation.`;

  try {
    const response = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${apiKey}`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          system_instruction: { parts: [{ text: SYSTEM_PROMPT_REFLECT }] },
          contents: [{ parts: [{ text: prompt }] }],
          generationConfig: { maxOutputTokens: 300, temperature: 0.7 },
        }),
      }
    );

    const data = await response.json();
    const text = data.candidates?.[0]?.content?.parts?.[0]?.text || '';

    // Split into narrative and recommendation
    const parts = text.split(/recommendation:/i);
    return {
      narrative: parts[0]?.trim() || text,
      recommendation: parts[1]?.trim() || 'Keep up the momentum next sprint.',
    };
  } catch {
    return {
      narrative: 'Could not generate reflection.',
      recommendation: 'Try again later.',
    };
  }
}
