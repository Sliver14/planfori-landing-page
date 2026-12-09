import { Ionicons } from "@expo/vector-icons";
import React, { useState } from "react";
import {
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Card, FormInput, PrimaryButton } from "../components/ui";
import { useApp } from "../store/AppContext";
import { COLORS, RADII, SPACING } from "../theme/tokens";
import { AccountType, CountryCode } from "../types/domain";

export default function AuthScreen() {
  const { signIn, register } = useApp();
  const [mode, setMode] = useState<"login" | "register">("register");
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [accountType, setAccountType] = useState<AccountType>("INDIVIDUAL");
  const [countryCode, setCountryCode] = useState<CountryCode>("NG");
  const [error, setError] = useState("");

  const handleSubmit = () => {
    setError("");
    if (mode === "register" && fullName.trim().length < 2) {
      setError("Please enter your full name.");
      return;
    }
    if (!email.includes("@")) {
      setError("Please enter a valid email address.");
      return;
    }
    if (password.length < 4) {
      setError("Password must be at least 4 characters.");
      return;
    }
    if (mode === "register") {
      register(fullName.trim(), email.trim().toLowerCase(), accountType, countryCode);
    } else {
      signIn(email.trim().toLowerCase(), accountType, countryCode);
    }
  };

  return (
    <SafeAreaView style={styles.safe}>
      <KeyboardAvoidingView
        behavior={Platform.OS === "ios" ? "padding" : undefined}
        style={{ flex: 1 }}
      >
        <ScrollView contentContainerStyle={styles.container} showsVerticalScrollIndicator={false}>
          <View style={styles.brandRow}>
            <View style={styles.logoMark}>
              <View style={[styles.bar, { height: 10, backgroundColor: COLORS.orange }]} />
              <View style={[styles.bar, { height: 18, backgroundColor: COLORS.white }]} />
              <View style={[styles.bar, { height: 13, backgroundColor: COLORS.orange }]} />
            </View>
            <Text style={styles.brandText}>Planfori</Text>
          </View>

          <Text style={styles.tagline}>Every Event. Planned for You.</Text>
          <Text style={styles.subtitle}>
            Organize budgets, checklists, vendors, payments, and guest experiences in one calm mobile workspace.
          </Text>

          <Card style={styles.authCard}>
            <View style={styles.modeSwitch}>
              <TouchableOpacity
                style={[styles.modeTab, mode === "register" && styles.modeTabActive]}
                onPress={() => setMode("register")}
              >
                <Text style={[styles.modeTabText, mode === "register" && styles.modeTabTextActive]}>
                  Create Account
                </Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.modeTab, mode === "login" && styles.modeTabActive]}
                onPress={() => setMode("login")}
              >
                <Text style={[styles.modeTabText, mode === "login" && styles.modeTabTextActive]}>
                  Sign In
                </Text>
              </TouchableOpacity>
            </View>

            {mode === "register" ? (
              <FormInput
                label="Full Name"
                placeholder="e.g. Amara Okafor"
                value={fullName}
                onChangeText={setFullName}
              />
            ) : null}

            <FormInput
              label="Email Address"
              placeholder="you@example.com"
              keyboardType="email-address"
              autoCapitalize="none"
              value={email}
              onChangeText={setEmail}
            />

            <FormInput
              label="Password"
              placeholder="Enter password"
              secureTextEntry
              value={password}
              onChangeText={setPassword}
            />

            <Text style={styles.sectionLabel}>I am planning as</Text>
            <View style={styles.optionRow}>
              <TouchableOpacity
                style={[styles.optionBox, accountType === "INDIVIDUAL" && styles.optionBoxActive]}
                onPress={() => setAccountType("INDIVIDUAL")}
              >
                <Ionicons
                  name="person-outline"
                  size={18}
                  color={accountType === "INDIVIDUAL" ? COLORS.orange : COLORS.darkGrey}
                />
                <Text style={[styles.optionTitle, accountType === "INDIVIDUAL" && styles.optionTitleActive]}>
                  Individual
                </Text>
                <Text style={styles.optionHint}>Personal events</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={[styles.optionBox, accountType === "PLANNER" && styles.optionBoxActive]}
                onPress={() => setAccountType("PLANNER")}
              >
                <Ionicons
                  name="briefcase-outline"
                  size={18}
                  color={accountType === "PLANNER" ? COLORS.orange : COLORS.darkGrey}
                />
                <Text style={[styles.optionTitle, accountType === "PLANNER" && styles.optionTitleActive]}>
                  Pro Planner
                </Text>
                <Text style={styles.optionHint}>Multiple clients</Text>
              </TouchableOpacity>
            </View>

            <Text style={styles.sectionLabel}>Market & Currency</Text>
            <View style={styles.optionRow}>
              <TouchableOpacity
                style={[styles.countryPill, countryCode === "NG" && styles.countryPillActive]}
                onPress={() => setCountryCode("NG")}
              >
                <Text style={[styles.countryText, countryCode === "NG" && styles.countryTextActive]}>
                  Nigeria (NGN ₦)
                </Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.countryPill, countryCode === "GH" && styles.countryPillActive]}
                onPress={() => setCountryCode("GH")}
              >
                <Text style={[styles.countryText, countryCode === "GH" && styles.countryTextActive]}>
                  Ghana (GHS ₵)
                </Text>
              </TouchableOpacity>
            </View>

            {error ? <Text style={styles.errorText}>{error}</Text> : null}

            <PrimaryButton
              title={mode === "register" ? "Get Started" : "Sign In"}
              onPress={handleSubmit}
              style={{ marginTop: 12 }}
            />
          </Card>

          <View style={styles.demoSection}>
            <Text style={styles.demoLabel}>Quick Demo Preview</Text>
            <View style={styles.demoButtons}>
              <PrimaryButton
                title="Demo: Individual"
                variant="outline"
                onPress={() => signIn("amara@planfori.com", "INDIVIDUAL", "NG")}
                style={{ flex: 1, minHeight: 42, paddingHorizontal: 10 }}
              />
              <PrimaryButton
                title="Demo: Pro Planner"
                variant="navy"
                onPress={() => signIn("planner@planfori.com", "PLANNER", "NG")}
                style={{ flex: 1, minHeight: 42, paddingHorizontal: 10 }}
              />
            </View>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: COLORS.cream },
  container: { padding: SPACING.xl, paddingBottom: 36 },
  brandRow: { flexDirection: "row", alignItems: "center", gap: 10, marginTop: 8 },
  logoMark: {
    width: 34,
    height: 34,
    borderRadius: 10,
    backgroundColor: COLORS.navy,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 3,
  },
  bar: { width: 3.5, borderRadius: 4 },
  brandText: { fontSize: 24, fontWeight: "800", color: COLORS.navy, letterSpacing: -0.6 },
  tagline: { fontSize: 28, fontWeight: "800", color: COLORS.navy, marginTop: 18, letterSpacing: -0.6 },
  subtitle: { fontSize: 14, color: COLORS.darkGrey, lineHeight: 20, marginTop: 6, marginBottom: 20 },
  authCard: { padding: SPACING.lg },
  modeSwitch: {
    flexDirection: "row",
    backgroundColor: COLORS.lightGrey,
    borderRadius: RADII.md,
    padding: 4,
    marginBottom: 16,
  },
  modeTab: { flex: 1, paddingVertical: 10, borderRadius: RADII.sm, alignItems: "center" },
  modeTabActive: { backgroundColor: COLORS.white },
  modeTabText: { fontSize: 13, fontWeight: "600", color: COLORS.darkGrey },
  modeTabTextActive: { color: COLORS.navy, fontWeight: "700" },
  sectionLabel: { fontSize: 12, fontWeight: "600", color: COLORS.navy, marginBottom: 8, marginTop: 4 },
  optionRow: { flexDirection: "row", gap: 10, marginBottom: 14 },
  optionBox: {
    flex: 1,
    padding: 12,
    borderRadius: RADII.md,
    borderWidth: 1,
    borderColor: COLORS.border,
    backgroundColor: COLORS.white,
    gap: 4,
  },
  optionBoxActive: { borderColor: COLORS.orange, backgroundColor: COLORS.cream },
  optionTitle: { fontSize: 14, fontWeight: "700", color: COLORS.navy },
  optionTitleActive: { color: COLORS.navy },
  optionHint: { fontSize: 11, color: COLORS.darkGrey },
  countryPill: {
    flex: 1,
    paddingVertical: 11,
    borderRadius: RADII.md,
    borderWidth: 1,
    borderColor: COLORS.border,
    alignItems: "center",
    backgroundColor: COLORS.white,
  },
  countryPillActive: { borderColor: COLORS.orange, backgroundColor: COLORS.cream },
  countryText: { fontSize: 13, fontWeight: "600", color: COLORS.darkGrey },
  countryTextActive: { color: COLORS.navy, fontWeight: "700" },
  errorText: { color: COLORS.red, fontSize: 12, fontWeight: "600", marginBottom: 4 },
  demoSection: { marginTop: 22 },
  demoLabel: { fontSize: 12, fontWeight: "600", color: COLORS.darkGrey, textAlign: "center", marginBottom: 10 },
  demoButtons: { flexDirection: "row", gap: 10 },
});
