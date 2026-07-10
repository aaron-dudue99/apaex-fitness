import { supabase } from './supabase';

export type WorkoutLog = {
  id: string;
  completed_at: string;
  completed_slow_reps: number;
  completed_fast_reps: number;
  total_hold_seconds: number;
  session_duration_secs: number;
};

type LogsResult = {
  data: WorkoutLog[] | null;
  error: any;
};

export async function writeWorkoutLog(params: {
  profileId: string;
  workoutDefinitionId: string;
  completedSlowReps: number;
  totalHoldSeconds: number;
  sessionDurationSecs: number;
}): Promise<string | null> {
  const { error } = await (supabase
    .from('workout_logs')
    .insert({
      user_id: params.profileId,
      workout_definition_id: params.workoutDefinitionId,
      completed_slow_reps: params.completedSlowReps,
      completed_fast_reps: 0,
      total_hold_seconds: params.totalHoldSeconds,
      session_duration_secs: params.sessionDurationSecs,
      completed_at: new Date().toISOString(),
    } as any));

  if (error) {
    console.warn('Failed to write workout log:', error.message);
    return error.message;
  }
  return null;
}

export async function fetchRecentLogs(
  profileId: string,
  limit = 30
): Promise<WorkoutLog[]> {
  const { data, error } = (await supabase
    .from('workout_logs')
    .select(
      'id, completed_at, completed_slow_reps, completed_fast_reps, total_hold_seconds, session_duration_secs'
    )
    .eq('user_id', profileId)
    .order('completed_at', { ascending: false })
    .limit(limit)) as LogsResult;

  if (error) {
    console.warn('Failed to fetch logs:', error);
    return [];
  }
  return data ?? [];
}

export async function fetchLogStats(profileId: string): Promise<{
  totalSessions: number;
  totalHoldSeconds: number;
}> {
  const { data, error } = (await supabase
    .from('workout_logs')
    .select('total_hold_seconds')
    .eq('user_id', profileId)) as {
    data: { total_hold_seconds: number }[] | null;
    error: any;
  };

  if (error || !data) return { totalSessions: 0, totalHoldSeconds: 0 };

  return {
    totalSessions: data.length,
    totalHoldSeconds: data.reduce((sum, l) => sum + (l.total_hold_seconds ?? 0), 0),
  };
}