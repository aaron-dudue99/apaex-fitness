import { Button } from "@/components/ui/button";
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
import { colors, fonts } from "../../theme";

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
    <Card variant="solid" style={styles.sliderCard}>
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
    </Card>
  );
}

export default function SettingsScreen() {
  const [squeezeTime, setSqueezeTime] = useState(5);
  const [restTime, setRestTime] = useState(5);
  const [dailyReps, setDailyReps] = useState(10);
  const [notifications, setNotifications] = useState(false);

  const handleReset = () => {
    setSqueezeTime(5);
    setRestTime(5);
    setDailyReps(10);
  };

  const handleSave = () => {
    // Will persist to storage in integration phase
    console.log("Saved:", { squeezeTime, restTime, dailyReps, notifications });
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
          <Pressable style={styles.resetBtn} onPress={handleReset}>
            <Text style={styles.resetBtnText}>Reset</Text>
          </Pressable>
        </View>

        {/* Tip card */}
        <Card variant="sunken">
          <Text style={styles.tipText}>
            Modulating your contraction periods correctly prevents systemic
            muscle fatigue. Over-tightening is a common setback — ensure holds
            do not outlast comfortable rest cycles.
          </Text>
        </Card>

        {/* Squeeze slider */}
        <SliderControl
          icon="timer"
          iconColor={colors.caramelAccent}
          label="Squeeze Phase Duration"
          value={squeezeTime}
          min={3}
          max={15}
          suffix="s"
          onValueChange={setSqueezeTime}
          minLabel="3s Hold"
          maxLabel="15s Hold"
        />

        {/* Rest slider */}
        <SliderControl
          icon="hourglass-empty"
          iconColor={colors.espresso}
          label="Relax / Drop Duration"
          value={restTime}
          min={3}
          max={15}
          suffix="s"
          onValueChange={setRestTime}
          minLabel="3s Rest"
          maxLabel="15s Rest"
        />

        {/* Daily reps slider */}
        <SliderControl
          icon="sync"
          iconColor={colors.caramelAccent}
          label="Daily Repetitions Goal"
          value={dailyReps}
          min={3}
          max={25}
          suffix=""
          onValueChange={setDailyReps}
          minLabel="3 reps"
          maxLabel="25 reps"
        />

        {/* Notifications toggle */}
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
                Discrete push-nudge at 9:00 AM
              </Text>
            </View>
          </View>
          <Toggle value={notifications} onValueChange={setNotifications} />
        </Card>

        <Button label="Save Configuration Plan" onPress={handleSave} />
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.alabasterPaper },
  content: { padding: 20, paddingBottom: 32, gap: 16 },

  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  headerSub: {
    fontFamily: fonts.sans.bold,
    fontSize: 9,
    letterSpacing: 1.5,
    textTransform: "uppercase",
    color: colors.sandMuted,
  },
  headerTitle: {
    fontFamily: fonts.serif.semiBold,
    fontStyle: "italic",
    fontSize: 18,
    color: colors.espresso,
  },
  resetBtn: {
    backgroundColor: `${colors.espresso}0D`,
    borderWidth: 1,
    borderColor: `${colors.espresso}1A`,
    paddingHorizontal: 14,
    paddingVertical: 7,
    borderRadius: 20,
  },
  resetBtnText: {
    fontFamily: fonts.sans.medium,
    fontSize: 11,
    color: colors.sandMuted,
  },

  tipText: {
    fontFamily: fonts.sans.regular,
    fontSize: 12,
    color: colors.sandMuted,
    lineHeight: 18,
  },

  sliderCard: { gap: 8 },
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
});
