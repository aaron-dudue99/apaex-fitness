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

export default function RegisterScreen() {
  const router = useRouter();
  const { signUp } = useAuth();

  const [displayName, setDisplayName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const handleRegister = async () => {
    if (!displayName || !email || !password || !confirmPassword) {
      setError("Please fill in all fields.");
      return;
    }
    if (password !== confirmPassword) {
      setError("Passwords do not match.");
      return;
    }
    if (password.length < 6) {
      setError("Password must be at least 6 characters.");
      return;
    }

    setError(null);
    setLoading(true);
    const err = await signUp(email.trim(), password, displayName.trim());
    setLoading(false);

    if (err) {
      setError(err);
    }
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
          {/* Back button */}
          <Pressable style={styles.backBtn} onPress={() => router.back()}>
            <MaterialIcons
              name="arrow-back-ios"
              size={14}
              color={colors.espresso}
            />
            <Text style={styles.backText}>Sign In</Text>
          </Pressable>

          {/* Header */}
          <View style={styles.headerWrap}>
            <Text style={styles.headerSub}>Get started</Text>
            <Text style={styles.headerTitle}>Create your account</Text>
            <Text style={styles.headerBody}>
              Your 12-week clinical protocol will begin on Week 1 based on BAUS
              and Prostate Cancer UK guidelines.
            </Text>
          </View>

          {/* Form */}
          <Card variant="solid" style={styles.formCard}>
            {/* Display name */}
            <View style={styles.fieldWrap}>
              <Text style={styles.fieldLabel}>Display Name</Text>
              <View style={styles.inputRow}>
                <MaterialIcons
                  name="person-outline"
                  size={16}
                  color={colors.sandMuted}
                />
                <TextInput
                  style={styles.input}
                  value={displayName}
                  onChangeText={setDisplayName}
                  placeholder="How should we call you?"
                  placeholderTextColor={`${colors.sandMuted}99`}
                  autoCapitalize="words"
                />
              </View>
            </View>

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
                  placeholder="At least 6 characters"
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

            {/* Confirm password */}
            <View style={styles.fieldWrap}>
              <Text style={styles.fieldLabel}>Confirm Password</Text>
              <View style={styles.inputRow}>
                <MaterialIcons
                  name="lock-outline"
                  size={16}
                  color={colors.sandMuted}
                />
                <TextInput
                  style={styles.input}
                  value={confirmPassword}
                  onChangeText={setConfirmPassword}
                  placeholder="Repeat your password"
                  placeholderTextColor={`${colors.sandMuted}99`}
                  secureTextEntry={!showPassword}
                  autoCapitalize="none"
                />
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
              label="Create Account"
              onPress={handleRegister}
              loading={loading}
              style={{ marginTop: 8 }}
            />
          </Card>

          {/* Login link */}
          <View style={styles.switchRow}>
            <Text style={styles.switchText}>Already have an account?</Text>
            <Pressable onPress={() => router.back()}>
              <Text style={styles.switchLink}>Sign in</Text>
            </Pressable>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.alabasterPaper },
  content: { flexGrow: 1, padding: 24, gap: 24 },

  backBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    alignSelf: "flex-start",
  },
  backText: {
    fontFamily: fonts.sans.medium,
    fontSize: 13,
    color: colors.espresso,
  },

  headerWrap: { gap: 6 },
  headerSub: {
    fontFamily: fonts.sans.bold,
    fontSize: 9,
    letterSpacing: 1.5,
    textTransform: "uppercase",
    color: colors.caramelAccent,
  },
  headerTitle: {
    fontFamily: fonts.serif.bold,
    fontSize: 26,
    color: colors.espresso,
  },
  headerBody: {
    fontFamily: fonts.sans.regular,
    fontSize: 12,
    color: colors.sandMuted,
    lineHeight: 18,
  },

  formCard: { gap: 16 },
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
