/*
  # DevFlow - Complete Database Schema

  1. New Tables
    - `sprints` — Sprint management (one active sprint per user at a time)
      - id (uuid, PK)
      - user_id (uuid, FK → auth.users)
      - name (text)
      - goal (text, nullable)
      - status (text: 'active' | 'closed')
      - start_date (date)
      - end_date (date)
      - days_length (integer, default 7)
      - created_at (timestamptz)
    - `tasks` — Task management within sprints
      - id (uuid, PK)
      - sprint_id (uuid, FK → sprints)
      - user_id (uuid, FK → auth.users)
      - name (text)
      - status (text: 'backlog' | 'active' | 'done' | 'blocked')
      - priority (text: 'high' | 'mid' | 'low')
      - estimate_mins (integer, nullable)
      - actual_mins (integer, nullable)
      - blocked_reason (text, nullable)
      - created_at (timestamptz)
      - completed_at (timestamptz, nullable)
    - `focus_sessions` — Focus session tracking
      - id (uuid, PK)
      - user_id (uuid, FK → auth.users)
      - task_id (uuid, FK → tasks, nullable)
      - started_at (timestamptz)
      - ended_at (timestamptz, nullable)
      - planned_mins (integer, nullable)
      - actual_mins (integer, nullable)
    - `journal_entries` — Quick notes tied to sprints
      - id (uuid, PK)
      - sprint_id (uuid, FK → sprints)
      - user_id (uuid, FK → auth.users)
      - note (text)
      - created_at (timestamptz)
    - `reflections` — AI-generated sprint reflections
      - id (uuid, PK)
      - sprint_id (uuid, FK → sprints)
      - user_id (uuid, FK → auth.users)
      - tasks_done (integer)
      - tasks_missed (integer)
      - total_focus_mins (integer)
      - ai_narrative (text)
      - ai_recommendation (text)
      - generated_at (timestamptz)

  2. Security
    - RLS enabled on ALL tables
    - All policies restrict access to authenticated users who own the data (user_id = auth.uid())
    - No public access — all tables locked down by default
*/

-- Sprints table
CREATE TABLE IF NOT EXISTS sprints (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  name text NOT NULL,
  goal text,
  status text NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'closed')),
  start_date date NOT NULL DEFAULT CURRENT_DATE,
  end_date date NOT NULL DEFAULT (CURRENT_DATE + 6),
  days_length integer NOT NULL DEFAULT 7,
  created_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE sprints ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can read own sprints"
  ON sprints FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own sprints"
  ON sprints FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own sprints"
  ON sprints FOR UPDATE
  TO authenticated
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can delete own sprints"
  ON sprints FOR DELETE
  TO authenticated
  USING (auth.uid() = user_id);

-- Tasks table
CREATE TABLE IF NOT EXISTS tasks (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  sprint_id uuid NOT NULL REFERENCES sprints(id) ON DELETE CASCADE,
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  name text NOT NULL,
  status text NOT NULL DEFAULT 'backlog' CHECK (status IN ('backlog', 'active', 'done', 'blocked')),
  priority text NOT NULL DEFAULT 'mid' CHECK (priority IN ('high', 'mid', 'low')),
  estimate_mins integer,
  actual_mins integer,
  blocked_reason text,
  created_at timestamptz NOT NULL DEFAULT now(),
  completed_at timestamptz
);

ALTER TABLE tasks ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can read own tasks"
  ON tasks FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own tasks"
  ON tasks FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own tasks"
  ON tasks FOR UPDATE
  TO authenticated
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can delete own tasks"
  ON tasks FOR DELETE
  TO authenticated
  USING (auth.uid() = user_id);

-- Focus sessions table
CREATE TABLE IF NOT EXISTS focus_sessions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  task_id uuid REFERENCES tasks(id) ON DELETE SET NULL,
  started_at timestamptz NOT NULL DEFAULT now(),
  ended_at timestamptz,
  planned_mins integer,
  actual_mins integer
);

ALTER TABLE focus_sessions ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can read own focus sessions"
  ON focus_sessions FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own focus sessions"
  ON focus_sessions FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own focus sessions"
  ON focus_sessions FOR UPDATE
  TO authenticated
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can delete own focus sessions"
  ON focus_sessions FOR DELETE
  TO authenticated
  USING (auth.uid() = user_id);

-- Journal entries table
CREATE TABLE IF NOT EXISTS journal_entries (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  sprint_id uuid NOT NULL REFERENCES sprints(id) ON DELETE CASCADE,
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  note text NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE journal_entries ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can read own journal entries"
  ON journal_entries FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own journal entries"
  ON journal_entries FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can delete own journal entries"
  ON journal_entries FOR DELETE
  TO authenticated
  USING (auth.uid() = user_id);

-- Reflections table
CREATE TABLE IF NOT EXISTS reflections (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  sprint_id uuid NOT NULL REFERENCES sprints(id) ON DELETE CASCADE,
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  tasks_done integer NOT NULL DEFAULT 0,
  tasks_missed integer NOT NULL DEFAULT 0,
  total_focus_mins integer NOT NULL DEFAULT 0,
  ai_narrative text,
  ai_recommendation text,
  generated_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE reflections ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can read own reflections"
  ON reflections FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own reflections"
  ON reflections FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = user_id);

-- Indexes for common queries
CREATE INDEX IF NOT EXISTS idx_sprints_user_id ON sprints(user_id);
CREATE INDEX IF NOT EXISTS idx_sprints_status ON sprints(status);
CREATE INDEX IF NOT EXISTS idx_tasks_sprint_id ON tasks(sprint_id);
CREATE INDEX IF NOT EXISTS idx_tasks_user_id ON tasks(user_id);
CREATE INDEX IF NOT EXISTS idx_focus_sessions_user_id ON focus_sessions(user_id);
CREATE INDEX IF NOT EXISTS idx_journal_entries_sprint_id ON journal_entries(sprint_id);
CREATE INDEX IF NOT EXISTS idx_reflections_sprint_id ON reflections(sprint_id);
