import { useRouter } from "expo-router";
import { useEffect, useRef, useState } from "react";
import {
  Animated,
  Dimensions,
  Pressable,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import Svg, { Circle, Line, Path, Rect } from "react-native-svg";
import { useAuth } from "../../context/AuthContext";
import { colors, fonts } from "../../theme";

const { width } = Dimensions.get("window");
const TOTAL_SLIDES = 3;

// ── Floating animation wrapper ────────────────────────────────────
function FloatView({ children }: { children: React.ReactNode }) {
  const y = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    Animated.loop(
      Animated.sequence([
        Animated.timing(y, {
          toValue: -7,
          duration: 2400,
          useNativeDriver: true,
        }),
        Animated.timing(y, {
          toValue: 0,
          duration: 2400,
          useNativeDriver: true,
        }),
      ]),
    ).start();
  }, []);
  return (
    <Animated.View style={{ transform: [{ translateY: y }] }}>
      {children}
    </Animated.View>
  );
}

// ── Breathing animation wrapper ───────────────────────────────────
function BreathView({ children }: { children: React.ReactNode }) {
  const scale = useRef(new Animated.Value(1)).current;
  const opacity = useRef(new Animated.Value(0.85)).current;
  useEffect(() => {
    Animated.loop(
      Animated.sequence([
        Animated.parallel([
          Animated.timing(scale, {
            toValue: 1.05,
            duration: 3000,
            useNativeDriver: true,
          }),
          Animated.timing(opacity, {
            toValue: 0.5,
            duration: 3000,
            useNativeDriver: true,
          }),
        ]),
        Animated.parallel([
          Animated.timing(scale, {
            toValue: 1,
            duration: 3000,
            useNativeDriver: true,
          }),
          Animated.timing(opacity, {
            toValue: 0.85,
            duration: 3000,
            useNativeDriver: true,
          }),
        ]),
      ]),
    ).start();
  }, []);
  return (
    <Animated.View style={{ transform: [{ scale }], opacity }}>
      {children}
    </Animated.View>
  );
}

// ── Slide illustrations ───────────────────────────────────────────
function Slide1Illustration() {
  return (
    <FloatView>
      <Svg
        width={180}
        height={144}
        viewBox="0 0 200 160"
        fill="none"
        stroke={colors.espresso}
        strokeWidth={4}
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <Path d="M 70 90 A 35 35 0 0 1 130 90" strokeWidth={3} opacity={0.4} />
        <Path d="M 58 90 A 48 48 0 0 1 142 90" strokeWidth={3} opacity={0.6} />
        <Path
          d="M 46 90 A 62 62 0 0 1 154 90"
          strokeWidth={3.5}
          opacity={0.8}
        />
        <Path d="M 34 90 A 76 76 0 0 1 166 90" />
        <Line x1={100} y1={35} x2={100} y2={142} strokeWidth={3} />
        <Path d="M 48 82 C 48 115, 75 142, 100 142" />
        <Path d="M 152 82 C 152 115, 125 142, 100 142" />
        <Path
          d="M 48 82 C 48 45, 100 45, 100 85"
          strokeWidth={3.5}
          opacity={0.8}
        />
        <Path
          d="M 152 82 C 152 45, 100 45, 100 85"
          strokeWidth={3.5}
          opacity={0.8}
        />
      </Svg>
    </FloatView>
  );
}

function Slide2Illustration() {
  return (
    <BreathView>
      <Svg
        width={120}
        height={120}
        viewBox="0 0 100 100"
        fill="none"
        stroke={colors.caramelAccent}
        strokeWidth={2.5}
      >
        <Circle
          cx={50}
          cy={50}
          r={12}
          opacity={0.2}
          fill={colors.caramelAccent}
        />
        <Circle cx={50} cy={50} r={22} strokeDasharray="4 4" opacity={0.4} />
        <Circle cx={50} cy={50} r={34} opacity={0.7} />
        <Circle
          cx={50}
          cy={50}
          r={44}
          strokeWidth={1.5}
          strokeDasharray="8 4"
        />
        <Path
          d="M 50 6 L 50 18 M 50 82 L 50 94 M 6 50 L 18 50 M 82 50 L 94 50"
          strokeWidth={2}
          opacity={0.6}
        />
      </Svg>
    </BreathView>
  );
}

function Slide3Illustration() {
  return (
    <FloatView>
      <Svg
        width={120}
        height={120}
        viewBox="0 0 100 100"
        fill="none"
        stroke={colors.espresso}
        strokeWidth={3}
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <Rect x={20} y={32} width={60} height={52} rx={12} />
        <Path
          d="M 35 32 L 35 24 A 15 15 0 0 1 65 24 L 65 32"
          strokeWidth={2.5}
        />
        <Circle cx={50} cy={54} r={6} fill={colors.espresso} />
        <Path d="M 50 60 L 50 70" strokeWidth={4} />
        <Path d="M 72 44 T 78 50" opacity={0.4} strokeWidth={2} />
        <Path d="M 28 44 T 22 50" opacity={0.4} strokeWidth={2} />
      </Svg>
    </FloatView>
  );
}

