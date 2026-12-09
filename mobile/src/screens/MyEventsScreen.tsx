import { Ionicons } from "@expo/vector-icons";
import React, { useState } from "react";
import {
  Modal,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { Card, EmptyState, FormInput, Pill, PrimaryButton } from "../components/ui";
import { EVENT_CATEGORY_TEMPLATES } from "../data/seed";
import { useApp } from "../store/AppContext";
import { COLORS, daysUntil, formatCurrency, formatShortDate, RADII, SPACING } from "../theme/tokens";
import { AllocationMode, EventCategorySlug, EventStatus } from "../types/domain";

export default function MyEventsScreen() {
  const { user, events, clients, createEvent, setActiveEventId } = useApp();
  const [filter, setFilter] = useState<"ALL" | EventStatus>("ALL");
  const [showCreate, setShowCreate] = useState(false);

  const [name, setName] = useState("");
  const [categorySlug, setCategorySlug] = useState<EventCategorySlug>("wedding");
  const [eventDate, setEventDate] = useState("2026-11-20");
  const [location, setLocation] = useState("Lagos");
  const [guestCount, setGuestCount] = useState("150");
  const [budget, setBudget] = useState("3000000");
  const [allocationMode, setAllocationMode] = useState<AllocationMode>("AUTO");
  const [clientId, setClientId] = useState<string | undefined>(undefined);

  const isPlanner = user?.accountType === "PLANNER";
  const filtered = filter === "ALL" ? events : events.filter((e) => e.status === filter);

  const handleCreate = () => {
    if (!name.trim()) return;
    const created = createEvent({
      name: name.trim(),
      categorySlug,
      eventDate: eventDate.trim() || "2026-12-01",
      location: location.trim() || "Lagos",
      estimatedGuests: Number(guestCount) || 100,
      totalBudget: Number(budget) || 1000000,
      allocationMode,
      clientId: isPlanner ? clientId : undefined,
    });
    setShowCreate(false);
    setName("");
    setActiveEventId(created.id);
  };

  return (
    <View style={styles.screen}>
      <View style={styles.header}>
        <View>
          <Text style={styles.title}>My Events</Text>
          <Text style={styles.subtitle}>Each event has an isolated workspace</Text>
        </View>
        <PrimaryButton
          title="New Event"
          icon="add"
          onPress={() => setShowCreate(true)}
          style={{ minHeight: 40, paddingHorizontal: 14 }}
        />
      </View>

      <View style={styles.filterBarWrap}>
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={{ gap: 8, paddingHorizontal: SPACING.lg, alignItems: "center" }}
        >
          {(["ALL", "PLANNING", "ACTIVE", "COMPLETED"] as const).map((status) => (
            <TouchableOpacity
              key={status}
              onPress={() => setFilter(status)}
              style={[styles.filterChip, filter === status && styles.filterChipActive]}
            >
              <Text style={[styles.filterText, filter === status && styles.filterTextActive]}>
                {status === "ALL" ? "All Events" : status}
              </Text>
            </TouchableOpacity>
          ))}
        </ScrollView>
      </View>

      <ScrollView contentContainerStyle={styles.listContent} showsVerticalScrollIndicator={false}>
        {filtered.length === 0 ? (
          <EmptyState
            icon="sparkles-outline"
            title="No events in this view"
            subtitle="Create your first event to set up automated budgets, checklists, and guest tracking."
            actionLabel="Create Event"
            onAction={() => setShowCreate(true)}
          />
        ) : (
          filtered.map((evt) => {
            const client = evt.clientId ? clients.find((c) => c.id === evt.clientId) : undefined;
            return (
              <TouchableOpacity
                key={evt.id}
                activeOpacity={0.85}
                onPress={() => setActiveEventId(evt.id)}
              >
                <Card style={styles.card}>
                  <View style={styles.rowBetween}>
                    <Pill label={evt.categoryLabel} tone="orange" />
                    <Pill
                      label={evt.status}
                      tone={evt.status === "COMPLETED" ? "green" : evt.status === "ACTIVE" ? "navy" : "neutral"}
                    />
                  </View>
                  <Text style={styles.eventName}>{evt.name}</Text>
                  <Text style={styles.meta}>
                    {formatShortDate(evt.eventDate)} · {evt.location} · {evt.estimatedGuests} guests
                  </Text>
                  {isPlanner && client ? (
                    <Text style={styles.clientLine}>Client: {client.fullName}</Text>
                  ) : null}
                  <View style={styles.cardFooter}>
                    <Text style={styles.budgetText}>
                      {formatCurrency(evt.totalBudget, evt.currency)} ({evt.allocationMode})
                    </Text>
                    <View style={styles.openBtn}>
                      <Text style={styles.openBtnText}>{daysUntil(evt.eventDate)}d · Open</Text>
                      <Ionicons name="arrow-forward" size={14} color={COLORS.orange} />
                    </View>
                  </View>
                </Card>
              </TouchableOpacity>
            );
          })
        )}
      </ScrollView>

      <Modal visible={showCreate} animationType="slide" presentationStyle="pageSheet">
        <View style={styles.modalWrap}>
          <View style={styles.modalHeader}>
            <Text style={styles.modalTitle}>Create New Event</Text>
            <TouchableOpacity onPress={() => setShowCreate(false)}>
              <Ionicons name="close" size={24} color={COLORS.navy} />
            </TouchableOpacity>
          </View>
          <ScrollView contentContainerStyle={{ padding: SPACING.lg, paddingBottom: 40 }}>
            <FormInput
              label="Event Name"
              placeholder="e.g. Chika's 40th Birthday"
              value={name}
              onChangeText={setName}
            />

            <Text style={styles.label}>Event Category</Text>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginBottom: 14 }}>
              <View style={{ flexDirection: "row", gap: 8 }}>
                {EVENT_CATEGORY_TEMPLATES.map((tpl) => (
                  <TouchableOpacity
                    key={tpl.slug}
                    style={[styles.catChip, categorySlug === tpl.slug && styles.catChipActive]}
                    onPress={() => setCategorySlug(tpl.slug)}
                  >
                    <Text style={[styles.catChipText, categorySlug === tpl.slug && styles.catChipTextActive]}>
                      {tpl.label}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>
            </ScrollView>

            {isPlanner && clients.length > 0 ? (
              <>
                <Text style={styles.label}>Assign Client (Optional)</Text>
                <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginBottom: 14 }}>
                  <View style={{ flexDirection: "row", gap: 8 }}>
                    {clients.map((c) => (
                      <TouchableOpacity
                        key={c.id}
                        style={[styles.catChip, clientId === c.id && styles.catChipActive]}
                        onPress={() => setClientId(clientId === c.id ? undefined : c.id)}
                      >
                        <Text style={[styles.catChipText, clientId === c.id && styles.catChipTextActive]}>
                          {c.fullName}
                        </Text>
                      </TouchableOpacity>
                    ))}
                  </View>
                </ScrollView>
              </>
            ) : null}

            <FormInput label="Event Date (YYYY-MM-DD)" value={eventDate} onChangeText={setEventDate} />
            <FormInput label="Location" value={location} onChangeText={setLocation} />
            <FormInput
              label="Estimated Guest Count"
              keyboardType="numeric"
              value={guestCount}
              onChangeText={setGuestCount}
            />
            <FormInput
              label={`Overall Budget (${user?.defaultCurrency ?? "NGN"})`}
              keyboardType="numeric"
              value={budget}
              onChangeText={setBudget}
            />

            <Text style={styles.label}>Budget Allocation Mode</Text>
            <View style={{ flexDirection: "row", gap: 10, marginBottom: 20 }}>
              {(["AUTO", "MANUAL"] as const).map((m) => (
                <TouchableOpacity
                  key={m}
                  style={[styles.modeBox, allocationMode === m && styles.modeBoxActive]}
                  onPress={() => setAllocationMode(m)}
                >
                  <Text style={styles.modeBoxTitle}>
                    {m === "AUTO" ? "Auto-Allocate" : "Manual"}
                  </Text>
                  <Text style={styles.modeBoxSub}>
                    {m === "AUTO" ? "Smart category splits" : "Start from scratch"}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>

            <PrimaryButton title="Create Event Workspace" onPress={handleCreate} />
          </ScrollView>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: COLORS.cream },
  header: {
    paddingHorizontal: SPACING.lg,
    paddingTop: SPACING.lg,
    paddingBottom: SPACING.md,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  title: { fontSize: 22, fontWeight: "800", color: COLORS.navy },
  subtitle: { fontSize: 12, color: COLORS.darkGrey, marginTop: 2 },
  filterBarWrap: { height: 48, flexShrink: 0, justifyContent: "center", marginBottom: 4 },
  filterChip: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: RADII.pill,
    backgroundColor: COLORS.white,
    borderWidth: 1,
    borderColor: COLORS.border,
    alignSelf: "center",
  },
  filterChipActive: { backgroundColor: COLORS.navy, borderColor: COLORS.navy },
  filterText: { fontSize: 12, fontWeight: "600", color: COLORS.darkGrey },
  filterTextActive: { color: COLORS.white },
  listContent: { padding: SPACING.lg, paddingBottom: 32 },
  card: { marginBottom: 12 },
  rowBetween: { flexDirection: "row", justifyContent: "space-between", alignItems: "center" },
  eventName: { fontSize: 17, fontWeight: "700", color: COLORS.navy, marginTop: 10 },
  meta: { fontSize: 12, color: COLORS.darkGrey, marginTop: 4 },
  clientLine: { fontSize: 12, fontWeight: "600", color: COLORS.navy, marginTop: 4 },
  cardFooter: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginTop: 12,
    paddingTop: 10,
    borderTopWidth: 1,
    borderTopColor: COLORS.lightGrey,
  },
  budgetText: { fontSize: 13, fontWeight: "700", color: COLORS.navy },
  openBtn: { flexDirection: "row", alignItems: "center", gap: 4 },
  openBtnText: { fontSize: 13, fontWeight: "700", color: COLORS.orange },
  modalWrap: { flex: 1, backgroundColor: COLORS.cream },
  modalHeader: {
    padding: SPACING.lg,
    backgroundColor: COLORS.white,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  modalTitle: { fontSize: 18, fontWeight: "800", color: COLORS.navy },
  label: { fontSize: 12, fontWeight: "600", color: COLORS.navy, marginBottom: 8 },
  catChip: {
    paddingHorizontal: 14,
    paddingVertical: 9,
    borderRadius: RADII.pill,
    borderWidth: 1,
    borderColor: COLORS.border,
    backgroundColor: COLORS.white,
  },
  catChipActive: { borderColor: COLORS.orange, backgroundColor: COLORS.orangeLight },
  catChipText: { fontSize: 12, fontWeight: "600", color: COLORS.darkGrey },
  catChipTextActive: { color: COLORS.navy, fontWeight: "700" },
  modeBox: {
    flex: 1,
    padding: 12,
    borderRadius: RADII.md,
    borderWidth: 1,
    borderColor: COLORS.border,
    backgroundColor: COLORS.white,
  },
  modeBoxActive: { borderColor: COLORS.orange, backgroundColor: COLORS.orangeLight },
  modeBoxTitle: { fontSize: 14, fontWeight: "700", color: COLORS.navy },
  modeBoxSub: { fontSize: 11, color: COLORS.darkGrey, marginTop: 2 },
});
