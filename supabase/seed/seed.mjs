import { createClient } from "@supabase/supabase-js";
import dotenv from "dotenv";
import { dirname, resolve } from "path";

import { readFileSync } from "fs";
import { fileURLToPath } from "url";

const __dirname = dirname(fileURLToPath(import.meta.url));

dotenv.config({ path: resolve(process.cwd(), ".env.local") });

const SUPABASE_URL = process.env.EXPO_PUBLIC_SUPABASE_URL;
const SERVICE_ROLE_KEY = process.env.SUPABASE_SERVICE_ROLE_KEY;

if (!SUPABASE_URL || !SERVICE_ROLE_KEY) {
  console.error("❌ Missing SUPABASE_URL or SERVICE_ROLE_KEY in .env.local");
  process.exit(1);
}

const supabase = createClient(SUPABASE_URL, SERVICE_ROLE_KEY);

async function seed() {
  console.log("🌱 Starting seed...\n");

  const file = readFileSync(resolve(__dirname, "dorey_protocol.json"), "utf-8");
  const data = JSON.parse(file);

  // ── 1. Seed supplementary exercise library ─────────────────────
  console.log("Inserting supplementary exercise library...");
  const supplementaryRows = Object.entries(
    data.supplementary_exercise_library,
  ).map(([key, ex]) => ({
    key,
    name: ex.name,
    description: ex.description,
    reps: ex.reps ?? null,
    sets: ex.sets ?? null,
    hold_seconds: ex.hold_seconds ?? null,
    rest_seconds: ex.rest_seconds ?? 30,
  }));

  const { error: suppError } = await supabase
    .from("supplementary_exercises")
    .insert(supplementaryRows);

  if (suppError) {
    console.error(
      "❌ Failed to insert supplementary exercises:",
      suppError.message,
    );
    process.exit(1);
  }
  console.log(
    `✓ ${supplementaryRows.length} supplementary exercises inserted.\n`,
  );

  // ── 2. Insert program ───────────────────────────────────────────
  console.log(`Inserting program: "${data.program.title}"...`);
  const { data: program, error: programError } = await supabase
    .from("training_programs")
    .insert({
      title: data.program.title,
      description: data.program.description,
      source: data.program.sources.join(" | "),
      audience: data.program.audience,
      duration_weeks: data.program.duration_weeks,
    })
    .select()
    .single();

  if (programError) {
    console.error("❌ Failed to insert program:", programError.message);
    process.exit(1);
  }
  console.log(`✓ Program inserted. ID: ${program.id}\n`);

  // ── 3. Insert blocks, workout definitions, supplementary links ──
  for (const block of data.blocks) {
    console.log(`Inserting Week ${block.week_number}: ${block.title}...`);

    // Insert block
    const { data: insertedBlock, error: blockError } = await supabase
      .from("program_blocks")
      .insert({
        program_id: program.id,
        week_number: block.week_number,
        title: block.title,
        focus_area: block.focus_area,
        coach_note: block.coach_note,
        position: block.position,
      })
      .select()
      .single();

    if (blockError) {
      console.error(
        `❌ Failed to insert block week ${block.week_number}:`,
        blockError.message,
      );
      process.exit(1);
    }

    // Insert workout definition
    const { data: insertedWorkout, error: workoutError } = await supabase
      .from("workout_definitions")
      .insert({
        block_id: insertedBlock.id,
        slow_reps: block.workout.slow_reps,
        slow_hold_seconds: block.workout.slow_hold_seconds,
        slow_rest_seconds: block.workout.slow_rest_seconds,
        fast_reps: block.workout.fast_reps,
        fast_hold_seconds: block.workout.fast_hold_seconds,
        fast_rest_seconds: block.workout.fast_rest_seconds,
        include_bridges: block.workout.supplementary.includes("glute_bridge"),
        include_squats: block.workout.supplementary.includes("deep_squat"),
        sets_per_day: block.workout.sets_per_day,
      })
      .select()
      .single();

    if (workoutError) {
      console.error(
        `❌ Failed to insert workout for week ${block.week_number}:`,
        workoutError.message,
      );
      process.exit(1);
    }

    // Insert supplementary junction rows
    if (block.workout.supplementary.length > 0) {
      const junctionRows = block.workout.supplementary.map((key) => ({
        workout_definition_id: insertedWorkout.id,
        exercise_key: key,
      }));

      const { error: junctionError } = await supabase
        .from("workout_supplementary")
        .insert(junctionRows);

      if (junctionError) {
        console.error(
          `❌ Failed to insert supplementary links for week ${block.week_number}:`,
          junctionError.message,
        );
        process.exit(1);
      }

      console.log(
        `  ✓ Week ${block.week_number} done. Supplementary: [${block.workout.supplementary.join(", ")}]`,
      );
    } else {
      console.log(
        `  ✓ Week ${block.week_number} done. No supplementary exercises.`,
      );
    }
  }

  console.log("\n✅ Seed complete. All 12 weeks inserted.");
}

seed();
