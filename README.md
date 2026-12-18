# DevFlow: Terminal-Style Sprint Planner

**Ship your week. One command at a time.** DevFlow is a planner for developers who live in the terminal: run sprints, tasks, goals and focus sessions by typing commands, and get AI suggestions based on where your sprint actually stands.

![Next.js](https://img.shields.io/badge/Next.js-000?logo=nextdotjs&logoColor=white) ![TypeScript](https://img.shields.io/badge/TypeScript-3178C6?logo=typescript&logoColor=white) ![Supabase](https://img.shields.io/badge/Supabase-3FCF8E?logo=supabase&logoColor=white) ![Gemini](https://img.shields.io/badge/Gemini-8E75B2?logo=googlegemini&logoColor=white) ![Radix UI](https://img.shields.io/badge/Radix_UI-161618?logo=radixui&logoColor=white)

```text
$ sprint new "auth-refactor" --days 7
$ goal set "Ship auth module"
$ task add "write unit tests" --priority high --estimate 90
$ focus start 45
```

## Features

- **Command-line interface in the browser** with a parser, command registry, history (↑/↓) and tab completion
- **Sprints**: create, track days left, close
- **Tasks** with priority, estimate and status (backlog, active, blocked, done)
- **Goals** per sprint
- **Focus timer** with daily minutes and streaks
- **Journal and reflections** through `log` and `reflect`
- **AI suggestions**: an AI context engine summarises your sprint (done, remaining, blocked, focus streak, recent logs) and asks Gemini what to do next
- **Auth and data** with Supabase, including migrations and seed data

## Architecture

```
src/app/(marketing)    landing page with an animated terminal demo, login
src/app/(platform)     dashboard
src/features/
  cli/                 CommandParser, CommandDispatcher, commandRegistry, history, tab completion
  planning/ tasks/ goals/ focus/ journal/ reflection/   feature modules (server actions + UI)
  ai/                  AIContextEngine, suggestion hook and bar
supabase/              migrations and seed
```

## Getting started

```bash
npm install
npm run dev
```

| Variable | Purpose |
|---|---|
| `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Supabase project |
| `GEMINI_API_KEY` | AI suggestions |
| `NEXT_PUBLIC_SITE_URL` | Auth redirects |
