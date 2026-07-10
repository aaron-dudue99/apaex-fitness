import { SupplementaryExercise } from "./sync";

export type DaySchedule = {
  dayIndex: number;
  dayLabel: string;
  shortLabel: string;
  exercises: SupplementaryExercise[];
  isRestDay: boolean;
};

const DAY_LABELS = [
  "Monday",
  "Tuesday",
  "Wednesday",
  "Thursday",
  "Friday",
  "Saturday",
  "Sunday",
];
const DAY_SHORT = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

// ── Research-based daily distribution ─────────────────────────────
//
// Sources:
//   BAUS (Jan 2025), Prostate Cancer UK (April 2025),
//   TALA Supplementary Kinematic & Vascular Protocols
//
// RECOMMENDED ROUTINE ORDER (from vascular protocol document):
//   [ Dynamic Warmup ] → [ Isolation Prep ] → [ Kegel Session ] → [ Cooldown ]
//
// DAILY (Mon–Sat):
//   diaphragmatic_breathing — BAUS + PCUK: "do not hold your breath"
//     is the #1 technique rule. Must be learned and automatic before
//     anything else. Daily repetition builds the habit.
//
//   pelvic_tilt — Low-intensity sacral calibration. Warmup for every
//     session. No recovery requirement. Document: "2–3 mins of slow,
//     continuous rhythmic movement synced with breath."
//
// RESISTANCE DAYS (Mon / Wed / Fri):
//   glute_bridge — Vascular gluteal pump. Document: "3 sets × 12–15
//     reps." Requires 48h muscular recovery between sessions.
//
//   cossack_squat — Lateral groin mobilizer. Inner thigh adductor
//     work. Document: "3 sets × 6–8 reps per side." Paired with
//     bridge days as both target posterior/lateral pelvic support.
//
// MOBILITY DAYS (Tue / Thu / Sat):
//   deep_squat — Active adductor stretch. Document: "3 sets × 8–10
//     reps, hold 3s at bottom." Opens pelvic outlet, trains full
//     eccentric PC drop. Alternates with bridge days for recovery.
//
//   butterfly_stretch — Maximum passive pelvic stretch. Document:
//     "hold 90–120s." Placed on mobility days as full cooldown.
//
// COOLDOWN — EVERY SESSION (Mon–Sat):
//   happy_baby_pose — Document: "hold for 90–120 seconds at the end
//     of every active training routine." Down-regulates sympathetic
//     nervous system. Always last in every session that includes it.
//     Introduced from Week 6 once the body is adapted to movement.

const EXERCISE_DAYS: Record<string, number[]> = {
  diaphragmatic_breathing: [0, 1, 2, 3, 4, 5], // Mon–Sat
  pelvic_tilt: [0, 1, 2, 3, 4, 5], // Mon–Sat
  glute_bridge: [0, 2, 4], // Mon, Wed, Fri
  cossack_squat: [0, 2, 4], // Mon, Wed, Fri
  deep_squat: [1, 3, 5], // Tue, Thu, Sat
  butterfly_stretch: [1, 3, 5], // Tue, Thu, Sat
  happy_baby_pose: [0, 1, 2, 3, 4, 5], // Mon–Sat cooldown
};

// Document-specified session order:
// Warmup → Isolation Prep → (kegel session) → Cooldown
const EXERCISE_ORDER: Record<string, number> = {
  diaphragmatic_breathing: 1, // warmup — breathing foundation
  pelvic_tilt: 2, // warmup — dynamic sacral calibration
  deep_squat: 3, // isolation prep — pelvic opener
  glute_bridge: 4, // isolation prep — resistance
  cossack_squat: 5, // isolation prep — lateral mobility
  butterfly_stretch: 6, // cooldown — passive stretch
  happy_baby_pose: 7, // cooldown — always last
};

// Human-readable focus label per day
export function getDayFocusLabel(dayIndex: number): string {
  if (dayIndex === 6) return "Rest Day";
  if ([0, 2, 4].includes(dayIndex)) return "Resistance";
  return "Mobility";
}

export function buildWeeklySchedule(
  exercises: SupplementaryExercise[],
): DaySchedule[] {
  return DAY_LABELS.map((label, i) => {
    if (i === 6) {
      return {
        dayIndex: i,
        dayLabel: label,
        shortLabel: DAY_SHORT[i],
        exercises: [],
        isRestDay: true,
      };
    }

    const dayExercises = exercises
      .filter((ex) => {
        const assignedDays = EXERCISE_DAYS[ex.key];
        return assignedDays ? assignedDays.includes(i) : i < 6;
      })
      .sort(
        (a, b) => (EXERCISE_ORDER[a.key] ?? 99) - (EXERCISE_ORDER[b.key] ?? 99),
      );

    return {
      dayIndex: i,
      dayLabel: label,
      shortLabel: DAY_SHORT[i],
      exercises: dayExercises,
      isRestDay: false,
    };
  });
}

export function getTodaySchedule(exercises: SupplementaryExercise[]): {
  exercises: SupplementaryExercise[];
  isRestDay: boolean;
  focusLabel: string;
} {
  const jsDay = new Date().getDay();
  const dayIndex = jsDay === 0 ? 6 : jsDay - 1;

  if (dayIndex === 6) {
    return { exercises: [], isRestDay: true, focusLabel: "Rest Day" };
  }

  const todayExercises = exercises
    .filter((ex) => {
      const assignedDays = EXERCISE_DAYS[ex.key];
      return assignedDays ? assignedDays.includes(dayIndex) : dayIndex < 6;
    })
    .sort(
      (a, b) => (EXERCISE_ORDER[a.key] ?? 99) - (EXERCISE_ORDER[b.key] ?? 99),
    );

  return {
    exercises: todayExercises,
    isRestDay: false,
    focusLabel: getDayFocusLabel(dayIndex),
  };
}

export function formatExerciseSpec(ex: SupplementaryExercise): string {
  const parts: string[] = [];
  if (ex.sets && ex.sets > 1) parts.push(`${ex.sets} sets`);
  if (ex.reps) parts.push(`${ex.reps} reps`);
  if (ex.hold_seconds) parts.push(`${ex.hold_seconds}s hold`);
  if (ex.rest_seconds && ex.rest_seconds > 0 && ex.sets) {
    parts.push(`${ex.rest_seconds}s rest`);
  }
  return parts.length > 0 ? parts.join(" · ") : "Follow instructions";
}
