import { Ionicons } from "@expo/vector-icons";
import React from "react";
import { ScrollView, StyleSheet, Text, TouchableOpacity, View } from "react-native";
import { Card, EmptyState, Pill, ProgressBar } from "../components/ui";
import { useApp } from "../store/AppContext";
import { COLORS, daysUntil, formatCurrency, formatShortDate, RADII, SPACING } from "../theme/tokens";

export default function DashboardScreen({
  onOpenEvents,
  onOpenClients,
}: {
  onOpenEvents: () => void;
  onOpenClients: () => void;
}) {
  const {
    user,
    events,
    clients,
    tasks,
    bookings,
    payments,
    notifications,
    setActiveEventId,
  } = useApp();

  const isPlanner = user?.accountType === "PLANNER";
  const activeEvents = events.filter((e) => e.status === "ACTIVE" || e.status === "PLANNING");
  const pendingTasks = tasks.filter((t) => t.status === "PENDING");
  const unreadNotifs = notifications.filter((n) => !n.isRead).length;

  const totalAgreed = bookings.reduce((sum, b) => sum + b.agreedAmount, 0);
  const totalPaid = payments.reduce((sum, p) => sum + p.amount, 0);
  const outstandingPayments = Math.max(0, totalAgreed - totalPaid);

  return (
    <ScrollView style={styles.screen} contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
      <View style={styles.heroBanner}>
        <View style={styles.heroGlow1} />
        <View style={styles.heroGlow2} />
        <View style={{ flex: 1 }}>
          <Text style={styles.greetingEyebrow}>
            {isPlanner ? "PROFESSIONAL PLANNER WORKSPACE" : "PERSONAL EVENT HUB"}
          </Text>
          <Text style={styles.greetingTitle}>Hello, {user?.fullName || "Planner"}</Text>
          <Text style={styles.greetingSub}>
            {isPlanner
              ? `${clients.length} clients · ${activeEvents.length} active events`
              : `${activeEvents.length} active events in ${user?.countryCode === "GH" ? "Ghana (GHS)" : "Nigeria (NGN)"}`}
          </Text>
        </View>
        <View style={styles.notifBadgeBox}>
          <Ionicons name="notifications-outline" size={22} color={COLORS.white} />
          {unreadNotifs > 0 ? (
            <View style={styles.notifDot}>
              <Text style={styles.notifDotText}>{unreadNotifs}</Text>
            </View>
          ) : null}
        </View>
      </View>

      <View style={styles.statsGrid}>
        <Card style={styles.statCard}>
          <View style={styles.statTopRow}>
            <Text style={styles.statLabel}>ACTIVE EVENTS</Text>
            <View style={[styles.statIcon, { backgroundColor: COLORS.orangeLight }]}>
              <Ionicons name="calendar" size={14} color={COLORS.orange} />
            </View>
          </View>
          <Text style={styles.statValue}>{activeEvents.length}</Text>
          <Text style={styles.statHint}>{events.length} total created</Text>
        </Card>

        {isPlanner ? (
          <Card style={styles.statCard}>
            <View style={styles.statTopRow}>
              <Text style={styles.statLabel}>CLIENTS</Text>
              <View style={[styles.statIcon, { backgroundColor: COLORS.greenLight }]}>
                <Ionicons name="people" size={14} color={COLORS.green} />
              </View>
            </View>
            <Text style={styles.statValue}>{clients.length}</Text>
            <TouchableOpacity onPress={onOpenClients}>
              <Text style={[styles.statHint, { color: COLORS.orange, fontWeight: "700" }]}>View clients →</Text>
            </TouchableOpacity>
          </Card>
        ) : (
          <Card style={styles.statCard}>
            <View style={styles.statTopRow}>
              <Text style={styles.statLabel}>OPEN TASKS</Text>
              <View style={[styles.statIcon, { backgroundColor: COLORS.greenLight }]}>
                <Ionicons name="checkmark-done" size={14} color={COLORS.green} />
              </View>
            </View>
            <Text style={styles.statValue}>{pendingTasks.length}</Text>
            <Text style={styles.statHint}>{tasks.length - pendingTasks.length} completed</Text>
          </Card>
        )}
      </View>

      {isPlanner ? (
        <Card style={styles.attentionCard}>
          <View style={styles.rowBetween}>
            <View>
              <Text style={styles.statLabel}>OUTSTANDING VENDOR BALANCES</Text>
              <Text style={[styles.statValue, { fontSize: 20, marginTop: 4 }]}>
                {formatCurrency(outstandingPayments, user?.defaultCurrency ?? "NGN")}
              </Text>
            </View>
            <Pill label={`${bookings.length} Bookings`} tone="orange" />
          </View>
        </Card>
      ) : null}

      <View style={styles.sectionHeader}>
        <Text style={styles.sectionTitle}>Your Events</Text>
        <TouchableOpacity onPress={onOpenEvents}>
          <Text style={styles.sectionLink}>See all</Text>
        </TouchableOpacity>
      </View>

      {activeEvents.length === 0 ? (
        <EmptyState
          icon="calendar-outline"
          title="No events yet"
          subtitle="Create your first event to unlock automated budgets, checklists, and vendor tracking."
          actionLabel="Create Event"
          onAction={onOpenEvents}
        />
      ) : (
        activeEvents.slice(0, 3).map((evt) => {
          const evtTasks = tasks.filter((t) => t.eventId === evt.id);
          const doneCount = evtTasks.filter((t) => t.status === "COMPLETED").length;
          const pct = evtTasks.length ? Math.round((doneCount / evtTasks.length) * 100) : 0;
          const client = evt.clientId ? clients.find((c) => c.id === evt.clientId) : undefined;

          return (
            <TouchableOpacity
              key={evt.id}
              activeOpacity={0.85}
              onPress={() => setActiveEventId(evt.id)}
            >
              <Card style={styles.eventCard}>
                <View style={styles.rowBetween}>
                  <Pill label={evt.categoryLabel} tone="orange" />
                  <Text style={styles.countdownText}>{daysUntil(evt.eventDate)} days left</Text>
                </View>
                <Text style={styles.eventName}>{evt.name}</Text>
                <Text style={styles.eventMeta}>
                  {formatShortDate(evt.eventDate)} · {evt.location}
                  {isPlanner && client ? ` · Client: ${client.fullName}` : ""}
                </Text>
                <View style={styles.progressRow}>
                  <Text style={styles.progressLabel}>
                    {doneCount}/{evtTasks.length} tasks done
                  </Text>
                  <Text style={styles.progressPct}>{pct}%</Text>
                </View>
                <ProgressBar progress={pct} />
                <View style={styles.eventFooter}>
                  <Text style={styles.budgetSummary}>
                    Budget: {formatCurrency(evt.totalBudget, evt.currency)}
                  </Text>
                  <Text style={styles.openWorkspace}>Open Workspace →</Text>
                </View>
              </Card>
            </TouchableOpacity>
          );
        })
      )}

      <View style={styles.sectionHeader}>
        <Text style={styles.sectionTitle}>Upcoming Deadlines</Text>
      </View>
      <Card>
        {pendingTasks.slice(0, 4).map((task, idx) => (
          <View key={task.id} style={[styles.reminderRow, idx > 0 && styles.reminderBorder]}>
            <View style={styles.reminderIcon}>
              <Ionicons name="time-outline" size={16} color={COLORS.orange} />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={styles.reminderTitle}>{task.title}</Text>
              <Text style={styles.reminderDate}>Due {formatShortDate(task.dueDate)}</Text>
            </View>
          </View>
        ))}
        {pendingTasks.length === 0 ? (
          <Text style={{ fontSize: 13, color: COLORS.darkGrey }}>All caught up! No pending tasks.</Text>
        ) : null}
      </Card>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: COLORS.cream },
  content: { padding: SPACING.lg, paddingBottom: 32 },
  heroBanner: {
    backgroundColor: COLORS.navy,
    borderRadius: RADII.xl,
    padding: SPACING.xl,
    flexDirection: "row",
    alignItems: "center",
    marginBottom: SPACING.lg,
    overflow: "hidden",
    position: "relative",
  },
  heroGlow1: {
    position: "absolute",
    width: 140,
    height: 140,
    borderRadius: 70,
    backgroundColor: "rgba(242, 140, 69, 0.16)",
    top: -45,
    right: -25,
  },
  heroGlow2: {
    position: "absolute",
    width: 90,
    height: 90,
    borderRadius: 45,
    backgroundColor: "rgba(54, 168, 117, 0.14)",
    bottom: -35,
    left: 20,
  },
  greetingEyebrow: { fontSize: 10, fontWeight: "700", letterSpacing: 1, color: COLORS.orange },
  greetingTitle: { fontSize: 22, fontWeight: "800", color: COLORS.white, marginTop: 4 },
  greetingSub: { fontSize: 13, color: "#D0D5DD", marginTop: 4 },
  notifBadgeBox: {
    width: 42,
    height: 42,
    borderRadius: 21,
    backgroundColor: COLORS.navySoft,
    alignItems: "center",
    justifyContent: "center",
  },
  notifDot: {
    position: "absolute",
    top: 4,
    right: 4,
    minWidth: 16,
    height: 16,
    borderRadius: 8,
    backgroundColor: COLORS.orange,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 4,
  },
  notifDotText: { color: COLORS.white, fontSize: 10, fontWeight: "800" },
  statsGrid: { flexDirection: "row", gap: 12, marginBottom: 12 },
  statCard: { flex: 1, padding: SPACING.md },
  statTopRow: { flexDirection: "row", justifyContent: "space-between", alignItems: "center" },
  statIcon: {
    width: 26,
    height: 26,
    borderRadius: 8,
    alignItems: "center",
    justifyContent: "center",
  },
  statLabel: { fontSize: 10, fontWeight: "700", color: COLORS.mutedText, letterSpacing: 0.6 },
  statValue: { fontSize: 26, fontWeight: "800", color: COLORS.navy, marginTop: 4 },
  statHint: { fontSize: 12, color: COLORS.darkGrey, marginTop: 2 },
  attentionCard: { marginBottom: 12, backgroundColor: COLORS.white },
  rowBetween: { flexDirection: "row", justifyContent: "space-between", alignItems: "center" },
  sectionHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginTop: 14,
    marginBottom: 10,
  },
  sectionTitle: { fontSize: 17, fontWeight: "700", color: COLORS.navy },
  sectionLink: { fontSize: 13, fontWeight: "700", color: COLORS.orange },
  eventCard: { marginBottom: 12 },
  countdownText: { fontSize: 12, fontWeight: "700", color: COLORS.navy },
  eventName: { fontSize: 17, fontWeight: "700", color: COLORS.navy, marginTop: 10 },
  eventMeta: { fontSize: 12, color: COLORS.darkGrey, marginTop: 3, marginBottom: 12 },
  progressRow: { flexDirection: "row", justifyContent: "space-between", marginBottom: 6 },
  progressLabel: { fontSize: 12, color: COLORS.darkGrey },
  progressPct: { fontSize: 12, fontWeight: "700", color: COLORS.green },
  eventFooter: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginTop: 12,
    paddingTop: 10,
    borderTopWidth: 1,
    borderTopColor: COLORS.lightGrey,
  },
  budgetSummary: { fontSize: 13, fontWeight: "600", color: COLORS.navy },
  openWorkspace: { fontSize: 13, fontWeight: "700", color: COLORS.orange },
  reminderRow: { flexDirection: "row", alignItems: "center", gap: 10, paddingVertical: 10 },
  reminderBorder: { borderTopWidth: 1, borderTopColor: COLORS.lightGrey },
  reminderIcon: {
    width: 30,
    height: 30,
    borderRadius: 8,
    backgroundColor: COLORS.orangeLight,
    alignItems: "center",
    justifyContent: "center",
  },
  reminderTitle: { fontSize: 13, fontWeight: "600", color: COLORS.navy },
  reminderDate: { fontSize: 11, color: COLORS.darkGrey, marginTop: 2 },
});
