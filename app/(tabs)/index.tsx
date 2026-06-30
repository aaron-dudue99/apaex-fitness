import { Card } from "@/components/ui/card";
import { RingTimer } from "@/components/ui/ring-timer";
import { MaterialIcons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import { useState } from "react";
import { Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { colors, fonts } from "../../theme";

const STREAK = 5;
const COMPLETED_REPS = 5;
const TOTAL_REPS = 10;
const SQUEEZE_SECS = 5;
const REST_SECS = 5;

const WEEK_DAYS = ["M", "T", "W", "T", "F", "S", "S"];
const TODAY_INDEX = 4;
const COMPLETED_DAYS = [0, 1, 2, 3];

const BAR_HEIGHTS = [32, 48, 40, 56, 64, 16, 12];

const ROUTINE = [
  {
    id: 1,
    icon: "explore",
    title: "Groin Fitness Prep",
    subtitle: "Bridges & squats (10 reps each)",
  },
  {
    id: 2,
    icon: "grain",
    title: "Diaphragmatic Breaths",
    subtitle: "Full pelvic release (2 mins)",
  },
];

export default function HomeScreen() {
  const router = useRouter();
  const [checked, setChecked] = useState<Record<number, boolean>>({});

  const toggleCheck = (id: number) => {
    setChecked((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  return (
    <SafeAreaView style={styles.safe} edges={["top", "left", "right"]}>
      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* ── Header ── */}
        <View style={styles.header}>
          <View style={styles.headerLeft}>
            <View style={styles.avatar}>
              <Text style={styles.avatarText}>ap</Text>
            </View>
            <View>
              <Text style={styles.headerLabel}>Today&apos;s Practice</Text>
              <Text style={styles.headerTitle}>Quiet Control</Text>
            </View>
          </View>
          <View style={styles.streakBadge}>
            <MaterialIcons
              name="local-fire-department"
              size={14}
              color={colors.caramelAccent}
            />
            <Text style={styles.streakText}>{STREAK} Day Streak</Text>
          </View>
        </View>

        {/* ── Consistency Roadmap ── */}
        <Card variant="solid" style={styles.section}>
          <View style={styles.rowBetween}>
            <Text style={styles.cardLabel}>Consistency Roadmap</Text>
            <Text style={styles.activeCycleLabel}>Active Cycle</Text>
          </View>
          <View style={styles.weekStrip}>
            {WEEK_DAYS.map((day, i) => {
              const isToday = i === TODAY_INDEX;
              const isDone = COMPLETED_DAYS.includes(i);
              const isFuture = i > TODAY_INDEX;

              return (
                <View
                  key={i}
                  style={[
                    styles.dayCell,
                    isToday && styles.dayCellToday,
                    !isToday && !isFuture && styles.dayCellPast,
                    isFuture && styles.dayCellFuture,
                  ]}
                >
                  <Text
                    style={[styles.dayLabel, isToday && styles.dayLabelToday]}
                  >
                    {day}
                  </Text>
                  {isToday ? (
                    // Today shows the date number
                    <Text style={styles.dayNumberToday}>18</Text>
                  ) : isDone ? (
                    // Completed days show checkmark
                    <MaterialIcons
                      name="check"
                      size={12}
                      color={colors.caramelAccent}
                    />
                  ) : (
                    // Future days show next dates
                    <Text style={styles.dayNumber}>
                      {18 + (i - TODAY_INDEX)}
                    </Text>
                  )}
                </View>
              );
            })}
          </View>
        </Card>

        {/* ── Goal Progress ── */}
        <Card variant="solid" style={[styles.section, styles.rowBetween]}>
          <View style={styles.goalLeft}>
            <Text style={styles.targetFocusLabel}>Target Focus</Text>
            <Text style={styles.goalTitle}>Performance Build</Text>
            <Text style={styles.goalSub}>Target: {TOTAL_REPS} holds daily</Text>
            <Pressable style={styles.customizePill}>
              <Text style={styles.customizePillText}>Customize Plan</Text>
            </Pressable>
          </View>

          {/* Mini ring — reusing our RingTimer */}
          <RingTimer
            size={96}
            strokeWidth={5}
            progress={COMPLETED_REPS / TOTAL_REPS}
          >
            <Text style={styles.ringFraction}>
              {COMPLETED_REPS}/{TOTAL_REPS}
            </Text>
            <Text style={styles.ringLabel}>Reps</Text>
          </RingTimer>
        </Card>

        {/* ── Core Routine ── */}
        <View style={styles.section}>
          <View style={[styles.rowBetween, { marginBottom: 10 }]}>
            <Text style={styles.cardLabel}>Core Routine</Text>
            <Text style={styles.stepsLabel}>3 steps</Text>
          </View>

          {/* Checklist items 1 & 2 */}
          {ROUTINE.map((item) => (
            <Card key={item.id} variant="solid" style={styles.routineItem}>
              <View style={styles.routineLeft}>
                <View style={styles.routineIconWrap}>
                  <MaterialIcons
                    name={item.icon as any}
                    size={20}
                    color={colors.caramelAccent}
                  />
                </View>
                <View>
                  <Text style={styles.routineTitle}>{item.title}</Text>
                  <Text style={styles.routineSub}>{item.subtitle}</Text>
                </View>
              </View>
              <Pressable
                onPress={() => toggleCheck(item.id)}
                style={[
                  styles.checkCircle,
                  checked[item.id] && styles.checkCircleDone,
                ]}
              >
                {checked[item.id] && (
                  <MaterialIcons
                    name="check"
                    size={12}
                    color={colors.caramelAccent}
                  />
                )}
              </Pressable>
            </Card>
          ))}

          {/* Item 3 — navigates to trainer */}
          <Card
            variant="sunken"
            style={[styles.routineItem, styles.routineItemActive]}
          >
            <View style={styles.routineLeft}>
              <View style={[styles.routineIconWrap, styles.routineIconDark]}>
                <MaterialIcons
                  name="hourglass-empty"
                  size={20}
                  color={colors.espresso}
                />
              </View>
              <View>
                <Text style={styles.routineTitle}>Target PC Hold</Text>
                <Text style={styles.routineSub}>
                  {SQUEEZE_SECS}s contract • {REST_SECS}s rest
                </Text>
              </View>
            </View>
            <Pressable
              style={styles.startPill}
              onPress={() => router.push("/trainer")}
            >
              <Text style={styles.startPillText}>Start</Text>
              <MaterialIcons name="play-arrow" size={12} color={colors.white} />
            </Pressable>
          </Card>
        </View>

        {/* ── Weekly Bar Chart ── */}
        <Card variant="solid" style={styles.section}>
          <View style={[styles.rowBetween, { marginBottom: 4 }]}>
            <View>
              <Text style={styles.cardLabel}>Stamina Benchmark</Text>
              <Text style={styles.chartTitle}>Weekly Hold Threshold Trend</Text>
            </View>
            <Text style={styles.activeCycleLabel}>Max Limit</Text>
          </View>
          <View style={styles.barChart}>
            {BAR_HEIGHTS.map((height, i) => {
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
                      { height },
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
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: colors.alabasterPaper,
  },
  scroll: {
    flex: 1,
  },
  scrollContent: {
    padding: 20,
    paddingBottom: 32,
    gap: 16,
  },

  // Header
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  headerLeft: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },
  avatar: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: colors.espresso,
    alignItems: "center",
    justifyContent: "center",
  },
  avatarText: {
    fontFamily: fonts.serif.medium,
    fontStyle: "italic",
    fontSize: 14,
    color: colors.alabasterPaper,
  },
  headerLabel: {
    fontFamily: fonts.sans.semiBold,
    fontSize: 9,
    letterSpacing: 1.5,
    textTransform: "uppercase",
    color: colors.sandMuted,
  },
  headerTitle: {
    fontFamily: fonts.sans.bold,
    fontSize: 13,
    color: colors.espresso,
  },
  streakBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    backgroundColor: `${colors.espresso}0D`,
    borderWidth: 1,
    borderColor: `${colors.espresso}1A`,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 20,
  },
  streakText: {
    fontFamily: fonts.sans.bold,
    fontSize: 11,
    color: colors.espresso,
  },

  // Shared
  section: {
    // gap between sections handled by scrollContent gap
  },
  rowBetween: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  cardLabel: {
    fontFamily: fonts.sans.semiBold,
    fontSize: 11,
    letterSpacing: 0.5,
    color: colors.sandMuted,
  },
  activeCycleLabel: {
    fontFamily: fonts.sans.bold,
    fontSize: 9,
    letterSpacing: 1.2,
    textTransform: "uppercase",
    color: colors.caramelAccent,
  },
  stepsLabel: {
    fontFamily: fonts.sans.regular,
    fontSize: 11,
    color: colors.sandMuted,
  },

  // Week strip
  weekStrip: {
    flexDirection: "row",
    gap: 6,
    marginTop: 12,
  },
  dayCell: {
    flex: 1,
    alignItems: "center",
    paddingVertical: 6,
    borderRadius: 10,
  },
  dayCellPast: {
    backgroundColor: `${colors.espresso}0D`,
  },
  dayCellToday: {
    backgroundColor: colors.espresso,
  },
  dayCellFuture: {
    opacity: 0.4,
  },
  dayLabel: {
    fontFamily: fonts.sans.bold,
    fontSize: 9,
    textTransform: "uppercase",
    color: colors.sandMuted,
    marginBottom: 4,
  },
  dayLabelToday: {
    color: `${colors.alabasterPaper}CC`,
  },
  dayNumber: {
    fontFamily: fonts.sans.regular,
    fontSize: 10,
    color: colors.espresso,
  },
  dayNumberToday: {
    fontFamily: fonts.sans.bold,
    fontSize: 10,
    color: colors.white,
  },

  // Goal card
  goalLeft: {
    gap: 4,
    flex: 1,
  },
  targetFocusLabel: {
    fontFamily: fonts.sans.bold,
    fontSize: 9,
    letterSpacing: 1.5,
    textTransform: "uppercase",
    color: colors.caramelAccent,
  },
  goalTitle: {
    fontFamily: fonts.serif.semiBold,
    fontSize: 20,
    color: colors.espresso,
  },
  goalSub: {
    fontFamily: fonts.sans.medium,
    fontSize: 11,
    color: colors.sandMuted,
  },
  customizePill: {
    alignSelf: "flex-start",
    backgroundColor: `${colors.espresso}1A`,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 20,
    marginTop: 4,
  },
  customizePillText: {
    fontFamily: fonts.sans.bold,
    fontSize: 11,
    color: colors.espresso,
  },
  ringFraction: {
    fontFamily: fonts.serif.semiBold,
    fontSize: 14,
    color: colors.espresso,
  },
  ringLabel: {
    fontFamily: fonts.sans.bold,
    fontSize: 8,
    letterSpacing: 1.2,
    textTransform: "uppercase",
    color: colors.sandMuted,
  },

  // Routine items
  routineItem: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 8,
  },
  routineItemActive: {
    borderWidth: 1,
    borderColor: `${colors.espresso}1A`,
  },
  routineLeft: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    flex: 1,
  },
  routineIconWrap: {
    width: 40,
    height: 40,
    borderRadius: 12,
    backgroundColor: `${colors.caramelAccent}0D`,
    alignItems: "center",
    justifyContent: "center",
  },
  routineIconDark: {
    backgroundColor: `${colors.espresso}0D`,
  },
  routineTitle: {
    fontFamily: fonts.sans.bold,
    fontSize: 12,
    color: colors.espresso,
  },
  routineSub: {
    fontFamily: fonts.sans.regular,
    fontSize: 10,
    color: colors.sandMuted,
    marginTop: 1,
  },
  checkCircle: {
    width: 24,
    height: 24,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: `${colors.espresso}26`,
    alignItems: "center",
    justifyContent: "center",
  },
  checkCircleDone: {
    backgroundColor: `${colors.caramelAccent}1A`,
    borderColor: colors.caramelAccent,
  },
  startPill: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    backgroundColor: colors.espresso,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 20,
  },
  startPillText: {
    fontFamily: fonts.sans.bold,
    fontSize: 10,
    letterSpacing: 0.8,
    textTransform: "uppercase",
    color: colors.white,
  },

  // Bar chart
  chartTitle: {
    fontFamily: fonts.sans.bold,
    fontSize: 11,
    color: colors.espresso,
    marginTop: 2,
  },
  barChart: {
    flexDirection: "row",
    alignItems: "flex-end",
    justifyContent: "space-between",
    height: 80,
    marginTop: 12,
  },
  barCol: {
    flex: 1,
    alignItems: "center",
    justifyContent: "flex-end",
    gap: 6,
  },
  bar: {
    width: 8,
    borderRadius: 2,
  },
  barPast: {
    backgroundColor: `${colors.espresso}1A`,
  },
  barToday: {
    backgroundColor: colors.espresso,
  },
  barLabel: {
    fontFamily: fonts.sans.bold,
    fontSize: 8,
    color: colors.sandMuted,
  },
  barLabelToday: {
    color: colors.espresso,
    fontFamily: fonts.sans.extraBold,
  },
});
