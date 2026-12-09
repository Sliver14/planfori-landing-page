import { Ionicons } from "@expo/vector-icons";
import React, { useState } from "react";
import { Modal, ScrollView, StyleSheet, Text, TouchableOpacity, View } from "react-native";
import { Card, EmptyState, FormInput, Pill, PrimaryButton } from "../components/ui";
import { useApp } from "../store/AppContext";
import { COLORS, SPACING } from "../theme/tokens";

export default function ClientsScreen() {
  const { clients, events, addClient, setActiveEventId } = useApp();
  const [showAdd, setShowAdd] = useState(false);
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [notes, setNotes] = useState("");

  const handleAdd = () => {
    if (!fullName.trim()) return;
    addClient(fullName.trim(), email.trim(), phone.trim(), notes.trim());
    setFullName("");
    setEmail("");
    setPhone("");
    setNotes("");
    setShowAdd(false);
  };

  return (
    <View style={styles.screen}>
      <View style={styles.header}>
        <View>
          <Text style={styles.title}>Clients</Text>
          <Text style={styles.subtitle}>Manage client profiles &amp; isolated events</Text>
        </View>
        <PrimaryButton
          title="Add Client"
          icon="person-add-outline"
          onPress={() => setShowAdd(true)}
          style={{ minHeight: 40, paddingHorizontal: 14 }}
        />
      </View>

      <ScrollView contentContainerStyle={styles.list} showsVerticalScrollIndicator={false}>
        {clients.length === 0 ? (
          <EmptyState
            icon="people-outline"
            title="No clients yet"
            subtitle="Add your first client to organize their events, budgets, and reports separately."
            actionLabel="Add Client"
            onAction={() => setShowAdd(true)}
          />
        ) : (
          clients.map((client) => {
            const clientEvents = events.filter((e) => e.clientId === client.id);
            return (
              <Card key={client.id} style={styles.card}>
                <View style={styles.rowBetween}>
                  <Text style={styles.clientName}>{client.fullName}</Text>
                  <Pill label={`${clientEvents.length} events`} tone="navy" />
                </View>
                <Text style={styles.meta}>
                  {client.phone || "No phone"} · {client.email || "No email"}
                </Text>
                {client.notes ? <Text style={styles.notes}>{client.notes}</Text> : null}

                {clientEvents.length > 0 ? (
                  <View style={styles.eventList}>
                    {clientEvents.map((evt) => (
                      <TouchableOpacity
                        key={evt.id}
                        style={styles.eventRow}
                        onPress={() => setActiveEventId(evt.id)}
                      >
                        <Text style={styles.eventLink}>{evt.name}</Text>
                        <Ionicons name="chevron-forward" size={16} color={COLORS.orange} />
                      </TouchableOpacity>
                    ))}
                  </View>
                ) : null}
              </Card>
            );
          })
        )}
      </ScrollView>

      <Modal visible={showAdd} animationType="slide" presentationStyle="pageSheet">
        <View style={styles.modalWrap}>
          <View style={styles.modalHeader}>
            <Text style={styles.modalTitle}>New Client Profile</Text>
            <TouchableOpacity onPress={() => setShowAdd(false)}>
              <Ionicons name="close" size={24} color={COLORS.navy} />
            </TouchableOpacity>
          </View>
          <ScrollView contentContainerStyle={{ padding: SPACING.lg }}>
            <FormInput label="Client Name" placeholder="e.g. Tunde & Bimpe" value={fullName} onChangeText={setFullName} />
            <FormInput label="Email" placeholder="client@example.com" keyboardType="email-address" value={email} onChangeText={setEmail} />
            <FormInput label="Phone" placeholder="+234 800 000 0000" keyboardType="phone-pad" value={phone} onChangeText={setPhone} />
            <FormInput label="Notes" placeholder="Event preferences..." multiline value={notes} onChangeText={setNotes} />
            <PrimaryButton title="Save Client" onPress={handleAdd} style={{ marginTop: 8 }} />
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
  list: { padding: SPACING.lg, paddingBottom: 32 },
  card: { marginBottom: 12 },
  rowBetween: { flexDirection: "row", justifyContent: "space-between", alignItems: "center" },
  clientName: { fontSize: 16, fontWeight: "700", color: COLORS.navy },
  meta: { fontSize: 12, color: COLORS.darkGrey, marginTop: 4 },
  notes: { fontSize: 12, color: COLORS.mutedText, marginTop: 6, fontStyle: "italic" },
  eventList: { marginTop: 12, borderTopWidth: 1, borderTopColor: COLORS.lightGrey, paddingTop: 8 },
  eventRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingVertical: 6,
  },
  eventLink: { fontSize: 13, fontWeight: "600", color: COLORS.orange },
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
});