const SLIDES = [
  {
    illustration: <Slide1Illustration />,
    title: "Physical Autonomy",
    body: "Tala helps you establish pelvic integrity through structured breath, blood circulation, and progressive isometric holds.",
  },
  {
    illustration: <Slide2Illustration />,
    title: "The Dorey Standard",
    body: "Our routines are directly adapted from peer-reviewed urological studies. We cultivate endurance without over-training.",
  },
  {
    illustration: <Slide3Illustration />,
    title: "Absolute Privacy",
    body: "No trackers. No external data transit. Your performance logs are encrypted and protected on your own device.",
  },
];

export default function OnboardingScreen() {
  const router = useRouter();
  const { markIntroSeen } = useAuth();
  const [slide, setSlide] = useState(0);
  const fadeAnim = useRef(new Animated.Value(1)).current;

  const goToSlide = (next: number) => {
    Animated.timing(fadeAnim, {
      toValue: 0,
      duration: 180,
      useNativeDriver: true,
    }).start(() => {
      setSlide(next);
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 280,
        useNativeDriver: true,
      }).start();
    });
  };

  const handleNext = async () => {
    if (slide < TOTAL_SLIDES - 1) {
      goToSlide(slide + 1);
    } else {
      await handleSkip();
    }
  };

  const handleSkip = async () => {
    await markIntroSeen();
    router.replace("/(auth)/login");
  };

  const current = SLIDES[slide];

  return (
    <SafeAreaView
      style={styles.safe}
      edges={["top", "left", "right", "bottom"]}
    >
      <View style={styles.topRow}>
        <Text style={styles.logo}>Tala</Text>
        <Pressable onPress={handleSkip}>
          <Text style={styles.skip}>Skip</Text>
        </Pressable>
      </View>

      {/* Slide content */}
      <Animated.View style={[styles.slideWrap, { opacity: fadeAnim }]}>
        <View style={styles.illustrationWrap}>{current.illustration}</View>
        <Text style={styles.slideTitle}>{current.title}</Text>
        <Text style={styles.slideBody}>{current.body}</Text>
      </Animated.View>

      {/* Bottom controls */}
      <View style={styles.bottom}>
        {/* Dots */}
        <View style={styles.dots}>
          {SLIDES.map((_, i) => (
            <View
              key={i}
              style={[
                styles.dot,
                i === slide ? styles.dotActive : styles.dotInactive,
              ]}
            />
          ))}
        </View>

        {/* Button */}
        <Pressable style={styles.btn} onPress={handleNext}>
          <Text style={styles.btnText}>
            {slide === TOTAL_SLIDES - 1 ? "Start Journey" : "Next"}
          </Text>
        </Pressable>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: colors.alabasterPaper,
    paddingHorizontal: 24,
  },
  topRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingTop: 8,
    paddingBottom: 16,
  },
  logo: {
    fontFamily: fonts.serif.semiBold,
    fontStyle: "italic",
    fontSize: 20,
    color: colors.espresso,
  },
  skip: {
    fontFamily: fonts.sans.semiBold,
    fontSize: 13,
    color: colors.sandMuted,
  },

  slideWrap: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    gap: 24,
    paddingHorizontal: 12,
  },
  illustrationWrap: {
    alignItems: "center",
    justifyContent: "center",
    height: 160,
  },
  slideTitle: {
    fontFamily: fonts.serif.bold,
    fontSize: 26,
    color: colors.espresso,
    textAlign: "center",
  },
  slideBody: {
    fontFamily: fonts.sans.regular,
    fontSize: 13,
    color: colors.sandMuted,
    textAlign: "center",
    lineHeight: 20,
  },

  bottom: {
    paddingBottom: 24,
    gap: 20,
  },
  dots: {
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    gap: 6,
  },
  dot: {
    height: 6,
    borderRadius: 3,
  },
  dotActive: {
    width: 20,
    backgroundColor: colors.espresso,
  },
  dotInactive: {
    width: 6,
    backgroundColor: colors.oatmealMuted,
  },
  btn: {
    backgroundColor: colors.espresso,
    borderRadius: 30,
    paddingVertical: 16,
    alignItems: "center",
  },
  btnText: {
    fontFamily: fonts.sans.bold,
    fontSize: 11,
    letterSpacing: 1.5,
    textTransform: "uppercase",
    color: colors.white,
  },
});
