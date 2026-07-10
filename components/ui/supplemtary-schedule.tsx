import { MaterialIcons } from "@expo/vector-icons";
import { useState } from "react";
import {
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import {
  buildWeeklySchedule,
  DaySchedule,
  formatExerciseSpec,
} from "../../lib/schedule";
import { SupplementaryExercise } from "../../lib/sync";
import { colors, fonts } from "../../theme";

// ── Exercise icon map ─────────────────────────────────────────────
const EXERCISE_ICONS: Record<string, string> = {
  glute_bridge: "accessibility-new",
  deep_squat: "fitness-center",
  cossack_squat: "swap-horiz",
  butterfly_stretch: "self-improvement",
  happy_baby_pose: "child-care",
  pelvic_tilt: "airline-seat-flat",
  diaphragmatic_breathing: "air",
};

// ── Exercise detail modal ─────────────────────────────────────────
function ExerciseDetailModal({
  exercise,
  visible,
  onClose,
}: {
  exercise: SupplementaryExercise | null;
  visible: boolean;
  onClose: () => void;
}) {
  if (!exercise) return null;
  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      onRequestClose={onClose}
    >
      <Pressable style={styles.modalBackdrop} onPress={onClose}>
        <Pressable
          style={styles.modalSheet}
          onPress={(e) => e.stopPropagation()}
        >
          <View style={styles.modalHeader}>
            <View style={styles.modalIconWrap}>
              <MaterialIcons
                name={(EXERCISE_ICONS[exercise.key] ?? "fitness-center") as any}
                size={22}
                color={colors.caramelAccent}
              />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={styles.modalTitle}>{exercise.name}</Text>
              <Text style={styles.modalSpec}>
                {formatExerciseSpec(exercise)}
              </Text>
            </View>
            <Pressable onPress={onClose} style={styles.modalCloseBtn}>
              <MaterialIcons name="close" size={16} color={colors.sandMuted} />
            </Pressable>
          </View>
          <Text style={styles.modalDesc}>{exercise.description}</Text>
        </Pressable>
      </Pressable>
    </Modal>
  );
}

// ── Exercise pill ─────────────────────────────────────────────────
function ExercisePill({
  exercise,
  onPress,
}: {
  exercise: SupplementaryExercise;
  onPress: () => void;
}) {
  return (
    <Pressable style={styles.pill} onPress={onPress}>
      <MaterialIcons
        name={(EXERCISE_ICONS[exercise.key] ?? "fitness-center") as any}
        size={12}
        color={colors.caramelAccent}
      />
      <Text style={styles.pillText}>{exercise.name}</Text>
    </Pressable>
  );
}

// ── Day column ────────────────────────────────────────────────────
function DayColumn({
  day,
  isToday,
  onExercisePress,
}: {
  day: DaySchedule;
  isToday: boolean;
  onExercisePress: (ex: SupplementaryExercise) => void;
}) {
  return (
    <View style={[styles.dayCol, isToday && styles.dayColToday]}>
      <Text style={[styles.dayShort, isToday && styles.dayShortToday]}>
        {day.shortLabel}
      </Text>

      {day.isRestDay ? (
        <View style={styles.restDot}>
          <Text style={styles.restLabel}>REST</Text>
        </View>
      ) : day.exercises.length === 0 ? (
        <View style={styles.emptyDot} />
      ) : (
        day.exercises.map((ex) => (
          <Pressable
            key={ex.key}
            style={[
              styles.dayExerciseDot,
              isToday && styles.dayExerciseDotToday,
            ]}
            onPress={() => onExercisePress(ex)}
          >
            <MaterialIcons
              name={(EXERCISE_ICONS[ex.key] ?? "fitness-center") as any}
              size={10}
              color={isToday ? colors.white : colors.caramelAccent}
            />
          </Pressable>
        ))
      )}
    </View>
  );
}

// ── Main component ────────────────────────────────────────────────
interface SupplementaryScheduleProps {
  exercises: SupplementaryExercise[];
  todayExercises: SupplementaryExercise[];
  isRestDay: boolean;
  focusLabel: string;
}

