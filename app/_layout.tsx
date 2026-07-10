import { Loader } from "@/components/ui/loader";
import { ProgramProvider } from "@/context/ProgramContext";
import { useFonts } from "expo-font";
import { Slot, useRouter, useSegments } from "expo-router";
import * as SplashScreen from "expo-splash-screen";
import { StatusBar } from "expo-status-bar";
import { useEffect, useState } from "react";
import { StyleSheet, View } from "react-native";
import { SafeAreaProvider } from "react-native-safe-area-context";
import { AuthProvider, useAuth } from "../context/AuthContext";
import { fontAssets } from "../theme";

SplashScreen.preventAutoHideAsync();

function RouteGuard() {
  const { session, isLoading, hasResolvedIntro, hasSeenIntro, hasCompletedSetup, isFetchingSetup } =
    useAuth();
  const router = useRouter();
  const segments = useSegments();

  const isAuthReady = !isLoading && hasResolvedIntro && !isFetchingSetup;

  const currentGroup = segments[0];
  const currentScreen = segments[1];

  let nextTarget: string | null = null;

  if (isAuthReady) {
    if (!hasSeenIntro) {
      if (currentScreen !== "onboarding") {
        nextTarget = "/(auth)/onboarding";
      }
    } else if (!session) {
      if (currentGroup !== "(auth)" || currentScreen === "setup" || currentScreen === "onboarding") {
        nextTarget = "/(auth)/login";
      }
    } else if (!hasCompletedSetup) {
      if (currentScreen !== "setup") {
        nextTarget = "/(auth)/setup";
      }
    } else {
      if (currentGroup !== "(tabs)" && currentGroup !== "article") {
        nextTarget = "/(tabs)";
      }
    }
  }

  useEffect(() => {
    if (isAuthReady && nextTarget) {
      // Delay slightly to allow React state to settle before router action
      setTimeout(() => {
        router.replace(nextTarget as never);
      }, 0);
    }
  }, [isAuthReady, nextTarget, router]);

  // Hide the native splash screen only when we are fully ready and on the right route
  useEffect(() => {
    if (isAuthReady && nextTarget === null) {
      SplashScreen.hideAsync();
    }
  }, [isAuthReady, nextTarget]);

  const showLoader = !isAuthReady || nextTarget !== null;

  return (
    <View style={{ flex: 1 }}>
      <Slot />
      {showLoader && (
        <View style={[StyleSheet.absoluteFill, styles.loadingScreen, { zIndex: 9999 }]}>
          <Loader label="Preparing your experience..." />
        </View>
      )}
    </View>
  );
}

export default function RootLayout() {
  const [fontsLoaded, fontError] = useFonts(fontAssets);

  if (!fontsLoaded && !fontError) return null;

  return (
    <SafeAreaProvider>
      <StatusBar style="dark" />
      <AuthProvider>
        <ProgramProvider>
          <RouteGuard />
        </ProgramProvider>
      </AuthProvider>
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  loadingScreen: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#FAF8F5",
  },
});
