import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { MaterialIcons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import { useState } from "react";
import {
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useAuth } from "../../context/AuthContext";
import { colors, fonts } from "../../theme";

export default function LoginScreen() {
  const router = useRouter();
  const { signIn } = useAuth();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const handleLogin = async () => {
    if (!email || !password) {
      setError("Please enter your email and password.");
      return;
    }
    setError(null);
    setLoading(true);
    const err = await signIn(email.trim(), password);
    setLoading(false);
    if (err) setError(err);
    // RouteGuard handles redirect on success
  };

  return (
    <SafeAreaView
      style={styles.safe}
      edges={["top", "left", "right", "bottom"]}
    >
      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === "ios" ? "padding" : "height"}
      >
        <ScrollView
          contentContainerStyle={styles.content}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          {/* Logo / wordmark */}
          <View style={styles.logoWrap}>
            <View style={styles.logoCircle}>
              <Text style={styles.logoText}>T</Text>
            </View>
            <Text style={styles.appName}>Tala</Text>
            <Text style={styles.appTagline}>THE QUIET COMPANION</Text>
          </View>

          {/* Form */}
          <Card variant="solid" style={styles.formCard}>
            <Text style={styles.formTitle}>Welcome back</Text>
            <Text style={styles.formSub}>
              Sign in to continue your training
            </Text>

            {/* Email */}
            <View style={styles.fieldWrap}>
              <Text style={styles.fieldLabel}>Email</Text>
              <View style={styles.inputRow}>
                <MaterialIcons
                  name="mail-outline"
                  size={16}
                  color={colors.sandMuted}
                />
                <TextInput
                  style={styles.input}
                  value={email}
                  onChangeText={setEmail}
                  placeholder="you@example.com"
                  placeholderTextColor={`${colors.sandMuted}99`}
                  keyboardType="email-address"
                  autoCapitalize="none"
                  autoCorrect={false}
                />
              </View>
            </View>

            {/* Password */}
            <View style={styles.fieldWrap}>
              <Text style={styles.fieldLabel}>Password</Text>
              <View style={styles.inputRow}>
                <MaterialIcons
                  name="lock-outline"
                  size={16}
                  color={colors.sandMuted}
                />
                <TextInput
                  style={styles.input}
                  value={password}
                  onChangeText={setPassword}
                  placeholder="Your password"
                  placeholderTextColor={`${colors.sandMuted}99`}
                  secureTextEntry={!showPassword}
                  autoCapitalize="none"
                />
                <Pressable onPress={() => setShowPassword((s) => !s)}>
                  <MaterialIcons
                    name={showPassword ? "visibility-off" : "visibility"}
                    size={16}
                    color={colors.sandMuted}
                  />
                </Pressable>
              </View>
            </View>

            {/* Error */}
            {error && (
              <View style={styles.errorRow}>
                <MaterialIcons name="error-outline" size={14} color="#C0392B" />
                <Text style={styles.errorText}>{error}</Text>
              </View>
            )}

            <Button
              label="Sign In"
              onPress={handleLogin}
              loading={loading}
              style={{ marginTop: 8 }}
            />
          </Card>

          {/* Register link */}
          <View style={styles.switchRow}>
            <Text style={styles.switchText}>Don&apos;t have an account?</Text>
            <Pressable onPress={() => router.push("/(auth)/register")}>
              <Text style={styles.switchLink}>Create one</Text>
            </Pressable>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.alabasterPaper },
  content: { flexGrow: 1, padding: 24, justifyContent: "center", gap: 24 },

  logoWrap: { alignItems: "center", gap: 8 },
  logoCircle: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: colors.espresso,
    alignItems: "center",
    justifyContent: "center",
  },
  logoText: {
    fontFamily: fonts.serif.bold,
    fontSize: 28,
    color: colors.alabasterPaper,
  },
  appName: {
    fontFamily: fonts.serif.bold,
    fontSize: 28,
    color: colors.espresso,
  },
  appTagline: {
    fontFamily: fonts.sans.regular,
    fontSize: 12,
    color: colors.sandMuted,
    letterSpacing: 0.5,
  },

  formCard: { gap: 16 },
  formTitle: {
    fontFamily: fonts.serif.semiBold,
    fontSize: 20,
    color: colors.espresso,
  },
  formSub: {
    fontFamily: fonts.sans.regular,
    fontSize: 12,
    color: colors.sandMuted,
    marginTop: -8,
  },

  fieldWrap: { gap: 6 },
  fieldLabel: {
    fontFamily: fonts.sans.bold,
    fontSize: 10,
    letterSpacing: 1,
    textTransform: "uppercase",
    color: colors.sandMuted,
  },
  inputRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    borderBottomWidth: 1,
    borderBottomColor: colors.oatmealMuted,
    paddingBottom: 8,
  },
  input: {
    flex: 1,
    fontFamily: fonts.sans.regular,
    fontSize: 14,
    color: colors.espresso,
  },

  errorRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    backgroundColor: "#FDEDEC",
    padding: 10,
    borderRadius: 10,
  },
  errorText: {
    fontFamily: fonts.sans.medium,
    fontSize: 12,
    color: "#C0392B",
    flex: 1,
  },

  switchRow: { flexDirection: "row", justifyContent: "center", gap: 6 },
  switchText: {
    fontFamily: fonts.sans.regular,
    fontSize: 13,
    color: colors.sandMuted,
  },
  switchLink: {
    fontFamily: fonts.sans.bold,
    fontSize: 13,
    color: colors.espresso,
  },
});