export function SupplementarySchedule({
  exercises,
  todayExercises,
  isRestDay,
  focusLabel,
}: SupplementaryScheduleProps) {
  const [selectedExercise, setSelectedExercise] =
    useState<SupplementaryExercise | null>(null);

  if (exercises.length === 0) return null;

  const jsDay = new Date().getDay();
  const todayIndex = jsDay === 0 ? 6 : jsDay - 1;
  const weekSchedule = buildWeeklySchedule(exercises);

  return (
    <View style={styles.wrap}>
      {/* Today's exercises */}
      <View style={styles.todayHeader}>
        <MaterialIcons name="today" size={13} color={colors.caramelAccent} />
        <Text style={styles.todayTitle}>Before Your Session</Text>
        <View style={styles.focusLabelWrap}>
          <Text style={styles.focusLabel}>{focusLabel}</Text>
        </View>
      </View>

      {isRestDay ? (
        <View style={styles.restCard}>
          <Text style={styles.restCardText}>
            Today is a supplementary rest day. Focus entirely on your kegel
            sets.
          </Text>
        </View>
      ) : todayExercises.length === 0 ? (
        <View style={styles.restCard}>
          <Text style={styles.restCardText}>
            No supplementary exercises scheduled today.
          </Text>
        </View>
      ) : (
        <View style={styles.todayExercises}>
          {todayExercises.map((ex) => (
            <View key={ex.key} style={styles.todayExRow}>
              <View style={styles.todayExIconWrap}>
                <MaterialIcons
                  name={(EXERCISE_ICONS[ex.key] ?? "fitness-center") as any}
                  size={18}
                  color={colors.caramelAccent}
                />
              </View>
              <View style={{ flex: 1 }}>
                <Text style={styles.todayExName}>{ex.name}</Text>
                <Text style={styles.todayExSpec}>{formatExerciseSpec(ex)}</Text>
              </View>
              <Pressable
                style={styles.infoBtn}
                onPress={() => setSelectedExercise(ex)}
              >
                <MaterialIcons
                  name="info-outline"
                  size={16}
                  color={colors.sandMuted}
                />
              </Pressable>
            </View>
          ))}
        </View>
      )}

      {/* Weekly schedule strip */}
      <View style={styles.weekHeader}>
        <Text style={styles.weekTitle}>Weekly Schedule</Text>
        <Text style={styles.weekNote}>Tap icon for instructions</Text>
      </View>

      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.weekStrip}
      >
        {weekSchedule.map((day, i) => (
          <DayColumn
            key={day.dayIndex}
            day={day}
            isToday={i === todayIndex}
            onExercisePress={setSelectedExercise}
          />
        ))}
      </ScrollView>

      {/* Legend */}
      <View style={styles.legend}>
        {exercises.map((ex) => (
          <View key={ex.key} style={styles.legendItem}>
            <MaterialIcons
              name={(EXERCISE_ICONS[ex.key] ?? "fitness-center") as any}
              size={10}
              color={colors.caramelAccent}
            />
            <Text style={styles.legendText}>{ex.name}</Text>
          </View>
        ))}
      </View>

      {/* Detail modal */}
      <ExerciseDetailModal
        exercise={selectedExercise}
        visible={!!selectedExercise}
        onClose={() => setSelectedExercise(null)}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { gap: 12 },

  // Today's exercises
  todayHeader: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
  todayTitle: {
    fontFamily: fonts.sans.bold,
    fontSize: 10,
    letterSpacing: 1.2,
    textTransform: "uppercase",
    color: colors.espresso,
  },
  restCard: {
    backgroundColor: colors.oatmealMuted,
    borderRadius: 14,
    padding: 14,
  },
  restCardText: {
    fontFamily: fonts.sans.regular,
    fontSize: 12,
    color: colors.sandMuted,
    lineHeight: 18,
  },
  todayExercises: {
    gap: 8,
  },
  todayExRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    backgroundColor: colors.white,
    borderRadius: 16,
    padding: 12,
  },
  todayExIconWrap: {
    width: 38,
    height: 38,
    borderRadius: 11,
    backgroundColor: `${colors.caramelAccent}0D`,
    alignItems: "center",
    justifyContent: "center",
  },
  todayExName: {
    fontFamily: fonts.sans.bold,
    fontSize: 13,
    color: colors.espresso,
    marginBottom: 2,
  },
  todayExSpec: {
    fontFamily: fonts.sans.regular,
    fontSize: 11,
    color: colors.caramelAccent,
  },
  infoBtn: {
    padding: 4,
  },

  // Weekly strip
  weekHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  weekTitle: {
    fontFamily: fonts.sans.bold,
    fontSize: 10,
    letterSpacing: 1.2,
    textTransform: "uppercase",
    color: colors.espresso,
  },
  weekNote: {
    fontFamily: fonts.sans.regular,
    fontSize: 10,
    color: colors.sandMuted,
  },
  weekStrip: {
    gap: 6,
    paddingVertical: 4,
  },
  dayCol: {
    width: 44,
    alignItems: "center",
    gap: 5,
    paddingVertical: 8,
    paddingHorizontal: 4,
    borderRadius: 12,
  },
  dayColToday: {
    backgroundColor: `${colors.espresso}08`,
  },
  dayShort: {
    fontFamily: fonts.sans.bold,
    fontSize: 9,
    textTransform: "uppercase",
    color: colors.sandMuted,
    marginBottom: 2,
  },
  dayShortToday: {
    color: colors.espresso,
  },
  dayExerciseDot: {
    width: 24,
    height: 24,
    borderRadius: 8,
    backgroundColor: `${colors.caramelAccent}1A`,
    alignItems: "center",
    justifyContent: "center",
  },
  dayExerciseDotToday: {
    backgroundColor: colors.caramelAccent,
  },
  emptyDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: `${colors.espresso}15`,
    marginTop: 9,
  },
  restDot: {
    paddingHorizontal: 4,
    paddingVertical: 3,
    borderRadius: 6,
    backgroundColor: `${colors.espresso}08`,
    marginTop: 4,
  },
  restLabel: {
    fontFamily: fonts.sans.bold,
    fontSize: 7,
    color: colors.sandMuted,
    letterSpacing: 0.5,
  },

  // Legend
  legend: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
  },
  legendItem: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
  },
  legendText: {
    fontFamily: fonts.sans.regular,
    fontSize: 10,
    color: colors.sandMuted,
  },

  // Exercise pill (unused in current design but exported for reuse)
  pill: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    backgroundColor: `${colors.caramelAccent}1A`,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 20,
  },
  pillText: {
    fontFamily: fonts.sans.semiBold,
    fontSize: 11,
    color: colors.caramelAccent,
  },

  // Detail modal
  modalBackdrop: {
    flex: 1,
    backgroundColor: "rgba(51, 32, 21, 0.4)",
    justifyContent: "center",
    alignItems: "center",
    padding: 24,
  },
  modalSheet: {
    width: "100%",
    maxWidth: 360,
    backgroundColor: colors.white,
    borderRadius: 24,
    padding: 20,
    gap: 12,
  },
  modalHeader: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 12,
  },
  modalIconWrap: {
    width: 44,
    height: 44,
    borderRadius: 13,
    backgroundColor: `${colors.caramelAccent}1A`,
    alignItems: "center",
    justifyContent: "center",
  },
  modalTitle: {
    fontFamily: fonts.serif.semiBold,
    fontSize: 16,
    color: colors.espresso,
    marginBottom: 2,
  },
  modalSpec: {
    fontFamily: fonts.sans.bold,
    fontSize: 11,
    color: colors.caramelAccent,
    letterSpacing: 0.5,
  },
  modalCloseBtn: {
    padding: 4,
  },
  modalDesc: {
    fontFamily: fonts.sans.regular,
    fontSize: 12,
    color: colors.sandMuted,
    lineHeight: 19,
  },
  focusLabelWrap: {
    marginLeft: "auto" as any,
    backgroundColor: `${colors.caramelAccent}1A`,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 8,
  },
  focusLabel: {
    fontFamily: fonts.sans.bold,
    fontSize: 9,
    textTransform: "uppercase",
    letterSpacing: 0.8,
    color: colors.caramelAccent,
  },
});
