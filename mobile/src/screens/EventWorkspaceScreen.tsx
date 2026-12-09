import { Ionicons } from "@expo/vector-icons";
import React, { useEffect, useRef, useState } from "react";
import {
  Alert,
  Animated,
  Modal,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { CelebrationToast, ToastPayload } from "../components/CelebrationToast";
import { Card, EmptyState, FormInput, Pill, ProgressBar, PrimaryButton } from "../components/ui";
import { useApp } from "../store/AppContext";
import { COLORS, daysUntil, formatCurrency, formatShortDate, RADII, SPACING } from "../theme/tokens";
import { EventItem, PaymentType, SouvenirStatus, TaskItem } from "../types/domain";

type WorkspaceTab = "overview" | "budget" | "tasks" | "bookings" | "guests";

function AnimatedTaskRow({
  task,
  onToggle,
}: {
  task: TaskItem;
  onToggle: (task: TaskItem) => void;
}) {
  const isDone = task.status === "COMPLETED";
  const boxScale = useRef(new Animated.Value(1)).current;
  const ringScale = useRef(new Animated.Value(0.6)).current;
  const ringOpacity = useRef(new Animated.Value(0)).current;

  const handlePress = () => {
    if (!isDone) {
      boxScale.setValue(0.75);
      ringScale.setValue(0.6);
      ringOpacity.setValue(0.85);
      Animated.parallel([
        Animated.spring(boxScale, {
          toValue: 1,
          friction: 3,
          tension: 140,
          useNativeDriver: true,
        }),
        Animated.timing(ringScale, {
          toValue: 1.9,
          duration: 360,
          useNativeDriver: true,
        }),
        Animated.timing(ringOpacity, {
          toValue: 0,
          duration: 360,
          useNativeDriver: true,
        }),
      ]).start();
    } else {
      Animated.sequence([
        Animated.timing(boxScale, { toValue: 0.9, duration: 80, useNativeDriver: true }),
        Animated.spring(boxScale, { toValue: 1, friction: 5, useNativeDriver: true }),
      ]).start();
    }
    onToggle(task);
  };

  return (
    <TouchableOpacity activeOpacity={0.85} onPress={handlePress}>
      <Card style={[styles.taskCard, isDone ? styles.taskCardDone : undefined]}>
        <View style={styles.checkboxWrap}>
          <Animated.View
            pointerEvents="none"
            style={[
              styles.popRing,
              {
                opacity: ringOpacity,
                transform: [{ scale: ringScale }],
              },
            ]}
          />
          <Animated.View
            style={[
              styles.checkbox,
              isDone && styles.checkboxDone,
              { transform: [{ scale: boxScale }] },
            ]}
          >
            {isDone ? <Ionicons name="checkmark" size={14} color={COLORS.white} /> : null}
          </Animated.View>
        </View>
        <View style={{ flex: 1 }}>
          <Text
            style={[
              styles.lineTitle,
              isDone && {
                textDecorationLine: "line-through",
                color: COLORS.mutedText,
              },
            ]}
          >
            {task.title}
          </Text>
          <Text style={styles.lineSub}>Due {formatShortDate(task.dueDate)}</Text>
        </View>
        {isDone ? (
          <Pill label="Done" tone="green" />
        ) : task.isSuggested ? (
          <Pill label="Suggested" tone="neutral" />
        ) : null}
      </Card>
    </TouchableOpacity>
  );
}

export default function EventWorkspaceScreen({ event }: { event: EventItem }) {
  const {
    setActiveEventId,
    clients,
    budgetCategories,
    expenses,
    tasks,
    vendors,
    shortlist,
    bookings,
    payments,
    guests,
    souvenirs,
    autoAllocateBudget,
    toggleAllocationMode,
    updateEventBudgetTotal,
    updateCategoryAllocation,
    addCustomBudgetCategory,
    deleteBudgetCategory,
    addExpense,
    deleteExpense,
    addTask,
    toggleTaskStatus,
    createBooking,
    recordPayment,
    deletePayment,
    addGuest,
    updateGuestRsvp,
    toggleGuestAttended,
    addSouvenir,
    updateSouvenirStatus,
  } = useApp();

  const [tab, setTab] = useState<WorkspaceTab>("overview");
  const [guestSubTab, setGuestSubTab] = useState<"list" | "souvenirs">("list");
  const [toast, setToast] = useState<ToastPayload | null>(null);

  useEffect(() => {
    if (!toast) return;
    const timer = setTimeout(() => setToast(null), 2200);
    return () => clearTimeout(timer);
  }, [toast]);

  const showToast = (title: string, subtitle?: string, tone: ToastPayload["tone"] = "green") => {
    setToast({ id: Date.now(), title, subtitle, tone });
  };

  // Modals
  const [showAddExpense, setShowAddExpense] = useState(false);
  const [expCatId, setExpCatId] = useState("");
  const [expTitle, setExpTitle] = useState("");
  const [expEst, setExpEst] = useState("");
  const [expAct, setExpAct] = useState("");

  const [showAddCat, setShowAddCat] = useState(false);
  const [newCatName, setNewCatName] = useState("");
  const [newCatAmount, setNewCatAmount] = useState("");

  const [showAddTask, setShowAddTask] = useState(false);
  const [taskTitle, setTaskTitle] = useState("");
  const [taskDue, setTaskDue] = useState("2026-10-01");

  const [payBookingId, setPayBookingId] = useState<string | null>(null);
  const [payAmount, setPayAmount] = useState("");
  const [payType, setPayType] = useState<PaymentType>("DEPOSIT");
  const [payMethod, setPayMethod] = useState("Bank Transfer");

  const [showAddGuest, setShowAddGuest] = useState(false);
  const [guestName, setGuestName] = useState("");
  const [guestGroup, setGuestGroup] = useState("Family");
  const [guestPhone, setGuestPhone] = useState("");
  const [guestNotes, setGuestNotes] = useState("");

  const [showAddSouvenir, setShowAddSouvenir] = useState(false);
  const [souItem, setSouItem] = useState("");
  const [souSupplier, setSouSupplier] = useState("");
  const [souQty, setSouQty] = useState(String(event.estimatedGuests || 100));
  const [souUnitCost, setSouUnitCost] = useState("1000");

  const [showEditBudget, setShowEditBudget] = useState(false);
  const [budgetInput, setBudgetInput] = useState(String(event.totalBudget));

  // Event-scoped slices
  const evtCats = budgetCategories.filter((c) => c.eventId === event.id);
  const evtExpenses = expenses.filter((e) => e.eventId === event.id);
  const evtTasks = tasks.filter((t) => t.eventId === event.id);
  const evtShortlist = shortlist.filter((s) => s.eventId === event.id);
  const evtBookings = bookings.filter((b) => b.eventId === event.id);
  const evtPayments = payments.filter((p) => p.eventId === event.id);
  const evtGuests = guests.filter((g) => g.eventId === event.id);
  const evtSouvenirs = souvenirs.filter((s) => s.eventId === event.id);

  const client = event.clientId ? clients.find((c) => c.id === event.clientId) : undefined;

  const totalAllocated = evtCats.reduce((sum, c) => sum + c.allocatedAmount, 0);
  const totalActual = evtExpenses.reduce((sum, e) => sum + e.actualAmount, 0);
  const remainingBudget = event.totalBudget - totalActual;
  const budgetPct = event.totalBudget > 0 ? Math.round((totalActual / event.totalBudget) * 100) : 0;

  const completedTasks = evtTasks.filter((t) => t.status === "COMPLETED").length;
  const taskPct = evtTasks.length > 0 ? Math.round((completedTasks / evtTasks.length) * 100) : 0;

  const attendingCount = evtGuests.filter((g) => g.rsvpStatus === "ATTENDING").length;
  const declinedCount = evtGuests.filter((g) => g.rsvpStatus === "DECLINED").length;
  const pendingRsvpCount = evtGuests.filter((g) => g.rsvpStatus === "PENDING").length;

  const totalAgreed = evtBookings.reduce((sum, b) => sum + b.agreedAmount, 0);
  const totalPaid = evtPayments.reduce((sum, p) => sum + p.amount, 0);
  const totalOutstanding = Math.max(0, totalAgreed - totalPaid);

  const souvenirTotalCost = evtSouvenirs.reduce((sum, s) => sum + s.totalBudget, 0);

  return (
    <View style={styles.screen}>
      <CelebrationToast toast={toast} />
      {/* Top Workspace Header */}
      <View style={styles.topBar}>
        <TouchableOpacity style={styles.backBtn} onPress={() => setActiveEventId(null)}>
          <Ionicons name="arrow-back" size={20} color={COLORS.white} />
        </TouchableOpacity>
        <View style={{ flex: 1 }}>
          <Text style={styles.topTitle} numberOfLines={1}>
            {event.name}
          </Text>
          <Text style={styles.topSub} numberOfLines={1}>
            {formatShortDate(event.eventDate)} · {event.location}
            {client ? ` · ${client.fullName}` : ""}
          </Text>
        </View>
        <Pill label={`${daysUntil(event.eventDate)}d left`} tone="orange" />
      </View>

      <ScrollView style={{ flex: 1 }} contentContainerStyle={styles.body} showsVerticalScrollIndicator={false}>
        {/* 1. OVERVIEW (Combined Timeline + Progress Report) */}
        {tab === "overview" ? (
          <>
            <Card style={styles.countdownCard}>
              <View style={styles.rowBetween}>
                <View>
                  <Text style={styles.eyebrowLight}>EVENT COUNTDOWN &amp; PROGRESS</Text>
                  <Text style={styles.countdownBig}>{daysUntil(event.eventDate)} Days</Text>
                  <Text style={styles.countdownSub}>{formatShortDate(event.eventDate)}</Text>
                </View>
                <View style={styles.pctBadge}>
                  <Text style={styles.pctBadgeVal}>{taskPct}%</Text>
                  <Text style={styles.pctBadgeLabel}>Tasks Done</Text>
                </View>
              </View>
              <View style={{ marginTop: 14 }}>
                <ProgressBar progress={taskPct} color={COLORS.orange} />
              </View>
            </Card>

            <View style={styles.grid2}>
              <Card style={styles.miniStat}>
                <Text style={styles.miniLabel}>BUDGET USED</Text>
                <Text style={styles.miniVal}>{formatCurrency(totalActual, event.currency)}</Text>
                <Text style={styles.miniSub}>
                  of {formatCurrency(event.totalBudget, event.currency)} ({budgetPct}%)
                </Text>
              </Card>
              <Card style={styles.miniStat}>
                <Text style={styles.miniLabel}>OUTSTANDING PAY</Text>
                <Text style={styles.miniVal}>{formatCurrency(totalOutstanding, event.currency)}</Text>
                <Text style={styles.miniSub}>{evtBookings.length} vendor bookings</Text>
              </Card>
            </View>

            <View style={styles.grid2}>
              <Card style={styles.miniStat}>
                <Text style={styles.miniLabel}>GUEST RSVPS</Text>
                <Text style={styles.miniVal}>{attendingCount} Attending</Text>
                <Text style={styles.miniSub}>
                  {pendingRsvpCount} pending · {declinedCount} declined
                </Text>
              </Card>
              <Card style={styles.miniStat}>
                <Text style={styles.miniLabel}>SOUVENIRS</Text>
                <Text style={styles.miniVal}>{evtSouvenirs.length} Plans</Text>
                <Text style={styles.miniSub}>{formatCurrency(souvenirTotalCost, event.currency)} planned</Text>
              </Card>
            </View>

            <Text style={styles.sectionTitle}>Upcoming Timeline &amp; Deadlines</Text>
            <Card>
              {evtTasks
                .filter((t) => t.status === "PENDING")
                .slice(0, 4)
                .map((t, i) => (
                  <View key={t.id} style={[styles.lineItem, i > 0 && styles.lineBorder]}>
                    <Ionicons name="calendar-outline" size={16} color={COLORS.orange} />
                    <View style={{ flex: 1 }}>
                      <Text style={styles.lineTitle}>{t.title}</Text>
                      <Text style={styles.lineSub}>Task due {formatShortDate(t.dueDate)}</Text>
                    </View>
                  </View>
                ))}
              {evtBookings
                .filter((b) => b.paymentDueDate)
                .map((b) => (
                  <View key={b.id} style={[styles.lineItem, styles.lineBorder]}>
                    <Ionicons name="cash-outline" size={16} color={COLORS.green} />
                    <View style={{ flex: 1 }}>
                      <Text style={styles.lineTitle}>Payment due: {b.vendorName}</Text>
                      <Text style={styles.lineSub}>Due {formatShortDate(b.paymentDueDate!)}</Text>
                    </View>
                  </View>
                ))}
            </Card>
          </>
        ) : null}

        {/* 2. BUDGET (Automated + Manual Allocation & Expenses) */}
        {tab === "budget" ? (
          <>
            <Card style={{ backgroundColor: COLORS.navy }}>
              <View style={styles.rowBetween}>
                <View>
                  <Text style={styles.eyebrowLight}>OVERALL EVENT BUDGET</Text>
                  <Text style={styles.countdownBig}>{formatCurrency(event.totalBudget, event.currency)}</Text>
                </View>
                <TouchableOpacity
                  style={styles.editBudgetBtn}
                  onPress={() => {
                    setBudgetInput(String(event.totalBudget));
                    setShowEditBudget(true);
                  }}
                >
                  <Text style={{ color: COLORS.white, fontSize: 12, fontWeight: "700" }}>Edit Total</Text>
                </TouchableOpacity>
              </View>
              <View style={styles.budgetMetaRow}>
                <Text style={styles.budgetMetaText}>
                  Allocated: {formatCurrency(totalAllocated, event.currency)}
                </Text>
                <Text style={styles.budgetMetaText}>
                  Remaining: {formatCurrency(remainingBudget, event.currency)}
                </Text>
              </View>
              <View style={{ marginTop: 10 }}>
                <ProgressBar
                  progress={budgetPct}
                  color={remainingBudget < 0 ? COLORS.red : COLORS.green}
                />
              </View>
            </Card>

            <View style={styles.budgetActions}>
              <PrimaryButton
                title="Auto-Allocate"
                variant={event.allocationMode === "AUTO" ? "orange" : "outline"}
                onPress={() => autoAllocateBudget(event.id)}
                style={{ flex: 1, minHeight: 40, paddingHorizontal: 10 }}
              />
              <PrimaryButton
                title="Manual Mode"
                variant={event.allocationMode === "MANUAL" ? "navy" : "outline"}
                onPress={() => toggleAllocationMode(event.id, "MANUAL")}
                style={{ flex: 1, minHeight: 40, paddingHorizontal: 10 }}
              />
            </View>

            <View style={styles.rowBetween}>
              <Text style={styles.sectionTitle}>Category Allocations</Text>
              <TouchableOpacity onPress={() => setShowAddCat(true)}>
                <Text style={styles.addLink}>+ Custom Category</Text>
              </TouchableOpacity>
            </View>

            {evtCats.map((cat) => {
              const spent = evtExpenses
                .filter((e) => e.categoryId === cat.id)
                .reduce((s, e) => s + e.actualAmount, 0);
              const isOver = spent > cat.allocatedAmount && cat.allocatedAmount > 0;
              const pct = cat.allocatedAmount > 0 ? Math.round((spent / cat.allocatedAmount) * 100) : 0;

              return (
                <Card key={cat.id} style={{ marginBottom: 10 }}>
                  <View style={styles.rowBetween}>
                    <Text style={styles.lineTitle}>{cat.name}</Text>
                    <View style={{ flexDirection: "row", alignItems: "center", gap: 8 }}>
                      {isOver ? <Pill label="Overrun" tone="red" /> : null}
                      <TouchableOpacity
                        onPress={() =>
                          Alert.alert(
                            "Delete budget category?",
                            `Remove "${cat.name}" and its recorded expenses?`,
                            [
                              { text: "Cancel", style: "cancel" },
                              {
                                text: "Delete",
                                style: "destructive",
                                onPress: () => {
                                  deleteBudgetCategory(cat.id);
                                  showToast("Budget category deleted", cat.name, "navy");
                                },
                              },
                            ]
                          )
                        }
                      >
                        <Ionicons name="trash-outline" size={16} color={COLORS.red} />
                      </TouchableOpacity>
                    </View>
                  </View>
                  <View style={[styles.rowBetween, { marginTop: 6, marginBottom: 6 }]}>
                    <Text style={styles.lineSub}>
                      Spent: {formatCurrency(spent, event.currency)}
                    </Text>
                    <Text style={styles.catAlloc}>
                      Allocated: {formatCurrency(cat.allocatedAmount, event.currency)}
                    </Text>
                  </View>
                  <ProgressBar progress={pct} color={isOver ? COLORS.red : COLORS.green} />
                  <View style={styles.adjustRow}>
                    <TouchableOpacity
                      style={styles.adjustBtn}
                      onPress={() => updateCategoryAllocation(cat.id, cat.allocatedAmount - 50000)}
                    >
                      <Text style={styles.adjustText}>-50k</Text>
                    </TouchableOpacity>
                    <TouchableOpacity
                      style={styles.adjustBtn}
                      onPress={() => updateCategoryAllocation(cat.id, cat.allocatedAmount + 50000)}
                    >
                      <Text style={styles.adjustText}>+50k</Text>
                    </TouchableOpacity>
                  </View>
                </Card>
              );
            })}

            <View style={styles.rowBetween}>
              <Text style={styles.sectionTitle}>Recorded Expenses</Text>
              <TouchableOpacity
                onPress={() => {
                  setExpCatId(evtCats[0]?.id ?? "");
                  setShowAddExpense(true);
                }}
              >
                <Text style={styles.addLink}>+ Add Expense</Text>
              </TouchableOpacity>
            </View>

            {evtExpenses.map((exp) => (
              <Card key={exp.id} style={{ marginBottom: 8 }}>
                <View style={styles.rowBetween}>
                  <View style={{ flex: 1 }}>
                    <Text style={styles.lineTitle}>{exp.title}</Text>
                    <Text style={styles.lineSub}>
                      Est: {formatCurrency(exp.estimatedAmount, event.currency)} · {exp.expenseDate}
                    </Text>
                  </View>
                  <View style={{ flexDirection: "row", alignItems: "center", gap: 10 }}>
                    <Text style={styles.catAlloc}>{formatCurrency(exp.actualAmount, event.currency)}</Text>
                    <TouchableOpacity
                      onPress={() =>
                        Alert.alert("Delete expense?", `Remove "${exp.title}"?`, [
                          { text: "Cancel", style: "cancel" },
                          {
                            text: "Delete",
                            style: "destructive",
                            onPress: () => {
                              deleteExpense(exp.id);
                              showToast("Expense deleted", exp.title, "navy");
                            },
                          },
                        ])
                      }
                    >
                      <Ionicons name="trash-outline" size={16} color={COLORS.red} />
                    </TouchableOpacity>
                  </View>
                </View>
              </Card>
            ))}
          </>
        ) : null}

        {/* 3. TASKS & CHECKLISTS */}
        {tab === "tasks" ? (
          <>
            <View style={styles.rowBetween}>
              <Text style={styles.sectionTitle}>
                Checklist ({completedTasks}/{evtTasks.length})
              </Text>
              <PrimaryButton
                title="Add Task"
                icon="add"
                onPress={() => setShowAddTask(true)}
                style={{ minHeight: 38, paddingHorizontal: 14 }}
              />
            </View>
            {evtTasks.length === 0 ? (
              <EmptyState
                icon="checkbox-outline"
                title="No tasks yet"
                subtitle="Add your first planning task to start tracking progress."
                actionLabel="Add Task"
                onAction={() => setShowAddTask(true)}
              />
            ) : (
              evtTasks.map((t) => (
                <AnimatedTaskRow
                  key={t.id}
                  task={t}
                  onToggle={(clicked) => {
                    const becomingDone = clicked.status !== "COMPLETED";
                    toggleTaskStatus(clicked.id);
                    if (becomingDone) {
                      const nextDone = completedTasks + 1;
                      if (nextDone >= evtTasks.length) {
                        showToast("All tasks complete!", "Your event checklist is 100% done.", "green");
                      } else {
                        showToast("Task completed!", `${nextDone} of ${evtTasks.length} tasks done`, "green");
                      }
                    }
                  }}
                />
              ))
            )}
          </>
        ) : null}

        {/* 4. VENDORS, BOOKINGS & PAYMENTS */}
        {tab === "bookings" ? (
          <>
            <Text style={styles.sectionTitle}>Shortlisted Vendors ({evtShortlist.length})</Text>
            {evtShortlist.length === 0 ? (
              <EmptyState
                icon="compass-outline"
                title="No shortlisted vendors"
                subtitle="Explore the Vendors tab to shortlist and compare service providers for this event."
              />
            ) : (
              evtShortlist.map((item) => {
                const vendor = vendors.find((v) => v.id === item.vendorId);
                if (!vendor) return null;
                return (
                  <Card key={item.id} style={{ marginBottom: 10 }}>
                    <View style={styles.rowBetween}>
                      <View style={{ flex: 1 }}>
                        <Text style={styles.lineTitle}>{vendor.businessName}</Text>
                        <Text style={styles.lineSub}>
                          {vendor.category} · Quote:{" "}
                          {item.quotedAmount
                            ? formatCurrency(item.quotedAmount, event.currency)
                            : "TBD"}
                        </Text>
                      </View>
                      <PrimaryButton
                        title="Book"
                        variant="navy"
                        onPress={() =>
                          createBooking(
                            event.id,
                            vendor,
                            `${vendor.category} Package`,
                            item.quotedAmount ?? vendor.priceRangeMin ?? 100000,
                            event.eventDate
                          )
                        }
                        style={{ minHeight: 36, paddingHorizontal: 14 }}
                      />
                    </View>
                  </Card>
                );
              })
            )}

            <Text style={[styles.sectionTitle, { marginTop: 16 }]}>
              Bookings &amp; Payment Tracking ({evtBookings.length})
            </Text>
            {evtBookings.map((b) => {
              const paid = evtPayments
                .filter((p) => p.bookingId === b.id)
                .reduce((s, p) => s + p.amount, 0);
              const balance = Math.max(0, b.agreedAmount - paid);
              const bookingPayments = evtPayments.filter((p) => p.bookingId === b.id);

              return (
                <Card key={b.id} style={{ marginBottom: 12 }}>
                  <View style={styles.rowBetween}>
                    <Text style={styles.lineTitle}>{b.vendorName}</Text>
                    <Pill label={b.status} tone={b.status === "CONFIRMED" ? "green" : "orange"} />
                  </View>
                  <Text style={styles.lineSub}>{b.serviceTitle}</Text>
                  <View style={[styles.rowBetween, { marginTop: 10 }]}>
                    <Text style={styles.lineSub}>
                      Agreed: {formatCurrency(b.agreedAmount, b.currency)}
                    </Text>
                    <Text style={{ fontSize: 13, fontWeight: "700", color: balance > 0 ? COLORS.red : COLORS.green }}>
                      Balance: {formatCurrency(balance, b.currency)}
                    </Text>
                  </View>

                  {bookingPayments.map((p) => (
                    <View key={p.id} style={styles.paymentRow}>
                      <Text style={styles.lineSub}>
                        {p.paymentType} · {formatCurrency(p.amount, b.currency)} ({p.paymentMethod})
                      </Text>
                      <TouchableOpacity
                        onPress={() =>
                          Alert.alert("Delete payment?", "This cannot be undone.", [
                            { text: "Cancel", style: "cancel" },
                            { text: "Delete", style: "destructive", onPress: () => deletePayment(p.id) },
                          ])
                        }
                      >
                        <Ionicons name="trash-outline" size={16} color={COLORS.red} />
                      </TouchableOpacity>
                    </View>
                  ))}

                  <PrimaryButton
                    title="Record Payment"
                    variant="outline"
                    onPress={() => {
                      setPayBookingId(b.id);
                      setPayAmount(String(balance || 0));
                    }}
                    style={{ marginTop: 10, minHeight: 38 }}
                  />
                </Card>
              );
            })}
          </>
        ) : null}

        {/* 5. GUEST EXPERIENCE & SOUVENIRS */}
        {tab === "guests" ? (
          <>
            <View style={styles.subTabRow}>
              <TouchableOpacity
                style={[styles.subTab, guestSubTab === "list" && styles.subTabActive]}
                onPress={() => setGuestSubTab("list")}
              >
                <Text style={[styles.subTabText, guestSubTab === "list" && styles.subTabTextActive]}>
                  Guest List ({evtGuests.length})
                </Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.subTab, guestSubTab === "souvenirs" && styles.subTabActive]}
                onPress={() => setGuestSubTab("souvenirs")}
              >
                <Text style={[styles.subTabText, guestSubTab === "souvenirs" && styles.subTabTextActive]}>
                  Gifts &amp; Souvenirs ({evtSouvenirs.length})
                </Text>
              </TouchableOpacity>
            </View>

            {guestSubTab === "list" ? (
              <>
                <View style={styles.rowBetween}>
                  <Text style={styles.lineSub}>
                    Attending: {attendingCount} · Pending: {pendingRsvpCount} · Declined: {declinedCount}
                  </Text>
                  <TouchableOpacity onPress={() => setShowAddGuest(true)}>
                    <Text style={styles.addLink}>+ Add Guest</Text>
                  </TouchableOpacity>
                </View>

                <View style={{ marginTop: 10 }}>
                  {evtGuests.length === 0 ? (
                    <EmptyState
                      icon="people-outline"
                      title="No guests added yet"
                      subtitle="Start building your guest list, groups, and RSVP tracking."
                      actionLabel="Add Guest"
                      onAction={() => setShowAddGuest(true)}
                    />
                  ) : (
                    evtGuests.map((g) => (
                      <Card key={g.id} style={{ marginBottom: 10 }}>
                        <View style={styles.rowBetween}>
                          <View style={{ flex: 1 }}>
                            <Text style={styles.lineTitle}>{g.fullName}</Text>
                            <Text style={styles.lineSub}>
                              {g.groupName} · {g.phone || "No phone"}
                            </Text>
                            {g.specialNotes ? (
                              <Text style={{ fontSize: 11, color: COLORS.orange, marginTop: 3 }}>
                                Note: {g.specialNotes}
                              </Text>
                            ) : null}
                          </View>
                          <Pill
                            label={g.rsvpStatus}
                            tone={
                              g.rsvpStatus === "ATTENDING"
                                ? "green"
                                : g.rsvpStatus === "DECLINED"
                                ? "red"
                                : "neutral"
                            }
                          />
                        </View>
                        <View style={styles.rsvpActions}>
                          {(["ATTENDING", "PENDING", "DECLINED"] as const).map((status) => (
                            <TouchableOpacity
                              key={status}
                              style={[
                                styles.rsvpBtn,
                                g.rsvpStatus === status && styles.rsvpBtnActive,
                              ]}
                              onPress={() => updateGuestRsvp(g.id, status)}
                            >
                              <Text style={styles.rsvpBtnText}>{status}</Text>
                            </TouchableOpacity>
                          ))}
                          <TouchableOpacity
                            style={[styles.rsvpBtn, g.attended && { backgroundColor: COLORS.greenLight }]}
                            onPress={() => toggleGuestAttended(g.id)}
                          >
                            <Text style={styles.rsvpBtnText}>
                              {g.attended ? "Checked In" : "Check In"}
                            </Text>
                          </TouchableOpacity>
                        </View>
                      </Card>
                    ))
                  )}
                </View>
              </>
            ) : (
              <>
                <View style={styles.rowBetween}>
                  <Text style={styles.lineSub}>
                    Estimated for {event.estimatedGuests} guests · Total:{" "}
                    {formatCurrency(souvenirTotalCost, event.currency)}
                  </Text>
                  <TouchableOpacity onPress={() => setShowAddSouvenir(true)}>
                    <Text style={styles.addLink}>+ Add Plan</Text>
                  </TouchableOpacity>
                </View>
                <View style={{ marginTop: 10 }}>
                  {evtSouvenirs.length === 0 ? (
                    <EmptyState
                      icon="gift-outline"
                      title="No souvenir plans yet"
                      subtitle="Plan guest gifts, estimate quantities by guest count, and track delivery status."
                      actionLabel="Plan Souvenirs"
                      onAction={() => setShowAddSouvenir(true)}
                    />
                  ) : (
                    evtSouvenirs.map((s) => (
                      <Card key={s.id} style={{ marginBottom: 10 }}>
                        <View style={styles.rowBetween}>
                          <View style={{ flex: 1 }}>
                            <Text style={styles.lineTitle}>{s.itemName}</Text>
                            <Text style={styles.lineSub}>
                              {s.quantity} pcs × {formatCurrency(s.unitCost, event.currency)} ·{" "}
                              {s.supplierName || "Supplier TBD"}
                            </Text>
                          </View>
                          <Text style={styles.catAlloc}>
                            {formatCurrency(s.totalBudget, event.currency)}
                          </Text>
                        </View>
                        <View style={styles.rsvpActions}>
                          {(["IDEA", "ORDERED", "IN_TRANSIT", "DELIVERED"] as SouvenirStatus[]).map(
                            (st) => (
                              <TouchableOpacity
                                key={st}
                                style={[
                                  styles.rsvpBtn,
                                  s.orderStatus === st && styles.rsvpBtnActive,
                                ]}
                                onPress={() => updateSouvenirStatus(s.id, st)}
                              >
                                <Text style={styles.rsvpBtnText}>{st.replace("_", " ")}</Text>
                              </TouchableOpacity>
                            )
                          )}
                        </View>
                      </Card>
                    ))
                  )}
                </View>
              </>
            )}
          </>
        ) : null}
      </ScrollView>

      {/* Bottom Workspace Tab Bar */}
      <View style={styles.bottomTabBar}>
        {(
          [
            { key: "overview", label: "Overview", icon: "grid-outline" },
            { key: "budget", label: "Budget", icon: "wallet-outline" },
            { key: "tasks", label: "Tasks", icon: "checkbox-outline" },
            { key: "bookings", label: "Vendors", icon: "briefcase-outline" },
            { key: "guests", label: "Guests", icon: "people-outline" },
          ] as const
        ).map((item) => {
          const active = tab === item.key;
          return (
            <TouchableOpacity
              key={item.key}
              style={styles.bottomTabItem}
              onPress={() => setTab(item.key)}
            >
              <View style={[styles.bottomTabIconWrap, active && styles.bottomTabIconWrapActive]}>
                <Ionicons
                  name={item.icon}
                  size={20}
                  color={active ? COLORS.orange : COLORS.mutedText}
                />
              </View>
              <Text style={[styles.bottomTabLabel, active && styles.bottomTabLabelActive]}>
                {item.label}
              </Text>
            </TouchableOpacity>
          );
        })}
      </View>

      {/* Modals */}
      <Modal visible={showEditBudget} animationType="slide" presentationStyle="pageSheet">
        <View style={styles.modalWrap}>
          <View style={styles.modalHeader}>
            <Text style={styles.modalTitle}>Update Overall Budget</Text>
            <TouchableOpacity onPress={() => setShowEditBudget(false)}>
              <Ionicons name="close" size={24} color={COLORS.navy} />
            </TouchableOpacity>
          </View>
          <View style={{ padding: SPACING.lg }}>
            <FormInput
              label={`Total Budget (${event.currency})`}
              keyboardType="numeric"
              value={budgetInput}
              onChangeText={setBudgetInput}
            />
            <PrimaryButton
              title="Save Budget"
              onPress={() => {
                updateEventBudgetTotal(event.id, Number(budgetInput) || event.totalBudget);
                setShowEditBudget(false);
              }}
            />
          </View>
        </View>
      </Modal>

      <Modal visible={showAddCat} animationType="slide" presentationStyle="pageSheet">
        <View style={styles.modalWrap}>
          <View style={styles.modalHeader}>
            <Text style={styles.modalTitle}>Add Budget Category</Text>
            <TouchableOpacity onPress={() => setShowAddCat(false)}>
              <Ionicons name="close" size={24} color={COLORS.navy} />
            </TouchableOpacity>
          </View>
          <View style={{ padding: SPACING.lg }}>
            <FormInput label="Category Name" placeholder="e.g. Security" value={newCatName} onChangeText={setNewCatName} />
            <FormInput label="Allocated Amount" keyboardType="numeric" value={newCatAmount} onChangeText={setNewCatAmount} />
            <PrimaryButton
              title="Add Category"
              onPress={() => {
                if (!newCatName.trim()) return;
                addCustomBudgetCategory(event.id, newCatName.trim(), Number(newCatAmount) || 0);
                setNewCatName("");
                setNewCatAmount("");
                setShowAddCat(false);
              }}
            />
          </View>
        </View>
      </Modal>

      <Modal visible={showAddExpense} animationType="slide" presentationStyle="pageSheet">
        <View style={styles.modalWrap}>
          <View style={styles.modalHeader}>
            <Text style={styles.modalTitle}>Record Expense</Text>
            <TouchableOpacity onPress={() => setShowAddExpense(false)}>
              <Ionicons name="close" size={24} color={COLORS.navy} />
            </TouchableOpacity>
          </View>
          <ScrollView contentContainerStyle={{ padding: SPACING.lg }}>
            <Text style={styles.lineTitle}>Category</Text>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginVertical: 8 }}>
              <View style={{ flexDirection: "row", gap: 8 }}>
                {evtCats.map((c) => (
                  <TouchableOpacity
                    key={c.id}
                    style={[styles.tabPill, expCatId === c.id && styles.tabPillActive]}
                    onPress={() => setExpCatId(c.id)}
                  >
                    <Text style={[styles.tabText, expCatId === c.id && styles.tabTextActive]}>{c.name}</Text>
                  </TouchableOpacity>
                ))}
              </View>
            </ScrollView>
            <FormInput label="Expense Title" placeholder="e.g. Deposit to decorator" value={expTitle} onChangeText={setExpTitle} />
            <FormInput label="Estimated Amount" keyboardType="numeric" value={expEst} onChangeText={setExpEst} />
            <FormInput label="Actual Spent" keyboardType="numeric" value={expAct} onChangeText={setExpAct} />
            <PrimaryButton
              title="Save Expense"
              onPress={() => {
                if (!expTitle.trim() || !expCatId) return;
                addExpense(event.id, expCatId, expTitle.trim(), Number(expEst) || 0, Number(expAct) || 0);
                setExpTitle("");
                setExpEst("");
                setExpAct("");
                setShowAddExpense(false);
                showToast("Expense recorded!", "Budget totals updated automatically.", "orange");
              }}
            />
          </ScrollView>
        </View>
      </Modal>

      <Modal visible={showAddTask} animationType="slide" presentationStyle="pageSheet">
        <View style={styles.modalWrap}>
          <View style={styles.modalHeader}>
            <Text style={styles.modalTitle}>Add Task</Text>
            <TouchableOpacity onPress={() => setShowAddTask(false)}>
              <Ionicons name="close" size={24} color={COLORS.navy} />
            </TouchableOpacity>
          </View>
          <View style={{ padding: SPACING.lg }}>
            <FormInput label="Task Title" placeholder="e.g. Confirm MC run sheet" value={taskTitle} onChangeText={setTaskTitle} />
            <FormInput label="Due Date (YYYY-MM-DD)" value={taskDue} onChangeText={setTaskDue} />
            <PrimaryButton
              title="Add Task"
              onPress={() => {
                if (!taskTitle.trim()) return;
                addTask(event.id, taskTitle.trim(), taskDue);
                setTaskTitle("");
                setShowAddTask(false);
                showToast("Task added!", "Added to your event checklist.", "navy");
              }}
            />
          </View>
        </View>
      </Modal>

      <Modal visible={!!payBookingId} animationType="slide" presentationStyle="pageSheet">
        <View style={styles.modalWrap}>
          <View style={styles.modalHeader}>
            <Text style={styles.modalTitle}>Record Payment</Text>
            <TouchableOpacity onPress={() => setPayBookingId(null)}>
              <Ionicons name="close" size={24} color={COLORS.navy} />
            </TouchableOpacity>
          </View>
          <View style={{ padding: SPACING.lg }}>
            <FormInput label={`Amount (${event.currency})`} keyboardType="numeric" value={payAmount} onChangeText={setPayAmount} />
            <FormInput label="Payment Method" value={payMethod} onChangeText={setPayMethod} />
            <View style={{ flexDirection: "row", gap: 8, marginBottom: 16 }}>
              {(["DEPOSIT", "INSTALLMENT", "FINAL"] as const).map((pt) => (
                <TouchableOpacity
                  key={pt}
                  style={[styles.tabPill, payType === pt && styles.tabPillActive]}
                  onPress={() => setPayType(pt)}
                >
                  <Text style={[styles.tabText, payType === pt && styles.tabTextActive]}>{pt}</Text>
                </TouchableOpacity>
              ))}
            </View>
            <PrimaryButton
              title="Save Payment Record"
              onPress={() => {
                if (!payBookingId) return;
                recordPayment(event.id, payBookingId, Number(payAmount) || 0, payType, payMethod);
                setPayBookingId(null);
                showToast("Payment recorded!", "Outstanding vendor balance updated.", "green");
              }}
            />
          </View>
        </View>
      </Modal>

      <Modal visible={showAddGuest} animationType="slide" presentationStyle="pageSheet">
        <View style={styles.modalWrap}>
          <View style={styles.modalHeader}>
            <Text style={styles.modalTitle}>Add Guest</Text>
            <TouchableOpacity onPress={() => setShowAddGuest(false)}>
              <Ionicons name="close" size={24} color={COLORS.navy} />
            </TouchableOpacity>
          </View>
          <ScrollView contentContainerStyle={{ padding: SPACING.lg }}>
            <FormInput label="Full Name" placeholder="e.g. Mrs. Ngozi Eze" value={guestName} onChangeText={setGuestName} />
            <FormInput label="Group (Family, VIP, Friends)" value={guestGroup} onChangeText={setGuestGroup} />
            <FormInput label="Phone" placeholder="+234..." value={guestPhone} onChangeText={setGuestPhone} />
            <FormInput label="Special Requirements / Notes" placeholder="Dietary or seating notes" value={guestNotes} onChangeText={setGuestNotes} />
            <PrimaryButton
              title="Add Guest"
              onPress={() => {
                if (!guestName.trim()) return;
                addGuest(event.id, guestName.trim(), guestGroup.trim() || "General", guestPhone.trim(), guestNotes.trim());
                setGuestName("");
                setGuestPhone("");
                setGuestNotes("");
                setShowAddGuest(false);
                showToast("Guest added!", "Ready for invitation & RSVP tracking.", "orange");
              }}
            />
          </ScrollView>
        </View>
      </Modal>

      <Modal visible={showAddSouvenir} animationType="slide" presentationStyle="pageSheet">
        <View style={styles.modalWrap}>
          <View style={styles.modalHeader}>
            <Text style={styles.modalTitle}>Plan Guest Souvenir</Text>
            <TouchableOpacity onPress={() => setShowAddSouvenir(false)}>
              <Ionicons name="close" size={24} color={COLORS.navy} />
            </TouchableOpacity>
          </View>
          <ScrollView contentContainerStyle={{ padding: SPACING.lg }}>
            <FormInput label="Souvenir Item" placeholder="e.g. Branded Tote Bags" value={souItem} onChangeText={setSouItem} />
            <FormInput label="Supplier Name" placeholder="e.g. Accra Gift Hub" value={souSupplier} onChangeText={setSouSupplier} />
            <FormInput label="Quantity (based on guest count)" keyboardType="numeric" value={souQty} onChangeText={setSouQty} />
            <FormInput label={`Unit Cost (${event.currency})`} keyboardType="numeric" value={souUnitCost} onChangeText={setSouUnitCost} />
            <PrimaryButton
              title="Save Souvenir Plan"
              onPress={() => {
                if (!souItem.trim()) return;
                addSouvenir(event.id, souItem.trim(), souSupplier.trim(), Number(souQty) || 0, Number(souUnitCost) || 0);
                setSouItem("");
                setSouSupplier("");
                setShowAddSouvenir(false);
              }}
            />
          </ScrollView>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: COLORS.cream },
  topBar: {
    backgroundColor: COLORS.navy,
    paddingHorizontal: SPACING.lg,
    paddingVertical: 14,
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },
  backBtn: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: COLORS.navySoft,
    alignItems: "center",
    justifyContent: "center",
  },
  topTitle: { fontSize: 17, fontWeight: "800", color: COLORS.white },
  topSub: { fontSize: 11, color: "#D0D5DD", marginTop: 2 },
  bottomTabBar: {
    flexDirection: "row",
    backgroundColor: COLORS.white,
    borderTopWidth: 1,
    borderTopColor: COLORS.border,
    paddingVertical: 8,
    paddingHorizontal: 4,
  },
  bottomTabItem: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    gap: 3,
  },
  bottomTabLabel: {
    fontSize: 10,
    fontWeight: "600",
    color: COLORS.mutedText,
  },
  bottomTabLabelActive: {
    color: COLORS.navy,
    fontWeight: "700",
  },
  tabPill: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: RADII.pill,
    alignSelf: "center",
    backgroundColor: COLORS.lightGrey,
  },
  tabPillActive: { backgroundColor: COLORS.navy },
  tabText: { fontSize: 12, fontWeight: "600", color: COLORS.darkGrey },
  tabTextActive: { color: COLORS.white },
  body: { padding: SPACING.lg, paddingBottom: 36 },
  countdownCard: { backgroundColor: COLORS.navy, marginBottom: 12 },
  eyebrowLight: { fontSize: 10, fontWeight: "700", color: COLORS.orange, letterSpacing: 0.8 },
  countdownBig: { fontSize: 28, fontWeight: "800", color: COLORS.white, marginTop: 4 },
  countdownSub: { fontSize: 12, color: "#D0D5DD", marginTop: 2 },
  pctBadge: {
    backgroundColor: COLORS.navySoft,
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: RADII.md,
    alignItems: "center",
  },
  pctBadgeVal: { fontSize: 20, fontWeight: "800", color: COLORS.green },
  pctBadgeLabel: { fontSize: 10, color: "#D0D5DD" },
  grid2: { flexDirection: "row", gap: 10, marginBottom: 10 },
  miniStat: { flex: 1, padding: SPACING.md },
  miniLabel: { fontSize: 10, fontWeight: "700", color: COLORS.mutedText },
  miniVal: { fontSize: 17, fontWeight: "800", color: COLORS.navy, marginTop: 4 },
  miniSub: { fontSize: 11, color: COLORS.darkGrey, marginTop: 2 },
  sectionTitle: { fontSize: 16, fontWeight: "700", color: COLORS.navy, marginVertical: 10 },
  rowBetween: { flexDirection: "row", justifyContent: "space-between", alignItems: "center" },
  lineItem: { flexDirection: "row", alignItems: "center", gap: 10, paddingVertical: 10 },
  lineBorder: { borderTopWidth: 1, borderTopColor: COLORS.lightGrey },
  lineTitle: { fontSize: 14, fontWeight: "700", color: COLORS.navy },
  lineSub: { fontSize: 12, color: COLORS.darkGrey, marginTop: 2 },
  editBudgetBtn: {
    backgroundColor: COLORS.navySoft,
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: RADII.pill,
  },
  budgetMetaRow: { flexDirection: "row", justifyContent: "space-between", marginTop: 10 },
  budgetMetaText: { fontSize: 12, color: "#D0D5DD", fontWeight: "600" },
  budgetActions: { flexDirection: "row", gap: 10, marginTop: 12, marginBottom: 6 },
  addLink: { fontSize: 13, fontWeight: "700", color: COLORS.orange },
  catAlloc: { fontSize: 13, fontWeight: "700", color: COLORS.navy },
  adjustRow: { flexDirection: "row", justifyContent: "flex-end", gap: 8, marginTop: 8 },
  adjustBtn: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: RADII.sm,
    backgroundColor: COLORS.lightGrey,
  },
  adjustText: { fontSize: 11, fontWeight: "700", color: COLORS.navy },
  taskCard: { flexDirection: "row", alignItems: "center", gap: 12, marginBottom: 8 },
  taskCardDone: { backgroundColor: "#F9FBF9", borderColor: "#D1FADF" },
  checkboxWrap: { position: "relative", alignItems: "center", justifyContent: "center" },
  popRing: {
    position: "absolute",
    width: 24,
    height: 24,
    borderRadius: 12,
    borderWidth: 2,
    borderColor: COLORS.green,
  },
  checkbox: {
    width: 22,
    height: 22,
    borderRadius: 6,
    borderWidth: 1.5,
    borderColor: COLORS.orange,
    alignItems: "center",
    justifyContent: "center",
  },
  checkboxDone: { backgroundColor: COLORS.green, borderColor: COLORS.green },
  bottomTabIconWrap: {
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: RADII.pill,
  },
  bottomTabIconWrapActive: {
    backgroundColor: COLORS.orangeLight,
  },
  paymentRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginTop: 8,
    paddingTop: 8,
    borderTopWidth: 1,
    borderTopColor: COLORS.lightGrey,
  },
  subTabRow: {
    flexDirection: "row",
    backgroundColor: COLORS.white,
    borderRadius: RADII.md,
    padding: 4,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  subTab: { flex: 1, paddingVertical: 9, borderRadius: RADII.sm, alignItems: "center" },
  subTabActive: { backgroundColor: COLORS.navy },
  subTabText: { fontSize: 13, fontWeight: "600", color: COLORS.darkGrey },
  subTabTextActive: { color: COLORS.white },
  rsvpActions: { flexDirection: "row", flexWrap: "wrap", gap: 6, marginTop: 10 },
  rsvpBtn: {
    paddingHorizontal: 9,
    paddingVertical: 5,
    borderRadius: RADII.sm,
    backgroundColor: COLORS.lightGrey,
  },
  rsvpBtnActive: { backgroundColor: COLORS.orangeLight, borderWidth: 1, borderColor: COLORS.orange },
  rsvpBtnText: { fontSize: 10, fontWeight: "700", color: COLORS.navy },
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
