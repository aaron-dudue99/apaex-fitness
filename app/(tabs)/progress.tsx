import { Card } from "@/components/ui/card";
import { Loader } from "@/components/ui/loader";
import { MaterialIcons } from "@expo/vector-icons";
import { useFocusEffect } from "expo-router";
import { useCallback, useState } from "react";
import {
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useProgram } from "../../context/ProgramContext";
import { fetchLogStats, fetchRecentLogs, WorkoutLog } from "../../lib/logs";
import { colors, fonts } from "../../theme";

const WEEK_DAYS = ["M", "T", "W", "T", "F", "S", "S"];

function getDayOfWeek(): number {
  const day = new Date().getDay();
  return day === 0 ? 6 : day - 1;
}

function formatTime(s: number): string {
  if (s === 0) return "0s";
  const h = Math.floor(s / 3600);
  const m = Math.floor((s % 3600) / 60);
  const sec = s % 60;
  if (h > 0) return `${h}h ${m}m`;
  if (m > 0) return `${m}m ${sec}s`;
  return `${sec}s`;
}

function formatDate(iso: string): { day: string; date: string } {
  const d = new Date(iso);
  return {
    day: d.toLocaleDateString("en-US", { weekday: "long" }),
    date: d.toLocaleDateString("en-US", { month: "short", day: "numeric" }),
  };
}

// Build bar heights from real logs for this week
function buildWeekBars(logs: WorkoutLog[]): {
  heights: number[];
  hasData: boolean;
} {
  const today = new Date();
  const todayIndex = getDayOfWeek();

  const dayTotals = WEEK_DAYS.map((_, i) => {
    const diff = i - todayIndex;
    const date = new Date(today);
    date.setDate(date.getDate() + diff);
    const dateStr = date.toISOString().split("T")[0];

    const dayLogs = logs.filter((log) => log.completed_at.startsWith(dateStr));
    return dayLogs.reduce((sum, l) => sum + (l.total_hold_seconds ?? 0), 0);
  });

  const max = Math.max(...dayTotals, 1);
  const hasData = dayTotals.some((v) => v > 0);

  return {
    heights: dayTotals.map((v) => Math.max((v / max) * 72, v > 0 ? 8 : 0)),
    hasData,
  };
}

