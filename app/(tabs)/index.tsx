import { Card } from "@/components/ui/card";
import { Loader } from "@/components/ui/loader";
import { RingTimer } from "@/components/ui/ring-timer";
import { MaterialIcons } from "@expo/vector-icons";
import { useFocusEffect, useRouter } from "expo-router";
import { useCallback, useState } from "react";
import { Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useProgram } from "../../context/ProgramContext";
import { Article, fetchRecentArticles } from "../../lib/wellness";
import { colors, fonts } from "../../theme";

const WEEK_DAYS = ["M", "T", "W", "T", "F", "S", "S"];

function getDayOfWeek(): number {
  const day = new Date().getDay();
  // JS getDay: 0=Sun, 1=Mon ... convert to 0=Mon ... 6=Sun
  return day === 0 ? 6 : day - 1;
}

function getBarHeights(streak: number): number[] {
  // Build a simple visual from streak — real session logs come later
  return WEEK_DAYS.map((_, i) => {
    const todayIndex = getDayOfWeek();
    if (i > todayIndex) return 12;
    if (i === todayIndex) return 64;
    const diff = todayIndex - i;
    return diff <= streak ? 48 : 16;
  });
}

export default function HomeScreen() {
  const router = useRouter();
  // const { currentBlock, , isLoading } = useProgram();

  const { currentBlock, isLoading, activeWorkout, userState } = useProgram();
  const workout = activeWorkout;
  const [checked, setChecked] = useState<Record<number, boolean>>({});
  const [articles, setArticles] = useState<Article[]>([]);
  const [isLoadingArticles, setIsLoadingArticles] = useState(true);

  const loadWellness = useCallback(async () => {
    setIsLoadingArticles(true);
    const data = await fetchRecentArticles(5);
    setArticles(data);
    setIsLoadingArticles(false);
  }, []);

  // Re-fetch every time this tab comes into focus
  useFocusEffect(
    useCallback(() => {
      loadWellness();
    }, [loadWellness])
  );

  const toggleCheck = (id: number) => {
    setChecked((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const todayIndex = getDayOfWeek();
  const barHeights = getBarHeights(userState.streak);

  if (isLoading && !currentBlock) {
    return (
      <SafeAreaView style={styles.safe} edges={["top", "left", "right"]}>
        <View style={styles.loadingWrap}>
          <Loader label="Loading your program..." />
        </View>
      </SafeAreaView>
    );
  }

  const completedReps = userState.completedRepsToday;
  const totalReps = workout?.slow_reps ?? 10;
  const progress = Math.min(completedReps / totalReps, 1);

  const ROUTINE = [
    {
      id: 1,
      icon: "explore",
      title: "Groin Fitness Prep",
      subtitle: workout?.include_bridges
        ? "Bridges & squats (10 reps each)"
        : "Gentle stretches (2 mins)",
    },
    {
      id: 2,
      icon: "grain",
      title: "Diaphragmatic Breaths",
      subtitle: "Full pelvic release (2 mins)",
    },
  ];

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
              <Text style={styles.headerTitle}>
                {currentBlock?.title ?? "Quiet Control"}
              </Text>
            </View>
          </View>
          <View style={styles.streakBadge}>
            <MaterialIcons
              name="local-fire-department"
              size={14}
              color={colors.caramelAccent}
            />
            <Text style={styles.streakText}>{userState.streak} Day Streak</Text>
          </View>
        </View>

        {/* ── Week badge ── */}
        {currentBlock && (
          <Card variant="sunken">
            <View style={styles.rowBetween}>
              <View>
                <Text style={styles.weekBadgeLabel}>Current Week</Text>
                <Text style={styles.weekBadgeTitle}>
                  Week {currentBlock.week_number} — {currentBlock.focus_area}
                </Text>
              </View>
              <View style={styles.weekNumber}>
                <Text style={styles.weekNumberText}>
                  {currentBlock.week_number}
                </Text>
                <Text style={styles.weekNumberSub}>of 12</Text>
              </View>
            </View>
            <Text style={styles.coachNote}>{currentBlock.coach_note}</Text>
          </Card>
        )}

        {/* ── Consistency Roadmap ── */}
        <Card variant="solid" style={styles.section}>
          <View style={styles.rowBetween}>
            <Text style={styles.cardLabel}>Consistency Roadmap</Text>
            <Text style={styles.activeCycleLabel}>Active Cycle</Text>
          </View>
          <View style={styles.weekStrip}>
            {WEEK_DAYS.map((day, i) => {
              const isToday = i === todayIndex;
              const isDone =
                !isToday &&
                i < todayIndex &&
                todayIndex - i <= userState.streak;
              const isFuture = i > todayIndex;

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
                    <Text style={styles.dayNumberToday}>
                      {new Date().getDate()}
                    </Text>
                  ) : isDone ? (
                    <MaterialIcons
                      name="check"
                      size={12}
                      color={colors.caramelAccent}
                    />
                  ) : (
                    <Text style={styles.dayNumber}>
                      {new Date(
                        Date.now() + (i - todayIndex) * 86400000,
                      ).getDate()}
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
            <Text style={styles.goalTitle}>
              {currentBlock?.focus_area ?? "Performance Build"}
            </Text>
            <Text style={styles.goalSub}>Target: {totalReps} holds daily</Text>
            <View style={styles.holdParams}>
              <Text style={styles.holdParamText}>
                {workout?.slow_hold_seconds ?? 5}s hold
              </Text>
              <Text style={styles.holdParamDivider}>·</Text>
              <Text style={styles.holdParamText}>
                {workout?.slow_rest_seconds ?? 5}s rest
              </Text>
              <Text style={styles.holdParamDivider}>·</Text>
              <Text style={styles.holdParamText}>
                {workout?.sets_per_day ?? 3} sets/day
              </Text>
            </View>
            <Pressable
              style={styles.customizePill}
              onPress={() => router.push("/settings")}
            >
              <Text style={styles.customizePillText}>View Settings</Text>
            </Pressable>
          </View>

          <RingTimer size={96} strokeWidth={5} progress={progress}>
            <Text style={styles.ringFraction}>
              {completedReps}/{totalReps}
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

          {/* Start session item */}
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
                  {workout?.slow_hold_seconds ?? 5}s contract ·{" "}
                  {workout?.slow_rest_seconds ?? 5}s rest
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
            <Text style={styles.activeCycleLabel}>This Week</Text>
          </View>
          <View style={styles.barChart}>
            {barHeights.map((height, i) => {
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

        {/* ── Wellness Section ── */}
        <View style={styles.section}>
          <View style={[styles.rowBetween, { marginBottom: 12 }]}>
            <Text style={styles.cardLabel}>Wellness & Education</Text>
          </View>

          {isLoadingArticles ? (
            <View style={{ paddingVertical: 20 }}>
              <Loader size={20} />
            </View>
          ) : articles.length === 0 ? (
            <Card variant="sunken">
              <Text style={styles.stepsLabel}>No articles available.</Text>
            </Card>
          ) : (
            <ScrollView 
              horizontal 
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.articlesStrip}
            >
              {articles.map((article) => (
                <Pressable
                  key={article.id}
                  style={styles.articleCard}
                  onPress={() => router.push(`/article/${article.slug}`)}
                >
                  <View style={styles.articleMeta}>
                    <Text style={styles.articleCategory}>{article.category?.name}</Text>
                    <Text style={styles.articleTime}>{article.read_time_minutes} min read</Text>
                  </View>
                  <Text style={styles.articleTitle} numberOfLines={2}>
                    {article.title}
                  </Text>
                  <Text style={styles.articleSummary} numberOfLines={3}>
                    {article.summary}
                  </Text>
                </Pressable>
              ))}
            </ScrollView>
          )}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.alabasterPaper },
  scroll: { flex: 1 },
  scrollContent: { padding: 20, paddingBottom: 32, gap: 16 },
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
    justifyContent: "space-between",
  },
  headerLeft: { flexDirection: "row", alignItems: "center", gap: 10 },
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

  weekBadgeLabel: {
    fontFamily: fonts.sans.bold,
    fontSize: 9,
    letterSpacing: 1.5,
    textTransform: "uppercase",
    color: colors.caramelAccent,
    marginBottom: 2,
  },
  weekBadgeTitle: {
    fontFamily: fonts.sans.bold,
    fontSize: 13,
    color: colors.espresso,
  },
  weekNumber: { alignItems: "center" },
  weekNumberText: {
    fontFamily: fonts.serif.bold,
    fontSize: 28,
    color: colors.espresso,
    lineHeight: 32,
  },
  weekNumberSub: {
    fontFamily: fonts.sans.semiBold,
    fontSize: 9,
    color: colors.sandMuted,
    textTransform: "uppercase",
    letterSpacing: 1,
  },
  coachNote: {
    fontFamily: fonts.sans.regular,
    fontSize: 11,
    color: colors.sandMuted,
    lineHeight: 17,
    marginTop: 8,
  },

  section: {},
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

  weekStrip: { flexDirection: "row", gap: 6, marginTop: 12 },
  dayCell: {
    flex: 1,
    alignItems: "center",
    paddingVertical: 6,
    borderRadius: 10,
  },
  dayCellPast: { backgroundColor: `${colors.espresso}0D` },
  dayCellToday: { backgroundColor: colors.espresso },
  dayCellFuture: { opacity: 0.4 },
  dayLabel: {
    fontFamily: fonts.sans.bold,
    fontSize: 9,
    textTransform: "uppercase",
    color: colors.sandMuted,
    marginBottom: 4,
  },
  dayLabelToday: { color: `${colors.alabasterPaper}CC` },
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

  goalLeft: { gap: 4, flex: 1 },
  targetFocusLabel: {
    fontFamily: fonts.sans.bold,
    fontSize: 9,
    letterSpacing: 1.5,
    textTransform: "uppercase",
    color: colors.caramelAccent,
  },
  goalTitle: {
    fontFamily: fonts.serif.semiBold,
    fontSize: 18,
    color: colors.espresso,
  },
  goalSub: {
    fontFamily: fonts.sans.medium,
    fontSize: 11,
    color: colors.sandMuted,
  },
  holdParams: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    marginTop: 2,
  },
  holdParamText: {
    fontFamily: fonts.sans.bold,
    fontSize: 10,
    color: colors.espresso,
  },
  holdParamDivider: { fontSize: 10, color: colors.sandMuted },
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

  routineItem: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 8,
  },
  routineItemActive: { borderWidth: 1, borderColor: `${colors.espresso}1A` },
  routineLeft: { flexDirection: "row", alignItems: "center", gap: 12, flex: 1 },
  routineIconWrap: {
    width: 40,
    height: 40,
    borderRadius: 12,
    backgroundColor: `${colors.caramelAccent}0D`,
    alignItems: "center",
    justifyContent: "center",
  },
  routineIconDark: { backgroundColor: `${colors.espresso}0D` },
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
  barCol: { flex: 1, alignItems: "center", justifyContent: "flex-end", gap: 6 },
  bar: { width: 8, borderRadius: 2 },
  barPast: { backgroundColor: `${colors.espresso}1A` },
  barToday: { backgroundColor: colors.espresso },
  barLabel: {
    fontFamily: fonts.sans.bold,
    fontSize: 8,
    color: colors.sandMuted,
  },
  barLabelToday: { color: colors.espresso, fontFamily: fonts.sans.extraBold },

  articlesStrip: { gap: 12, paddingBottom: 10 },
  articleCard: {
    width: 260,
    backgroundColor: colors.white,
    borderRadius: 16,
    padding: 16,
    borderWidth: 1,
    borderColor: `${colors.espresso}0D`,
  },
  articleMeta: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 8,
  },
  articleCategory: {
    fontFamily: fonts.sans.bold,
    fontSize: 9,
    letterSpacing: 1.2,
    textTransform: "uppercase",
    color: colors.caramelAccent,
  },
  articleTime: {
    fontFamily: fonts.sans.medium,
    fontSize: 9,
    color: colors.sandMuted,
  },
  articleTitle: {
    fontFamily: fonts.serif.bold,
    fontSize: 16,
    color: colors.espresso,
    marginBottom: 6,
    lineHeight: 22,
  },
  articleSummary: {
    fontFamily: fonts.sans.regular,
    fontSize: 11,
    color: colors.sandMuted,
    lineHeight: 16,
  },
});
