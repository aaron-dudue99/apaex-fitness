import AsyncStorage from "@react-native-async-storage/async-storage";
import { Session, User } from "@supabase/supabase-js";
import {
    createContext,
    ReactNode,
    useContext,
    useEffect,
    useState,
} from "react";
import { supabase } from "../lib/supabase";

const INTRO_SEEN_KEY = "tala_has_seen_intro";

type AuthContextValue = {
  session: Session | null;
  user: User | null;
  isLoading: boolean;
  hasResolvedIntro: boolean;
  hasSeenIntro: boolean;
  hasCompletedSetup: boolean;
  isFetchingSetup: boolean;
  signUp: (
    email: string,
    password: string,
    displayName: string,
  ) => Promise<string | null>;
  signIn: (email: string, password: string) => Promise<string | null>;
  signOut: () => Promise<void>;
  markIntroSeen: () => Promise<void>;
  markSetupComplete: () => Promise<void>;
};

const AuthContext = createContext<AuthContextValue | null>(null);

async function fetchHasCompletedSetup(userId: string): Promise<boolean> {
  const { data } = (await supabase
    .from("user_profiles")
    .select("has_completed_setup")
    .eq("auth_user_id", userId)
    .single()) as {
    data: { has_completed_setup: boolean | null } | null;
    error: any;
  };
  return data?.has_completed_setup ?? false;
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [session, setSession] = useState<Session | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [hasResolvedIntro, setHasResolvedIntro] = useState(false);
  const [hasSeenIntro, setHasSeenIntro] = useState(false);
  const [hasCompletedSetup, setHasCompletedSetup] = useState(false);
  const [isFetchingSetup, setIsFetchingSetup] = useState(false);

  useEffect(() => {
    let mounted = true;

    const init = async () => {
      // Load intro flag from local storage
      const seen = await AsyncStorage.getItem(INTRO_SEEN_KEY);
      if (mounted) {
        setHasSeenIntro(seen === "true");
        setHasResolvedIntro(true);
      }

      // Get current session
      const {
        data: { session },
      } = await supabase.auth.getSession();
      if (!mounted) return;

      setSession(session);

      if (session?.user) {
        setIsFetchingSetup(true);
        const done = await fetchHasCompletedSetup(session.user.id);
        if (mounted) {
          setHasCompletedSetup(done);
          setIsFetchingSetup(false);
        }
      }

      if (mounted) setIsLoading(false);
    };

    init();

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange(async (event, session) => {
      const prevUser = session?.user?.id;
      if (!mounted) return;
      setSession(session);
      
      if (session?.user) {
        setIsFetchingSetup(true);
        const done = await fetchHasCompletedSetup(session.user.id);
        if (mounted) {
          setHasCompletedSetup(done);
          setIsFetchingSetup(false);
        }
      } else {
        setHasCompletedSetup(false);
      }
    });

    return () => {
      mounted = false;
      subscription.unsubscribe();
    };
  }, []);

  const signUp = async (
    email: string,
    password: string,
    displayName: string,
  ): Promise<string | null> => {
    setIsFetchingSetup(true);
    const { data, error } = await supabase.auth.signUp({
      email,
      password,
      options: { data: { display_name: displayName } },
    });
    if (error) {
      setIsFetchingSetup(false);
      return error.message;
    }
    if (data.session?.user) {
      setSession(data.session);
      const done = await fetchHasCompletedSetup(data.session.user.id);
      setHasCompletedSetup(done);
    }
    setIsFetchingSetup(false);
    return null;
  };

  const signIn = async (
    email: string,
    password: string,
  ): Promise<string | null> => {
    setIsFetchingSetup(true);
    const { data, error } = await supabase.auth.signInWithPassword({
      email,
      password,
    });
    if (error) {
      setIsFetchingSetup(false);
      return error.message;
    }
    if (data.session?.user) {
      setSession(data.session);
      const done = await fetchHasCompletedSetup(data.session.user.id);
      setHasCompletedSetup(done);
    }
    setIsFetchingSetup(false);
    return null;
  };

  const signOut = async () => {
    await supabase.auth.signOut();
    setHasCompletedSetup(false);
  };

  const markIntroSeen = async () => {
    await AsyncStorage.setItem(INTRO_SEEN_KEY, "true");
    setHasSeenIntro(true);
  };

  const markSetupComplete = async () => {
    const {
      data: { session },
    } = await supabase.auth.getSession();
    if (session?.user) {
      await (supabase
        .from("user_profiles") as any)
        .update({ has_completed_setup: true })
        .eq("auth_user_id", session.user.id);
    }
    setHasCompletedSetup(true);
  };

  return (
    <AuthContext.Provider
      value={{
        session,
        user: session?.user ?? null,
        isLoading,
        hasResolvedIntro,
        hasSeenIntro,
        hasCompletedSetup,
        isFetchingSetup,
        signUp,
        signIn,
        signOut,
        markIntroSeen,
        markSetupComplete,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used inside AuthProvider");
  return ctx;
}
