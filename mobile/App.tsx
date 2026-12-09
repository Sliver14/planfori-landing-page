import { Ionicons } from "@expo/vector-icons";
import { StatusBar } from "expo-status-bar";
import React, { useState } from "react";
import { ActivityIndicator, StyleSheet, Text, TouchableOpacity, View } from "react-native";
import { SafeAreaProvider, SafeAreaView } from "react-native-safe-area-context";
import AuthScreen from "./src/screens/AuthScreen";
import ClientsScreen from "./src/screens/ClientsScreen";
import DashboardScreen from "./src/screens/DashboardScreen";
import EventWorkspaceScreen from "./src/screens/EventWorkspaceScreen";
import MyEventsScreen from "./src/screens/MyEventsScreen";
import SettingsScreen from "./src/screens/SettingsScreen";
import VendorsDirectoryScreen from "./src/screens/VendorsDirectoryScreen";
import { AppProvider, useApp } from "./src/store/AppContext";
import { COLORS } from "./src/theme/tokens";

type MainTab = "dashboard" | "events" | "clients" | "vendors" | "settings";

function MainShell() {
  const { user, isHydrated, events, activeEventId } = useApp();
  const [tab, setTab] = useState<MainTab>("dashboard");

  if (!isHydrated) {
    return (
      <View style={styles.loader}>
        <ActivityIndicator size="large" color={COLORS.orange} />
      </View>
    );
  }

  if (!user) {
    return <AuthScreen />;
  }

  const activeEvent = activeEventId ? events.find((e) => e.id === activeEventId) : undefined;
  if (activeEvent) {
    return (
      <SafeAreaView style={styles.safe} edges={["top", "bottom"]}>
        <EventWorkspaceScreen event={activeEvent} />
      </SafeAreaView>
    );
  }

  const isPlanner = user.accountType === "PLANNER";
  const navItems: { key: MainTab; label: string; icon: keyof typeof Ionicons.glyphMap }[] = [
    { key: "dashboard", label: "Dashboard", icon: "grid-outline" },
    { key: "events", label: "My Events", icon: "calendar-outline" },
    ...(isPlanner
      ? [{ key: "clients" as const, label: "Clients", icon: "people-outline" as const }]
      : []),
    { key: "vendors", label: "Vendors", icon: "compass-outline" },
    { key: "settings", label: "Settings", icon: "settings-outline" },
  ];

  return (
    <SafeAreaView style={styles.safe} edges={["top", "bottom"]}>
      <View style={{ flex: 1 }}>
        {tab === "dashboard" ? (
          <DashboardScreen
            onOpenEvents={() => setTab("events")}
            onOpenClients={() => setTab("clients")}
          />
        ) : null}
        {tab === "events" ? <MyEventsScreen /> : null}
        {tab === "clients" ? <ClientsScreen /> : null}
        {tab === "vendors" ? <VendorsDirectoryScreen /> : null}
        {tab === "settings" ? <SettingsScreen /> : null}
      </View>

      <View style={styles.bottomNav}>
        {navItems.map((item) => {
          const active = tab === item.key;
          return (
            <TouchableOpacity
              key={item.key}
              style={styles.navItem}
              onPress={() => setTab(item.key)}
            >
              <Ionicons
                name={item.icon}
                size={21}
                color={active ? COLORS.orange : COLORS.mutedText}
              />
              <Text style={[styles.navLabel, active && styles.navLabelActive]}>
                {item.label}
              </Text>
            </TouchableOpacity>
          );
        })}
      </View>
    </SafeAreaView>
  );
}

export default function App() {
  return (
    <SafeAreaProvider>
      <AppProvider>
        <StatusBar style="dark" />
        <MainShell />
      </AppProvider>
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: COLORS.cream },
  loader: { flex: 1, alignItems: "center", justifyContent: "center", backgroundColor: COLORS.cream },
  bottomNav: {
    flexDirection: "row",
    backgroundColor: COLORS.white,
    borderTopWidth: 1,
    borderTopColor: COLORS.border,
    paddingVertical: 8,
    paddingHorizontal: 4,
  },
  navItem: { flex: 1, alignItems: "center", justifyContent: "center", gap: 3 },
  navLabel: { fontSize: 10, fontWeight: "600", color: COLORS.mutedText },
  navLabelActive: { color: COLORS.navy, fontWeight: "700" },
});
