import {
  AppNotification,
  Booking,
  BudgetCategory,
  Client,
  EventCategorySlug,
  EventItem,
  ExpenseItem,
  Guest,
  PaymentRecord,
  ShortlistItem,
  SouvenirPlan,
  TaskItem,
  Vendor,
} from "../types/domain";

export interface CategoryTemplate {
  slug: EventCategorySlug;
  label: string;
  budgetSplits: { name: string; percentage: number }[];
  checklist: string[];
}

export const EVENT_CATEGORY_TEMPLATES: CategoryTemplate[] = [
  {
    slug: "wedding",
    label: "Wedding",
    budgetSplits: [
      { name: "Venue", percentage: 25 },
      { name: "Catering", percentage: 25 },
      { name: "Decoration", percentage: 12 },
      { name: "Photography & Videography", percentage: 10 },
      { name: "Attire", percentage: 8 },
      { name: "Entertainment", percentage: 6 },
      { name: "Transportation", percentage: 3 },
      { name: "Accommodation", percentage: 3 },
      { name: "Invitations", percentage: 2 },
      { name: "Guest Gifts & Souvenirs", percentage: 4 },
      { name: "Miscellaneous", percentage: 2 },
    ],
    checklist: [
      "Determine the wedding budget",
      "Select a wedding date",
      "Book a venue",
      "Choose a caterer & menu tasting",
      "Arrange photography & videography",
      "Select wedding attire",
      "Send invitations",
      "Confirm vendors & balances",
      "Finalize guest arrangements & souvenirs",
    ],
  },
  {
    slug: "traditional_wedding",
    label: "Traditional Wedding",
    budgetSplits: [
      { name: "Venue", percentage: 20 },
      { name: "Catering", percentage: 28 },
      { name: "Decoration", percentage: 12 },
      { name: "Attire & Aso-Ebi", percentage: 12 },
      { name: "Photography & Videography", percentage: 9 },
      { name: "Entertainment & MC", percentage: 7 },
      { name: "Guest Gifts & Souvenirs", percentage: 6 },
      { name: "Transportation", percentage: 3 },
      { name: "Miscellaneous", percentage: 3 },
    ],
    checklist: [
      "Align family ceremony dates",
      "Confirm traditional requirements list",
      "Book ceremony venue",
      "Book caterer & drinks supplier",
      "Coordinate Aso-Ebi / traditional attire",
      "Confirm MC & cultural entertainers",
      "Finalize guest souvenirs",
    ],
  },
  {
    slug: "birthday",
    label: "Birthday / Milestone",
    budgetSplits: [
      { name: "Venue", percentage: 25 },
      { name: "Catering & Cake", percentage: 32 },
      { name: "Decoration", percentage: 14 },
      { name: "Entertainment & DJ", percentage: 12 },
      { name: "Photography", percentage: 8 },
      { name: "Guest Gifts & Souvenirs", percentage: 5 },
      { name: "Miscellaneous", percentage: 4 },
    ],
    checklist: [
      "Set guest count and theme",
      "Book venue or private dining space",
      "Order custom birthday cake & catering",
      "Book DJ and photographer",
      "Send digital invites & track RSVPs",
      "Order party favors / souvenirs",
    ],
  },
  {
    slug: "engagement",
    label: "Engagement Ceremony",
    budgetSplits: [
      { name: "Venue", percentage: 22 },
      { name: "Catering", percentage: 30 },
      { name: "Decoration", percentage: 15 },
      { name: "Photography", percentage: 12 },
      { name: "Attire", percentage: 10 },
      { name: "Guest Gifts & Souvenirs", percentage: 6 },
      { name: "Miscellaneous", percentage: 5 },
    ],
    checklist: [
      "Confirm date with both families",
      "Book venue & decorator",
      "Arrange catering and refreshments",
      "Book photographer",
      "Confirm guest list & souvenirs",
    ],
  },
  {
    slug: "shower",
    label: "Bridal / Baby Shower",
    budgetSplits: [
      { name: "Venue", percentage: 22 },
      { name: "Catering & Treats", percentage: 30 },
      { name: "Decoration & Props", percentage: 20 },
      { name: "Photography", percentage: 10 },
      { name: "Games & Souvenirs", percentage: 12 },
      { name: "Miscellaneous", percentage: 6 },
    ],
    checklist: [
      "Pick theme and color palette",
      "Finalize guest list with close friends",
      "Book venue & brunch/dinner catering",
      "Plan games, favors, and welcome gifts",
      "Confirm RSVP count",
    ],
  },
  {
    slug: "burial",
    label: "Burial / Memorial",
    budgetSplits: [
      { name: "Venue & Canopy Rentals", percentage: 22 },
      { name: "Catering & Hospitality", percentage: 34 },
      { name: "Logistics & Transportation", percentage: 14 },
      { name: "Printed Programs & Invites", percentage: 8 },
      { name: "Souvenirs & Tributes", percentage: 10 },
      { name: "Accommodation", percentage: 7 },
      { name: "Miscellaneous", percentage: 5 },
    ],
    checklist: [
      "Coordinate family planning committee",
      "Confirm venue, canopies, and sound system",
      "Arrange catering for guests",
      "Print memorial programs",
      "Organize family accommodation & transport",
      "Prepare memorial souvenirs",
    ],
  },
  {
    slug: "corporate",
    label: "Corporate / Launch",
    budgetSplits: [
      { name: "Venue & AV Equipment", percentage: 32 },
      { name: "Catering", percentage: 28 },
      { name: "Branding & Decor", percentage: 15 },
      { name: "Photography & Media", percentage: 10 },
      { name: "Guest Gifts & Merch", percentage: 10 },
      { name: "Miscellaneous", percentage: 5 },
    ],
    checklist: [
      "Define event objectives & run-of-show",
      "Book venue and AV/equipment supplier",
      "Confirm catering & VIP hospitality",
      "Send guest invitations & press list",
      "Prepare branded gift bags",
    ],
  },
];

