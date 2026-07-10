import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Modal } from "@/components/ui/modal";
import { colors, fonts } from "@/theme";
import { MaterialIcons } from "@expo/vector-icons";
import Slider from "@react-native-community/slider";
import { useEffect, useRef, useState } from "react";
import {
  Animated,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useAuth } from "../../context/AuthContext";
import { useProgram } from "../../context/ProgramContext";
import {
  cancelDailyReminder,
  scheduleDailyReminder,
} from "../../lib/notifications";

// ── Toggle ────────────────────────────────────────────────────────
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
  }, [anim, value]);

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

// ── Slider row ────────────────────────────────────────────────────
function SliderControl({
  icon,
  iconColor,
  label,
  value,
  min,
  max,
  suffix,
  onValueChange,
  minLabel,
  maxLabel,
}: {
  icon: string;
  iconColor: string;
  label: string;
  value: number;
  min: number;
  max: number;
  suffix: string;
  onValueChange: (v: number) => void;
  minLabel: string;
  maxLabel: string;
}) {
  return (
    <View style={styles.sliderRow}>
      <View style={styles.sliderHeader}>
        <View style={styles.sliderHeaderLeft}>
          <MaterialIcons name={icon as any} size={14} color={iconColor} />
          <Text style={styles.sliderLabel}>{label}</Text>
        </View>
        <View style={[styles.valuePill, { backgroundColor: `${iconColor}1A` }]}>
          <Text style={[styles.valuePillText, { color: iconColor }]}>
            {value}
            {suffix}
          </Text>
        </View>
      </View>
      <Slider
        style={styles.slider}
        minimumValue={min}
        maximumValue={max}
        step={1}
        value={value}
        onValueChange={(v) => onValueChange(Math.round(v))}
        minimumTrackTintColor={colors.espresso}
        maximumTrackTintColor={`${colors.espresso}1A`}
        thumbTintColor={colors.espresso}
      />
      <View style={styles.sliderRange}>
        <Text style={styles.sliderRangeText}>{minLabel}</Text>
        <Text style={styles.sliderRangeText}>{maxLabel}</Text>
      </View>
    </View>
  );
}

// ── Section header ────────────────────────────────────────────────
function SectionHeader({ title }: { title: string }) {
  return <Text style={styles.sectionHeader}>{title}</Text>;
}

