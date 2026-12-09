import { Ionicons } from "@expo/vector-icons";
import React, { useState } from "react";
import {
  Modal,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { Card, EmptyState, FormInput, Pill, PrimaryButton } from "../components/ui";
import { VENDOR_CATEGORIES } from "../data/seed";
import { useApp } from "../store/AppContext";
import { COLORS, formatCurrency, RADII, SPACING } from "../theme/tokens";
import { Vendor } from "../types/domain";

export default function VendorsDirectoryScreen() {
  const { user, vendors, events, shortlist, toggleShortlist, addCustomVendor } = useApp();
  const [selectedCategory, setSelectedCategory] = useState("All");
  const [query, setQuery] = useState("");
  const [selectedVendor, setSelectedVendor] = useState<Vendor | null>(null);
  const [targetEventId, setTargetEventId] = useState<string>(events[0]?.id ?? "");
  const [showAdd, setShowAdd] = useState(false);

  const [bizName, setBizName] = useState("");
  const [bizCategory, setBizCategory] = useState("Caterers");
  const [bizCity, setBizCity] = useState("Lagos");
  const [bizPhone, setBizPhone] = useState("");

  const filtered = vendors.filter((v) => {
    const matchCat = selectedCategory === "All" || v.category === selectedCategory;
    const q = query.trim().toLowerCase();
    const matchQuery =
      !q ||
      v.businessName.toLowerCase().includes(q) ||
      v.city.toLowerCase().includes(q) ||
      v.category.toLowerCase().includes(q);
    return matchCat && matchQuery;
  });

  const handleAddVendor = () => {
    if (!bizName.trim()) return;
    const country = user?.countryCode ?? "NG";
    addCustomVendor({
      businessName: bizName.trim(),
      category: bizCategory,
      description: "Custom vendor added to your workspace.",
      countryCode: country,
      city: bizCity.trim() || "Lagos",
      serviceAreas: [bizCity.trim() || "Lagos"],
      phone: bizPhone.trim() || "N/A",
      priceRangeMin: 0,
      priceRangeMax: 0,
      currency: country === "GH" ? "GHS" : "NGN",
    });
    setBizName("");
    setBizPhone("");
    setShowAdd(false);
  };

  return (
    <View style={styles.screen}>
      <View style={styles.header}>
        <View>
          <Text style={styles.title}>Vendors</Text>
          <Text style={styles.subtitle}>Discover Nigeria &amp; Ghana service providers</Text>
        </View>
        <PrimaryButton
          title="Add"
          icon="add"
          onPress={() => setShowAdd(true)}
          style={{ minHeight: 40, paddingHorizontal: 14 }}
        />
      </View>

      <View style={styles.searchWrap}>
        <Ionicons name="search-outline" size={18} color={COLORS.mutedText} />
        <TextInput
          style={styles.searchInput}
          placeholder="Search vendors, categories, or cities..."
          placeholderTextColor="#98A2B3"
          value={query}
          onChangeText={setQuery}
        />
      </View>

      <View style={styles.catBarWrap}>
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={{ gap: 8, paddingHorizontal: SPACING.lg, alignItems: "center" }}
        >
          {VENDOR_CATEGORIES.map((cat) => (
            <TouchableOpacity
              key={cat}
              style={[styles.catChip, selectedCategory === cat && styles.catChipActive]}
              onPress={() => setSelectedCategory(cat)}
            >
              <Text style={[styles.catText, selectedCategory === cat && styles.catTextActive]}>
                {cat}
              </Text>
            </TouchableOpacity>
          ))}
        </ScrollView>
      </View>

      <ScrollView contentContainerStyle={styles.list} showsVerticalScrollIndicator={false}>
        {filtered.length === 0 ? (
          <EmptyState
            icon="compass-outline"
            title="No matching vendors"
            subtitle="Try another category or add your own custom vendor contact."
            actionLabel="Add Custom Vendor"
            onAction={() => setShowAdd(true)}
          />
        ) : (
          filtered.map((vendor) => {
            const isShortlisted = targetEventId
              ? shortlist.some((s) => s.eventId === targetEventId && s.vendorId === vendor.id)
              : false;
            return (
              <TouchableOpacity key={vendor.id} activeOpacity={0.85} onPress={() => setSelectedVendor(vendor)}>
                <Card style={styles.card}>
                  <View style={styles.rowBetween}>
                    <Pill label={vendor.category} tone="navy" />
                    <View style={styles.ratingBadge}>
                      <Ionicons name="star" size={12} color={COLORS.orange} />
                      <Text style={styles.ratingText}>{vendor.rating.toFixed(1)}</Text>
                    </View>
                  </View>
                  <Text style={styles.vendorName}>{vendor.businessName}</Text>
                  <Text style={styles.vendorCity}>
                    {vendor.city}, {vendor.countryCode === "GH" ? "Ghana" : "Nigeria"} ·{" "}
                    {vendor.serviceAreas.join(", ")}
                  </Text>
                  <Text style={styles.vendorDesc} numberOfLines={2}>
                    {vendor.description}
                  </Text>
                  <View style={styles.footer}>
                    <Text style={styles.priceRange}>
                      {vendor.priceRangeMax > 0
                        ? `${formatCurrency(vendor.priceRangeMin, vendor.currency)} – ${formatCurrency(
                            vendor.priceRangeMax,
                            vendor.currency
                          )}`
                        : "Custom pricing"}
                    </Text>
                    {isShortlisted ? <Pill label="Shortlisted" tone="green" /> : null}
                  </View>
                </Card>
              </TouchableOpacity>
            );
          })
        )}
      </ScrollView>

      <Modal visible={!!selectedVendor} animationType="slide" presentationStyle="pageSheet">
        {selectedVendor ? (
          <View style={styles.modalWrap}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Vendor Profile</Text>
              <TouchableOpacity onPress={() => setSelectedVendor(null)}>
                <Ionicons name="close" size={24} color={COLORS.navy} />
              </TouchableOpacity>
            </View>
            <ScrollView contentContainerStyle={{ padding: SPACING.lg }}>
              <Pill label={selectedVendor.category} tone="orange" />
              <Text style={[styles.vendorName, { fontSize: 22, marginTop: 10 }]}>
                {selectedVendor.businessName}
              </Text>
              <Text style={styles.vendorCity}>
                {selectedVendor.city} · {selectedVendor.phone}
              </Text>
              <Card style={{ marginTop: 14 }}>
                <Text style={styles.sectionLabel}>About</Text>
                <Text style={{ fontSize: 14, color: COLORS.darkGrey, lineHeight: 20 }}>
                  {selectedVendor.description}
                </Text>
                <Text style={[styles.sectionLabel, { marginTop: 14 }]}>Service Areas</Text>
                <Text style={{ fontSize: 13, color: COLORS.navy }}>
                  {selectedVendor.serviceAreas.join(" · ")}
                </Text>
              </Card>

              {events.length > 0 ? (
                <Card style={{ marginTop: 14 }}>
                  <Text style={styles.sectionLabel}>Shortlist for Event</Text>
                  <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginVertical: 8 }}>
                    <View style={{ flexDirection: "row", gap: 8 }}>
                      {events.map((e) => (
                        <TouchableOpacity
                          key={e.id}
                          style={[styles.catChip, targetEventId === e.id && styles.catChipActive]}
                          onPress={() => setTargetEventId(e.id)}
                        >
                          <Text style={[styles.catText, targetEventId === e.id && styles.catTextActive]}>
                            {e.name}
                          </Text>
                        </TouchableOpacity>
                      ))}
                    </View>
                  </ScrollView>
                  <PrimaryButton
                    title={
                      shortlist.some(
                        (s) => s.eventId === targetEventId && s.vendorId === selectedVendor.id
                      )
                        ? "Remove from Shortlist"
                        : "Add to Event Shortlist"
                    }
                    onPress={() => {
                      if (!targetEventId) return;
                      toggleShortlist(
                        targetEventId,
                        selectedVendor.id,
                        selectedVendor.priceRangeMin || undefined
                      );
                    }}
                  />
                </Card>
              ) : null}
            </ScrollView>
          </View>
        ) : null}
      </Modal>

      <Modal visible={showAdd} animationType="slide" presentationStyle="pageSheet">
        <View style={styles.modalWrap}>
          <View style={styles.modalHeader}>
            <Text style={styles.modalTitle}>Add Custom Vendor</Text>
            <TouchableOpacity onPress={() => setShowAdd(false)}>
              <Ionicons name="close" size={24} color={COLORS.navy} />
            </TouchableOpacity>
          </View>
          <ScrollView contentContainerStyle={{ padding: SPACING.lg }}>
            <FormInput label="Business Name" placeholder="e.g. Mama Tee Catering" value={bizName} onChangeText={setBizName} />
            <FormInput label="Category" value={bizCategory} onChangeText={setBizCategory} />
            <FormInput label="City" value={bizCity} onChangeText={setBizCity} />
            <FormInput label="Phone / Contact" placeholder="+234..." value={bizPhone} onChangeText={setBizPhone} />
            <PrimaryButton title="Save Vendor" onPress={handleAddVendor} style={{ marginTop: 8 }} />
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
    paddingBottom: SPACING.sm,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  title: { fontSize: 22, fontWeight: "800", color: COLORS.navy },
  subtitle: { fontSize: 12, color: COLORS.darkGrey, marginTop: 2 },
  searchWrap: {
    marginHorizontal: SPACING.lg,
    marginBottom: 10,
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    backgroundColor: COLORS.white,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: RADII.md,
    paddingHorizontal: 12,
    height: 44,
  },
  searchInput: { flex: 1, fontSize: 14, color: COLORS.navy },
  catBarWrap: { height: 48, flexShrink: 0, justifyContent: "center", marginBottom: 4 },
  catChip: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: RADII.pill,
    backgroundColor: COLORS.white,
    borderWidth: 1,
    borderColor: COLORS.border,
    alignSelf: "center",
  },
  catChipActive: { backgroundColor: COLORS.navy, borderColor: COLORS.navy },
  catText: { fontSize: 12, fontWeight: "600", color: COLORS.darkGrey },
  catTextActive: { color: COLORS.white },
  list: { padding: SPACING.lg, paddingBottom: 32 },
  card: { marginBottom: 12 },
  rowBetween: { flexDirection: "row", justifyContent: "space-between", alignItems: "center" },
  ratingBadge: { flexDirection: "row", alignItems: "center", gap: 4 },
  ratingText: { fontSize: 12, fontWeight: "700", color: COLORS.navy },
  vendorName: { fontSize: 17, fontWeight: "700", color: COLORS.navy, marginTop: 8 },
  vendorCity: { fontSize: 12, color: COLORS.darkGrey, marginTop: 3 },
  vendorDesc: { fontSize: 13, color: COLORS.darkGrey, marginTop: 8, lineHeight: 18 },
  footer: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginTop: 12,
    paddingTop: 10,
    borderTopWidth: 1,
    borderTopColor: COLORS.lightGrey,
  },
  priceRange: { fontSize: 13, fontWeight: "700", color: COLORS.navy },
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
  sectionLabel: { fontSize: 12, fontWeight: "700", color: COLORS.navy, marginBottom: 4 },
});
