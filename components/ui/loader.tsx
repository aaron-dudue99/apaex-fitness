import { useEffect, useRef } from "react";
import {
  Animated,
  Easing,
  StyleProp,
  StyleSheet,
  Text,
  View,
  ViewStyle,
} from "react-native";
import { colors, fonts } from "../../theme";

interface LoaderProps {
  label?: string;
  color?: string;
  size?: number;
  style?: StyleProp<ViewStyle>;
}

export function Loader({
  label,
  color = colors.caramelAccent,
  size = 28,
  style,
}: LoaderProps) {
  const spinValue = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    const animation = Animated.loop(
      Animated.timing(spinValue, {
        toValue: 1,
        duration: 900,
        easing: Easing.linear,
        useNativeDriver: true,
      }),
    );

    animation.start();
    return () => animation.stop();
  }, [spinValue]);

  const rotate = spinValue.interpolate({
    inputRange: [0, 1],
    outputRange: ["0deg", "360deg"],
  });

  return (
    <View style={[styles.container, style]}>
      <Animated.View
        style={[
          styles.spinner,
          {
            width: size,
            height: size,
            borderWidth: Math.max(2, size / 8),
            borderColor: `${color}22`,
            borderTopColor: color,
            borderRadius: size / 2,
          },
          { transform: [{ rotate }] },
        ]}
      />
      {label ? <Text style={styles.label}>{label}</Text> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: "center",
    justifyContent: "center",
    gap: 10,
  },
  spinner: {
    borderStyle: "solid",
  },
  label: {
    fontFamily: fonts.sans.regular,
    fontSize: 13,
    color: colors.sandMuted,
  },
});
