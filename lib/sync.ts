import AsyncStorage from "@react-native-async-storage/async-storage";
import { supabase } from "./supabase";

const CACHE_KEY = "tala_program_cache";
const CACHE_VERSION_KEY = "tala_program_cache_version";
const CURRENT_VERSION = "1";

export type SupplementaryExercise = {
  key: string;
  name: string;
  description: string;
  reps: number | null;
  sets: number | null;
  hold_seconds: number | null;
  rest_seconds: number;
};

export type WorkoutDefinition = {
  id: string;
  slow_reps: number;
  slow_hold_seconds: number;
  slow_rest_seconds: number;
  fast_reps: number;
  fast_hold_seconds: number;
  fast_rest_seconds: number;
  include_bridges: boolean;
  include_squats: boolean;
  sets_per_day: number;
  supplementary: SupplementaryExercise[];
};

export type ProgramBlock = {
  id: string;
  week_number: number;
  title: string;
  focus_area: string;
  coach_note: string;
  position: string;
  workout: WorkoutDefinition;
};

export type TrainingProgram = {
  id: string;
  title: string;
  description: string;
  source: string;
  audience: string;
  duration_weeks: number;
  blocks: ProgramBlock[];
};

export async function syncProgram(): Promise<TrainingProgram | null> {
  try {
    console.log("Syncing program from Supabase...");

    // Fetch program with all nested data in one query
    const { data, error } = await supabase
      .from("training_programs")
      .select(
        `
        id,
        title,
        description,
        source,
        audience,
        duration_weeks,
        program_blocks (
          id,
          week_number,
          title,
          focus_area,
          coach_note,
          position,
          workout_definitions (
            id,
            slow_reps,
            slow_hold_seconds,
            slow_rest_seconds,
            fast_reps,
            fast_hold_seconds,
            fast_rest_seconds,
            include_bridges,
            include_squats,
            sets_per_day,
            workout_supplementary (
              supplementary_exercises (
                key,
                name,
                description,
                reps,
                sets,
                hold_seconds,
                rest_seconds
              )
            )
          )
        )
      `,
      )
      .eq("is_active", true)
      .single();

    if (error) throw error;

    // Normalize nested structure into clean typed shape
    const program: TrainingProgram = {
      id: (data as any).id,
      title: (data as any).title,
      description: (data as any).description,
      source: (data as any).source,
      audience: (data as any).audience,
      duration_weeks: (data as any).duration_weeks,
      blocks: (data as any).program_blocks
        .map((block: any) => {
          const def = block.workout_definitions[0];
          return {
            id: block.id,
            week_number: block.week_number,
            title: block.title,
            focus_area: block.focus_area,
            coach_note: block.coach_note,
            position: block.position,
            workout: {
              id: def.id,
              slow_reps: def.slow_reps,
              slow_hold_seconds: def.slow_hold_seconds,
              slow_rest_seconds: def.slow_rest_seconds,
              fast_reps: def.fast_reps,
              fast_hold_seconds: def.fast_hold_seconds,
              fast_rest_seconds: def.fast_rest_seconds,
              include_bridges: def.include_bridges,
              include_squats: def.include_squats,
              sets_per_day: def.sets_per_day,
              supplementary: def.workout_supplementary.map(
                (ws: any) => ws.supplementary_exercises,
              ),
            },
          };
        })
        .sort(
          (a: ProgramBlock, b: ProgramBlock) => a.week_number - b.week_number,
        ),
    };

    // Cache the result with version tag
    await AsyncStorage.setItem(CACHE_KEY, JSON.stringify(program));
    await AsyncStorage.setItem(CACHE_VERSION_KEY, CURRENT_VERSION);

    console.log("Program synced and cached successfully.");
    return program;
  } catch (err) {
    console.warn("Supabase sync failed, falling back to cache:", err);

    // Fallback to cache
    const cached = await AsyncStorage.getItem(CACHE_KEY);
    if (cached) {
      console.log("Loaded program from cache.");
      return JSON.parse(cached);
    }

    console.error("No cache available and network failed.");
    return null;
  }
}

export async function getCachedProgram(): Promise<TrainingProgram | null> {
  try {
    const cached = await AsyncStorage.getItem(CACHE_KEY);
    return cached ? JSON.parse(cached) : null;
  } catch {
    return null;
  }
}
