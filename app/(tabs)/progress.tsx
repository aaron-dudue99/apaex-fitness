import { Card } from "@/components/ui/card";
import { colors, fonts } from "@/theme";
import { MaterialIcons } from "@expo/vector-icons";
import { ScrollView, StyleSheet, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

// Mock data — wired from storage in integration phase
const STATS = {
  streak: 5,
  totalSessions: 23,
  totalHoldTime: 1150,
  bestStreak: 8,
};
const WEEK_DAYS = ["M", "T", "W", "T", "F", "S", "S"];
const TODAY_INDEX = 4;
const BAR_HEIGHTS = [32, 48, 40, 56, 64, 16, 12];
const BAR_MAX = Math.max(...BAR_HEIGHTS);

const RECENT_SESSIONS = [
  { day: "Friday", date: "Jun 27", reps: 10, holdTime: 50 },
  { day: "Thursday", date: "Jun 26", reps: 10, holdTime: 50 },
  { day: "Wednesday", date: "Jun 25", reps: 8, holdTime: 40 },
  { day: "Tuesday", date: "Jun 24", reps: 10, holdTime: 50 },
  { day: "Monday", date: "Jun 23", reps: 6, holdTime: 30 },
];

function formatTime(s: number) {
  const m = Math.floor(s / 60);
  const sec = s % 60;
  return m > 0 ? `${m}m ${sec}s` : `${sec}s`;
}

export default function ProgressScreen() {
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
              value: STATS.streak,
              label: "Day Streak",
            },
            {
              icon: "self-improvement",
              value: STATS.totalSessions,
              label: "Sessions",
            },
            {
              icon: "emoji-events",
              value: STATS.bestStreak,
              label: "Best Streak",
            },
          ].map((s, i) => (
            <Card key={i} variant="solid" style={styles.statCard}>
              <MaterialIcons
                name={s.icon as any}
                size={18}
                color={colors.caramelAccent}
              />
              <Text style={styles.statValue}>{s.value}</Text>
              <Text style={styles.statLabel}>{s.label}</Text>
            </Card>
          ))}
        </View>

        {/* Total hold time */}
        <Card variant="solid">
          <Text style={styles.sectionLabel}>Total Hold Time</Text>
          <View style={styles.totalTimeRow}>
            <Text style={styles.totalTimeValue}>
              {formatTime(STATS.totalHoldTime)}
            </Text>
            <View style={styles.badge}>
              <Text style={styles.badgeText}>All Time</Text>
            </View>
          </View>
        </Card>

        {/* Bar chart */}
        <Card variant="solid">
          <View style={styles.chartHeader}>
            <View>
              <Text style={styles.sectionLabel}>Stamina Benchmark</Text>
              <Text style={styles.chartTitle}>Weekly Hold Threshold Trend</Text>
            </View>
            <Text style={styles.maxLabel}>Max Limit</Text>
          </View>
          <View style={styles.barChart}>
            {BAR_HEIGHTS.map((h, i) => {
              const isToday = i === TODAY_INDEX;
              const isFuture = i > TODAY_INDEX;
              return (
                <View
                  key={i}
                  style={[styles.barCol, isFuture && { opacity: 0.4 }]}
                >
                  <View
                    style={[
                      styles.bar,
                      { height: (h / BAR_MAX) * 80 },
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

        {/* Recent sessions */}
        <View>
          <View style={styles.sectionHeaderRow}>
            <Text style={styles.sectionLabel}>Recent Sessions</Text>
            <Text style={styles.seeAllLabel}>Last 5</Text>
          </View>
          {RECENT_SESSIONS.map((s, i) => (
            <Card key={i} variant="solid" style={styles.sessionRow}>
              <View style={styles.sessionLeft}>
                <View style={styles.sessionIcon}>
                  <MaterialIcons
                    name="fitness-center"
                    size={16}
                    color={colors.caramelAccent}
                  />
                </View>
                <View>
                  <Text style={styles.sessionDay}>{s.day}</Text>
                  <Text style={styles.sessionDate}>{s.date}</Text>
                </View>
              </View>
              <View style={styles.sessionRight}>
                <Text style={styles.sessionReps}>{s.reps} reps</Text>
                <Text style={styles.sessionHold}>{s.holdTime}s hold</Text>
              </View>
            </Card>
          ))}
        </View>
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
  },
  totalTimeRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginTop: 6,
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

  chartHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
    marginBottom: 4,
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

  sectionHeaderRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 10,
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
});
