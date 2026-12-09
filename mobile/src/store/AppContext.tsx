import AsyncStorage from "@react-native-async-storage/async-storage";
import React, { createContext, useContext, useEffect, useState } from "react";
import {
  EVENT_CATEGORY_TEMPLATES,
  generateBudgetCategories,
  generateSuggestedTasks,
  SEED_BOOKINGS,
  SEED_BUDGET_CATEGORIES,
  SEED_CLIENTS,
  SEED_EVENTS,
  SEED_EXPENSES,
  SEED_GUESTS,
  SEED_NOTIFICATIONS,
  SEED_PAYMENTS,
  SEED_SHORTLIST,
  SEED_SOUVENIRS,
  SEED_TASKS,
  SEED_VENDORS,
} from "../data/seed";
import {
  AccountType,
  AllocationMode,
  AppNotification,
  Booking,
  BookingStatus,
  BudgetCategory,
  Client,
  CountryCode,
  CurrencyCode,
  EventCategorySlug,
  EventItem,
  EventStatus,
  ExpenseItem,
  Guest,
  PaymentRecord,
  PaymentType,
  RsvpStatus,
  ShortlistItem,
  SouvenirPlan,
  SouvenirStatus,
  TaskItem,
  UserProfile,
  Vendor,
} from "../types/domain";

const STORAGE_KEY = "@planfori/app-state-v1";

interface CreateEventInput {
  name: string;
  categorySlug: EventCategorySlug;
  eventDate: string;
  location: string;
  estimatedGuests: number;
  totalBudget: number;
  allocationMode: AllocationMode;
  clientId?: string;
  description?: string;
}

interface AppState {
  user: UserProfile | null;
  clients: Client[];
  events: EventItem[];
  budgetCategories: BudgetCategory[];
  expenses: ExpenseItem[];
  tasks: TaskItem[];
  vendors: Vendor[];
  shortlist: ShortlistItem[];
  bookings: Booking[];
  payments: PaymentRecord[];
  guests: Guest[];
  souvenirs: SouvenirPlan[];
  notifications: AppNotification[];
}

interface AppContextValue extends AppState {
  isHydrated: boolean;
  activeEventId: string | null;
  setActiveEventId: (id: string | null) => void;
  signIn: (email: string, accountType: AccountType, countryCode: CountryCode) => void;
  register: (fullName: string, email: string, accountType: AccountType, countryCode: CountryCode) => void;
  signOut: () => void;
  updateProfile: (updates: Partial<UserProfile>) => void;
  createEvent: (input: CreateEventInput) => EventItem;
  updateEventStatus: (eventId: string, status: EventStatus) => void;
  updateEventBudgetTotal: (eventId: string, totalBudget: number) => void;
  toggleAllocationMode: (eventId: string, mode: AllocationMode) => void;
  autoAllocateBudget: (eventId: string) => void;
  updateCategoryAllocation: (categoryId: string, amount: number) => void;
  addCustomBudgetCategory: (eventId: string, name: string, amount: number) => void;
  deleteBudgetCategory: (categoryId: string) => void;
  addExpense: (eventId: string, categoryId: string, title: string, estimated: number, actual: number) => void;
  deleteExpense: (expenseId: string) => void;
  addTask: (eventId: string, title: string, dueDate: string, assignedTo?: string) => void;
  toggleTaskStatus: (taskId: string) => void;
  deleteTask: (taskId: string) => void;
  toggleShortlist: (eventId: string, vendorId: string, quotedAmount?: number) => void;
  addCustomVendor: (vendor: Omit<Vendor, "id" | "rating" | "isCustom">) => Vendor;
  createBooking: (eventId: string, vendor: Vendor, serviceTitle: string, agreedAmount: number, paymentDueDate?: string) => void;
  updateBookingStatus: (bookingId: string, status: BookingStatus) => void;
  recordPayment: (eventId: string, bookingId: string, amount: number, paymentType: PaymentType, paymentMethod: string, referenceNote?: string) => void;
  deletePayment: (paymentId: string) => void;
  addGuest: (eventId: string, fullName: string, groupName: string, phone: string, specialNotes?: string) => void;
  updateGuestRsvp: (guestId: string, rsvpStatus: RsvpStatus) => void;
  toggleGuestAttended: (guestId: string) => void;
  deleteGuest: (guestId: string) => void;
  addSouvenir: (eventId: string, itemName: string, supplierName: string, quantity: number, unitCost: number) => void;
  updateSouvenirStatus: (souvenirId: string, status: SouvenirStatus) => void;
  deleteSouvenir: (souvenirId: string) => void;
  addClient: (fullName: string, email: string, phone: string, notes?: string) => void;
  markNotificationRead: (id: string) => void;
}