// ── Main screen ───────────────────────────────────────────────────
export default function SettingsScreen() {
  const { signOut } = useAuth();
  const { userState, updateUserState, resetProgress, program, currentBlock } =
    useProgram();

  const [displayName, setDisplayName] = useState(userState.displayName);
  const [currentWeek, setCurrentWeek] = useState(userState.currentWeek);
  const [notificationsOn, setNotificationsOn] = useState(
    userState.notificationsOn,
  );
  const [customPlanEnabled, setCustomPlanEnabled] = useState(
    userState.customPlanEnabled,
  );
  const [customSqueezeTime, setCustomSqueezeTime] = useState(
    userState.customSqueezeTime,
  );
  const [customRestTime, setCustomRestTime] = useState(
    userState.customRestTime,
  );
  const [customDailyReps, setCustomDailyReps] = useState(
    userState.customDailyReps,
  );
  const [dialog, setDialog] = useState<{
    title: string;
    message: string;
    actions?: {
      label: string;
      onPress?: () => void;
      variant?: "destructive" | "primary";
    }[];
  } | null>(null);

  const handleSave = async () => {
    await updateUserState({
      displayName,
      currentWeek,
      notificationsOn,
      customPlanEnabled,
      customSqueezeTime,
      customRestTime,
      customDailyReps,
    });

    // Schedule or cancel based on toggle
    if (notificationsOn) {
      const granted = await scheduleDailyReminder(6);
      if (!granted) {
        setDialog({
          title: "Permission Required",
          message:
            "Please enable notifications in your device settings to receive daily reminders.",
        });
        return;
      }
    } else {
      await cancelDailyReminder();
    }

    setDialog({
      title: "Saved",
      message: "Your settings have been updated.",
    });
  };

  const handleResetProgress = () => {
    setDialog({
      title: "Reset Progress",
      message:
        "This will reset your streak, completed reps, and return you to Week 1. Your settings will be kept. This cannot be undone.",
      actions: [
        { label: "Cancel" },
        {
          label: "Reset",
          variant: "destructive",
          onPress: async () => {
            await resetProgress();
            setCurrentWeek(1);
            setDialog(null);
          },
        },
      ],
    });
  };

  const handleResetCustom = () => {
    setCustomSqueezeTime(5);
    setCustomRestTime(5);
    setCustomDailyReps(10);
  };

  return (
    <SafeAreaView style={styles.safe} edges={["top", "left", "right"]}>
      <ScrollView
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      >
        {/* Header */}
        <View style={styles.header}>
          <View>
            <Text style={styles.headerSub}>Preferences</Text>
            <Text style={styles.headerTitle}>Your Training Config</Text>
          </View>
        </View>

        {/* ── Profile ── */}
        <SectionHeader title="Profile" />
        <Card variant="solid" style={styles.inputCard}>
          <View style={styles.inputRow}>
            <MaterialIcons
              name="person-outline"
              size={16}
              color={colors.sandMuted}
            />
            <TextInput
              style={styles.textInput}
              value={displayName}
              onChangeText={setDisplayName}
              placeholder="Display name"
              placeholderTextColor={`${colors.sandMuted}99`}
            />
          </View>
        </Card>

        {/* ── Program ── */}
        <SectionHeader title="Clinical Program" />
        <Card variant="solid">
          <View style={styles.rowBetween}>
            <View>
              <Text style={styles.programTitle}>
                {program?.title ?? "Tala Stamina Protocol"}
              </Text>
              <Text style={styles.programSource}>
                BAUS & Prostate Cancer UK guidelines
              </Text>
            </View>
            <View style={[styles.verifiedBadge, customPlanEnabled && { backgroundColor: `${colors.espresso}1A` }]}>
              <MaterialIcons
                name={customPlanEnabled ? "tune" : "verified"}
                size={12}
                color={customPlanEnabled ? colors.espresso : colors.caramelAccent}
              />
              <Text style={[styles.verifiedText, customPlanEnabled && { color: colors.espresso }]}>
                {customPlanEnabled ? "Custom" : "Clinical"}
              </Text>
            </View>
          </View>

          {/* Current week selector */}
          <View style={styles.weekSelector}>
            <Text style={styles.weekSelectorLabel}>Current Week</Text>
            <View style={styles.weekControls}>
              <Pressable
                style={[
                  styles.weekBtn,
                  currentWeek <= 1 && styles.weekBtnDisabled,
                ]}
                onPress={() => setCurrentWeek((w) => Math.max(1, w - 1))}
                disabled={currentWeek <= 1}
              >
                <MaterialIcons
                  name="remove"
                  size={16}
                  color={currentWeek <= 1 ? colors.sandMuted : colors.espresso}
                />
              </Pressable>
              <View style={styles.weekValue}>
                <Text style={styles.weekValueText}>{currentWeek}</Text>
                <Text style={styles.weekValueSub}>
                  of {program?.duration_weeks ?? 12}
                </Text>
              </View>
              <Pressable
                style={[
                  styles.weekBtn,
                  currentWeek >= (program?.duration_weeks ?? 12) &&
                    styles.weekBtnDisabled,
                ]}
                onPress={() =>
                  setCurrentWeek((w) =>
                    Math.min(program?.duration_weeks ?? 12, w + 1),
                  )
                }
                disabled={currentWeek >= (program?.duration_weeks ?? 12)}
              >
                <MaterialIcons
                  name="add"
                  size={16}
                  color={
                    currentWeek >= (program?.duration_weeks ?? 12)
                      ? colors.sandMuted
                      : colors.espresso
                  }
                />
              </Pressable>
            </View>
          </View>

          {/* Current week preview */}
          {currentBlock && (
            <Card variant="sunken" style={styles.weekPreview}>
              <Text style={styles.weekPreviewTitle}>{currentBlock.title}</Text>
              <Text style={styles.weekPreviewParams}>
                {currentBlock.workout.slow_hold_seconds}s hold ·{" "}
                {currentBlock.workout.slow_rest_seconds}s rest ·{" "}
                {currentBlock.workout.slow_reps} reps ·{" "}
                {currentBlock.workout.sets_per_day} sets/day
              </Text>
            </Card>
          )}
        </Card>

        {/* ── Custom Plan ── */}
        <SectionHeader title="Custom Plan Override" />
        <Card variant="solid">
          {/* Toggle */}
          <View style={styles.rowBetween}>
            <View style={styles.customToggleLeft}>
              <View style={styles.customToggleIcon}>
                <MaterialIcons
                  name="tune"
                  size={18}
                  color={colors.caramelAccent}
                />
              </View>
              <View>
                <Text style={styles.customToggleTitle}>Power User Mode</Text>
                <Text style={styles.customToggleSub}>
                  {customPlanEnabled
                    ? "Using your custom parameters"
                    : "Following clinical protocol"}
                </Text>
              </View>
            </View>
            <Toggle
              value={customPlanEnabled}
              onValueChange={setCustomPlanEnabled}
            />
          </View>

          {/* Warning when enabled */}
          {customPlanEnabled && (
            <Card variant="sunken" style={styles.warningCard}>
              <View style={styles.warningRow}>
                <MaterialIcons
                  name="info-outline"
                  size={14}
                  color={colors.caramelAccent}
                />
                <Text style={styles.warningText}>
                  Custom parameters override the clinical protocol. The Dorey
                  progression will pause while custom mode is active.
                </Text>
              </View>
            </Card>
          )}
        </Card>

        {/* Sliders — shown always, disabled visual when custom off */}
        <Card
          variant="solid"
          style={[!customPlanEnabled && styles.disabledSection]}
        >
          <View style={[styles.rowBetween, { marginBottom: 16 }]}>
            <Text style={styles.sliderSectionTitle}>Custom Parameters</Text>
            <Pressable onPress={handleResetCustom}>
              <Text style={styles.resetCustomText}>Reset defaults</Text>
            </Pressable>
          </View>

          <SliderControl
            icon="timer"
            iconColor={
              customPlanEnabled ? colors.caramelAccent : colors.sandMuted
            }
            label="Squeeze Phase Duration"
            value={customSqueezeTime}
            min={3}
            max={15}
            suffix="s"
            onValueChange={setCustomSqueezeTime}
            minLabel="3s Hold"
            maxLabel="15s Hold"
          />
          <View style={styles.sliderDivider} />
          <SliderControl
            icon="hourglass-empty"
            iconColor={customPlanEnabled ? colors.espresso : colors.sandMuted}
            label="Relax / Drop Duration"
            value={customRestTime}
            min={3}
            max={15}
            suffix="s"
            onValueChange={setCustomRestTime}
            minLabel="3s Rest"
            maxLabel="15s Rest"
          />
          <View style={styles.sliderDivider} />
          <SliderControl
            icon="sync"
            iconColor={
              customPlanEnabled ? colors.caramelAccent : colors.sandMuted
            }
            label="Daily Repetitions Goal"
            value={customDailyReps}
            min={3}
            max={25}
            suffix=""
            onValueChange={setCustomDailyReps}
            minLabel="3 reps"
            maxLabel="25 reps"
          />

          {!customPlanEnabled && (
            <View style={styles.disabledOverlay} pointerEvents="none" />
          )}
        </Card>

        {/* ── Notifications ── */}
        <SectionHeader title="Reminders" />
        <Card variant="solid" style={styles.notifRow}>
          <View style={styles.notifLeft}>
            <View style={styles.notifIconWrap}>
              <MaterialIcons
                name="notifications"
                size={20}
                color={colors.caramelAccent}
              />
            </View>
            <View>
              <Text style={styles.notifTitle}>Quiet Daily Reminders</Text>
              <Text style={styles.notifSub}>
                Discrete push-nudge at 6:00 AM
              </Text>
            </View>
          </View>
          <Toggle value={notificationsOn} onValueChange={setNotificationsOn} />
        </Card>

        {/* ── Save ── */}
        <Button label="Save Configuration" onPress={handleSave} />

        {/* ── Danger zone ── */}
        <SectionHeader title="Danger Zone" />
        <Card variant="solid">
          <View style={styles.rowBetween}>
            <View>
              <Text style={styles.resetTitle}>Reset All Progress</Text>
              <Text style={styles.resetSub}>
                Clears streak, reps and returns to Week 1. Settings kept.
              </Text>
            </View>
            <Pressable style={styles.resetBtn} onPress={handleResetProgress}>
              <Text style={styles.resetBtnText}>Reset</Text>
            </Pressable>
          </View>
        </Card>

        <SectionHeader title="Account" />
        <Card variant="solid">
          <View style={styles.rowBetween}>
            <View>
              <Text style={styles.resetTitle}>Sign Out</Text>
              <Text style={styles.resetSub}>You can sign back in anytime.</Text>
            </View>
            <Pressable style={styles.resetBtn} onPress={signOut}>
              <Text style={styles.resetBtnText}>Sign Out</Text>
            </Pressable>
          </View>
        </Card>

        <View style={{ height: 8 }} />
      </ScrollView>

      <Modal visible={Boolean(dialog)} onClose={() => setDialog(null)}>
        <View style={styles.dialogWrap}>
          <View style={styles.dialogIconWrap}>
            <MaterialIcons name="tune" size={22} color={colors.caramelAccent} />
          </View>
          <Text style={styles.dialogTitle}>{dialog?.title ?? "Notice"}</Text>
          <Text style={styles.dialogMessage}>{dialog?.message ?? ""}</Text>
          {(dialog?.actions?.length ?? 0) > 0 ? (
            <View style={styles.dialogActions}>
              {dialog?.actions?.map((action) => (
                <Pressable
                  key={action.label}
                  onPress={() => {
                    action.onPress?.();
                    setDialog(null);
                  }}
                  style={[
                    styles.dialogAction,
                    action.variant === "destructive" &&
                      styles.dialogActionDestructive,
                    action.variant === "primary" &&
                      styles.dialogActionPrimary,
                  ]}
                >
                  <Text
                    style={[
                      styles.dialogActionText,
                      action.variant === "destructive" &&
                        styles.dialogActionTextDestructive,
                      action.variant === "primary" &&
                        styles.dialogActionTextPrimary,
                    ]}
                  >
                    {action.label}
                  </Text>
                </Pressable>
              ))}
            </View>
          ) : (
            <Pressable
              style={[styles.dialogAction, styles.dialogActionPrimary]}
              onPress={() => setDialog(null)}
            >
              <Text style={[styles.dialogActionText, styles.dialogActionTextPrimary]}>OK</Text>
            </Pressable>
          )}
        </View>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.alabasterPaper },
  content: { padding: 20, paddingBottom: 32, gap: 12 },

  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 4,
  },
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

  sectionHeader: {
    fontFamily: fonts.sans.extraBold,
    fontSize: 9,
    letterSpacing: 2,
    textTransform: "uppercase",
    color: colors.sandMuted,
    marginTop: 8,
    marginBottom: 2,
  },

  // Profile
  inputCard: { paddingVertical: 12 },
  inputRow: { flexDirection: "row", alignItems: "center", gap: 10 },
  textInput: {
    flex: 1,
    fontFamily: fonts.sans.regular,
    fontSize: 14,
    color: colors.espresso,
  },

  // Program
  rowBetween: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  programTitle: {
    fontFamily: fonts.sans.bold,
    fontSize: 13,
    color: colors.espresso,
  },
  programSource: {
    fontFamily: fonts.sans.regular,
    fontSize: 10,
    color: colors.sandMuted,
    marginTop: 2,
  },
  verifiedBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    backgroundColor: `${colors.caramelAccent}1A`,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
  },
  verifiedText: {
    fontFamily: fonts.sans.bold,
    fontSize: 9,
    color: colors.caramelAccent,
  },

  weekSelector: { marginTop: 16 },
  weekSelectorLabel: {
    fontFamily: fonts.sans.bold,
    fontSize: 10,
    letterSpacing: 1,
    textTransform: "uppercase",
    color: colors.sandMuted,
    marginBottom: 10,
  },
  weekControls: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 20,
  },
  weekBtn: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: `${colors.espresso}0D`,
    borderWidth: 1,
    borderColor: `${colors.espresso}1A`,
    alignItems: "center",
    justifyContent: "center",
  },
  weekBtnDisabled: { opacity: 0.3 },
  weekValue: { alignItems: "center", minWidth: 60 },
  weekValueText: {
    fontFamily: fonts.serif.bold,
    fontSize: 32,
    color: colors.espresso,
    lineHeight: 36,
  },
  weekValueSub: {
    fontFamily: fonts.sans.semiBold,
    fontSize: 9,
    color: colors.sandMuted,
    textTransform: "uppercase",
    letterSpacing: 1,
  },
  weekPreview: { marginTop: 12 },
  weekPreviewTitle: {
    fontFamily: fonts.sans.bold,
    fontSize: 12,
    color: colors.espresso,
    marginBottom: 2,
  },
  weekPreviewParams: {
    fontFamily: fonts.sans.regular,
    fontSize: 11,
    color: colors.caramelAccent,
  },

  // Custom plan
  customToggleLeft: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    flex: 1,
  },
  customToggleIcon: {
    width: 40,
    height: 40,
    borderRadius: 12,
    backgroundColor: `${colors.caramelAccent}0D`,
    alignItems: "center",
    justifyContent: "center",
  },
  customToggleTitle: {
    fontFamily: fonts.sans.bold,
    fontSize: 13,
    color: colors.espresso,
  },
  customToggleSub: {
    fontFamily: fonts.sans.regular,
    fontSize: 10,
    color: colors.sandMuted,
    marginTop: 1,
  },
  warningCard: { marginTop: 12 },
  warningRow: { flexDirection: "row", alignItems: "flex-start", gap: 8 },
  warningText: {
    fontFamily: fonts.sans.regular,
    fontSize: 11,
    color: colors.sandMuted,
    flex: 1,
    lineHeight: 16,
  },

  // Sliders
  disabledSection: { opacity: 0.5 },
  disabledOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: "transparent",
  },
  sliderSectionTitle: {
    fontFamily: fonts.sans.bold,
    fontSize: 12,
    color: colors.espresso,
  },
  resetCustomText: {
    fontFamily: fonts.sans.medium,
    fontSize: 11,
    color: colors.sandMuted,
  },
  sliderRow: { gap: 4 },
  sliderDivider: {
    height: 1,
    backgroundColor: `${colors.espresso}0D`,
    marginVertical: 12,
  },
  sliderHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  sliderHeaderLeft: { flexDirection: "row", alignItems: "center", gap: 6 },
  sliderLabel: {
    fontFamily: fonts.sans.bold,
    fontSize: 12,
    color: colors.espresso,
  },
  valuePill: { paddingHorizontal: 8, paddingVertical: 3, borderRadius: 6 },
  valuePillText: { fontFamily: fonts.sans.bold, fontSize: 12 },
  slider: { width: "100%", height: 24 },
  sliderRange: { flexDirection: "row", justifyContent: "space-between" },
  sliderRangeText: {
    fontFamily: fonts.sans.bold,
    fontSize: 9,
    letterSpacing: 0.8,
    textTransform: "uppercase",
    color: colors.sandMuted,
  },

  // Notifications
  notifRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  notifLeft: { flexDirection: "row", alignItems: "center", gap: 12, flex: 1 },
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
    fontSize: 12,
    color: colors.espresso,
  },
  notifSub: {
    fontFamily: fonts.sans.regular,
    fontSize: 10,
    color: colors.sandMuted,
    marginTop: 1,
  },

  // Toggle
  toggle: {
    width: 40,
    height: 22,
    borderRadius: 11,
    backgroundColor: `${colors.espresso}1A`,
    borderWidth: 1,
    borderColor: `${colors.espresso}0D`,
    justifyContent: "center",
  },
  toggleOn: { backgroundColor: colors.espresso },
  toggleThumb: {
    width: 16,
    height: 16,
    borderRadius: 8,
    backgroundColor: colors.sandMuted,
  },

  // Danger zone
  resetTitle: {
    fontFamily: fonts.sans.bold,
    fontSize: 13,
    color: colors.espresso,
  },
  resetSub: {
    fontFamily: fonts.sans.regular,
    fontSize: 10,
    color: colors.sandMuted,
    marginTop: 2,
    maxWidth: "75%",
  },
  resetBtn: {
    backgroundColor: `${colors.espresso}0D`,
    borderWidth: 1,
    borderColor: `${colors.espresso}1A`,
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 20,
  },
  resetBtnText: {
    fontFamily: fonts.sans.bold,
    fontSize: 11,
    color: colors.espresso,
  },
  dialogWrap: {
    gap: 10,
  },
  dialogIconWrap: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: `${colors.caramelAccent}1A`,
    alignItems: "center",
    justifyContent: "center",
    alignSelf: "center",
  },
  dialogTitle: {
    fontFamily: fonts.serif.bold,
    fontSize: 18,
    color: colors.espresso,
    textAlign: "center",
  },
  dialogMessage: {
    fontFamily: fonts.sans.regular,
    fontSize: 13,
    color: colors.sandMuted,
    lineHeight: 20,
    textAlign: "center",
  },
  dialogActions: {
    flexDirection: "row",
    gap: 10,
    justifyContent: "center",
    marginTop: 4,
  },
  dialogAction: {
    paddingVertical: 10,
    paddingHorizontal: 14,
    borderRadius: 999,
    backgroundColor: `${colors.espresso}0D`,
    alignItems: "center",
    justifyContent: "center",
  },
  dialogActionDestructive: {
    backgroundColor: `${colors.espresso}12`,
  },
  dialogActionPrimary: {
    backgroundColor: colors.espresso,
  },
  dialogActionText: {
    fontFamily: fonts.sans.semiBold,
    fontSize: 13,
    color: colors.espresso,
    textAlign: "center",
  },
  dialogActionTextDestructive: {
    color: "#C0392B",
  },
  dialogActionTextPrimary: {
    color: colors.white,
  },
});
