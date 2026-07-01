import { Card } from "@/components/ui/card";
import { MaterialIcons } from "@expo/vector-icons";
import { ScrollView, StyleSheet, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useProgram } from "../../context/ProgramContext";
import { colors, fonts } from "../../theme";

const WEEK_DAYS = ["M", "T", "W", "T", "F", "S", "S"];

function getDayOfWeek(): number {
  const day = new Date().getDay();
  return day === 0 ? 6 : day - 1;
}

function formatTime(s: number) {
  const m = Math.floor(s / 60);
  const sec = s % 60;
  return m > 0 ? `${m}m ${sec}s` : `${sec}s`;
}

function getBarHeights(streak: number): number[] {
  const todayIndex = getDayOfWeek();
  return WEEK_DAYS.map((_, i) => {
    if (i > todayIndex) return 12;
    if (i === todayIndex) return 64;
    const diff = todayIndex - i;
    return diff <= streak ? 48 : 16;
  });
}

export default function ProgressScreen() {
  const { program, currentBlock, userState } = useProgram();
  const todayIndex = getDayOfWeek();
  const barHeights = getBarHeights(userState.streak);

  // Total hold time estimate from streak × reps × hold duration
  const holdPerSession =
    (currentBlock?.workout.slow_reps ?? 10) *
    (currentBlock?.workout.slow_hold_seconds ?? 5);
  const estimatedTotalHold = userState.streak * holdPerSession;

  // Week progress — how many weeks completed out of 12
  const weeksCompleted = Math.max(0, userState.currentWeek - 1);
  const programProgress = weeksCompleted / (program?.duration_weeks ?? 12);

  return (
    <SafeAreaView style={styles.safe} edges={["top", "left", "right"]}>
      <ScrollView
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      >
        {/* Header */}
        <View>
          <Text style={styles.headerSub}>Your Journey</Text>
          <Text style={styles.headerTitle}>Progress</Text>
        </View>

        {/* 3 stat cards */}
        <View style={styles.statsRow}>
          {[
            {
              icon: "local-fire-department",
              value: userState.streak,
              label: "Day Streak",
              color: colors.caramelAccent,
            },
            {
              icon: "self-improvement",
              value: userState.currentWeek,
              label: "Current Week",
              color: colors.espresso,
            },
            {
              icon: "fitness-center",
              value: userState.completedRepsToday,
              label: "Reps Today",
              color: colors.caramelAccent,
            },
          ].map((s, i) => (
            <Card key={i} variant="solid" style={styles.statCard}>
              <MaterialIcons name={s.icon as any} size={18} color={s.color} />
              <Text style={[styles.statValue, { color: s.color }]}>
                {s.value}
              </Text>
              <Text style={styles.statLabel}>{s.label}</Text>
            </Card>
          ))}
        </View>

        {/* Total hold time */}
        <Card variant="solid">
          <Text style={styles.sectionLabel}>Estimated Total Hold Time</Text>
          <View style={styles.totalTimeRow}>
            <Text style={styles.totalTimeValue}>
              {formatTime(estimatedTotalHold)}
            </Text>
            <View style={styles.badge}>
              <Text style={styles.badgeText}>All Time</Text>
            </View>
          </View>
          <Text style={styles.totalTimeNote}>
            Based on {userState.streak} sessions ×{" "}
            {currentBlock?.workout.slow_reps ?? 10} reps ×{" "}
            {currentBlock?.workout.slow_hold_seconds ?? 5}s hold. Precise
            session logs unlock after account setup.
          </Text>
        </Card>

        {/* Program progress */}
        <Card variant="solid">
          <View style={styles.rowBetween}>
            <View>
              <Text style={styles.sectionLabel}>Program Progress</Text>
              <Text style={styles.chartTitle}>
                {program?.title ?? "Tala Stamina Protocol"}
              </Text>
            </View>
            <Text style={styles.progressPercent}>
              {Math.round(programProgress * 100)}%
            </Text>
          </View>

          {/* Progress bar */}
          <View style={styles.progressTrack}>
            <View
              style={[
                styles.progressFill,
                { width: `${Math.round(programProgress * 100)}%` },
              ]}
            />
          </View>

          <View style={styles.rowBetween}>
            <Text style={styles.progressNote}>
              Week {userState.currentWeek} of {program?.duration_weeks ?? 12}
            </Text>
            <Text style={styles.progressNote}>
              {currentBlock?.title ?? "—"}
            </Text>
          </View>
        </Card>

        {/* Weekly bar chart */}
        <Card variant="solid">
          <View style={[styles.rowBetween, { marginBottom: 4 }]}>
            <View>
              <Text style={styles.sectionLabel}>Stamina Benchmark</Text>
              <Text style={styles.chartTitle}>Weekly Activity</Text>
            </View>
            <Text style={styles.maxLabel}>This Week</Text>
          </View>
          <View style={styles.barChart}>
            {barHeights.map((h, i) => {
              const isToday = i === todayIndex;
              const isFuture = i > todayIndex;
              return (
                <View
                  key={i}
                  style={[styles.barCol, isFuture && { opacity: 0.4 }]}
                >
                  <View
                    style={[
                      styles.bar,
                      { height: h },
                      isToday ? styles.barToday : styles.barPast,
                    ]}
                  />
                  <Text
                    style={[styles.barLabel, isToday && styles.barLabelToday]}
                  >
                    {WEEK_DAYS[i]}
                  </Text>
                </View>
              );
            })}
          </View>
        </Card>

        {/* Current week block info */}
        {currentBlock && (
          <Card variant="solid">
            <Text style={styles.sectionLabel}>Current Week Focus</Text>
            <Text style={styles.blockTitle}>{currentBlock.title}</Text>
            <Text style={styles.blockFocus}>{currentBlock.focus_area}</Text>
            <View style={styles.blockParams}>
              {[
                {
                  label: "Slow Reps",
                  value: `${currentBlock.workout.slow_reps}`,
                },
                {
                  label: "Hold",
                  value: `${currentBlock.workout.slow_hold_seconds}s`,
                },
                {
                  label: "Rest",
                  value: `${currentBlock.workout.slow_rest_seconds}s`,
                },
                {
                  label: "Sets/Day",
                  value: `${currentBlock.workout.sets_per_day}`,
                },
              ].map((p, i) => (
                <View key={i} style={styles.paramCell}>
                  <Text style={styles.paramValue}>{p.value}</Text>
                  <Text style={styles.paramLabel}>{p.label}</Text>
                </View>
              ))}
            </View>
            <Text style={styles.coachNote}>{currentBlock.coach_note}</Text>
          </Card>
        )}

        {/* Source attribution */}
        <Card variant="sunken">
          <View style={styles.sourceRow}>
            <MaterialIcons
              name="verified"
              size={14}
              color={colors.caramelAccent}
            />
            <Text style={styles.sourceText}>
              Protocol sourced from BAUS (Jan 2025) and Prostate Cancer UK
              (April 2025) clinical guidelines.
            </Text>
          </View>
        </Card>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.alabasterPaper },
  content: { padding: 20, paddingBottom: 32, gap: 16 },

  headerSub: {
    fontFamily: fonts.sans.semiBold,
    fontSize: 10,
    letterSpacing: 1.5,
    textTransform: "uppercase",
    color: colors.sandMuted,
  },
  headerTitle: {
    fontFamily: fonts.serif.bold,
    fontSize: 28,
    color: colors.espresso,
  },

  statsRow: { flexDirection: "row", gap: 10 },
  statCard: { flex: 1, alignItems: "center", gap: 4 },
  statValue: {
    fontFamily: fonts.serif.bold,
    fontSize: 22,
    color: colors.espresso,
  },
  statLabel: {
    fontFamily: fonts.sans.semiBold,
    fontSize: 9,
    letterSpacing: 0.8,
    textTransform: "uppercase",
    color: colors.sandMuted,
    textAlign: "center",
  },

  sectionLabel: {
    fontFamily: fonts.sans.semiBold,
    fontSize: 10,
    letterSpacing: 1,
    textTransform: "uppercase",
    color: colors.sandMuted,
    marginBottom: 4,
  },
  rowBetween: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },

  totalTimeRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginTop: 4,
  },
  totalTimeValue: {
    fontFamily: fonts.serif.bold,
    fontSize: 32,
    color: colors.espresso,
  },
  totalTimeNote: {
    fontFamily: fonts.sans.regular,
    fontSize: 10,
    color: colors.sandMuted,
    lineHeight: 15,
    marginTop: 8,
  },
  badge: {
    backgroundColor: `${colors.caramelAccent}1A`,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
  },
  badgeText: {
    fontFamily: fonts.sans.bold,
    fontSize: 10,
    color: colors.caramelAccent,
  },

  chartTitle: {
    fontFamily: fonts.sans.bold,
    fontSize: 12,
    color: colors.espresso,
    marginTop: 2,
  },
  maxLabel: {
    fontFamily: fonts.sans.bold,
    fontSize: 9,
    color: colors.caramelAccent,
  },

  progressPercent: {
    fontFamily: fonts.serif.bold,
    fontSize: 28,
    color: colors.caramelAccent,
  },
  progressTrack: {
    height: 6,
    backgroundColor: `${colors.espresso}1A`,
    borderRadius: 3,
    marginVertical: 10,
    overflow: "hidden",
  },
  progressFill: {
    height: "100%",
    backgroundColor: colors.espresso,
    borderRadius: 3,
  },
  progressNote: {
    fontFamily: fonts.sans.regular,
    fontSize: 10,
    color: colors.sandMuted,
  },

  barChart: {
    flexDirection: "row",
    alignItems: "flex-end",
    justifyContent: "space-between",
    height: 90,
    marginTop: 16,
  },
  barCol: { flex: 1, alignItems: "center", justifyContent: "flex-end", gap: 6 },
  bar: { width: 10, borderRadius: 3 },
  barPast: { backgroundColor: `${colors.espresso}1A` },
  barToday: { backgroundColor: colors.espresso },
  barLabel: {
    fontFamily: fonts.sans.bold,
    fontSize: 8,
    color: colors.sandMuted,
  },
  barLabelToday: { color: colors.espresso, fontFamily: fonts.sans.extraBold },

  blockTitle: {
    fontFamily: fonts.serif.semiBold,
    fontSize: 18,
    color: colors.espresso,
    marginBottom: 2,
  },
  blockFocus: {
    fontFamily: fonts.sans.bold,
    fontSize: 10,
    letterSpacing: 1,
    textTransform: "uppercase",
    color: colors.caramelAccent,
    marginBottom: 12,
  },
  blockParams: { flexDirection: "row", gap: 8, marginBottom: 12 },
  paramCell: {
    flex: 1,
    alignItems: "center",
    backgroundColor: `${colors.espresso}0D`,
    borderRadius: 10,
    paddingVertical: 8,
  },
  paramValue: {
    fontFamily: fonts.serif.bold,
    fontSize: 16,
    color: colors.espresso,
  },
  paramLabel: {
    fontFamily: fonts.sans.bold,
    fontSize: 8,
    textTransform: "uppercase",
    letterSpacing: 0.8,
    color: colors.sandMuted,
    marginTop: 2,
  },
  coachNote: {
    fontFamily: fonts.sans.regular,
    fontSize: 11,
    color: colors.sandMuted,
    lineHeight: 17,
  },

  sourceRow: { flexDirection: "row", alignItems: "flex-start", gap: 8 },
  sourceText: {
    fontFamily: fonts.sans.regular,
    fontSize: 11,
    color: colors.sandMuted,
    lineHeight: 16,
    flex: 1,
  },
});
