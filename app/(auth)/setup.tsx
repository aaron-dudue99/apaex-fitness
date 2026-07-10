import { Card } from "@/components/ui/card";
import { MaterialIcons } from "@expo/vector-icons";
import Slider from "@react-native-community/slider";
import { useEffect, useRef, useState } from "react";
import {
  Animated,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import Svg, { Circle, Path } from "react-native-svg";
import { useAuth } from "../../context/AuthContext";
import { useProgram } from "../../context/ProgramContext";
import { scheduleDailyReminder } from '../../lib/notifications';
import { colors, fonts } from "../../theme";

const TOTAL_STEPS = 3;

// ── Toggle (reused from settings) ────────────────────────────────
function Toggle({
  value,
  onValueChange,
}: {
  value: boolean;
  onValueChange: (v: boolean) => void;
}) {
  const anim = useRef(new Animated.Value(value ? 1 : 0)).current;
  useEffect(() => {
    Animated.timing(anim, {
      toValue: value ? 1 : 0,
      duration: 180,
      useNativeDriver: true,
    }).start();
  }, [value]);
  const translateX = anim.interpolate({
    inputRange: [0, 1],
    outputRange: [2, 18],
  });

  return (
    <Pressable
      onPress={() => onValueChange(!value)}
      style={[styles.toggle, value && styles.toggleOn]}
    >
      <Animated.View
        style={[
          styles.toggleThumb,
          { transform: [{ translateX }] },
          value && { backgroundColor: colors.white },
        ]}
      />
    </Pressable>
  );
}

// ── Step illustrations ────────────────────────────────────────────
function Step1Illustration() {
  return (
    <Svg
      width={80}
      height={40}
      viewBox="0 0 60 30"
      fill="none"
      stroke={colors.espresso}
      strokeWidth={2.5}
      strokeLinecap="round"
    >
      <Path d="M 5 20 L 55 20" />
      <Circle cx={15} cy={20} r={3} />
      <Circle cx={30} cy={20} r={5} fill={colors.espresso} />
      <Circle cx={45} cy={20} r={3} />
      <Path d="M 30 5 L 30 12" strokeWidth={2} />
    </Svg>
  );
}

function Step2Illustration() {
  return (
    <Svg
      width={72}
      height={72}
      viewBox="0 0 40 40"
      fill="none"
      stroke={colors.caramelAccent}
      strokeWidth={2.5}
      strokeLinecap="round"
    >
      <Path d="M 12 14 A 10 10 0 0 1 28 14" />
      <Path d="M 7 9 A 18 18 0 0 1 33 9" opacity={0.5} strokeWidth={2} />
      <Circle cx={20} cy={24} r={3} fill={colors.caramelAccent} />
      <Path d="M 20 27 L 20 34" strokeWidth={2} opacity={0.7} />
    </Svg>
  );
}

function Step3Illustration() {
  return (
    <Svg
      width={56}
      height={56}
      viewBox="0 0 40 40"
      fill="none"
      stroke={colors.espresso}
      strokeWidth={2.5}
      strokeLinejoin="round"
      strokeLinecap="round"
    >
      <Path d="M 20 34 C 32 34, 34 22, 20 6 C 6 22, 8 34, 20 34 Z" />
      <Path d="M 20 6 L 20 34" opacity={0.4} />
      <Path d="M 11 22 Q 20 26 29 22" opacity={0.6} />
    </Svg>
  );
}

// ── Week label helper ─────────────────────────────────────────────
function weekLabel(w: number): string {
  if (w <= 2) return "Baseline";
  if (w <= 4) return "Foundation";
  if (w <= 6) return "Intermediate";
  if (w <= 8) return "Progressive";
  if (w <= 10) return "Advanced";
  return "Peak";
}

export default function SetupScreen() {
  const { markSetupComplete } = useAuth();
  const { updateUserState, program } = useProgram();

  const [step, setStep] = useState(0);
  const fadeAnim = useRef(new Animated.Value(1)).current;

  // Step 1 state
  const [selectedWeek, setSelectedWeek] = useState(1);
  // Step 2 state
  const [notificationsOn, setNotificationsOn] = useState(false);
  // Step 3 state
  const [agreed, setAgreed] = useState(false);
  const [completing, setCompleting] = useState(false);

  const goToStep = (next: number) => {
    Animated.timing(fadeAnim, {
      toValue: 0,
      duration: 160,
      useNativeDriver: true,
    }).start(() => {
      setStep(next);
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 260,
        useNativeDriver: true,
      }).start();
    });
  };

  const handleNext = async () => {
    if (step < TOTAL_STEPS - 1) {
      goToStep(step + 1);
      return;
    }
    // Final step — complete setup
    if (!agreed || completing) return;
    setCompleting(true);
    await updateUserState({
      currentWeek: selectedWeek,
      notificationsOn,
    });
    if (notificationsOn) {
  await scheduleDailyReminder(6);
}
    await markSetupComplete();
    // RouteGuard handles redirect to tabs
  };

  const canProceed = step < 2 || agreed;

  return (
    <SafeAreaView
      style={styles.safe}
      edges={["top", "left", "right", "bottom"]}
    >
      <ScrollView
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
      >
        {/* Header */}
        <View style={styles.header}>
          <Text style={styles.headerBadge}>Configuration</Text>
          <Text style={styles.headerStep}>
            Step {step + 1} of {TOTAL_STEPS}
          </Text>
        </View>

        {/* Slide */}
        <Animated.View style={[styles.slideWrap, { opacity: fadeAnim }]}>
          {/* ── Step 1: Weekly Baseline ── */}
          {step === 0 && (
            <View style={styles.stepContent}>
              <View style={styles.illustrationWrap}>
                <Step1Illustration />
              </View>
              <Text style={styles.stepTitle}>Weekly Baseline</Text>
              <Text style={styles.stepBody}>
                Where does your current training journey start? We recommend
                Week 1 to calibrate nerve receptors and avoid isometric spasms.
              </Text>

              <Card variant="solid" style={styles.pickerCard}>
                <View style={styles.pickerHeader}>
                  <Text style={styles.pickerLabel}>Starting Schedule</Text>
                  <View style={styles.weekBadge}>
                    <Text style={styles.weekBadgeText}>
                      Week {selectedWeek} — {weekLabel(selectedWeek)}
                    </Text>
                  </View>
                </View>
                <Slider
                  style={styles.slider}
                  minimumValue={1}
                  maximumValue={program?.duration_weeks ?? 12}
                  step={1}
                  value={selectedWeek}
                  onValueChange={(v) => setSelectedWeek(Math.round(v))}
                  minimumTrackTintColor={colors.espresso}
                  maximumTrackTintColor={`${colors.espresso}1A`}
                  thumbTintColor={colors.espresso}
                />
                <View style={styles.sliderRange}>
                  <Text style={styles.sliderRangeText}>Week 1 (Baseline)</Text>
                  <Text style={styles.sliderRangeText}>Week 12 (Peak)</Text>
                </View>
              </Card>

              {/* Current week preview */}
              {program && (
                <Card variant="sunken" style={styles.weekPreview}>
                  <Text style={styles.weekPreviewTitle}>
                    {program.blocks.find((b) => b.week_number === selectedWeek)
                      ?.title ?? "—"}
                  </Text>
                  <Text style={styles.weekPreviewParams}>
                    {(() => {
                      const block = program.blocks.find(
                        (b) => b.week_number === selectedWeek,
                      );
                      if (!block) return "";
                      return `${block.workout.slow_hold_seconds}s hold · ${block.workout.slow_rest_seconds}s rest · ${block.workout.slow_reps} reps`;
                    })()}
                  </Text>
                </Card>
              )}
            </View>
          )}

          {/* ── Step 2: Notifications ── */}
          {step === 1 && (
            <View style={styles.stepContent}>
              <View style={styles.illustrationWrap}>
                <Step2Illustration />
              </View>
              <Text style={styles.stepTitle}>Discrete Reminders</Text>
              <Text style={styles.stepBody}>
                Habits thrive on invisible reminders. We never send explicit
                terminology to your lock screen.
              </Text>

              <Card variant="solid" style={styles.notifCard}>
                <View style={styles.notifLeft}>
                  <View style={styles.notifIconWrap}>
                    <MaterialIcons
                      name="notifications"
                      size={20}
                      color={colors.caramelAccent}
                    />
                  </View>
                  <View style={{ flex: 1 }}>
                    <Text style={styles.notifTitle}>Quiet Daily Reminder</Text>
                    <Text style={styles.notifSub}>
                      {notificationsOn
                        ? '"Rhythm established. 5 minutes carved out." — 9:00 AM'
                        : "Tap to enable a silent daily nudge"}
                    </Text>
                  </View>
                </View>
                <Toggle
                  value={notificationsOn}
                  onValueChange={setNotificationsOn}
                />
              </Card>

              {notificationsOn && (
                <Card variant="sunken" style={{ marginTop: 4 }}>
                  <View style={styles.noteRow}>
                    <MaterialIcons
                      name="info-outline"
                      size={14}
                      color={colors.caramelAccent}
                    />
                    <Text style={styles.noteText}>
                      Notification wording is deliberately vague — no sensitive
                      terms appear on your lock screen.
                    </Text>
                  </View>
                </Card>
              )}
            </View>
          )}

          {/* ── Step 3: Clinical Rules ── */}
          {step === 2 && (
            <View style={styles.stepContent}>
              <View style={styles.illustrationWrap}>
                <Step3Illustration />
              </View>
              <Text style={styles.stepTitle}>Clinical Pacing Rules</Text>
              <Text style={styles.stepBody}>
                Understand the safety constraints before you begin. These rules
                are sourced from BAUS and Prostate Cancer UK guidelines.
              </Text>

              <Card variant="sunken" style={styles.rulesCard}>
                {[
                  "Hold times must never outlast relaxation periods. Rest/Hold ratio ≥ 1.0 at all times.",
                  "Do not hold your breath. Breathing remains deep and diaphragmatic throughout every set.",
                  "Never tighten your glutes, thighs, or abdomen during contractions — isolate only the PC muscle.",
                ].map((rule, i) => (
                  <View key={i} style={styles.ruleRow}>
                    <MaterialIcons
                      name="check-circle"
                      size={16}
                      color={colors.caramelAccent}
                      style={{ marginTop: 1 }}
                    />
                    <Text style={styles.ruleText}>{rule}</Text>
                  </View>
                ))}
              </Card>

              {/* Agreement checkbox */}
              <Pressable
                style={[styles.agreeRow, agreed && styles.agreeRowChecked]}
                onPress={() => setAgreed((a) => !a)}
              >
                <View
                  style={[styles.checkbox, agreed && styles.checkboxChecked]}
                >
                  {agreed && (
                    <MaterialIcons
                      name="check"
                      size={11}
                      color={colors.white}
                    />
                  )}
                </View>
                <Text style={styles.agreeLabel}>
                  I understand and confirm these clinical rules
                </Text>
              </Pressable>
            </View>
          )}
        </Animated.View>

        {/* Bottom */}
        <View style={styles.bottom}>
          {/* Dots */}
          <View style={styles.dots}>
            {Array.from({ length: TOTAL_STEPS }).map((_, i) => (
              <View
                key={i}
                style={[
                  styles.dot,
                  i === step ? styles.dotActive : styles.dotInactive,
                ]}
              />
            ))}
          </View>

          <Pressable
            style={[styles.btn, !canProceed && styles.btnDisabled]}
            onPress={handleNext}
            disabled={!canProceed || completing}
          >
            <Text
              style={[styles.btnText, !canProceed && styles.btnTextDisabled]}
            >
              {step === TOTAL_STEPS - 1
                ? completing
                  ? "Setting up..."
                  : "Enter Sanctuary"
                : "Next"}
            </Text>
          </Pressable>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.alabasterPaper },
  content: { flexGrow: 1, padding: 24, gap: 20 },

  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  headerBadge: {
    fontFamily: fonts.sans.extraBold,
    fontSize: 9,
    letterSpacing: 2,
    textTransform: "uppercase",
    color: colors.caramelAccent,
  },
  headerStep: {
    fontFamily: fonts.sans.semiBold,
    fontSize: 11,
    color: colors.sandMuted,
  },

  slideWrap: { flex: 1 },
  stepContent: { gap: 16 },
  illustrationWrap: { alignItems: "center", paddingVertical: 8 },

  stepTitle: {
    fontFamily: fonts.serif.bold,
    fontSize: 24,
    color: colors.espresso,
  },
  stepBody: {
    fontFamily: fonts.sans.regular,
    fontSize: 13,
    color: colors.sandMuted,
    lineHeight: 20,
  },

  // Step 1
  pickerCard: { gap: 12 },
  pickerHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  pickerLabel: {
    fontFamily: fonts.sans.bold,
    fontSize: 12,
    color: colors.espresso,
  },
  weekBadge: {
    backgroundColor: `${colors.caramelAccent}1A`,
    paddingHorizontal: 10,
    paddingVertical: 3,
    borderRadius: 8,
  },
  weekBadgeText: {
    fontFamily: fonts.sans.bold,
    fontSize: 11,
    color: colors.caramelAccent,
  },
  slider: { width: "100%", height: 24 },
  sliderRange: {
    flexDirection: "row",
    justifyContent: "space-between",
  },
  sliderRangeText: {
    fontFamily: fonts.sans.bold,
    fontSize: 9,
    textTransform: "uppercase",
    letterSpacing: 0.5,
    color: colors.sandMuted,
  },
  weekPreview: { gap: 4 },
  weekPreviewTitle: {
    fontFamily: fonts.sans.bold,
    fontSize: 13,
    color: colors.espresso,
  },
  weekPreviewParams: {
    fontFamily: fonts.sans.regular,
    fontSize: 11,
    color: colors.caramelAccent,
  },

  // Step 2
  notifCard: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },
  notifLeft: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 12,
    flex: 1,
  },
  notifIconWrap: {
    width: 40,
    height: 40,
    borderRadius: 12,
    backgroundColor: `${colors.caramelAccent}0D`,
    alignItems: "center",
    justifyContent: "center",
  },
  notifTitle: {
    fontFamily: fonts.sans.bold,
    fontSize: 13,
    color: colors.espresso,
    marginBottom: 2,
  },
  notifSub: {
    fontFamily: fonts.sans.regular,
    fontSize: 11,
    color: colors.sandMuted,
    lineHeight: 15,
  },
  noteRow: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 8,
  },
  noteText: {
    fontFamily: fonts.sans.regular,
    fontSize: 11,
    color: colors.sandMuted,
    lineHeight: 16,
    flex: 1,
  },

  // Step 3
  rulesCard: { gap: 12 },
  ruleRow: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 10,
  },
  ruleText: {
    fontFamily: fonts.sans.regular,
    fontSize: 12,
    color: colors.sandMuted,
    lineHeight: 18,
    flex: 1,
  },
  agreeRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    backgroundColor: colors.white,
    borderRadius: 14,
    padding: 14,
    borderWidth: 1,
    borderColor: colors.oatmealMuted,
  },
  agreeRowChecked: {
    borderColor: colors.caramelAccent,
    backgroundColor: `${colors.caramelAccent}08`,
  },
  checkbox: {
    width: 20,
    height: 20,
    borderRadius: 6,
    borderWidth: 1.5,
    borderColor: `${colors.espresso}30`,
    alignItems: "center",
    justifyContent: "center",
  },
  checkboxChecked: {
    backgroundColor: colors.espresso,
    borderColor: colors.espresso,
  },
  agreeLabel: {
    fontFamily: fonts.sans.semiBold,
    fontSize: 12,
    color: colors.espresso,
    flex: 1,
  },

  // Toggle
  toggle: {
    width: 40,
    height: 22,
    borderRadius: 11,
    backgroundColor: `${colors.espresso}1A`,
    justifyContent: "center",
  },
  toggleOn: { backgroundColor: colors.espresso },
  toggleThumb: {
    width: 16,
    height: 16,
    borderRadius: 8,
    backgroundColor: colors.sandMuted,
  },

  // Bottom
  bottom: { gap: 16, paddingTop: 8 },
  dots: {
    flexDirection: "row",
    justifyContent: "center",
    gap: 6,
    alignItems: "center",
  },
  dot: { height: 6, borderRadius: 3 },
  dotActive: { width: 20, backgroundColor: colors.espresso },
  dotInactive: { width: 6, backgroundColor: colors.oatmealMuted },
  btn: {
    backgroundColor: colors.espresso,
    borderRadius: 30,
    paddingVertical: 16,
    alignItems: "center",
  },
  btnDisabled: { backgroundColor: `${colors.espresso}20` },
  btnText: {
    fontFamily: fonts.sans.bold,
    fontSize: 11,
    letterSpacing: 1.5,
    textTransform: "uppercase",
    color: colors.white,
  },
  btnTextDisabled: { color: colors.sandMuted },
});
