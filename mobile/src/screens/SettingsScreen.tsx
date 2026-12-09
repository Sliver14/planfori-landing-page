import { Ionicons } from "@expo/vector-icons";
import React from "react";
import { ScrollView, StyleSheet, Text, TouchableOpacity, View } from "react-native";
import { Card, Pill, PrimaryButton } from "../components/ui";
import { useApp } from "../store/AppContext";
import { COLORS, RADII, SPACING } from "../theme/tokens";

export default function SettingsScreen() {
  const { user, notifications, updateProfile, markNotificationRead, signOut } = useApp();

  return (
    <ScrollView style={styles.screen} contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
      <Text style={styles.title}>Profile &amp; Settings</Text>

      <Card style={styles.profileCard}>
        <View style={styles.avatar}>
          <Text style={styles.avatarText}>{user?.fullName?.charAt(0).toUpperCase() || "P"}</Text>
        </View>
        <View style={{ flex: 1 }}>
          <Text style={styles.name}>{user?.fullName}</Text>
          <Text style={styles.email}>{user?.email}</Text>
          <View style={{ marginTop: 6 }}>
            <Pill
              label={user?.accountType === "PLANNER" ? "Professional Planner" : "Individual Host"}
              tone="orange"
            />
          </View>
        </View>
      </Card>

      <Text style={styles.sectionTitle}>Workspace Mode</Text>
      <Card>
        <View style={styles.switchRow}>
          <TouchableOpacity
            style={[styles.modeBtn, user?.accountType === "INDIVIDUAL" && styles.modeBtnActive]}
            onPress={() => updateProfile({ accountType: "INDIVIDUAL" })}
          >
            <Text style={[styles.modeText, user?.accountType === "INDIVIDUAL" && styles.modeTextActive]}>
              Individual
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.modeBtn, user?.accountType === "PLANNER" && styles.modeBtnActive]}
            onPress={() => updateProfile({ accountType: "PLANNER" })}
          >
            <Text style={[styles.modeText, user?.accountType === "PLANNER" && styles.modeTextActive]}>
              Pro Planner
            </Text>
          </TouchableOpacity>
        </View>
      </Card>

      <Text style={styles.sectionTitle}>Country &amp; Default Currency</Text>
      <Card>
        <View style={styles.switchRow}>
          <TouchableOpacity
            style={[styles.modeBtn, user?.countryCode === "NG" && styles.modeBtnActive]}
            onPress={() => updateProfile({ countryCode: "NG", defaultCurrency: "NGN" })}
          >
            <Text style={[styles.modeText, user?.countryCode === "NG" && styles.modeTextActive]}>
              Nigeria (NGN ₦)
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.modeBtn, user?.countryCode === "GH" && styles.modeBtnActive]}
            onPress={() => updateProfile({ countryCode: "GH", defaultCurrency: "GHS" })}
          >
            <Text style={[styles.modeText, user?.countryCode === "GH" && styles.modeTextActive]}>
              Ghana (GHS ₵)
            </Text>
          </TouchableOpacity>
        </View>
      </Card>

      <Text style={styles.sectionTitle}>Notifications</Text>
      <Card>
        {notifications.map((n, idx) => (
          <TouchableOpacity
            key={n.id}
            style={[styles.notifRow, idx > 0 && styles.notifBorder]}
            onPress={() => markNotificationRead(n.id)}
          >
            <Ionicons
              name={n.isRead ? "notifications-outline" : "notifications"}
              size={18}
              color={n.isRead ? COLORS.mutedText : COLORS.orange}
            />
            <View style={{ flex: 1 }}>
              <Text style={[styles.notifTitle, !n.isRead && { fontWeight: "800" }]}>{n.title}</Text>
              <Text style={styles.notifBody}>{n.body}</Text>
            </View>
            <Text style={styles.notifTime}>{n.dateLabel}</Text>
          </TouchableOpacity>
        ))}
      </Card>

      <PrimaryButton
        title="Sign Out"
        variant="outline"
        icon="log-out-outline"
        onPress={signOut}
        style={{ marginTop: 24 }}
      />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: COLORS.cream },
  content: { padding: SPACING.lg, paddingBottom: 36 },
  title: { fontSize: 22, fontWeight: "800", color: COLORS.navy, marginBottom: 14 },
  profileCard: { flexDirection: "row", alignItems: "center", gap: 14 },
  avatar: {
    width: 54,
    height: 54,
    borderRadius: 27,
    backgroundColor: COLORS.navy,
    alignItems: "center",
    justifyContent: "center",
  },
  avatarText: { fontSize: 22, fontWeight: "800", color: COLORS.white },
  name: { fontSize: 17, fontWeight: "700", color: COLORS.navy },
  email: { fontSize: 12, color: COLORS.darkGrey, marginTop: 2 },
  sectionTitle: { fontSize: 14, fontWeight: "700", color: COLORS.navy, marginTop: 18, marginBottom: 8 },
  switchRow: { flexDirection: "row", gap: 10 },
  modeBtn: {
    flex: 1,
    paddingVertical: 10,
    borderRadius: RADII.md,
    borderWidth: 1,
    borderColor: COLORS.border,
    alignItems: "center",
    backgroundColor: COLORS.white,
  },
  modeBtnActive: { backgroundColor: COLORS.navy, borderColor: COLORS.navy },
  modeText: { fontSize: 13, fontWeight: "600", color: COLORS.darkGrey },
  modeTextActive: { color: COLORS.white },
  notifRow: { flexDirection: "row", alignItems: "flex-start", gap: 10, paddingVertical: 10 },
  notifBorder: { borderTopWidth: 1, borderTopColor: COLORS.lightGrey },
  notifTitle: { fontSize: 13, fontWeight: "600", color: COLORS.navy },
  notifBody: { fontSize: 12, color: COLORS.darkGrey, marginTop: 2, lineHeight: 17 },
  notifTime: { fontSize: 11, color: COLORS.mutedText },
});