export default function ProgressScreen() {
  const { program, currentBlock, userState, profileId } = useProgram();
  const todayIndex = getDayOfWeek();

  const [logs, setLogs] = useState<WorkoutLog[]>([]);
  const [stats, setStats] = useState({ totalSessions: 0, totalHoldSeconds: 0 });
  const [isLoadingLogs, setIsLoadingLogs] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const loadLogs = useCallback(async () => {
    if (!profileId) return;
    const [recent, logStats] = await Promise.all([
      fetchRecentLogs(profileId, 30),
      fetchLogStats(profileId),
    ]);
    setLogs(recent);
    setStats(logStats);
    setIsLoadingLogs(false);
  }, [profileId]);

  // Reload every time the tab comes into focus
  useFocusEffect(
    useCallback(() => {
      setIsLoadingLogs(true);
      loadLogs();
    }, [loadLogs]),
  );

  const handleRefresh = async () => {
    setRefreshing(true);
    await loadLogs();
    setRefreshing(false);
  };

  const weeksCompleted = Math.max(0, userState.currentWeek - 1);
  const programProgress = weeksCompleted / (program?.duration_weeks ?? 12);
  const { heights: barHeights, hasData: hasWeekData } = buildWeekBars(logs);
  const recentSessions = logs.slice(0, 8);

  return (
    <SafeAreaView style={styles.safe} edges={["top", "left", "right"]}>
      <ScrollView
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={handleRefresh}
            tintColor={colors.caramelAccent}
          />
        }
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
              value: stats.totalSessions,
              label: "Sessions",
              color: colors.espresso,
            },
            {
              icon: "fitness-center",
              value: `W${userState.currentWeek}`,
              label: "Current Week",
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
          <Text style={styles.sectionLabel}>Total Hold Time</Text>
          {isLoadingLogs ? (
            <View style={{ marginTop: 8 }}>
              <Loader size={20} />
            </View>
          ) : (
            <View style={styles.totalTimeRow}>
              <Text style={styles.totalTimeValue}>
                {formatTime(stats.totalHoldSeconds)}
              </Text>
              <View style={styles.badge}>
                <Text style={styles.badgeText}>All Time</Text>
              </View>
            </View>
          )}
        </Card>

        {/* Program progress */}
        <Card variant="solid">
          <View style={styles.rowBetween}>
            <View>
              <Text style={styles.sectionLabel}>Protocol Progress</Text>
              <Text style={styles.chartTitle}>
                {program?.title ?? "Tala Stamina Protocol"}
              </Text>
            </View>
            <Text style={styles.progressPercent}>
              {Math.round(programProgress * 100)}%
            </Text>
          </View>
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
              <Text style={styles.sectionLabel}>Weekly Activity</Text>
              <Text style={styles.chartTitle}>Hold Seconds Per Day</Text>
            </View>
            <Text style={styles.maxLabel}>This Week</Text>
          </View>

          {isLoadingLogs ? (
            <View style={{ marginVertical: 24 }}>
              <Loader size={20} />
            </View>
          ) : (
            <>
              <View style={styles.barChart}>
                {barHeights.map((h, i) => {
                  const isToday = i === todayIndex;
                  const isFuture = i > todayIndex;
                  return (
                    <View
                      key={i}
                      style={[styles.barCol, isFuture && { opacity: 0.35 }]}
                    >
                      <View
                        style={[
                          styles.bar,
                          { height: Math.max(h, 4) },
                          isToday && h > 0
                            ? styles.barToday
                            : h > 0
                              ? styles.barDone
                              : styles.barEmpty,
                        ]}
                      />
                      <Text
                        style={[
                          styles.barLabel,
                          isToday && styles.barLabelToday,
                        ]}
                      >
                        {WEEK_DAYS[i]}
                      </Text>
                    </View>
                  );
                })}
              </View>
              {!hasWeekData && (
                <Text style={styles.emptyNote}>
                  Complete your first session this week to see activity here.
                </Text>
              )}
            </>
          )}
        </Card>

        {/* Current week focus */}
        {currentBlock && (
          <Card variant="solid">
            <Text style={styles.sectionLabel}>Current Week Focus</Text>
            <Text style={styles.blockTitle}>{currentBlock.title}</Text>
            <Text style={styles.blockFocus}>{currentBlock.focus_area}</Text>
            <View style={styles.blockParams}>
              {[
                {
                  label: "Hold",
                  value: `${currentBlock.workout.slow_hold_seconds}s`,
                },
                {
                  label: "Rest",
                  value: `${currentBlock.workout.slow_rest_seconds}s`,
                },
                { label: "Reps", value: `${currentBlock.workout.slow_reps}` },
                {
                  label: "Sets",
                  value: `${currentBlock.workout.sets_per_day}/day`,
                },
              ].map((p, i) => (
                <View key={i} style={styles.paramCell}>
                  <Text style={styles.paramValue}>{p.value}</Text>
                  <Text style={styles.paramLabel}>{p.label}</Text>
                </View>
              ))}
            </View>
          </Card>
        )}

        {/* Recent sessions */}
        <View>
          <View style={[styles.rowBetween, { marginBottom: 10 }]}>
            <Text style={styles.sectionLabel}>Recent Sessions</Text>
            {stats.totalSessions > 0 && (
              <Text style={styles.seeAllLabel}>
                {stats.totalSessions} total
              </Text>
            )}
          </View>

          {isLoadingLogs ? (
            <Loader size={20} />
          ) : recentSessions.length === 0 ? (
            <Card variant="sunken">
              <Text style={styles.emptyNote}>
                No sessions logged yet. Complete your first workout to see
                history here.
              </Text>
            </Card>
          ) : (
            recentSessions.map((log, i) => {
              const { day, date } = formatDate(log.completed_at);
              return (
                <Card key={log.id} variant="solid" style={styles.sessionRow}>
                  <View style={styles.sessionLeft}>
                    <View style={styles.sessionIcon}>
                      <MaterialIcons
                        name="fitness-center"
                        size={16}
                        color={colors.caramelAccent}
                      />
                    </View>
                    <View>
                      <Text style={styles.sessionDay}>{day}</Text>
                      <Text style={styles.sessionDate}>{date}</Text>
                    </View>
                  </View>
                  <View style={styles.sessionRight}>
                    <Text style={styles.sessionReps}>
                      {log.completed_slow_reps} reps
                    </Text>
                    <Text style={styles.sessionHold}>
                      {log.total_hold_seconds}s hold
                    </Text>
                  </View>
                </Card>
              );
            })
          )}
        </View>

        {/* Attribution */}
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
    fontSize: 20,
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
  bar: { width: 10, borderRadius: 3, minHeight: 4 },
  barEmpty: { backgroundColor: `${colors.espresso}0D` },
  barDone: { backgroundColor: `${colors.espresso}33` },
  barToday: { backgroundColor: colors.espresso },
  barLabel: {
    fontFamily: fonts.sans.bold,
    fontSize: 8,
    color: colors.sandMuted,
  },
  barLabelToday: { color: colors.espresso, fontFamily: fonts.sans.extraBold },
  emptyNote: {
    fontFamily: fonts.sans.regular,
    fontSize: 11,
    color: colors.sandMuted,
    textAlign: "center",
    paddingVertical: 8,
    lineHeight: 16,
  },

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

  seeAllLabel: {
    fontFamily: fonts.sans.medium,
    fontSize: 11,
    color: colors.sandMuted,
  },
  sessionRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 8,
  },
  sessionLeft: { flexDirection: "row", alignItems: "center", gap: 12 },
  sessionIcon: {
    width: 36,
    height: 36,
    borderRadius: 10,
    backgroundColor: `${colors.caramelAccent}0D`,
    alignItems: "center",
    justifyContent: "center",
  },
  sessionDay: {
    fontFamily: fonts.sans.bold,
    fontSize: 13,
    color: colors.espresso,
  },
  sessionDate: {
    fontFamily: fonts.sans.regular,
    fontSize: 11,
    color: colors.sandMuted,
  },
  sessionRight: { alignItems: "flex-end" },
  sessionReps: {
    fontFamily: fonts.sans.bold,
    fontSize: 13,
    color: colors.espresso,
  },
  sessionHold: {
    fontFamily: fonts.sans.regular,
    fontSize: 11,
    color: colors.caramelAccent,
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
