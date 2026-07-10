import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Loader } from "@/components/ui/loader";
import { Modal } from "@/components/ui/modal";
import { RingTimer } from "@/components/ui/ring-timer";
import { SupplementarySchedule } from "@/components/ui/supplemtary-schedule";
import { useProgram } from "@/context/ProgramContext";
import { colors, fonts } from "@/theme";
import { MaterialIcons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import { useEffect, useRef, useState } from "react";
import { Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { getTodaySchedule } from "../../lib/schedule";

type Phase = "idle" | "squeeze" | "rest" | "completed";

const FOCUS_CUES: Record<string, string> = {
  idle: "Sit comfortably. Focus your posture and drop your shoulders.",
  squeeze:
    "Directly elevate the PC muscle. Hold deep, steady, and keep surrounding abdominal tissue loose.",
  rest: "Completely release. Let your pelvis settle. Full release during rest is as important as the contraction.",
};

export default function TrainerScreen() {
  const router = useRouter();
  const { currentBlock, isLoading, logCompletedSession, activeWorkout, userState } =
    useProgram();

  const workout = activeWorkout;
  const SQUEEZE_TIME = workout.slow_hold_seconds;
  const REST_TIME = workout.slow_rest_seconds;
  const TOTAL_REPS = workout.slow_reps;
  const todaySchedule = getTodaySchedule(workout.supplementary ?? []);

  const [phase, setPhase] = useState<Phase>("idle");
  const [isRunning, setIsRunning] = useState(false);
  const [secondsLeft, setSecondsLeft] = useState(SQUEEZE_TIME);
  const [currentRep, setCurrentRep] = useState(1);
  const [totalHoldSeconds, setTotalHoldSeconds] = useState(0);
  const [celebrationVisible, setCelebrationVisible] = useState(false);

  // Calculate the current set based on today's logged reps
  const todayReps = userState.lastSessionDate === new Date().toISOString().split("T")[0] 
    ? userState.completedRepsToday 
    : 0;
  const setsCompletedToday = Math.floor(todayReps / TOTAL_REPS);
  const currentSet = setsCompletedToday + 1;

  // Track when the session started for duration calculation
  const sessionStartRef = useRef<number | null>(null);

  useEffect(() => {
    if (phase === "idle") {
      setSecondsLeft(SQUEEZE_TIME);
    }
  }, [phase, SQUEEZE_TIME]);

  const phaseTotal = phase === "rest" ? REST_TIME : SQUEEZE_TIME;
  const progress =
    phase === "idle" ? 0 : (phaseTotal - secondsLeft) / phaseTotal;

  useEffect(() => {
    if (!isRunning) return;
    const id = setTimeout(() => {
      if (phase === "squeeze") setTotalHoldSeconds((s) => s + 1);
      if (secondsLeft > 1) {
        setSecondsLeft((s) => s - 1);
      } else {
        if (phase === "squeeze") {
          setPhase("rest");
          setSecondsLeft(REST_TIME);
        } else if (phase === "rest") {
          if (currentRep >= TOTAL_REPS) {
            setIsRunning(false);
            setPhase("completed");
            setCelebrationVisible(true);
          } else {
            setCurrentRep((r) => r + 1);
            setPhase("squeeze");
            setSecondsLeft(SQUEEZE_TIME);
          }
        }
      }
    }, 1000);
    return () => clearTimeout(id);
  }, [
    isRunning,
    secondsLeft,
    phase,
    currentRep,
    REST_TIME,
    SQUEEZE_TIME,
    TOTAL_REPS,
  ]);

  const handleStartPause = () => {
    if (phase === "idle") {
      // Record session start time
      sessionStartRef.current = Date.now();
      setPhase("squeeze");
      setSecondsLeft(SQUEEZE_TIME);
    }
    setIsRunning((r) => !r);
  };

  const handleExit = () => {
    setIsRunning(false);
    setPhase("idle");
    setSecondsLeft(SQUEEZE_TIME);
    setCurrentRep(1);
    setTotalHoldSeconds(0);
    sessionStartRef.current = null;
  };

  const handleSessionComplete = async () => {
    const sessionDurationSecs = sessionStartRef.current
      ? Math.round((Date.now() - sessionStartRef.current) / 1000)
      : TOTAL_REPS * (SQUEEZE_TIME + REST_TIME);

    await logCompletedSession({
      reps: TOTAL_REPS,
      totalHoldSeconds,
      sessionDurationSecs,
    });

    setCelebrationVisible(false);
    handleExit();
    router.navigate("/");
  };

  const phaseLabel =
    phase === "idle"
      ? "PREPARING"
      : phase === "squeeze"
        ? "SQUEEZE"
        : phase === "rest"
          ? "RELAX & DROP"
          : "COMPLETE";

  const phaseLabelColor =
    phase === "squeeze" ? colors.caramelAccent : colors.espresso;
  const digits = String(secondsLeft).padStart(2, "0");
  const btnLabel =
    phase === "idle"
      ? "Start Trainer"
      : isRunning
        ? "Pause Training"
        : "Resume Holds";

  if (isLoading && !currentBlock) {
    return (
      <SafeAreaView style={styles.safe} edges={["top", "left", "right"]}>
        <View style={styles.loadingWrap}>
          <Loader label="Loading your workout..." />
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.safe} edges={["top", "left", "right"]}>
      <ScrollView
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      >
        {/* Header */}
        <View style={styles.header}>
          <View style={styles.headerCenter}>
            <Text style={styles.headerSub}>
              Week {currentBlock?.week_number} · {currentBlock?.focus_area}
            </Text>
            <Text style={styles.headerTitle}>SQUEEZE & HOLD</Text>
          </View>
          <View style={styles.headerIcon}>
            <MaterialIcons
              name="hourglass-empty"
              size={16}
              color={colors.espresso}
            />
          </View>
        </View>

        {/* Protocol pill */}
        <View style={styles.protocolRow}>
          <View style={styles.protocolPill}>
            <Text style={styles.protocolText}>
              Set {currentSet} of {workout.sets_per_day} · {SQUEEZE_TIME}s hold · {REST_TIME}s rest · {TOTAL_REPS} reps
            </Text>
          </View>
        </View>

        {/* Ring */}
        <View style={styles.ringWrap}>
          <RingTimer size={240} strokeWidth={6} progress={progress}>
            <Text style={[styles.phaseLabel, { color: phaseLabelColor }]}>
              {phaseLabel}
            </Text>
            <Text style={styles.digits}>{digits}</Text>
            <Text style={styles.secondsLabel}>seconds</Text>
          </RingTimer>
        </View>

        {/* Stats */}
        <View style={styles.statsRow}>
          <Card variant="solid" style={styles.statCard}>
            <Text style={styles.statLabel}>Workout Rep</Text>
            <Text style={styles.statValue}>
              {currentRep} / {TOTAL_REPS}
            </Text>
          </Card>
          <Card variant="solid" style={styles.statCard}>
            <Text style={styles.statLabel}>Total Holds</Text>
            <Text style={[styles.statValue, { color: colors.caramelAccent }]}>
              {totalHoldSeconds}s
            </Text>
          </Card>
        </View>

        {/* Focus cue */}
        <Card variant="solid">
          <View style={styles.cueHeader}>
            <MaterialIcons
              name="fingerprint"
              size={14}
              color={colors.caramelAccent}
            />
            <Text style={styles.cueTitle}>Focus Cue</Text>
          </View>
          <Text style={styles.cueText}>
            {FOCUS_CUES[phase] ?? FOCUS_CUES.idle}
          </Text>
          {currentBlock?.coach_note && phase === "idle" && (
            <Text
              style={[styles.cueText, { marginTop: 8, fontStyle: "italic" }]}
            >
              {currentBlock.coach_note}
            </Text>
          )}
        </Card>

        {/* Supplementary schedule */}
        {workout.supplementary && workout.supplementary.length > 0 && (
          <Card variant="solid">
            <SupplementarySchedule
              exercises={workout.supplementary}
              todayExercises={todaySchedule.exercises}
              isRestDay={todaySchedule.isRestDay}
              focusLabel={todaySchedule.focusLabel}
            />
          </Card>
        )}

        {/* Controls */}
        <View style={styles.controls}>
          <Pressable style={styles.exitBtn} onPress={handleExit}>
            <Text style={styles.exitLabel}>Exit</Text>
          </Pressable>
          <Pressable style={styles.startBtn} onPress={handleStartPause}>
            <MaterialIcons
              name={isRunning ? "pause" : "play-arrow"}
              size={16}
              color={colors.white}
            />
            <Text style={styles.startLabel}>{btnLabel}</Text>
          </Pressable>
        </View>
      </ScrollView>

      {/* Celebration modal */}
      <Modal
        visible={celebrationVisible}
        onClose={() => setCelebrationVisible(false)}
      >
        <View style={styles.celebWrap}>
          <View style={styles.celebIcon}>
            <MaterialIcons name="eco" size={28} color={colors.caramelAccent} />
          </View>
          <Text style={styles.celebBadge}>Session Registered</Text>
          <Text style={styles.celebTitle}>Set {currentSet} Complete!</Text>
          <Text style={styles.celebBody}>
            {currentSet < workout.sets_per_day
              ? `Beautifully executed. Rest up and come back later to complete Set ${currentSet + 1}.`
              : `Amazing work! You've completed all ${workout.sets_per_day} sets for today. Week ${currentBlock?.week_number} progress logged.`}
          </Text>
          <Card variant="sunken" style={styles.metricsCard}>
            <View style={styles.metricsHeader}>
              <Text style={styles.metricsHeaderLabel}>Session Metrics</Text>
              <Text style={styles.metricsLoggedBadge}>Logged ✓</Text>
            </View>
            <View style={styles.metricRow}>
              <Text style={styles.metricKey}>Completed Holds</Text>
              <Text style={styles.metricVal}>{TOTAL_REPS} Reps</Text>
            </View>
            <View style={styles.metricRow}>
              <Text style={styles.metricKey}>Total Tension Time</Text>
              <Text style={styles.metricVal}>{totalHoldSeconds}s</Text>
            </View>
            <View style={styles.metricRow}>
              <Text style={styles.metricKey}>Hold Duration</Text>
              <Text style={styles.metricVal}>{SQUEEZE_TIME}s per rep</Text>
            </View>
          </Card>
          <Button label="Back to Dashboard" onPress={handleSessionComplete} />
        </View>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.alabasterPaper },
  content: { padding: 20, paddingBottom: 32, gap: 16 },
  loadingWrap: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    gap: 12,
  },
  loadingText: {
    fontFamily: fonts.sans.regular,
    fontSize: 13,
    color: colors.sandMuted,
  },

  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 44,
  },
  headerCenter: { alignItems: "center", flex: 1 },
  headerSub: {
    fontFamily: fonts.sans.bold,
    fontSize: 9,
    letterSpacing: 1.5,
    textTransform: "uppercase",
    color: colors.sandMuted,
    textAlign: "center",
  },
  headerTitle: {
    fontFamily: fonts.sans.bold,
    fontSize: 12,
    letterSpacing: 1.2,
    color: colors.espresso,
  },
  headerIcon: {
    position: "absolute",
    right: 0,
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: `${colors.espresso}0D`,
    alignItems: "center",
    justifyContent: "center",
  },

  protocolRow: { alignItems: "center" },
  protocolPill: {
    backgroundColor: `${colors.caramelAccent}1A`,
    paddingHorizontal: 14,
    paddingVertical: 6,
    borderRadius: 20,
  },
  protocolText: {
    fontFamily: fonts.sans.semiBold,
    fontSize: 11,
    color: colors.caramelAccent,
  },

  ringWrap: { alignItems: "center", paddingVertical: 8 },
  phaseLabel: {
    fontFamily: fonts.sans.extraBold,
    fontSize: 10,
    letterSpacing: 2.5,
    textTransform: "uppercase",
  },
  digits: {
    fontFamily: fonts.serif.bold,
    fontSize: 52,
    color: colors.espresso,
    lineHeight: 60,
  },
  secondsLabel: {
    fontFamily: fonts.sans.bold,
    fontSize: 9,
    letterSpacing: 1.5,
    textTransform: "uppercase",
    color: colors.sandMuted,
  },

  statsRow: { flexDirection: "row", gap: 12 },
  statCard: { flex: 1, alignItems: "center" },
  statLabel: {
    fontFamily: fonts.sans.bold,
    fontSize: 9,
    letterSpacing: 1.2,
    textTransform: "uppercase",
    color: colors.sandMuted,
    marginBottom: 4,
  },
  statValue: {
    fontFamily: fonts.serif.bold,
    fontSize: 18,
    color: colors.espresso,
  },

  cueHeader: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    marginBottom: 8,
  },
  cueTitle: {
    fontFamily: fonts.sans.bold,
    fontSize: 10,
    letterSpacing: 1.2,
    textTransform: "uppercase",
    color: colors.espresso,
  },
  cueText: {
    fontFamily: fonts.sans.medium,
    fontSize: 12,
    color: colors.sandMuted,
    lineHeight: 18,
  },

  controls: { flexDirection: "row", gap: 12, marginTop: 4 },
  exitBtn: {
    flex: 1,
    paddingVertical: 14,
    borderRadius: 30,
    backgroundColor: `${colors.espresso}0D`,
    borderWidth: 1,
    borderColor: `${colors.espresso}1A`,
    alignItems: "center",
    justifyContent: "center",
  },
  exitLabel: {
    fontFamily: fonts.sans.bold,
    fontSize: 10,
    letterSpacing: 1.5,
    textTransform: "uppercase",
    color: colors.espresso,
  },
  startBtn: {
    flex: 2,
    flexDirection: "row",
    paddingVertical: 14,
    borderRadius: 30,
    backgroundColor: colors.espresso,
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
  },
  startLabel: {
    fontFamily: fonts.sans.bold,
    fontSize: 10,
    letterSpacing: 1.5,
    textTransform: "uppercase",
    color: colors.white,
  },

  celebWrap: { alignItems: "center", gap: 12 },
  celebIcon: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: `${colors.caramelAccent}1A`,
    borderWidth: 1,
    borderColor: `${colors.caramelAccent}33`,
    alignItems: "center",
    justifyContent: "center",
  },
  celebBadge: {
    fontFamily: fonts.sans.extraBold,
    fontSize: 9,
    letterSpacing: 2,
    textTransform: "uppercase",
    color: colors.caramelAccent,
  },
  celebTitle: {
    fontFamily: fonts.serif.bold,
    fontSize: 22,
    color: colors.espresso,
  },
  celebBody: {
    fontFamily: fonts.sans.medium,
    fontSize: 12,
    color: colors.sandMuted,
    textAlign: "center",
    lineHeight: 18,
  },
  metricsCard: { width: "100%", gap: 8 },
  metricsHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 4,
  },
  metricsHeaderLabel: {
    fontFamily: fonts.sans.bold,
    fontSize: 9,
    letterSpacing: 1.2,
    textTransform: "uppercase",
    color: colors.sandMuted,
  },
  metricsLoggedBadge: {
    fontFamily: fonts.sans.bold,
    fontSize: 9,
    color: colors.caramelAccent,
  },
  metricRow: { flexDirection: "row", justifyContent: "space-between" },
  metricKey: {
    fontFamily: fonts.sans.medium,
    fontSize: 12,
    color: colors.sandMuted,
  },
  metricVal: {
    fontFamily: fonts.sans.bold,
    fontSize: 12,
    color: colors.espresso,
  },
});
