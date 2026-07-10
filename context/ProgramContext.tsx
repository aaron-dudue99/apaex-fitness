import AsyncStorage from "@react-native-async-storage/async-storage";
import {
  createContext,
  ReactNode,
  useContext,
  useEffect,
  useState,
} from "react";
import { writeWorkoutLog } from "../lib/logs";
import { supabase } from "../lib/supabase";
import {
  getCachedProgram,
  ProgramBlock,
  syncProgram,
  TrainingProgram,
} from "../lib/sync";

const USER_STATE_KEY = "tala_user_state";

type UserState = {
  displayName: string;
  currentWeek: number;
  streak: number;
  completedRepsToday: number;
  lastSessionDate: string | null;
  notificationsOn: boolean;
  customPlanEnabled: boolean;
  customSqueezeTime: number;
  customRestTime: number;
  customDailyReps: number;
};

const DEFAULT_USER_STATE: UserState = {
  displayName: "",
  currentWeek: 1,
  streak: 0,
  completedRepsToday: 0,
  lastSessionDate: null,
  notificationsOn: false,
  customPlanEnabled: false,
  customSqueezeTime: 5,
  customRestTime: 5,
  customDailyReps: 10,
};

type ProfileRow = {
  id: string;
  display_name: string | null;
  current_week: number | null;
  streak_count: number | null;
  completed_reps_today: number | null;
  last_session_date: string | null;
  notifications_on: boolean | null;
  custom_plan_enabled: boolean | null;
  custom_squeeze_time: number | null;
  custom_rest_time: number | null;
  custom_daily_reps: number | null;
};

type ProfileUpdate = {
  display_name?: string;
  current_week?: number;
  streak_count?: number;
  completed_reps_today?: number;
  last_session_date?: string | null;
  notifications_on?: boolean;
  custom_plan_enabled?: boolean;
  custom_squeeze_time?: number;
  custom_rest_time?: number;
  custom_daily_reps?: number;
};

export type LogSessionParams = {
  reps: number;
  totalHoldSeconds: number;
  sessionDurationSecs: number;
};

type ActiveWorkout = {
  slow_reps: number;
  slow_hold_seconds: number;
  slow_rest_seconds: number;
  fast_reps: number;
  fast_hold_seconds: number;
  fast_rest_seconds: number;
  sets_per_day: number;
  supplementary: any[];
  include_bridges: boolean;
  include_squats: boolean;
};

type ProgramContextValue = {
  program: TrainingProgram | null;
  currentBlock: ProgramBlock | null;
  userState: UserState;
  profileId: string | null;
  isLoading: boolean;
  activeWorkout: ActiveWorkout;
  updateUserState: (updates: Partial<UserState>) => Promise<void>;
  logCompletedSession: (params: LogSessionParams) => Promise<void>;
  resetProgress: () => Promise<void>;
};

const ProgramContext = createContext<ProgramContextValue | null>(null);

async function updateProfile(authUserId: string, updates: ProfileUpdate) {
  await supabase
    .from("user_profiles")
    .update(updates as any)
    .eq("auth_user_id", authUserId);
}

