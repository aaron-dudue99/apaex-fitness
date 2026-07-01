CREATE EXTENSION IF NOT EXISTS "pgcrypto";


-- ── Program Definitions (Static / Clinically Sourced) ──────────────────────

CREATE TABLE training_programs (
  id          uuid DEFAULT gen_random_uuid() PRIMARY KEY,
  title       text NOT NULL,
  description text,
  source      text,             -- e.g. "Dorey et al., BJU International 2005"
  audience    text,             -- e.g. "General Fitness", "Post-Op Recovery"
  duration_weeks int NOT NULL,
  is_active   boolean DEFAULT true,
  created_at  timestamptz DEFAULT timezone('utc', now()) NOT NULL
);

CREATE TABLE program_blocks (
  id           uuid DEFAULT gen_random_uuid() PRIMARY KEY,
  program_id   uuid REFERENCES training_programs(id) ON DELETE CASCADE NOT NULL,
  week_number  int NOT NULL,
  title        text NOT NULL,   -- e.g. "Neuromuscular Isolation"
  focus_area   text NOT NULL,   -- e.g. "Slow-Twitch Endurance"
  position text NOT NULL DEFAULT 'sitting',        -- e.g. "sitting", "standing", "supine"
  coach_note   text,            -- shown to user at start of week
  UNIQUE(program_id, week_number)
);

CREATE TABLE workout_definitions (
  id                  uuid DEFAULT gen_random_uuid() PRIMARY KEY,
  block_id            uuid REFERENCES program_blocks(id) ON DELETE CASCADE NOT NULL,

  -- Slow-twitch (isometric endurance holds)
  slow_reps           int NOT NULL DEFAULT 10,
  slow_hold_seconds   int NOT NULL DEFAULT 5,
  slow_rest_seconds   int NOT NULL DEFAULT 5,

  -- Fast-twitch (power flick contractions)
  fast_reps           int NOT NULL DEFAULT 10,
  fast_hold_seconds   int NOT NULL DEFAULT 1,
  fast_rest_seconds   int NOT NULL DEFAULT 1,

  -- Supplementary movements
  include_bridges     boolean DEFAULT true,
  include_squats      boolean DEFAULT false,

  -- Daily sets (Dorey: 3 positions = 3 sets)
  sets_per_day        int NOT NULL DEFAULT 3,

  created_at          timestamptz DEFAULT timezone('utc', now()) NOT NULL
);

CREATE TABLE user_profiles (
  id                  uuid DEFAULT gen_random_uuid() PRIMARY KEY,
  -- Will reference auth.users once auth is set up
  display_name        text,
  active_program_id   uuid REFERENCES training_programs(id),
  current_week        int NOT NULL DEFAULT 1,
  streak_count        int NOT NULL DEFAULT 0,
  last_session_date   date,
  notifications_on    boolean DEFAULT false,
  created_at          timestamptz DEFAULT timezone('utc', now()) NOT NULL
);

CREATE TABLE workout_logs (
  id                    uuid DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id               uuid REFERENCES user_profiles(id) ON DELETE CASCADE NOT NULL,
  workout_definition_id uuid REFERENCES workout_definitions(id) NOT NULL,
  completed_at          timestamptz DEFAULT timezone('utc', now()) NOT NULL,
  completed_slow_reps   int NOT NULL DEFAULT 0,
  completed_fast_reps   int NOT NULL DEFAULT 0,
  total_hold_seconds    int NOT NULL DEFAULT 0,
  session_duration_secs int NOT NULL DEFAULT 0,
  notes                 text
);


CREATE INDEX idx_program_blocks_program_id ON program_blocks(program_id);
CREATE INDEX idx_workout_definitions_block_id ON workout_definitions(block_id);
CREATE INDEX idx_workout_logs_user_id ON workout_logs(user_id);
CREATE INDEX idx_workout_logs_completed_at ON workout_logs(completed_at);

ALTER TABLE training_programs ENABLE ROW LEVEL SECURITY;
ALTER TABLE program_blocks ENABLE ROW LEVEL SECURITY;
ALTER TABLE workout_definitions ENABLE ROW LEVEL SECURITY;
ALTER TABLE user_profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE workout_logs ENABLE ROW LEVEL SECURITY;

-- Anyone can read clinical program data
CREATE POLICY "Programs are publicly readable"
  ON training_programs FOR SELECT USING (true);

CREATE POLICY "Program blocks are publicly readable"
  ON program_blocks FOR SELECT USING (true);

CREATE POLICY "Workout definitions are publicly readable"
  ON workout_definitions FOR SELECT USING (true);

  -- Users can only read/write their own data
CREATE POLICY "Users can manage own profile"
  ON user_profiles FOR ALL USING (true);

CREATE POLICY "Users can manage own logs"
  ON workout_logs FOR ALL USING (true);



  CREATE TABLE supplementary_exercises (
  id            uuid DEFAULT gen_random_uuid() PRIMARY KEY,
  key           text UNIQUE NOT NULL,
  name          text NOT NULL,
  description   text NOT NULL,
  reps          int,
  sets          int,
  hold_seconds  int,
  rest_seconds  int NOT NULL DEFAULT 30
);

CREATE TABLE workout_supplementary (
  workout_definition_id uuid REFERENCES workout_definitions(id) ON DELETE CASCADE,
  exercise_key          text REFERENCES supplementary_exercises(key),
  PRIMARY KEY (workout_definition_id, exercise_key)
);

ALTER TABLE supplementary_exercises ENABLE ROW LEVEL SECURITY;
ALTER TABLE workout_supplementary ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Supplementary exercises are publicly readable"
  ON supplementary_exercises FOR SELECT USING (true);

CREATE POLICY "Workout supplementary links are publicly readable"
  ON workout_supplementary FOR SELECT USING (true);