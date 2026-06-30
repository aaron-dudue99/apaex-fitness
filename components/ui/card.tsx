import { StyleProp, StyleSheet, View, ViewStyle } from "react-native";
import { colors } from "../../theme";

interface CardProps {
  children: React.ReactNode;
  variant?: CardVariant;
  style?: StyleProp<ViewStyle>;
}

type CardVariant = "solid" | "sunken";

export function Card({ children, variant = "solid", style }: CardProps) {
  return (
    <View style={[styles.base, variantStyles[variant], style]}>{children}</View>
  );
}

const styles = StyleSheet.create({
  base: {
    borderRadius: 24,
    padding: 16,
  },
});

const variantStyles = StyleSheet.create({
  solid: {
    backgroundColor: colors.white,
    shadowColor: colors.espresso,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.025,
    shadowRadius: 8,
    elevation: 1,
  },
  sunken: {
    backgroundColor: colors.oatmealMuted,
    borderWidth: 1,
    borderColor: colors.oatmealMuted,
  },
});