export const VENDOR_CATEGORIES = [
  "All",
  "Venues",
  "Caterers",
  "Decorators",
  "Photographers",
  "DJs & Entertainers",
  "MCs",
  "Rental Services",
  "Event Equipment",
  "Souvenir & Gift Suppliers",
] as const;

export const SEED_VENDORS: Vendor[] = [
  {
    id: "v1",
    businessName: "The Civic Marquee",
    category: "Venues",
    description: "Air-conditioned 600-guest waterfront marquee with backup power and ample parking.",
    countryCode: "NG",
    city: "Lagos",
    serviceAreas: ["Victoria Island", "Lekki", "Ikoyi"],
    phone: "+234 803 000 1122",
    priceRangeMin: 1800000,
    priceRangeMax: 3200000,
    currency: "NGN",
    rating: 4.8,
  },
  {
    id: "v2",
    businessName: "Olive & Ivory Events",
    category: "Decorators",
    description: "Contemporary floral styling, stage design, and traditional ceremony setups.",
    countryCode: "NG",
    city: "Lagos",
    serviceAreas: ["Lagos", "Ibadan", "Abeokuta"],
    phone: "+234 809 111 3344",
    priceRangeMin: 750000,
    priceRangeMax: 2200000,
    currency: "NGN",
    rating: 4.9,
  },
  {
    id: "v3",
    businessName: "Jollof & Spice Kitchen",
    category: "Caterers",
    description: "Full-service Nigerian & continental buffet, small chops, and uniformed servers.",
    countryCode: "NG",
    city: "Abuja",
    serviceAreas: ["Abuja", "Nasarawa"],
    phone: "+234 802 444 7788",
    priceRangeMin: 1200000,
    priceRangeMax: 3500000,
    currency: "NGN",
    rating: 4.7,
  },
  {
    id: "v4",
    businessName: "Kofi Lens Studios",
    category: "Photographers",
    description: "Editorial wedding and milestone photography & 4K highlight films.",
    countryCode: "GH",
    city: "Accra",
    serviceAreas: ["Accra", "Tema", "Kumasi"],
    phone: "+233 24 555 0199",
    priceRangeMin: 8500,
    priceRangeMax: 18000,
    currency: "GHS",
    rating: 4.9,
  },
  {
    id: "v5",
    businessName: "Sound Society Live",
    category: "DJs & Entertainers",
    description: "High-energy event DJs, live talking drummers, and crystal-clear PA systems.",
    countryCode: "NG",
    city: "Lagos",
    serviceAreas: ["Lagos", "Port Harcourt"],
    phone: "+234 818 222 9090",
    priceRangeMin: 350000,
    priceRangeMax: 850000,
    currency: "NGN",
    rating: 4.8,
  },
  {
    id: "v6",
    businessName: "Accra Gift & Souvenir Hub",
    category: "Souvenir & Gift Suppliers",
    description: "Custom branded tote bags, glassware, insulated flasks, and gift packaging.",
    countryCode: "GH",
    city: "Accra",
    serviceAreas: ["Accra", "Kumasi", "Takoradi"],
    phone: "+233 50 777 3210",
    priceRangeMin: 3200,
    priceRangeMax: 12000,
    currency: "GHS",
    rating: 4.6,
  },
  {
    id: "v7",
    businessName: "Crown Rentals & Canopies",
    category: "Rental Services",
    description: "Tiffany chairs, banquet tables, cooling units, and VIP lounge furniture.",
    countryCode: "NG",
    city: "Lagos",
    serviceAreas: ["Lagos", "Ogun"],
    phone: "+234 805 666 4321",
    priceRangeMin: 250000,
    priceRangeMax: 950000,
    currency: "NGN",
    rating: 4.5,
  },
];

