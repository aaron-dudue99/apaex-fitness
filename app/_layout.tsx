import { SplashAnimation } from "@/components/splash-animation";
import { ProgramProvider } from "@/context/ProgramContext";
import { useFonts } from "expo-font";
import { Slot, useRouter, useSegments } from "expo-router";
import * as SplashScreen from "expo-splash-screen";
import { useEffect, useState } from "react";
import { SafeAreaProvider } from "react-native-safe-area-context";
import { AuthProvider, useAuth } from "../context/AuthContext";
import { fontAssets } from "../theme";

SplashScreen.preventAutoHideAsync();

function RouteGuard() {
  const { session, isLoading, hasSeenIntro, hasCompletedSetup } = useAuth();
  const segments = useSegments();
  const router = useRouter();

  useEffect(() => {
    if (isLoading) return;

    const inAuthGroup = segments[0] === "(auth)";
    const currentRoute = segments[1] as string | undefined;

    // Haven't seen intro → onboarding
    if (!hasSeenIntro) {
      if (currentRoute !== "onboarding") {
        router.replace("/(auth)/onboarding");
      }
      return;
    }

    // Seen intro, not logged in → login
    if (!session) {
      if (currentRoute !== "login" && currentRoute !== "register") {
        router.replace("/(auth)/login");
      }
      return;
    }

    // Logged in, setup not done → setup
    if (!hasCompletedSetup) {
      if (currentRoute !== "setup") {
        router.replace("/(auth)/setup");
      }
      return;
    }

    // Logged in, setup done, still in auth → tabs
    if (inAuthGroup) {
      router.replace("/(tabs)");
    }
  }, [session, isLoading, hasSeenIntro, hasCompletedSetup, segments]);

  return <Slot />;
}

export default function RootLayout() {
  const [fontsLoaded, fontError] = useFonts(fontAssets);
  const [splashDone, setSplashDone] = useState(false);

  useEffect(() => {
    if (fontsLoaded || fontError) {
      SplashScreen.hideAsync();
    }
  }, [fontsLoaded, fontError]);

  if (!fontsLoaded && !fontError) return null;

  return (
    <SafeAreaProvider>
      <AuthProvider>
        <ProgramProvider>
          <RouteGuard />
          {!splashDone && (
            <SplashAnimation onComplete={() => setSplashDone(true)} />
          )}
        </ProgramProvider>
      </AuthProvider>
    </SafeAreaProvider>
  );
}