const initialSeedState: AppState = {
  user: null,
  clients: SEED_CLIENTS,
  events: SEED_EVENTS,
  budgetCategories: SEED_BUDGET_CATEGORIES,
  expenses: SEED_EXPENSES,
  tasks: SEED_TASKS,
  vendors: SEED_VENDORS,
  shortlist: SEED_SHORTLIST,
  bookings: SEED_BOOKINGS,
  payments: SEED_PAYMENTS,
  guests: SEED_GUESTS,
  souvenirs: SEED_SOUVENIRS,
  notifications: SEED_NOTIFICATIONS,
};

const AppContext = createContext<AppContextValue | undefined>(undefined);

function uid(prefix: string): string {
  return `${prefix}_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;
}

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<AppState>(initialSeedState);
  const [isHydrated, setIsHydrated] = useState(false);
  const [activeEventId, setActiveEventId] = useState<string | null>(null);

  useEffect(() => {
    (async () => {
      try {
        const raw = await AsyncStorage.getItem(STORAGE_KEY);
        if (raw) {
          const parsed = JSON.parse(raw) as AppState;
          setState(parsed);
        }
      } catch {
        // Fallback to seed state
      } finally {
        setIsHydrated(true);
      }
    })();
  }, []);

  useEffect(() => {
    if (!isHydrated) return;
    AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(state)).catch(() => {});
  }, [state, isHydrated]);

  const signIn = (email: string, accountType: AccountType, countryCode: CountryCode) => {
    const currency: CurrencyCode = countryCode === "GH" ? "GHS" : "NGN";
    setState((prev) => ({
      ...prev,
      user: {
        id: "u1",
        fullName: email.split("@")[0] || "Amara Okafor",
        email,
        accountType,
        countryCode,
        defaultCurrency: currency,
        subscriptionTier: "PREMIUM",
      },
    }));
  };

  const register = (fullName: string, email: string, accountType: AccountType, countryCode: CountryCode) => {
    const currency: CurrencyCode = countryCode === "GH" ? "GHS" : "NGN";
    setState((prev) => ({
      ...prev,
      user: {
        id: "u1",
        fullName,
        email,
        accountType,
        countryCode,
        defaultCurrency: currency,
        subscriptionTier: "STARTER",
      },
    }));
  };

  const signOut = () => {
    setActiveEventId(null);
    setState((prev) => ({ ...prev, user: null }));
  };

  const updateProfile = (updates: Partial<UserProfile>) => {
    setState((prev) => {
      if (!prev.user) return prev;
      const nextCountry = updates.countryCode ?? prev.user.countryCode;
      const nextCurrency: CurrencyCode =
        updates.defaultCurrency ?? (nextCountry === "GH" ? "GHS" : "NGN");
      return {
        ...prev,
        user: { ...prev.user, ...updates, countryCode: nextCountry, defaultCurrency: nextCurrency },
      };
    });
  };

  const createEvent = (input: CreateEventInput): EventItem => {
    const id = uid("evt");
    const template =
      EVENT_CATEGORY_TEMPLATES.find((t) => t.slug === input.categorySlug) ??
      EVENT_CATEGORY_TEMPLATES[0];
    const currency: CurrencyCode = state.user?.defaultCurrency ?? "NGN";
    const newEvent: EventItem = {
      id,
      ownerId: state.user?.id ?? "u1",
      clientId: input.clientId,
      categorySlug: input.categorySlug,
      categoryLabel: template.label,
      name: input.name,
      description: input.description ?? "",
      eventDate: input.eventDate,
      location: input.location,
      estimatedGuests: input.estimatedGuests,
      totalBudget: input.totalBudget,
      currency,
      allocationMode: input.allocationMode,
      status: "PLANNING",
    };

    const categories =
      input.allocationMode === "AUTO"
        ? generateBudgetCategories(id, input.categorySlug, input.totalBudget)
        : [
            {
              id: `${id}_cat_1`,
              eventId: id,
              name: "Venue",
              allocatedAmount: 0,
              isCustom: false,
            },
            {
              id: `${id}_cat_2`,
              eventId: id,
              name: "Catering",
              allocatedAmount: 0,
              isCustom: false,
            },
            {
              id: `${id}_cat_3`,
              eventId: id,
              name: "Miscellaneous",
              allocatedAmount: 0,
              isCustom: false,
            },
          ];

    const tasks = generateSuggestedTasks(id, input.categorySlug, input.eventDate).map((t) => ({
      ...t,
      status: "PENDING" as const,
    }));

    setState((prev) => ({
      ...prev,
      events: [newEvent, ...prev.events],
      budgetCategories: [...prev.budgetCategories, ...categories],
      tasks: [...prev.tasks, ...tasks],
    }));

    return newEvent;
  };

  const updateEventStatus = (eventId: string, status: EventStatus) => {
    setState((prev) => ({
      ...prev,
      events: prev.events.map((e) => (e.id === eventId ? { ...e, status } : e)),
    }));
  };

  const updateEventBudgetTotal = (eventId: string, totalBudget: number) => {
    setState((prev) => ({
      ...prev,
      events: prev.events.map((e) => (e.id === eventId ? { ...e, totalBudget } : e)),
    }));
  };

  const toggleAllocationMode = (eventId: string, mode: AllocationMode) => {
    setState((prev) => ({
      ...prev,
      events: prev.events.map((e) => (e.id === eventId ? { ...e, allocationMode: mode } : e)),
    }));
  };

  const autoAllocateBudget = (eventId: string) => {
    setState((prev) => {
      const evt = prev.events.find((e) => e.id === eventId);
      if (!evt) return prev;
      const regenerated = generateBudgetCategories(eventId, evt.categorySlug, evt.totalBudget);
      const customOnes = prev.budgetCategories.filter((c) => c.eventId === eventId && c.isCustom);
      return {
        ...prev,
        events: prev.events.map((e) => (e.id === eventId ? { ...e, allocationMode: "AUTO" } : e)),
        budgetCategories: [
          ...prev.budgetCategories.filter((c) => c.eventId !== eventId),
          ...regenerated,
          ...customOnes,
        ],
      };
    });
  };

  const updateCategoryAllocation = (categoryId: string, amount: number) => {
    setState((prev) => ({
      ...prev,
      budgetCategories: prev.budgetCategories.map((c) =>
        c.id === categoryId ? { ...c, allocatedAmount: Math.max(0, amount) } : c
      ),
    }));
  };

  const addCustomBudgetCategory = (eventId: string, name: string, amount: number) => {
    const newCat: BudgetCategory = {
      id: uid("cat"),
      eventId,
      name,
      allocatedAmount: Math.max(0, amount),
      isCustom: true,
    };
    setState((prev) => ({
      ...prev,
      budgetCategories: [...prev.budgetCategories, newCat],
    }));
  };

  const deleteBudgetCategory = (categoryId: string) => {
    setState((prev) => ({
      ...prev,
      budgetCategories: prev.budgetCategories.filter((c) => c.id !== categoryId),
      expenses: prev.expenses.filter((e) => e.categoryId !== categoryId),
    }));
  };

  const addExpense = (eventId: string, categoryId: string, title: string, estimated: number, actual: number) => {
    const newExp: ExpenseItem = {
      id: uid("exp"),
      eventId,
      categoryId,
      title,
      estimatedAmount: estimated,
      actualAmount: actual,
      expenseDate: new Date().toISOString().slice(0, 10),
    };
    setState((prev) => ({
      ...prev,
      expenses: [newExp, ...prev.expenses],
    }));
  };

  const deleteExpense = (expenseId: string) => {
    setState((prev) => ({
      ...prev,
      expenses: prev.expenses.filter((e) => e.id !== expenseId),
    }));
  };

  const addTask = (eventId: string, title: string, dueDate: string, assignedTo?: string) => {
    const newTask: TaskItem = {
      id: uid("tsk"),
      eventId,
      title,
      dueDate,
      status: "PENDING",
      assignedTo,
      isSuggested: false,
    };
    setState((prev) => ({
      ...prev,
      tasks: [newTask, ...prev.tasks],
    }));
  };

  const toggleTaskStatus = (taskId: string) => {
    setState((prev) => ({
      ...prev,
      tasks: prev.tasks.map((t) =>
        t.id === taskId ? { ...t, status: t.status === "COMPLETED" ? "PENDING" : "COMPLETED" } : t
      ),
    }));
  };

  const deleteTask = (taskId: string) => {
    setState((prev) => ({
      ...prev,
      tasks: prev.tasks.filter((t) => t.id !== taskId),
    }));
  };

  const toggleShortlist = (eventId: string, vendorId: string, quotedAmount?: number) => {
    setState((prev) => {
      const exists = prev.shortlist.find((s) => s.eventId === eventId && s.vendorId === vendorId);
      if (exists) {
        return {
          ...prev,
          shortlist: prev.shortlist.filter((s) => s.id !== exists.id),
        };
      }
      return {
        ...prev,
        shortlist: [
          ...prev.shortlist,
          { id: uid("sh"), eventId, vendorId, quotedAmount },
        ],
      };
    });
  };

  const addCustomVendor = (vendorInput: Omit<Vendor, "id" | "rating" | "isCustom">): Vendor => {
    const newVendor: Vendor = {
      ...vendorInput,
      id: uid("vnd"),
      rating: 5.0,
      isCustom: true,
    };
    setState((prev) => ({
      ...prev,
      vendors: [newVendor, ...prev.vendors],
    }));
    return newVendor;
  };

  const createBooking = (
    eventId: string,
    vendor: Vendor,
    serviceTitle: string,
    agreedAmount: number,
    paymentDueDate?: string
  ) => {
    const evt = state.events.find((e) => e.id === eventId);
    const newBooking: Booking = {
      id: uid("bkg"),
      eventId,
      vendorId: vendor.id,
      vendorName: vendor.businessName,
      serviceTitle,
      agreedAmount,
      currency: evt?.currency ?? vendor.currency,
      status: "CONFIRMED",
      paymentDueDate,
    };
    setState((prev) => ({
      ...prev,
      bookings: [newBooking, ...prev.bookings],
    }));
  };

  const updateBookingStatus = (bookingId: string, status: BookingStatus) => {
    setState((prev) => ({
      ...prev,
      bookings: prev.bookings.map((b) => (b.id === bookingId ? { ...b, status } : b)),
    }));
  };

  const recordPayment = (
    eventId: string,
    bookingId: string,
    amount: number,
    paymentType: PaymentType,
    paymentMethod: string,
    referenceNote?: string
  ) => {
    const payment: PaymentRecord = {
      id: uid("pay"),
      eventId,
      bookingId,
      amount,
      paymentType,
      paymentMethod,
      paidAt: new Date().toISOString().slice(0, 10),
      referenceNote,
    };
    setState((prev) => ({
      ...prev,
      payments: [payment, ...prev.payments],
    }));
  };

  const deletePayment = (paymentId: string) => {
    setState((prev) => ({
      ...prev,
      payments: prev.payments.filter((p) => p.id !== paymentId),
    }));
  };

  const addGuest = (eventId: string, fullName: string, groupName: string, phone: string, specialNotes?: string) => {
    const guest: Guest = {
      id: uid("gst"),
      eventId,
      fullName,
      groupName,
      phone,
      invitationStatus: "NOT_SENT",
      rsvpStatus: "PENDING",
      attended: false,
      specialNotes,
    };
    setState((prev) => ({
      ...prev,
      guests: [guest, ...prev.guests],
    }));
  };

  const updateGuestRsvp = (guestId: string, rsvpStatus: RsvpStatus) => {
    setState((prev) => ({
      ...prev,
      guests: prev.guests.map((g) =>
        g.id === guestId ? { ...g, rsvpStatus, invitationStatus: "SENT" } : g
      ),
    }));
  };

  const toggleGuestAttended = (guestId: string) => {
    setState((prev) => ({
      ...prev,
      guests: prev.guests.map((g) => (g.id === guestId ? { ...g, attended: !g.attended } : g)),
    }));
  };

  const deleteGuest = (guestId: string) => {
    setState((prev) => ({
      ...prev,
      guests: prev.guests.filter((g) => g.id !== guestId),
    }));
  };

  const addSouvenir = (
    eventId: string,
    itemName: string,
    supplierName: string,
    quantity: number,
    unitCost: number
  ) => {
    const plan: SouvenirPlan = {
      id: uid("sou"),
      eventId,
      itemName,
      supplierName,
      quantity,
      unitCost,
      totalBudget: quantity * unitCost,
      orderStatus: "IDEA",
    };
    setState((prev) => ({
      ...prev,
      souvenirs: [plan, ...prev.souvenirs],
    }));
  };

  const updateSouvenirStatus = (souvenirId: string, status: SouvenirStatus) => {
    setState((prev) => ({
      ...prev,
      souvenirs: prev.souvenirs.map((s) => (s.id === souvenirId ? { ...s, orderStatus: status } : s)),
    }));
  };

  const deleteSouvenir = (souvenirId: string) => {
    setState((prev) => ({
      ...prev,
      souvenirs: prev.souvenirs.filter((s) => s.id !== souvenirId),
    }));
  };

  const addClient = (fullName: string, email: string, phone: string, notes?: string) => {
    const client: Client = {
      id: uid("cli"),
      fullName,
      email,
      phone,
      notes,
    };
    setState((prev) => ({
      ...prev,
      clients: [client, ...prev.clients],
    }));
  };

  const markNotificationRead = (id: string) => {
    setState((prev) => ({
      ...prev,
      notifications: prev.notifications.map((n) => (n.id === id ? { ...n, isRead: true } : n)),
    }));
  };

  return (
    <AppContext.Provider
      value={{
        ...state,
        isHydrated,
        activeEventId,
        setActiveEventId,
        signIn,
        register,
        signOut,
        updateProfile,
        createEvent,
        updateEventStatus,
        updateEventBudgetTotal,
        toggleAllocationMode,
        autoAllocateBudget,
        updateCategoryAllocation,
        addCustomBudgetCategory,
        deleteBudgetCategory,
        addExpense,
        deleteExpense,
        addTask,
        toggleTaskStatus,
        deleteTask,
        toggleShortlist,
        addCustomVendor,
        createBooking,
        updateBookingStatus,
        recordPayment,
        deletePayment,
        addGuest,
        updateGuestRsvp,
        toggleGuestAttended,
        deleteGuest,
        addSouvenir,
        updateSouvenirStatus,
        deleteSouvenir,
        addClient,
        markNotificationRead,
      }}
    >
      {children}
    </AppContext.Provider>
  );
}

export function useApp(): AppContextValue {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error("useApp must be used within AppProvider");
  return ctx;
}
