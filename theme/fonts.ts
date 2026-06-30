import {
  PlayfairDisplay_500Medium,
  PlayfairDisplay_600SemiBold,
  PlayfairDisplay_700Bold,
} from "@expo-google-fonts/playfair-display";
import {
  PlusJakartaSans_300Light,
  PlusJakartaSans_400Regular,
  PlusJakartaSans_500Medium,
  PlusJakartaSans_600SemiBold,
  PlusJakartaSans_700Bold,
  PlusJakartaSans_800ExtraBold,
} from "@expo-google-fonts/plus-jakarta-sans";

export const fontAssets = {
  "PlusJakartaSans-Light": PlusJakartaSans_300Light,
  "PlusJakartaSans-Regular": PlusJakartaSans_400Regular,
  "PlusJakartaSans-Medium": PlusJakartaSans_500Medium,
  "PlusJakartaSans-SemiBold": PlusJakartaSans_600SemiBold,
  "PlusJakartaSans-Bold": PlusJakartaSans_700Bold,
  "PlusJakartaSans-ExtraBold": PlusJakartaSans_800ExtraBold,
  "PlayfairDisplay-Medium": PlayfairDisplay_500Medium,
  "PlayfairDisplay-SemiBold": PlayfairDisplay_600SemiBold,
  "PlayfairDisplay-Bold": PlayfairDisplay_700Bold,
};

export const fonts = {
  sans: {
    light: "PlusJakartaSans-Light",
    regular: "PlusJakartaSans-Regular",
    medium: "PlusJakartaSans-Medium",
    semiBold: "PlusJakartaSans-SemiBold",
    bold: "PlusJakartaSans-Bold",
    extraBold: "PlusJakartaSans-ExtraBold",
  },
  serif: {
    medium: "PlayfairDisplay-Medium",
    semiBold: "PlayfairDisplay-SemiBold",
    bold: "PlayfairDisplay-Bold",
  },
} as const;