export function ProgramProvider({ children }: { children: ReactNode }) {
  const [program, setProgram] = useState<TrainingProgram | null>(null);
  const [userState, setUserState] = useState<UserState>(DEFAULT_USER_STATE);
  const [profileId, setProfileId] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  const currentBlock =
    program?.blocks.find((b) => b.week_number === userState.currentWeek) ??
    program?.blocks[0] ??
    null;

  const clinicalWorkout = currentBlock?.workout;
  const activeWorkout: ActiveWorkout = userState.customPlanEnabled
    ? {
        slow_reps: userState.customDailyReps,
        slow_hold_seconds: userState.customSqueezeTime,
        slow_rest_seconds: userState.customRestTime,
        fast_reps: clinicalWorkout?.fast_reps ?? 10,
        fast_hold_seconds: clinicalWorkout?.fast_hold_seconds ?? 1,
        fast_rest_seconds: clinicalWorkout?.fast_rest_seconds ?? 1,
        sets_per_day: clinicalWorkout?.sets_per_day ?? 3,
        supplementary: clinicalWorkout?.supplementary ?? [],
        include_bridges: clinicalWorkout?.include_bridges ?? false,
        include_squats: clinicalWorkout?.include_squats ?? false,
      }
    : {
        slow_reps: clinicalWorkout?.slow_reps ?? 10,
        slow_hold_seconds: clinicalWorkout?.slow_hold_seconds ?? 5,
        slow_rest_seconds: clinicalWorkout?.slow_rest_seconds ?? 5,
        fast_reps: clinicalWorkout?.fast_reps ?? 10,
        fast_hold_seconds: clinicalWorkout?.fast_hold_seconds ?? 1,
        fast_rest_seconds: clinicalWorkout?.fast_rest_seconds ?? 1,
        sets_per_day: clinicalWorkout?.sets_per_day ?? 3,
        supplementary: clinicalWorkout?.supplementary ?? [],
        include_bridges: clinicalWorkout?.include_bridges ?? false,
        include_squats: clinicalWorkout?.include_squats ?? false,
      };

  useEffect(() => {
    async function init() {
      setIsLoading(true);

      // Local state first — instant
      const savedState = await AsyncStorage.getItem(USER_STATE_KEY);
      if (savedState) {
        setUserState({ ...DEFAULT_USER_STATE, ...JSON.parse(savedState) });
      }

      // Cached program — instant
      const cached = await getCachedProgram();
      if (cached) setProgram(cached);

      // Fresh program from Supabase
      const fresh = await syncProgram();
      if (fresh) setProgram(fresh);

      // Sync profile from Supabase if logged in
      const { data: { session } } = await supabase.auth.getSession();

      if (session?.user) {
        const { data: profile } = (await supabase
          .from("user_profiles")
          .select("*")
          .eq("auth_user_id", session.user.id)
          .single()) as { data: ProfileRow | null; error: any };

        if (profile) {
          // Cache the profile's primary key for writing logs
          setProfileId(profile.id);

          const remoteState: Partial<UserState> = {
            displayName: profile.display_name ?? "",
            currentWeek: profile.current_week ?? 1,
            streak: profile.streak_count ?? 0,
            completedRepsToday: profile.completed_reps_today ?? 0,
            lastSessionDate: profile.last_session_date ?? null,
            notificationsOn: profile.notifications_on ?? false,
            customPlanEnabled: profile.custom_plan_enabled ?? false,
            customSqueezeTime: profile.custom_squeeze_time ?? 5,
            customRestTime: profile.custom_rest_time ?? 5,
            customDailyReps: profile.custom_daily_reps ?? 10,
          };
          const merged = { ...DEFAULT_USER_STATE, ...remoteState };
          setUserState(merged);
          await AsyncStorage.setItem(USER_STATE_KEY, JSON.stringify(merged));
        }
      }

      setIsLoading(false);
    }

    init();
  }, []);

  const updateUserState = async (updates: Partial<UserState>) => {
    const next = { ...userState, ...updates };
    setUserState(next);
    await AsyncStorage.setItem(USER_STATE_KEY, JSON.stringify(next));

    const { data: { session } } = await supabase.auth.getSession();
    if (session?.user) {
      await updateProfile(session.user.id, {
        display_name: next.displayName,
        current_week: next.currentWeek,
        streak_count: next.streak,
        completed_reps_today: next.completedRepsToday,
        last_session_date: next.lastSessionDate,
        notifications_on: next.notificationsOn,
        custom_plan_enabled: next.customPlanEnabled,
        custom_squeeze_time: next.customSqueezeTime,
        custom_rest_time: next.customRestTime,
        custom_daily_reps: next.customDailyReps,
      });
    }
  };

  const logCompletedSession = async (params: LogSessionParams) => {
    const { reps, totalHoldSeconds, sessionDurationSecs } = params;
    const today = new Date().toISOString().split("T")[0];
    const isNewDay = userState.lastSessionDate !== today;
    const newStreak = isNewDay ? userState.streak + 1 : userState.streak;
    const shouldAdvanceWeek =
      !userState.customPlanEnabled &&
      userState.currentWeek < (program?.duration_weeks ?? 12) &&
      newStreak > 0 &&
      newStreak % 7 === 0;

    // Write workout log to Supabase
    if (profileId && currentBlock?.workout?.id) {
      await writeWorkoutLog({
        profileId,
        workoutDefinitionId: currentBlock.workout.id,
        completedSlowReps: reps,
        totalHoldSeconds,
        sessionDurationSecs,
      });
    }

    // Update profile counters
    await updateUserState({
      completedRepsToday: isNewDay ? reps : userState.completedRepsToday + reps,
      streak: newStreak,
      lastSessionDate: today,
      currentWeek: shouldAdvanceWeek
        ? userState.currentWeek + 1
        : userState.currentWeek,
    });
  };

  const resetProgress = async () => {
    const reset: UserState = {
      ...DEFAULT_USER_STATE,
      displayName: userState.displayName,
      notificationsOn: userState.notificationsOn,
    };
    setUserState(reset);
    await AsyncStorage.setItem(USER_STATE_KEY, JSON.stringify(reset));

    const { data: { session } } = await supabase.auth.getSession();
    if (session?.user) {
      await updateProfile(session.user.id, {
        current_week: 1,
        streak_count: 0,
        completed_reps_today: 0,
        last_session_date: null,
      });
    }
  };

  return (
    <ProgramContext.Provider
      value={{
        program,
        currentBlock,
        userState,
        profileId,
        isLoading,
        activeWorkout,
        updateUserState,
        logCompletedSession,
        resetProgress,
      }}
    >
      {children}
    </ProgramContext.Provider>
  );
}

export function useProgram() {
  const ctx = useContext(ProgramContext);
  if (!ctx) throw new Error("useProgram must be used inside ProgramProvider");
  return ctx;
}