export const SEED_CLIENTS: Client[] = [
  {
    id: "c1",
    fullName: "Chidi & Amara Okafor",
    email: "amara.okafor@example.com",
    phone: "+234 803 123 4567",
    notes: "White + Traditional weekend in Victoria Island.",
  },
  {
    id: "c2",
    fullName: "Mensah Family",
    email: "kwame.mensah@example.com",
    phone: "+233 24 888 1234",
    notes: "60th Birthday celebration in East Legon.",
  },
];

export const SEED_EVENTS: EventItem[] = [
  {
    id: "e1",
    ownerId: "u1",
    clientId: "c1",
    categorySlug: "wedding",
    categoryLabel: "Wedding",
    name: "Amara & Tunde's Wedding",
    description: "White wedding reception and evening after-party in Lagos.",
    eventDate: "2026-10-18",
    location: "Victoria Island, Lagos",
    estimatedGuests: 220,
    totalBudget: 6000000,
    currency: "NGN",
    allocationMode: "AUTO",
    status: "ACTIVE",
  },
  {
    id: "e2",
    ownerId: "u1",
    clientId: "c2",
    categorySlug: "birthday",
    categoryLabel: "Birthday / Milestone",
    name: "Dad's 60th Celebration",
    description: "Evening dinner and family tribute in Accra.",
    eventDate: "2026-12-12",
    location: "East Legon, Accra",
    estimatedGuests: 100,
    totalBudget: 45000,
    currency: "GHS",
    allocationMode: "AUTO",
    status: "PLANNING",
  },
];

export function generateBudgetCategories(
  eventId: string,
  categorySlug: EventCategorySlug,
  totalBudget: number
): BudgetCategory[] {
  const template =
    EVENT_CATEGORY_TEMPLATES.find((t) => t.slug === categorySlug) ??
    EVENT_CATEGORY_TEMPLATES[0];

  let allocatedSoFar = 0;
  return template.budgetSplits.map((split, index) => {
    const isLast = index === template.budgetSplits.length - 1;
    const amount = isLast
      ? Math.max(0, totalBudget - allocatedSoFar)
      : Math.round((totalBudget * split.percentage) / 100);
    allocatedSoFar += amount;
    return {
      id: `${eventId}_cat_${index + 1}`,
      eventId,
      name: split.name,
      allocatedAmount: amount,
      isCustom: false,
    };
  });
}

export function generateSuggestedTasks(
  eventId: string,
  categorySlug: EventCategorySlug,
  eventDate: string
): TaskItem[] {
  const template =
    EVENT_CATEGORY_TEMPLATES.find((t) => t.slug === categorySlug) ??
    EVENT_CATEGORY_TEMPLATES[0];
  const baseDate = new Date(eventDate);
  const validBase = !Number.isNaN(baseDate.getTime()) ? baseDate : new Date();

  return template.checklist.map((title, index) => {
    const daysBefore = Math.max(7, (template.checklist.length - index) * 14);
    const due = new Date(validBase.getTime() - daysBefore * 86400000);
    return {
      id: `${eventId}_task_${index + 1}`,
      eventId,
      title,
      dueDate: due.toISOString().slice(0, 10),
      status: index < 2 ? "COMPLETED" : "PENDING",
      isSuggested: true,
    };
  });
}

export const SEED_BUDGET_CATEGORIES: BudgetCategory[] = [
  ...generateBudgetCategories("e1", "wedding", 6000000),
  ...generateBudgetCategories("e2", "birthday", 45000),
];

export const SEED_EXPENSES: ExpenseItem[] = [
  {
    id: "exp1",
    eventId: "e1",
    categoryId: "e1_cat_1",
    title: "The Civic Marquee Venue Deposit",
    estimatedAmount: 1500000,
    actualAmount: 1500000,
    expenseDate: "2026-08-01",
  },
  {
    id: "exp2",
    eventId: "e1",
    categoryId: "e1_cat_3",
    title: "Olive & Ivory Floral Styling",
    estimatedAmount: 720000,
    actualAmount: 800000,
    expenseDate: "2026-08-10",
  },
];

export const SEED_TASKS: TaskItem[] = [
  ...generateSuggestedTasks("e1", "wedding", "2026-10-18"),
  ...generateSuggestedTasks("e2", "birthday", "2026-12-12"),
];

export const SEED_SHORTLIST: ShortlistItem[] = [
  {
    id: "s1",
    eventId: "e1",
    vendorId: "v1",
    quotedAmount: 2200000,
    notes: "Includes generator backup and security.",
  },
  {
    id: "s2",
    eventId: "e1",
    vendorId: "v2",
    quotedAmount: 850000,
    notes: "Includes reception stage & 22 table centerpieces.",
  },
];

export const SEED_BOOKINGS: Booking[] = [
  {
    id: "b1",
    eventId: "e1",
    vendorId: "v2",
    vendorName: "Olive & Ivory Events",
    serviceTitle: "Full Reception & Stage Decor",
    agreedAmount: 850000,
    currency: "NGN",
    status: "CONFIRMED",
    paymentDueDate: "2026-09-25",
  },
  {
    id: "b2",
    eventId: "e1",
    vendorId: "v5",
    vendorName: "Sound Society Live",
    serviceTitle: "DJ & PA Sound Package",
    agreedAmount: 450000,
    currency: "NGN",
    status: "PENDING",
    paymentDueDate: "2026-09-15",
  },
];

export const SEED_PAYMENTS: PaymentRecord[] = [
  {
    id: "p1",
    eventId: "e1",
    bookingId: "b1",
    amount: 425000,
    paymentType: "DEPOSIT",
    paymentMethod: "Bank Transfer",
    paidAt: "2026-08-10",
    referenceNote: "50% initial deposit",
  },
];

export const SEED_GUESTS: Guest[] = [
  {
    id: "g1",
    eventId: "e1",
    fullName: "Chief & Mrs. Adeyemi",
    groupName: "VIP",
    phone: "+234 803 555 0101",
    invitationStatus: "SENT",
    rsvpStatus: "ATTENDING",
    attended: false,
    specialNotes: "Reserve front-row VIP table",
  },
  {
    id: "g2",
    eventId: "e1",
    fullName: "Toluwanimi Balogun",
    groupName: "Friends",
    phone: "+234 809 555 0102",
    invitationStatus: "SENT",
    rsvpStatus: "ATTENDING",
    attended: false,
  },
  {
    id: "g3",
    eventId: "e1",
    fullName: "Dr. Esi Boateng",
    groupName: "Family",
    phone: "+233 24 555 0103",
    invitationStatus: "SENT",
    rsvpStatus: "PENDING",
    attended: false,
    specialNotes: "Requires hotel welcome basket",
  },
];

export const SEED_SOUVENIRS: SouvenirPlan[] = [
  {
    id: "sou1",
    eventId: "e1",
    itemName: "Custom Insulated Flasks & Gift Bags",
    supplierName: "Lagos Keepsakes Co.",
    quantity: 220,
    unitCost: 1100,
    totalBudget: 242000,
    orderStatus: "ORDERED",
  },
];

export const SEED_NOTIFICATIONS: AppNotification[] = [
  {
    id: "n1",
    title: "Payment deadline approaching",
    body: "Sound Society Live deposit for Amara & Tunde's Wedding is due Sep 15.",
    dateLabel: "2h ago",
    isRead: false,
  },
  {
    id: "n2",
    title: "Budget alert: Decoration",
    body: "Decoration actual expenses exceeded allocated budget by ₦80,000.",
    dateLabel: "1d ago",
    isRead: false,
  },
  {
    id: "n3",
    title: "Souvenir order updated",
    body: "220 Custom Insulated Flasks marked as ORDERED.",
    dateLabel: "3d ago",
    isRead: true,
  },
];
