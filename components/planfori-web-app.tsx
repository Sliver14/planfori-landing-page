"use client"

import React, { useEffect, useMemo, useState } from "react"
import Link from "next/link"
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  Baby,
  Bell,
  Briefcase,
  Building2,
  Cake,
  Calendar,
  Camera,
  Car,
  Check,
  CheckCircle2,
  Clock,
  Compass,
  Copy,
  CreditCard,
  Crown,
  ExternalLink,
  Eye,
  EyeOff,
  Flower2,
  Gift,
  Globe,
  GraduationCap,
  Heart,
  Home,
  Layers3,
  Lock,
  LogOut,
  Mail,
  Mic,
  Music,
  Pencil,
  Plus,
  QrCode,
  Receipt,
  RotateCcw,
  Search,
  Send,
  ShieldCheck,
  Shirt,
  SlidersHorizontal,
  Sparkles,
  Star,
  Trash2,
  User,
  Users,
  Utensils,
  Wallet,
  Wand2,
  X,
} from "lucide-react"
import { QrCodeCard } from "./qr-code-card"
import { EventCountdown } from "./event-countdown"
import { SlideToDelete } from "./slide-to-delete"
import {
  BotanicalCorner,
  IntertwinedHeartsCrest,
  WaxSealEnvelope,
} from "./wedding-stationery"
import { COUNTRIES, getCurrencyForCountry, normalizeCountryName } from "@/lib/countries"
import { uploadImageWithR2Fallback, uploadMediaWithR2Fallback } from "@/lib/storage/client-upload"
import {
  canAccessFeature,
  formatNgn,
  normalizePlanKey,
  PLANS,
  PLAN_ORDER,
  requiredPlanForFeature,
  resolvePlanEntitlements,
  type FeatureKey,
  type PlanKey,
  type PlanStatus,
} from "@/lib/plans"
import {
  type EventWebsiteConfig,
  SECTION_LABELS,
  WEBSITE_FONTS,
  WEBSITE_THEMES,
  normalizeWebsiteConfig,
} from "@/lib/website-config"

type AccountType = "ind" | "pro" | "vendor"
type CountryCode = string
type Screen = "welcome" | "signup" | "type" | "country" | "main" | "wiz" | "ws"
type MainNav = "home" | "clients" | "events" | "vendors" | "alerts" | "me"
type WsTab = "overview" | "budget" | "tasks" | "vendors" | "bookings" | "guests" | "website" | "gallery"
type Rsvp = "Pending" | "Yes" | "No"
type SouvenirState = "Idea" | "Ordered" | "Delivered"

interface RegistryItem {
  id: string
  name: string
  price: number
  note: string
  imageUrl?: string
}

interface GiftAccountDetails {
  bankName: string
  accountNumber: string
  accountName: string
  paymentNote?: string
}

interface GiftContribution {
  id: string
  itemId?: string
  itemName: string
  giverName: string
  amount: number
  message?: string
  method: string
  date: string
}

interface GalleryPhoto {
  id: string
  url: string
  uploadedBy: string
  caption?: string
  date: string
}

interface TaskItem {
  id: string
  t: string
  due: string
  done: boolean
}

interface PaymentItem {
  amt: number
  note: string
  date: string
}

interface EventVendor {
  vid: number
  name: string
  cat: string
  quote: number | null
  status: "Shortlisted" | "Booked"
  pay: PaymentItem[]
}

interface GuestItem {
  n: string
  g: string
  r: Rsvp
  email?: string
  invited?: boolean
}

interface ExpenseItem {
  cat: string
  amt: number
  note: string
}

interface EventData {
  id: number
  dbId?: string
  name: string
  cat: string
  date: string
  loc: string
  guests: number
  budget: number
  mode: "auto" | "manual"
  client: string | null
  done?: boolean
  alloc: Record<string, number>
  exp: ExpenseItem[]
  vend: EventVendor[]
  gl: GuestItem[]
  souv: { unit: number; state: SouvenirState }
  registry: RegistryItem[]
  giftAccount?: GiftAccountDetails
  giftContributions?: GiftContribution[]
  galleryPhotos?: GalleryPhoto[]
  website: EventWebsiteConfig
  tasks: TaskItem[]
}

interface ClientItem {
  n: string
  p: string
}

interface UserProfile {
  name?: string
  phone?: string
  city?: string
  brand?: string
  avatarUrl?: string
}

interface VendorWorkMedia {
  id: string
  type: "image" | "video"
  url: string
  caption?: string
  date: string
}

interface VendorSouvenirItem {
  id: string
  vendorId: string
  vendorName: string
  title: string
  description: string
  isFree: boolean
  price: number
  imageUrl?: string
}

interface VendorReview {
  id: string
  author: string
  rating: number
  comment: string
  date: string
}

interface VendorProfile {
  id: string
  name: string
  cat: string
  loc: string
  basePrice: number
  bio: string
  phone?: string
  works: VendorWorkMedia[]
  souvenirs: VendorSouvenirItem[]
  reviews: VendorReview[]
}

interface AppState {
  screen: Screen
  type: AccountType | null
  country: CountryCode
  currencyOverride?: string
  dismissedAlertIds?: string[]
  welcomeTourDone?: boolean
  email: string
  authenticated?: boolean
  authProvider?: string
  plan?: PlanKey
  planStatus?: PlanStatus
  trialEndsAt?: string | null
  profile?: UserProfile
  vendorCatalog?: VendorProfile[]
  myVendorId?: string
  events: EventData[]
  clients: ClientItem[]
  cur: number | null
  tab: WsTab
  nav: MainNav
  step: number
  nextId: number
}

const STORAGE_KEY = "planfori-web-app-v3"

function workspaceCacheKey(email?: string | null) {
  const clean = (email || "").trim().toLowerCase()
  return clean ? `${STORAGE_KEY}:${clean}` : STORAGE_KEY
}

function welcomeTourStorageKey(email?: string | null) {
  const clean = (email || "").trim().toLowerCase()
  return clean ? `planfori-welcome-tour-done:${clean}` : "planfori-welcome-tour-done"
}

function hasCompletedWelcomeTour(email?: string | null): boolean {
  try {
    return localStorage.getItem(welcomeTourStorageKey(email)) === "1"
  } catch {
    return false
  }
}

function markWelcomeTourCompleted(email?: string | null) {
  try {
    localStorage.setItem(welcomeTourStorageKey(email), "1")
  } catch {
    // Ignore storage errors
  }
}

function toEventData(raw: Record<string, unknown>): EventData {
  return {
    id: Number(raw.id) || 1,
    ...(raw.dbId ? { dbId: String(raw.dbId) } : {}),
    name: String(raw.name || "Untitled event"),
    cat: String(raw.cat || "Wedding"),
    date: String(raw.date || isoDate(new Date())),
    loc: String(raw.loc || ""),
    guests: Number(raw.guests) || 0,
    budget: Number(raw.budget) || 0,
    mode: raw.mode === "manual" ? "manual" : "auto",
    client: (raw.client as string | null) ?? null,
    done: Boolean(raw.done),
    alloc: (raw.alloc as Record<string, number>) || {},
    exp: (raw.exp as ExpenseItem[]) || [],
    vend: (raw.vend as EventVendor[]) || [],
    gl: (raw.gl as GuestItem[]) || [],
    souv: {
      unit: Number((raw.souv as { unit?: number } | undefined)?.unit) || 0,
      state: ((raw.souv as { state?: SouvenirState } | undefined)?.state as SouvenirState) || "Idea",
    },
    registry: (raw.registry as RegistryItem[]) || [],
    giftAccount: raw.giftAccount as GiftAccountDetails | undefined,
    giftContributions: raw.giftContributions as GiftContribution[] | undefined,
    galleryPhotos: raw.galleryPhotos as GalleryPhoto[] | undefined,
    website: normalizeWebsiteConfig(raw.website || {}),
    tasks: (raw.tasks as TaskItem[]) || [],
  }
}

type LucideIconComponent = React.ComponentType<{ size?: number; className?: string }>

const CAT_ICONS: Record<string, LucideIconComponent> = {
  Venue: Building2,
  "Venue & Canopy Rentals": Building2,
  "Venue / Dinner": Building2,
  Catering: Utensils,
  "Catering & Drinks": Utensils,
  "Brunch & Treats": Utensils,
  "Catering & Cake": Utensils,
  "Catering & Refreshments": Utensils,
  Decoration: Flower2,
  "Decoration & Stage": Flower2,
  "Decoration & Balloons": Flower2,
  "Decoration & Backdrop": Flower2,
  "Photo & Video": Camera,
  Attire: Shirt,
  "Aso-Ebi & Traditional Attire": Shirt,
  "Family Attire": Shirt,
  "Graduation Outfit & Gown": Shirt,
  Entertainment: Music,
  "DJ & Entertainment": Music,
  "MC & Cultural Troupe": Mic,
  "Games & Host": Mic,
  "Music, Band & MC": Music,
  Transport: Car,
  "Transport & Logistics": Car,
  Accommodation: Building2,
  Invitations: Mail,
  "Programmes & Printing": Mail,
  "Birthday Cake": Cake,
  "Bride Price / Family Gifts": Gift,
  Souvenirs: Gift,
  "Party Favors & Souvenirs": Gift,
  "Souvenirs & Tributes": Gift,
  "Souvenirs & Invites": Gift,
  Misc: Receipt,
}

const EVENT_ICONS: Record<string, LucideIconComponent> = {
  Wedding: Heart,
  "Traditional Wedding": Crown,
  Birthday: Cake,
  "Baby Shower": Baby,
  Burial: Flower2,
  Graduation: GraduationCap,
}

const EVENT_BUDGET_TEMPLATES: Record<string, { name: string; pct: number }[]> = {
  Wedding: [
    { name: "Venue", pct: 18 },
    { name: "Catering", pct: 28 },
    { name: "Decoration", pct: 12 },
    { name: "Photo & Video", pct: 9 },
    { name: "Attire", pct: 10 },
    { name: "Entertainment", pct: 7 },
    { name: "Transport", pct: 4 },
    { name: "Accommodation", pct: 3 },
    { name: "Invitations", pct: 2 },
    { name: "Souvenirs", pct: 4 },
    { name: "Misc", pct: 3 },
  ],
  "Traditional Wedding": [
    { name: "Venue", pct: 16 },
    { name: "Catering & Drinks", pct: 30 },
    { name: "Aso-Ebi & Traditional Attire", pct: 16 },
    { name: "Decoration & Stage", pct: 10 },
    { name: "MC & Cultural Troupe", pct: 8 },
    { name: "Photo & Video", pct: 8 },
    { name: "Bride Price / Family Gifts", pct: 5 },
    { name: "Souvenirs", pct: 4 },
    { name: "Misc", pct: 3 },
  ],
  Birthday: [
    { name: "Venue", pct: 20 },
    { name: "Catering & Drinks", pct: 32 },
    { name: "Birthday Cake", pct: 10 },
    { name: "Decoration & Balloons", pct: 12 },
    { name: "DJ & Entertainment", pct: 12 },
    { name: "Photo & Video", pct: 8 },
    { name: "Souvenirs", pct: 3 },
    { name: "Misc", pct: 3 },
  ],
  "Baby Shower": [
    { name: "Venue", pct: 18 },
    { name: "Brunch & Treats", pct: 30 },
    { name: "Decoration & Backdrop", pct: 18 },
    { name: "Games & Host", pct: 8 },
    { name: "Photo & Video", pct: 10 },
    { name: "Party Favors & Souvenirs", pct: 10 },
    { name: "Misc", pct: 6 },
  ],
  Burial: [
    { name: "Venue & Canopy Rentals", pct: 18 },
    { name: "Catering & Refreshments", pct: 34 },
    { name: "Programmes & Printing", pct: 8 },
    { name: "Family Attire", pct: 8 },
    { name: "Music, Band & MC", pct: 8 },
    { name: "Transport & Logistics", pct: 10 },
    { name: "Accommodation", pct: 8 },
    { name: "Souvenirs & Tributes", pct: 3 },
    { name: "Misc", pct: 3 },
  ],
  Graduation: [
    { name: "Venue / Dinner", pct: 22 },
    { name: "Catering & Cake", pct: 32 },
    { name: "Graduation Outfit & Gown", pct: 12 },
    { name: "Photo & Video", pct: 14 },
    { name: "Entertainment", pct: 10 },
    { name: "Souvenirs & Invites", pct: 6 },
    { name: "Misc", pct: 4 },
  ],
}

const EVENT_WEBSITE_THEMES: Record<
  string,
  {
    bg: string
    accent: string
    text: string
    badge: string
    defaultHeadline: string
    defaultMessage: string
    defaultDressCode: string
    schedule: [string, string][]
  }
> = {
  Wedding: {
    bg: "#161616",
    accent: "#ffadd9",
    text: "#ffffff",
    badge: "Wedding Celebration",
    defaultHeadline: "Join Us as We Say I Do",
    defaultMessage: "We are thrilled to celebrate our special day with our closest family and friends.",
    defaultDressCode: "Formal / Traditional Glam",
    schedule: [
      ["11:00 AM", "Ceremony & Vows"],
      ["2:00 PM", "Reception & Dinner"],
      ["6:00 PM", "After-Party & Toast"],
    ],
  },
  "Traditional Wedding": {
    bg: "#3b152a",
    accent: "#e9c27b",
    text: "#ffffff",
    badge: "Traditional Engagement",
    defaultHeadline: "A Celebration of Love & Heritage",
    defaultMessage: "Two families become one. Come dressed in your finest Aso-Ebi and celebrate with us.",
    defaultDressCode: "Aso-Ebi / Cultural Attire",
    schedule: [
      ["12:00 PM", "Traditional Rites & Introduction"],
      ["3:00 PM", "Banquet & Cultural Dance"],
      ["6:30 PM", "Evening Celebration"],
    ],
  },
  Birthday: {
    bg: "#161616",
    accent: "#ff9600",
    text: "#ffffff",
    badge: "Milestone Celebration",
    defaultHeadline: "Come Toast to Another Year",
    defaultMessage: "Good music, great food, and unforgettable memories—your presence is the best gift.",
    defaultDressCode: "Cocktail Chic",
    schedule: [
      ["6:00 PM", "Red Carpet & Cocktails"],
      ["7:30 PM", "Dinner & Cake Cutting"],
      ["9:00 PM", "Music & Dancing"],
    ],
  },
  "Baby Shower": {
    bg: "#1f4d46",
    accent: "#a5ed6e",
    text: "#ffffff",
    badge: "Baby Shower",
    defaultHeadline: "Welcoming Our Little Miracle",
    defaultMessage: "Join us for an afternoon of games, laughter, brunch, and blessings for our baby on the way.",
    defaultDressCode: "Pastel & White",
    schedule: [
      ["1:00 PM", "Welcome & Brunch"],
      ["2:30 PM", "Baby Shower Games"],
      ["4:00 PM", "Gift Opening & Cake"],
    ],
  },
  Burial: {
    bg: "#1e293b",
    accent: "#fdf4e8",
    text: "#ffffff",
    badge: "Celebration of Life",
    defaultHeadline: "Celebrating a Life Well Lived",
    defaultMessage: "Thank you for standing with our family as we honor and remember a cherished legacy.",
    defaultDressCode: "White & Gold / Traditional",
    schedule: [
      ["10:00 AM", "Memorial Service"],
      ["12:30 PM", "Interment"],
      ["2:00 PM", "Reception & Tributes"],
    ],
  },
  Graduation: {
    bg: "#17243A",
    accent: "#36A875",
    text: "#ffffff",
    badge: "Graduation Celebration",
    defaultHeadline: "Honoring Hard Work & New Beginnings",
    defaultMessage: "Join us to celebrate this academic milestone and toast to the exciting chapter ahead.",
    defaultDressCode: "Smart Festive",
    schedule: [
      ["10:00 AM", "Convocation Ceremony"],
      ["2:00 PM", "Family Portraits"],
      ["5:00 PM", "Celebration Dinner"],
    ],
  },
}

const TASK_TEMPLATES: Record<string, [string, number][]> = {
  Wedding: [
    ["Set the budget", 120],
    ["Book venue", 100],
    ["Hire photographer", 80],
    ["Send invitations", 45],
    ["Final dress fitting", 14],
  ],
  "Traditional Wedding": [
    ["Agree family dates", 110],
    ["Book caterer", 70],
    ["Order aso-ebi / attire", 60],
    ["Confirm MC & DJ", 30],
    ["Rehearse introductions", 7],
  ],
  Birthday: [
    ["Pick a theme", 40],
    ["Book venue", 30],
    ["Order cake", 14],
    ["Send invites", 21],
    ["Confirm DJ", 7],
  ],
  "Baby Shower": [
    ["Choose a theme", 35],
    ["Book venue", 28],
    ["Plan games", 14],
    ["Order souvenirs", 20],
    ["Send RSVPs", 21],
  ],
  Burial: [
    ["Notify family", 30],
    ["Book venue & canopy", 21],
    ["Arrange catering", 14],
    ["Print programme", 10],
    ["Arrange transport", 5],
  ],
  Graduation: [
    ["Book venue", 40],
    ["Hire photographer", 30],
    ["Order outfit", 21],
    ["Send invites", 20],
    ["Confirm attendance", 7],
  ],
}

const VENDORS: [string, string, number, number, string][] = [
  ["Venue", "Grand Palm Hall", 1500000, 4.8, "Victoria Island, Lagos"],
  ["Venue", "Garden Terrace", 900000, 4.5, "East Legon, Accra"],
  ["Catering", "Mama’s Deluxe Kitchen", 1200000, 4.7, "Ikeja, Lagos"],
  ["Catering", "Jollof & Co", 800000, 4.4, "Wuse II, Abuja"],
  ["Decoration", "Bloom Studio", 600000, 4.6, "Lekki, Lagos"],
  ["Photo & Video", "Lens & Light", 500000, 4.9, "Osu, Accra"],
  ["Attire", "Atelier Aso", 450000, 4.5, "Surulere, Lagos"],
  ["Entertainment", "DJ Afrobeat Kay", 350000, 4.3, "Lagos & Abuja"],
  ["Entertainment", "MC Sparkle", 200000, 4.6, "Lagos & Accra"],
  ["Transport", "RideRoyal", 300000, 4.2, "Victoria Island, Lagos"],
  ["Souvenirs", "GiftBox Studio", 250000, 4.4, "Accra & Lagos"],
]

function buildDefaultVendorCatalog(): VendorProfile[] {
  return []
}

function isoDate(d: Date) {
  const z = (n: number) => String(n).padStart(2, "0")
  return `${d.getFullYear()}-${z(d.getMonth() + 1)}-${z(d.getDate())}`
}

function addDays(base: Date, days: number) {
  const copy = new Date(base)
  copy.setDate(copy.getDate() + days)
  return copy
}

function daysLeft(dateStr: string) {
  const target = new Date(`${dateStr}T00:00:00`)
  const now = new Date()
  now.setHours(0, 0, 0, 0)
  return Math.ceil((target.getTime() - now.getTime()) / 864e5)
}

function formatDate(dateStr: string) {
  const d = new Date(`${dateStr}T00:00:00`)
  if (Number.isNaN(d.getTime())) return dateStr
  return d.toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" })
}

function buildEvent(
  id: number,
  input: {
    name: string
    cat: string
    date: string
    loc: string
    guests: number
    budget: number
    mode: "auto" | "manual"
    client: string | null
  }
): EventData {
  const alloc: Record<string, number> = {}
  const splits = EVENT_BUDGET_TEMPLATES[input.cat] ?? EVENT_BUDGET_TEMPLATES.Wedding
  splits.forEach((item) => {
    alloc[item.name] = input.mode === "auto" ? Math.round((input.budget * item.pct) / 100) : 0
  })
  const templates = TASK_TEMPLATES[input.cat] ?? TASK_TEMPLATES.Wedding
  const base = new Date(`${input.date}T00:00:00`)
  const tasks: TaskItem[] = templates.map(([t, offset], idx) => ({
    id: `t_${id}_${idx}`,
    t,
    due: isoDate(addDays(base, -offset)),
    done: false,
  }))
  const theme = EVENT_WEBSITE_THEMES[input.cat] ?? EVENT_WEBSITE_THEMES.Wedding
  const slug =
    input.name
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-|-$/g, "") || `event-${id}`
  return {
    id,
    name: input.name,
    cat: input.cat,
    date: input.date,
    loc: input.loc,
    guests: input.guests || 100,
    budget: input.budget,
    mode: input.mode,
    client: input.client,
    alloc,
    exp: [],
    vend: [],
    gl: [],
    souv: { unit: 0, state: "Idea" },
    registry: [],
    giftAccount: {
      bankName: "",
      accountNumber: "",
      accountName: "",
      paymentNote: "Include your name in the transfer narration",
    },
    giftContributions: [],
    galleryPhotos: [],
    website: {
      created: false,
      galleryCreated: false,
      galleryTitle: `${input.name} Digital Gallery`,
      galleryWelcome: "Snap and share your favorite photos and videos live with everyone celebrating today.",
      subdomain: slug,
      coupleNames: input.name,
      headline: theme.defaultHeadline,
      welcomeMessage: theme.defaultMessage,
      dressCode: theme.defaultDressCode,
      venueAddress: input.loc,
      heroImageUrl: "/celebration-editorial.png",
      storyTitle: input.cat === "Wedding" || input.cat === "Traditional Wedding" ? "Our Love Story" : "Our Story",
      storyText:
        "From our very first conversation to this unforgettable milestone, we cannot wait to celebrate surrounded by the people we love most.",
      storyImageUrl: "/partyhub-matching.png",
      galleryUrls: ["/celebration-editorial.png", "/partyhub-discovery.png", "/partyhub-profile.png"],
      primaryColor: theme.bg,
      accentColor: theme.accent,
      surfaceColor: "#fdf4e8",
      schedule: theme.schedule,
      showStory: true,
      showGallery: false,
      showRsvp: true,
      showRegistry: true,
    },
    tasks,
  }
}

function buildDemoState(): AppState {
  const demoEvt = buildEvent(1, {
    name: "Tola & Femi’s Wedding",
    cat: "Wedding",
    date: isoDate(addDays(new Date(), 75)),
    loc: "Lagos",
    guests: 200,
    budget: 12000000,
    mode: "auto",
    client: null,
  })
  demoEvt.website.created = true
  demoEvt.website.galleryCreated = true
  demoEvt.website.subdomain = "tola-and-femi"
  demoEvt.website.coupleNames = "Tola & Femi"
  demoEvt.tasks[0].done = true
  demoEvt.tasks[1].done = true
  demoEvt.vend.push({
    vid: 0,
    name: VENDORS[0][1],
    cat: "Venue",
    quote: 1500000,
    status: "Booked",
    pay: [{ amt: 750000, note: "50% Deposit", date: isoDate(new Date()) }],
  })
  demoEvt.gl = [
    { n: "Ada Okafor", g: "Family", r: "Yes", email: "ada@example.com", invited: true },
    { n: "Chuka Eze", g: "Friends", r: "Pending", email: "chuka@example.com", invited: true },
    { n: "Mr. Bello", g: "VIP", r: "Yes", email: "bello@example.com", invited: false },
  ]
  demoEvt.souv = { unit: 1200, state: "Ordered" }
  demoEvt.registry = [
    {
      id: "reg_1",
      name: "Breville Espresso Machine",
      price: 450000,
      note: "Kitchen",
      imageUrl: "/partyhub-discovery.png",
    },
    {
      id: "reg_2",
      name: "Honeymoon Flight Fund",
      price: 800000,
      note: "Cash Gift",
      imageUrl: "/celebration-editorial.png",
    },
    {
      id: "reg_3",
      name: "12-Piece Dinnerware Set",
      price: 185000,
      note: "Dining",
      imageUrl: "/partyhub-profile.png",
    },
  ]
  demoEvt.giftAccount = {
    bankName: "GTBank",
    accountNumber: "0123456789",
    accountName: "Tola & Femi Wedding Fund",
    paymentNote: "Include your full name in transfer narration",
  }
  demoEvt.giftContributions = [
    {
      id: "gift_1",
      itemId: "reg_1",
      itemName: "Breville Espresso Machine",
      giverName: "Ada Okafor",
      amount: 450000,
      message: "Wishing you endless happy mornings together!",
      method: "Bank Transfer",
      date: isoDate(new Date()),
    },
    {
      id: "gift_2",
      itemId: "reg_2",
      itemName: "Honeymoon Flight Fund",
      giverName: "Chuka Eze",
      amount: 150000,
      message: "Have an amazing honeymoon!",
      method: "Bank Transfer",
      date: isoDate(new Date()),
    },
  ]
  demoEvt.galleryPhotos = [
    {
      id: "gal_1",
      url: "/celebration-editorial.png",
      uploadedBy: "Tola & Femi",
      caption: "Pre-wedding shoot highlight",
      date: isoDate(new Date()),
    },
    {
      id: "gal_2",
      url: "/partyhub-discovery.png",
      uploadedBy: "Ada Okafor",
      caption: "Counting down to the big day!",
      date: isoDate(new Date()),
    },
  ]

  return {
    screen: "main",
    type: "ind",
    country: "NG",
    email: "demo@planfori.com",
    events: [demoEvt],
    clients: [{ n: "Chidi & Amara", p: "+234 803 123 4567" }],
    cur: 1,
    tab: "overview",
    nav: "home",
    step: 0,
    nextId: 2,
  }
}

const initialEmptyState: AppState = {
  screen: "welcome",
  type: null,
  country: "NG",
  email: "",
  plan: "premium",
  planStatus: "trialing",
  events: [],
  clients: [],
  cur: null,
  tab: "overview",
  nav: "home",
  step: 0,
  nextId: 1,
}

function CategoryIcon({ cat, size = 18 }: { cat: string; size?: number }) {
  const Icon = CAT_ICONS[cat] ?? Receipt
  return <Icon size={size} />
}

function EventIcon({ cat, size = 18 }: { cat: string; size?: number }) {
  const Icon = EVENT_ICONS[cat] ?? Calendar
  return <Icon size={size} />
}

function CountryBadge({ code }: { code: CountryCode }) {
  const info = getCurrencyForCountry(code)
  return (
    <span
      className={`inline-flex items-center justify-center w-9 h-6 rounded-md text-[10px] font-extrabold tracking-wider border ${
        info.badge === "NG"
          ? "bg-[#E6F6EE] text-[#006B3F] border-[#B7E4CC]"
          : info.badge === "GH"
            ? "bg-[#FFF5D6] text-[#8A5A00] border-[#F6DF96]"
            : "bg-[#fdf4e8] text-[#161616] border-[#161616]/20"
      }`}
    >
      {info.badge}
    </span>
  )
}

export default function PlanforiWebApp({
  mode = "workspace",
}: {
  mode?: "auth" | "vendor-auth" | "workspace"
}) {
  const isAuthRoute = mode === "auth" || mode === "vendor-auth"
  const isVendorAuth = mode === "vendor-auth"
  const [state, setState] = useState<AppState>(() =>
    isAuthRoute
      ? {
          ...initialEmptyState,
          screen: "signup",
          plan: isVendorAuth ? "vendor_free" : "premium",
          ...(isVendorAuth ? { type: "vendor" } : {}),
        }
      : initialEmptyState
  )
  const [hydrated, setHydrated] = useState(false)
  const [appLoading, setAppLoading] = useState(!isAuthRoute)
  const [galleryUploadProgress, setGalleryUploadProgress] = useState<number | null>(null)
  const [toastMsg, setToastMsg] = useState<string | null>(null)

  // Auth inputs
  const [authMode, setAuthMode] = useState<"signup" | "signin" | "forgot">("signup")
  const [nameInput, setNameInput] = useState("")
  const [emailInput, setEmailInput] = useState("")
  const [pwInput, setPwInput] = useState("")
  const [showPw, setShowPw] = useState(false)
  const [authErr, setAuthErr] = useState("")
  const [authBusy, setAuthBusy] = useState(false)
  const [authNotice, setAuthNotice] = useState<string | null>(null)
  const [forgotSent, setForgotSent] = useState(false)
  const [oauthProviders, setOauthProviders] = useState({ google: false, apple: false })
  const [tourStep, setTourStep] = useState(0)
  const [tourForceOpen, setTourForceOpen] = useState(false)

  // Plan & Upgrade modal
  const [upgradeModal, setUpgradeModal] = useState<null | {
    reason?: string
    highlightPlan?: PlanKey
  }>(null)
  const [upgradeBusyPlan, setUpgradeBusyPlan] = useState<PlanKey | null>(null)

  // Wizard state
  const [wizData, setWizData] = useState({
    cat: "Wedding",
    name: "",
    date: isoDate(addDays(new Date(), 90)),
    loc: "Lagos",
    guests: "150",
    budget: "5000000",
    mode: "auto" as "auto" | "manual",
    client: "",
  })
  const [wizErr, setWizErr] = useState("")

  // Modals / Sheets
  const [sheet, setSheet] = useState<
    | null
    | { type: "client" }
    | { type: "increaseBudget" }
    | { type: "changeBudget" }
    | { type: "expense"; cat: string }
    | { type: "quote"; vendIdx: number }
    | { type: "payment"; vendIdx: number }
  >(null)
  const [sheetInput1, setSheetInput1] = useState("")
  const [sheetInput2, setSheetInput2] = useState("")

  // Inline forms
  const [customCat, setCustomCat] = useState("")
  const [editingBudgetCat, setEditingBudgetCat] = useState<null | {
    originalCat: string
    name: string
    amount: string
  }>(null)
  const [customTask, setCustomTask] = useState("")
  const [customTaskDue, setCustomTaskDue] = useState(isoDate(addDays(new Date(), 14)))
  const [editingTask, setEditingTask] = useState<null | {
    idx: number
    title: string
    due: string
  }>(null)
  const [guestName, setGuestName] = useState("")
  const [guestEmail, setGuestEmail] = useState("")
  const [guestGroup, setGuestGroup] = useState("Family")
  const [regName, setRegName] = useState("")
  const [regPrice, setRegPrice] = useState("")
  const [regNote, setRegNote] = useState("")
  const [regImage, setRegImage] = useState("")
  const [hostGiftGiver, setHostGiftGiver] = useState("")
  const [hostGiftItemId, setHostGiftItemId] = useState("custom")
  const [hostGiftAmount, setHostGiftAmount] = useState("")
  const [hostGiftMethod, setHostGiftMethod] = useState("Bank Transfer")
  const [hostGiftMessage, setHostGiftMessage] = useState("")
  const [websiteEditorTab, setWebsiteEditorTab] = useState<"basics" | "look" | "content" | "sections">("basics")
  const [websiteStudioOpen, setWebsiteStudioOpen] = useState(false)
  const [websiteWizardOpen, setWebsiteWizardOpen] = useState(false)
  const [websiteWizardStep, setWebsiteWizardStep] = useState(0)
  const [websiteHeroProgress, setWebsiteHeroProgress] = useState<number | null>(null)
  const [websiteStoryProgress, setWebsiteStoryProgress] = useState<number | null>(null)
  const [galleryWizardOpen, setGalleryWizardOpen] = useState(false)
  const [galleryWizardStep, setGalleryWizardStep] = useState(0)
  const [galleryJustCreated, setGalleryJustCreated] = useState(false)
  const [guestsSubTab, setGuestsSubTab] = useState<"rsvp" | "registry" | "souvenirs">("rsvp")
  const [previewDevice, setPreviewDevice] = useState<"desktop" | "mobile">("desktop")
  const [websitePreviewMode, setWebsitePreviewMode] = useState<"live" | "mock">("live")
  const [previewRefreshKey, setPreviewRefreshKey] = useState(0)
  const previewIframeRef = React.useRef<HTMLIFrameElement | null>(null)
  const [mobileMoreOpen, setMobileMoreOpen] = useState(false)
  const [pendingDelete, setPendingDelete] = useState<
    | null
    | { kind: "task"; idx: number; label: string }
    | { kind: "event"; id: number; label: string }
    | { kind: "budget"; cat: string; label: string }
  >(null)
  const [newGalleryUrl, setNewGalleryUrl] = useState("")
  const [rsvpTestName, setRsvpTestName] = useState("")
  const [rsvpTestStatus, setRsvpTestStatus] = useState<Rsvp>("Yes")
  const [vendorSearch, setVendorSearch] = useState("")
  const [vendorFilter, setVendorFilter] = useState("All")
  const [activeVendorId, setActiveVendorId] = useState<string | null>(null)
  const [reviewRating, setReviewRating] = useState(5)
  const [reviewComment, setReviewComment] = useState("")
  const [workCaption, setWorkCaption] = useState("")
  const [souvTitle, setSouvTitle] = useState("")
  const [souvDesc, setSouvDesc] = useState("")
  const [souvIsFree, setSouvIsFree] = useState(true)
  const [souvPrice, setSouvPrice] = useState("")
  const [souvImg, setSouvImg] = useState("")

  useEffect(() => {
    const params = new URLSearchParams(window.location.search)
    const queryPlan = normalizePlanKey(params.get("plan"))
    const queryRef = params.get("ref")
    const queryNotice = params.get("auth_notice")
    const queryErr = params.get("auth_error")
    const queryAuth = params.get("auth")
    const queryMode = params.get("mode")
    const hasExplicitPlan = Boolean(params.get("plan"))

    if (queryNotice) setAuthNotice(queryNotice)
    if (queryErr) setAuthErr(queryErr)
    if (queryMode === "signin" && !queryErr) setAuthMode("signin")

    try {
      const saved = localStorage.getItem(STORAGE_KEY)
      if (saved) {
        const parsed = JSON.parse(saved) as AppState
        setState((prev) => ({
          ...prev,
          ...parsed,
          authenticated: isAuthRoute ? false : parsed.authenticated,
          ...(isVendorAuth ? { type: "vendor", plan: "vendor_free" } : {}),
          ...(!isVendorAuth && isAuthRoute
            ? { plan: hasExplicitPlan ? queryPlan : "premium" }
            : {}),
          screen: isAuthRoute
            ? parsed.screen === "type" || parsed.screen === "country"
              ? isVendorAuth && parsed.screen === "type"
                ? "signup"
                : parsed.screen
              : "signup"
            : parsed.screen === "welcome" || parsed.screen === "signup"
              ? "main"
              : parsed.screen,
        }))
      } else {
        const tz = Intl.DateTimeFormat().resolvedOptions().timeZone || ""
        const lang = (navigator.language || "").toLowerCase()
        const detectedCountry =
          tz.includes("Accra") || lang.includes("-gh") ? "Ghana" : "Nigeria"
        setState((p) => ({
          ...p,
          country: detectedCountry,
          screen: isAuthRoute ? "signup" : "main",
          plan: isVendorAuth ? "vendor_free" : queryPlan,
          ...(isVendorAuth ? { type: "vendor" } : {}),
        }))
      }
    } catch {
      // Ignore storage errors
    } finally {
      setHydrated(true)
    }

    const authPromise = fetch("/api/auth/me")
      .then((res) => (res.ok ? res.json() : null))
      .then(
        async (
          data: {
            authenticated?: boolean
            user?: {
              email: string
              name?: string | null
              avatarUrl?: string | null
              authProvider?: string
              accountType?: string
              country?: string
              plan?: PlanKey
              planStatus?: PlanStatus
              trialEndsAt?: string | null
            } | null
            providers?: { google: boolean; apple: boolean }
          } | null
        ) => {
          if (data?.providers) setOauthProviders(data.providers)
          if (data?.authenticated && data.user) {
            const u = data.user
            let restored: Partial<AppState> = {}
            try {
              const eventsRes = await fetch("/api/events")
              const eventsJson = eventsRes.ok
                ? ((await eventsRes.json()) as { events?: Record<string, unknown>[] })
                : null
              if (eventsJson?.events && eventsJson.events.length > 0) {
                const seenIds = new Set<number>()
                let fallbackId = 1
                const events = eventsJson.events.map((e) => {
                  const ev = toEventData(e)
                  if (seenIds.has(ev.id)) {
                    while (seenIds.has(fallbackId)) fallbackId += 1
                    ev.id = fallbackId
                  }
                  seenIds.add(ev.id)
                  return ev
                })
                restored = {
                  events,
                  cur: events[0]?.id ?? null,
                  nextId: Math.max(...events.map((e) => e.id), 0) + 1,
                }
              }
            } catch {
              // Fall through to local cache
            }
            if (!restored.events) {
              try {
                const cachedRaw = localStorage.getItem(workspaceCacheKey(u.email))
                if (cachedRaw) {
                  const cached = JSON.parse(cachedRaw) as Partial<AppState>
                  if (cached.events && cached.events.length > 0) {
                    restored = {
                      events: cached.events,
                      clients: cached.clients,
                      cur: cached.cur ?? cached.events[0]?.id ?? null,
                      nextId: cached.nextId,
                      profile: cached.profile,
                    }
                  }
                }
              } catch {
                // Ignore storage errors
              }
            }
            setState((prev) => {
              const switchedUser =
                prev.email && prev.email.toLowerCase() !== u.email.toLowerCase()
              return {
                ...prev,
                ...(switchedUser && !restored.events ? { events: [], clients: [], cur: null } : {}),
                ...restored,
                authenticated: true,
                email: u.email,
                authProvider: u.authProvider,
                type: (u.accountType as AccountType) || prev.type || "ind",
                country: (u.country as CountryCode) || prev.country,
                plan: (u.plan as PlanKey) || prev.plan || "premium",
                planStatus: (u.planStatus as PlanStatus) || prev.planStatus || "trialing",
                trialEndsAt: u.trialEndsAt ?? prev.trialEndsAt ?? null,
                welcomeTourDone:
                  Boolean(restored.events && restored.events.length > 0) ||
                  hasCompletedWelcomeTour(u.email) ||
                  prev.welcomeTourDone,
                profile: {
                  ...(switchedUser && !restored.profile ? {} : prev.profile ?? {}),
                  ...(restored.profile ?? {}),
                  name:
                    restored.profile?.name ||
                    (switchedUser ? undefined : prev.profile?.name) ||
                    u.name ||
                    undefined,
                  avatarUrl:
                    restored.profile?.avatarUrl ||
                    (switchedUser ? undefined : prev.profile?.avatarUrl) ||
                    u.avatarUrl ||
                    undefined,
                },
                screen:
                  prev.screen === "welcome" || prev.screen === "signup"
                    ? "main"
                    : prev.screen,
              }
            })
            if (queryAuth) {
              setToastMsg(`Signed in with ${queryAuth.toUpperCase()}`)
              setTimeout(() => setToastMsg(null), 2600)
            }
            if (hasExplicitPlan && queryRef) {
              fetch("/api/billing/verify", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ reference: queryRef, plan: queryPlan }),
              })
                .then((r) => (r.ok ? r.json() : null))
                .then((ver: { ok?: boolean; user?: { plan: PlanKey; planStatus: PlanStatus } } | null) => {
                  if (ver?.ok && ver.user) {
                    setState((prev) => ({
                      ...prev,
                      plan: ver.user!.plan,
                      planStatus: ver.user!.planStatus,
                    }))
                    setToastMsg(`Upgraded to ${PLANS[ver.user.plan].name}!`)
                    setTimeout(() => setToastMsg(null), 3000)
                  }
                })
                .catch(() => {})
            }
          } else {
            if (queryNotice || queryErr) {
              setState((prev) => ({ ...prev, screen: "signup", authenticated: false }))
            } else if (isAuthRoute) {
              setState((prev) => ({ ...prev, authenticated: false }))
            }
          }
        }
      )
      .catch(() => {})

    const vendorsPromise = fetch("/api/vendors")
      .then((res) => (res.ok ? res.json() : null))
      .then((data: { vendors?: VendorProfile[] } | null) => {
        if (data?.vendors && Array.isArray(data.vendors)) {
          setState((prev) => ({
            ...prev,
            vendorCatalog: data.vendors,
          }))
        }
      })
      .catch(() => {})

    Promise.allSettled([authPromise, vendorsPromise]).finally(() => {
      setAppLoading(false)
    })
  }, [])

  useEffect(() => {
    if (!hydrated) return
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state))
      if (state.authenticated && state.email) {
        localStorage.setItem(workspaceCacheKey(state.email), JSON.stringify(state))
      }
    } catch {
      // Ignore storage errors
    }
  }, [state, hydrated])

  const baseCountryInfo = getCurrencyForCountry(state.country)
  const CURRENCY_MAP: Record<string, { symbol: string; rate: number }> = {
    NGN: { symbol: "₦", rate: 1 },
    GHS: { symbol: "GH₵", rate: 0.012 },
    USD: { symbol: "$", rate: 0.00065 },
    GBP: { symbol: "£", rate: 0.0005 },
    EUR: { symbol: "€", rate: 0.0006 },
    CAD: { symbol: "CA$", rate: 0.0009 },
    AUD: { symbol: "A$", rate: 0.001 },
    ZAR: { symbol: "R", rate: 0.012 },
    KES: { symbol: "KSh ", rate: 0.085 },
    INR: { symbol: "₹", rate: 0.055 },
    AED: { symbol: "AED ", rate: 0.0024 },
  }
  const activeCurrencyCode = state.currencyOverride || baseCountryInfo.currency
  const countryInfo = {
    ...baseCountryInfo,
    currency: activeCurrencyCode,
    symbol: CURRENCY_MAP[activeCurrencyCode]?.symbol ?? baseCountryInfo.symbol,
    rate: CURRENCY_MAP[activeCurrencyCode]?.rate ?? baseCountryInfo.rate,
  }
  const currencySymbol = countryInfo.symbol
  const money = (n: number) => `${currencySymbol}${Math.round(n).toLocaleString()}`
  const vp = (base: number) => Math.round(base * countryInfo.rate)

  const currentEvent = useMemo(
    () => state.events.find((e) => e.id === state.cur) ?? null,
    [state.events, state.cur]
  )

  const vendorCatalog = useMemo(
    () =>
      state.vendorCatalog && state.vendorCatalog.length > 0
        ? state.vendorCatalog
        : buildDefaultVendorCatalog(),
    [state.vendorCatalog]
  )

  const myVendor = useMemo(() => {
    const id = state.myVendorId || "v_my_biz"
    return (
      vendorCatalog.find((v) => v.id === id) ?? {
        id,
        name: state.profile?.brand || state.profile?.name || "My Event Business",
        cat: "Decoration",
        loc: state.profile?.city || (state.country === "GH" ? "Accra" : "Lagos"),
        basePrice: state.country === "GH" ? 4500 : 350000,
        bio: "We create unforgettable event experiences. Browse our photos, videos, and souvenir ideas.",
        phone: state.profile?.phone || "",
        works: [],
        souvenirs: [],
        reviews: [],
      }
    )
  }, [vendorCatalog, state.myVendorId, state.profile, state.country])

  const updateMyVendor = (updater: (v: VendorProfile) => VendorProfile) => {
    let savedProfile: VendorProfile | null = null
    setState((prev) => {
      const baseList = prev.vendorCatalog ?? []
      const targetId = prev.myVendorId || "v_my_biz"
      const exists = baseList.some((v) => v.id === targetId)
      const nextList = exists
        ? baseList.map((v) => {
            if (v.id !== targetId) return v
            savedProfile = updater(v)
            return savedProfile
          })
        : [(savedProfile = updater(myVendor)), ...baseList]
      return { ...prev, myVendorId: targetId, vendorCatalog: nextList }
    })
    if (savedProfile) {
      fetch("/api/vendors", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(savedProfile),
      })
        .then((r) => (r.ok ? r.json() : null))
        .then((res: { vendorId?: string } | null) => {
          if (res?.vendorId) {
            setState((prev) => ({
              ...prev,
              myVendorId: res.vendorId,
              vendorCatalog: (prev.vendorCatalog ?? []).map((v) =>
                v.id === savedProfile?.id ? { ...v, id: res.vendorId! } : v
              ),
            }))
          }
        })
        .catch(() => {})
    }
  }

  const vendorRatingStats = (v: VendorProfile) => {
    if (!v.reviews || v.reviews.length === 0) return { avg: 5.0, count: 0 }
    const sum = v.reviews.reduce((s, r) => s + r.rating, 0)
    return { avg: Math.round((sum / v.reviews.length) * 10) / 10, count: v.reviews.length }
  }

  useEffect(() => {
    if (!hydrated || !state.authenticated || !currentEvent) return
    const timer = setTimeout(() => {
      fetch("/api/events", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ownerEmail: state.email || "demo@planfori.com",
          country: state.country,
          accountType: state.type || "ind",
          event: currentEvent,
        }),
      }).catch(() => {})
    }, 900)
    return () => clearTimeout(timer)
  }, [hydrated, currentEvent, state.authenticated, state.email, state.country, state.type])

  useEffect(() => {
    if (state.tab !== "website" || websitePreviewMode !== "live" || !currentEvent) return
    const win = previewIframeRef.current?.contentWindow
    if (!win) return
    try {
      win.postMessage({ type: "planfori-preview-update", event: currentEvent }, window.location.origin)
    } catch {
      // Ignore cross-frame timing errors
    }
  }, [currentEvent, state.tab, websitePreviewMode])

  const triggerToast = (msg: string) => {
    setToastMsg(msg)
    setTimeout(() => setToastMsg((prev) => (prev === msg ? null : prev)), 2400)
  }

  const handleSignOut = () => {
    const targetAuth = state.type === "vendor" ? "/vendor/auth" : "/auth"
    fetch("/api/auth/logout", { method: "POST" }).finally(() => {
      try {
        if (state.email) {
          localStorage.setItem(workspaceCacheKey(state.email), JSON.stringify(state))
        }
        localStorage.removeItem(STORAGE_KEY)
      } catch {
        // Ignore storage errors
      }
      window.location.href = targetAuth
    })
  }

  const readImageFile = (file: File | undefined, onLoaded: (url: string) => void) => {
    if (!file) return
    uploadImageWithR2Fallback(file, "events")
      .then((res) => onLoaded(res.url))
      .catch((err) => {
        triggerToast(err instanceof Error ? err.message : "Upload failed. Please try again.")
      })
  }

  const isVideoMedia = (url: string) =>
    url.startsWith("data:video/") || /\.(mp4|webm|mov|m4v|3gp|ogg)(\?|$)/i.test(url)

  const paidForVendor = (v: EventVendor) => v.pay.reduce((sum, p) => sum + p.amt, 0)
  const spentForEvent = (e: EventData, cat?: string) =>
    e.exp.filter((x) => !cat || x.cat === cat).reduce((a, x) => a + x.amt, 0) +
    e.vend.filter((x) => !cat || x.cat === cat).reduce((a, x) => a + paidForVendor(x), 0)
  const allocatedForEvent = (e: EventData) => Object.values(e.alloc).reduce((a, b) => a + b, 0)
  const eventPct = (e: EventData) =>
    e.tasks.length ? Math.round((100 * e.tasks.filter((t) => t.done).length) / e.tasks.length) : 0

  const updateCurrentEvent = (updater: (e: EventData) => EventData) => {
    setState((prev) => ({
      ...prev,
      events: prev.events.map((ev) => (ev.id === prev.cur ? updater(ev) : ev)),
    }))
  }

  const entitlements = useMemo(
    () =>
      resolvePlanEntitlements({
        plan: state.plan,
        planStatus: state.planStatus,
        trialEndsAt: state.trialEndsAt,
        accountType: state.type,
      }),
    [state.plan, state.planStatus, state.trialEndsAt, state.type]
  )

  const handlePlanCheckout = async (targetPlan: PlanKey) => {
    if (targetPlan === "vendor_free") return
    setUpgradeBusyPlan(targetPlan)
    try {
      const res = await fetch("/api/payments/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          type: "subscription",
          plan: targetPlan,
          email: state.email || "host@planfori.com",
          currency: state.country === "GH" ? "GHS" : "NGN",
          origin: window.location.origin,
        }),
      })
      const data = (await res.json()) as {
        configured?: boolean
        authorizationUrl?: string
        message?: string
      }
      if (data.authorizationUrl) {
        window.location.href = data.authorizationUrl
        return
      }
      if (data.configured === false) {
        setState((prev) => ({
          ...prev,
          plan: targetPlan,
          planStatus: "trialing",
          trialEndsAt:
            prev.trialEndsAt || new Date(Date.now() + 14 * 24 * 60 * 60 * 1000).toISOString(),
        }))
        setUpgradeModal(null)
        triggerToast(`Started 14-day ${PLANS[targetPlan].name} trial (Paystack demo mode)`)
        return
      }
      triggerToast(data.message || "Could not start checkout")
    } catch {
      triggerToast("Network error starting checkout")
    } finally {
      setUpgradeBusyPlan(null)
    }
  }

  const renderUpgradeGate = (feature: FeatureKey, title: string, desc: string) => {
    const reqPlan = requiredPlanForFeature(feature)
    const planDef = PLANS[reqPlan]
    return (
      <div className="pf-card max-w-xl mx-auto text-center py-10 px-6 space-y-4 bg-[#fdf4e8] pf-fade-in">
        <div className="w-12 h-12 rounded-2xl bg-[#161616] text-[#ffadd9] inline-flex items-center justify-center mx-auto">
          <Lock size={22} />
        </div>
        <div>
          <span className="pf-chip pf-chip-pink mb-2">
            {planDef.name} Feature · {formatNgn(planDef.priceNgn)}/mo
          </span>
          <h3 className="text-xl font-extrabold text-[#161616] mt-1">{title}</h3>
          <p className="text-xs sm:text-sm text-[#475467] mt-1.5 max-w-md mx-auto leading-relaxed">
            {desc}
          </p>
        </div>
        <div className="flex flex-wrap justify-center gap-2.5 pt-1">
          <button
            type="button"
            className="pf-btn pf-btn-primary pf-cta-float"
            onClick={() => setUpgradeModal({ reason: desc, highlightPlan: reqPlan })}
          >
            <Crown size={15} /> Upgrade to {planDef.name} ({formatNgn(planDef.priceNgn)}/mo)
          </button>
        </div>
      </div>
    )
  }

  const startWizard = () => {
    const maxEvents = entitlements.effectiveDefinition.maxEvents
    if (maxEvents !== null && state.events.length >= maxEvents) {
      setUpgradeModal({
        reason: `Your ${entitlements.effectiveDefinition.name} plan includes up to ${maxEvents} active event(s). Upgrade to create more events.`,
        highlightPlan: state.type === "pro" ? "planners" : "premium",
      })
      return
    }
    if (state.type === "pro" && state.clients.length === 0) {
      triggerToast("Add a client first before creating a client event")
      setState((prev) => ({ ...prev, nav: "clients" }))
      return
    }
    setWizData({
      cat: "Wedding",
      name: "",
      date: isoDate(addDays(new Date(), 90)),
      loc: state.country === "GH" ? "Accra" : "Lagos",
      guests: "150",
      budget: state.country === "GH" ? "45000" : "5000000",
      mode: "auto",
      client: state.clients[0]?.n ?? "",
    })
    setWizErr("")
    setState((prev) => ({ ...prev, screen: "wiz", step: 0 }))
  }

  const toggleTask = (idx: number) => {
    if (!currentEvent) return
    const target = currentEvent.tasks[idx]
    const becomingDone = !target.done
    updateCurrentEvent((e) => ({
      ...e,
      tasks: e.tasks.map((t, i) => (i === idx ? { ...t, done: !t.done } : t)),
    }))
    if (becomingDone) {
      const doneAfter = currentEvent.tasks.filter((t) => t.done).length + 1
      triggerToast(
        doneAfter === currentEvent.tasks.length ? "Checklist 100% complete" : "Task marked complete"
      )
    }
  }

  const toggleShortlist = (vid: number) => {
    const target = currentEvent ?? state.events[0]
    if (!target) {
      triggerToast("Create an event first to shortlist vendors")
      return
    }
    const exists = target.vend.some((v) => v.vid === vid)
    setState((prev) => ({
      ...prev,
      events: prev.events.map((e) => {
        if (e.id !== target.id) return e
        if (exists) {
          return { ...e, vend: e.vend.filter((v) => v.vid !== vid) }
        }
        return {
          ...e,
          vend: [
            ...e.vend,
            {
              vid,
              name: VENDORS[vid][1],
              cat: VENDORS[vid][0],
              quote: null,
              status: "Shortlisted",
              pay: [],
            },
          ],
        }
      }),
    }))
    if (!exists) triggerToast("Vendor added to shortlist")
  }

  if (!hydrated) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#fdf4e8] text-[#161616] font-semibold">
        Loading Planfori Workspace...
      </div>
    )
  }

  interface AppAlert {
    id: string
    icon: LucideIconComponent
    title: string
    sub: string
    tone: "red" | "orange" | "navy"
    eventId?: number
    targetTab?: WsTab
  }

  const allAlerts: AppAlert[] = []
  state.events.forEach((e) => {
    e.tasks
      .filter((t) => !t.done)
      .forEach((t) => {
        const d = daysLeft(t.due)
        if (d < 0) {
          allAlerts.push({
            id: `task_overdue_${e.id}_${t.id}`,
            icon: AlertCircle,
            title: `Overdue: ${t.t}`,
            sub: `${e.name} · Tap to open checklist`,
            tone: "red",
            eventId: e.id,
            targetTab: "tasks",
          })
        } else if (d <= 14) {
          allAlerts.push({
            id: `task_due_${e.id}_${t.id}`,
            icon: Clock,
            title: `Due in ${d}d: ${t.t}`,
            sub: `${e.name} · Tap to open checklist`,
            tone: "navy",
            eventId: e.id,
            targetTab: "tasks",
          })
        }
      })
    e.vend
      .filter((x) => x.status === "Booked" && x.quote && x.quote > paidForVendor(x))
      .forEach((x, idx) =>
        allAlerts.push({
          id: `vend_bal_${e.id}_${idx}_${x.name}`,
          icon: CreditCard,
          title: `${x.name} balance ${money((x.quote ?? 0) - paidForVendor(x))}`,
          sub: `${e.name} · Tap to record payment`,
          tone: "orange",
          eventId: e.id,
          targetTab: "bookings",
        })
      )
    const pendingRsvps = e.gl.filter((g) => g.r === "Pending").length
    if (pendingRsvps) {
      allAlerts.push({
        id: `rsvp_pending_${e.id}_${pendingRsvps}`,
        icon: Mail,
        title: `${pendingRsvps} RSVPs pending`,
        sub: `${e.name} · Tap to manage guests`,
        tone: "navy",
        eventId: e.id,
        targetTab: "guests",
      })
    }
    const giftCount = (e.giftContributions ?? []).length
    if (giftCount > 0) {
      allAlerts.push({
        id: `gifts_${e.id}_${giftCount}`,
        icon: Gift,
        title: `${giftCount} gift contribution(s) recorded`,
        sub: `${e.name} · Tap to view registry`,
        tone: "orange",
        eventId: e.id,
        targetTab: "guests",
      })
    }
  })

  if (entitlements.status === "trialing" && entitlements.trialDaysLeft <= 3) {
    allAlerts.push({
      id: `trial_expiring_${entitlements.trialDaysLeft}`,
      icon: Crown,
      title: `${entitlements.trialDaysLeft} day(s) left in your ${entitlements.definition.name} trial`,
      sub: "Upgrade anytime to keep your premium features active",
      tone: "orange",
    })
  }

  const dismissedSet = new Set(state.dismissedAlertIds ?? [])
  const alerts = allAlerts.filter((a) => !dismissedSet.has(a.id))

  return (
    <div className="pf-shell">
      {toastMsg ? (
        <div className="pf-toast" role="status">
          <CheckCircle2 size={15} className="text-[#e0559f]" />
          <span>{toastMsg}</span>
        </div>
      ) : null}

      <header className="pf-topbar">
        <div className="pf-topbar-inner">
          <div className="flex items-center gap-3">
            {isAuthRoute ? (
              <Link
                href="/"
                className="lp-logo hover:opacity-90 transition-opacity"
                style={{ fontSize: 22 }}
                title="Back to Planfori home"
              >
                PLAN<b>FORI</b>
              </Link>
            ) : (
              <button
                type="button"
                onClick={() => setState((p) => ({ ...p, screen: "main", nav: "home" }))}
                className="lp-logo hover:opacity-90 transition-opacity cursor-pointer bg-transparent border-0 p-0"
                style={{ fontSize: 22 }}
                title="Workspace Home"
              >
                PLAN<b>FORI</b>
              </button>
            )}
            <span className="text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-white/10 text-[#ffadd9]">
              {isVendorAuth ? "Vendor Auth" : isAuthRoute ? "Account" : "Workspace"}
            </span>
          </div>

          <div className="flex items-center gap-2.5">
            {state.screen !== "welcome" &&
            state.screen !== "signup" &&
            state.screen !== "type" &&
            state.screen !== "country" ? (
              <>
                <button
                  type="button"
                  onClick={() =>
                    setUpgradeModal({
                      highlightPlan:
                        entitlements.effectivePlanKey === "premium"
                          ? "concierge"
                          : entitlements.effectivePlanKey,
                    })
                  }
                  className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#ffadd9] text-[#161616] text-[11px] font-extrabold cursor-pointer hover:opacity-90 transition"
                >
                  <Crown size={12} />
                  <span>
                    {entitlements.definition.name}
                    {entitlements.status === "trialing"
                      ? ` · ${entitlements.trialDaysLeft}d trial`
                      : entitlements.isTrialExpired
                        ? " · Expired"
                        : ""}
                  </span>
                </button>
                <span className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/10 border border-white/15 text-[#fdf4e8] text-xs font-semibold">
                  {countryInfo.country} · {countryInfo.currency}
                </span>
              </>
            ) : null}
          </div>
        </div>
      </header>

      <div className="pf-stage">
        {appLoading ? (
          <div className="pf-center-card pf-fade-in max-w-sm mx-auto text-center py-14">
            <div
              className="w-12 h-12 rounded-full border-4 border-[#ffadd9] border-t-[#161616] animate-spin mx-auto mb-5"
              role="status"
              aria-label="Loading workspace"
            />
            <h2 className="text-lg font-extrabold text-[#161616]">Loading your workspace…</h2>
            <p className="text-xs text-[#475467] mt-1.5">
              Syncing your events, budgets, websites, and guest lists.
            </p>
          </div>
        ) : null}

        {!appLoading && state.screen === "welcome" ? (
          <div className="pf-center-card pf-fade-in">
            <div className="w-12 h-12 rounded-2xl bg-[#161616] text-[#ffadd9] inline-flex items-center justify-center mx-auto mb-5">
              <Calendar size={24} />
            </div>
            <h1 className="pf-disp-title text-4xl sm:text-5xl text-[#161616]">
              Every Event. <span className="pf-script-accent lowercase text-5xl" style={{ color: "#e0559f", fontStyle: "normal" }}>Planned for You</span>
            </h1>
            <p className="text-[#475467] text-sm sm:text-base max-w-md mx-auto mt-3 leading-relaxed">
              Organize event budgets, checklists, vendors, payments, and guest experiences in one structured
              workspace.
            </p>
            <div className="flex flex-wrap justify-center gap-2 my-6">
              {(["Wedding", "Birthday", "Traditional Wedding", "Graduation"] as const).map((cat) => (
                <span
                  key={cat}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#fdf4e8] border border-[#E4E7EC] text-xs font-semibold text-[#475467]"
                >
                  <EventIcon cat={cat} size={13} />
                  {cat}
                </span>
              ))}
            </div>
            <div className="flex flex-col sm:flex-row gap-3 w-full max-w-xs mx-auto">
              <button
                type="button"
                className="pf-btn pf-btn-primary pf-cta-float flex-1"
                onClick={() => setState((p) => ({ ...p, screen: "signup" }))}
              >
                Get Started <ArrowRight size={16} />
              </button>
            </div>
          </div>
        ) : null}

        {!appLoading && state.screen === "signup" ? (
          <div className="pf-center-card pf-fade-in text-left max-w-md mx-auto">
            <div className="flex items-center justify-between gap-2 mb-1">
              <h2 className="text-2xl font-extrabold text-[#161616]">
                {isVendorAuth
                  ? authMode === "signup"
                    ? "Vendor Portal Sign Up"
                    : "Vendor Sign In"
                  : authMode === "signup"
                    ? "Create your account"
                    : "Welcome back"}
              </h2>
              {isVendorAuth ? (
                <span className="pf-chip pf-chip-pink">Vendors · Free</span>
              ) : authMode === "signup" ? (
                <span className="pf-chip pf-chip-pink">
                  {PLANS[state.plan || "premium"]?.name || "Premium"} · 14d Trial
                </span>
              ) : null}
            </div>
            <p className="text-xs text-[#475467] mb-4">
              {isVendorAuth
                ? "Showcase your portfolio photos & videos, list souvenirs, and receive client ratings."
                : authMode === "signup"
                  ? "Start your 14-day free trial with Google, Apple, or email."
                  : "Sign in to access your saved events, budgets, and websites."}
            </p>

            {/* Sign Up / Sign In Switcher */}
            <div className="grid grid-cols-2 gap-1.5 p-1 rounded-xl bg-[#fdf4e8] border border-[#161616]/15 mb-4">
              {(["signup", "signin"] as const).map((m) => (
                <button
                  key={m}
                  type="button"
                  onClick={() => {
                    setAuthMode(m)
                    setAuthErr("")
                  }}
                  className={`py-2 rounded-lg text-xs font-extrabold cursor-pointer transition-all ${
                    authMode === m
                      ? "bg-[#161616] text-white"
                      : "text-[#475467] hover:text-[#161616]"
                  }`}
                >
                  {m === "signup" ? "Create Account" : "Sign In"}
                </button>
              ))}
            </div>

            {authNotice ? (
              <div className="mb-3 p-3 rounded-xl bg-[#fdf4e8] border border-[#e0559f]/40 text-xs text-[#161616] leading-relaxed">
                {authNotice}
              </div>
            ) : null}

            {/* Plan selector on Create Account */}
            {!isVendorAuth && authMode === "signup" ? (
              <div className="mb-4">
                <div className="flex items-center justify-between mb-1.5">
                  <span className="text-[11px] font-bold uppercase tracking-wider text-[#475467]">
                    Selected Plan
                  </span>
                  <span className="text-[11px] font-semibold text-[#b8357c]">
                    {formatNgn(PLANS[state.plan || "premium"]?.priceNgn ?? 37200)}/mo after 14d trial
                  </span>
                </div>
                <div className="grid grid-cols-3 gap-1.5">
                  {PLAN_ORDER.map((pk) => {
                    const active = (state.plan || "premium") === pk
                    return (
                      <button
                        key={pk}
                        type="button"
                        onClick={() => setState((p) => ({ ...p, plan: pk }))}
                        className={`py-1.5 px-2 rounded-lg text-[11px] font-extrabold border transition-all cursor-pointer ${
                          active
                            ? "bg-[#161616] text-white border-[#161616]"
                            : "bg-white text-[#475467] border-[#E4E7EC] hover:border-[#161616]/40"
                        }`}
                      >
                        {PLANS[pk].name}
                      </button>
                    )
                  })}
                </div>
              </div>
            ) : null}

            {/* Social OAuth Providers */}
            <div className="grid grid-cols-2 gap-2.5 mb-4">
              <a
                href={`/api/auth/oauth/google?plan=${encodeURIComponent(
                  isVendorAuth ? "vendor_free" : state.plan || "premium"
                )}${isVendorAuth ? "&role=vendor" : ""}`}
                onClick={() => setAppLoading(true)}
                className="flex items-center justify-center gap-2 py-2.5 px-3 rounded-xl bg-white border-2 border-[#161616] text-xs font-extrabold text-[#161616] hover:bg-[#fdf4e8] transition-colors"
              >
                <svg className="w-4 h-4 shrink-0" viewBox="0 0 24 24" aria-hidden="true">
                  <path
                    fill="#EA4335"
                    d="M12 10.2v3.9h5.5c-.24 1.25-.96 2.31-2.04 3.02l3.3 2.56c1.92-1.77 3.03-4.38 3.03-7.48 0-.72-.06-1.41-.19-2.08H12z"
                  />
                  <path
                    fill="#34A853"
                    d="M12 22c2.7 0 4.96-.9 6.62-2.42l-3.3-2.56c-.9.6-2.05.96-3.32.96-2.55 0-4.71-1.72-5.48-4.04H3.1v2.64C4.75 19.85 8.11 22 12 22z"
                  />
                  <path
                    fill="#4A90E2"
                    d="M6.52 13.94A5.99 5.99 0 0 1 6.2 12c0-.67.12-1.32.32-1.94V7.42H3.1A9.99 9.99 0 0 0 2 12c0 1.61.39 3.14 1.1 4.58l3.42-2.64z"
                  />
                  <path
                    fill="#FBBC05"
                    d="M12 6.02c1.47 0 2.79.5 3.83 1.5l2.87-2.87C16.95 3.02 14.7 2 12 2 8.11 2 4.75 4.15 3.1 7.42l3.42 2.64C7.29 7.74 9.45 6.02 12 6.02z"
                  />
                </svg>
                <span>Google</span>
              </a>

              <a
                href={`/api/auth/oauth/apple?plan=${encodeURIComponent(
                  isVendorAuth ? "vendor_free" : state.plan || "premium"
                )}${isVendorAuth ? "&role=vendor" : ""}`}
                onClick={() => setAppLoading(true)}
                className="flex items-center justify-center gap-2 py-2.5 px-3 rounded-xl border-2 border-[#161616] text-xs font-extrabold hover:opacity-90 transition-opacity"
                style={{ backgroundColor: "#161616", color: "#ffffff" }}
              >
                <svg className="w-4 h-4 shrink-0" fill="#ffffff" viewBox="0 0 24 24" aria-hidden="true">
                  <path d="M16.365 1.43c0 1.14-.493 2.27-1.177 3.08-.744.9-1.99 1.57-2.987 1.57-.12 0-.23-.02-.3-.03-.01-.06-.04-.22-.04-.39 0-1.15.572-2.27 1.206-2.98.804-.94 2.142-1.64 3.248-1.68.03.13.05.28.05.43zm4.565 15.71c-.03.07-.463 1.58-1.518 3.12-.945 1.34-1.94 2.71-3.43 2.71-1.517 0-1.9-.88-3.63-.88-1.698 0-2.302.91-3.67.91-1.377 0-2.332-1.26-3.428-2.8-1.287-1.82-2.323-4.63-2.323-7.28 0-4.28 2.797-6.55 5.552-6.55 1.448 0 2.675.95 3.6.95.865 0 2.222-1.01 3.902-1.01.613 0 2.886.06 4.374 2.19-.13.09-2.383 1.37-2.383 4.19 0 3.26 2.854 4.42 2.955 4.45z" />
                </svg>
                <span>Apple</span>
              </a>
            </div>

            <div className="flex items-center gap-3 my-3">
              <div className="h-px flex-1 bg-[#E4E7EC]" />
              <span className="text-[10px] font-bold uppercase tracking-wider text-[#98A2B3]">
                or with email
              </span>
              <div className="h-px flex-1 bg-[#E4E7EC]" />
            </div>

            {authMode === "signup" ? (
              <>
                <label className="pf-label">Full Name</label>
                <input
                  className="pf-input"
                  type="text"
                  placeholder="Ada Okafor"
                  value={nameInput}
                  onChange={(e) => setNameInput(e.target.value)}
                />
              </>
            ) : null}
            <label className="pf-label">Email Address</label>
            <input
              className="pf-input"
              type="email"
              placeholder="you@example.com"
              value={emailInput}
              onChange={(e) => setEmailInput(e.target.value)}
            />
            {authMode !== "forgot" ? (
              <>
                <div className="flex items-center justify-between">
                  <label className="pf-label mb-0">Password</label>
                  {authMode === "signin" ? (
                    <button
                      type="button"
                      onClick={() => {
                        setAuthMode("forgot")
                        setAuthErr("")
                        setForgotSent(false)
                      }}
                      className="text-[11px] font-bold text-[#b8357c] hover:underline cursor-pointer"
                    >
                      Forgot password?
                    </button>
                  ) : null}
                </div>
                <div className="relative mt-1 mb-3">
                  <input
                    className="pf-input mb-0"
                    style={{ paddingRight: "42px" }}
                    type={showPw ? "text" : "password"}
                    placeholder="At least 6 characters"
                    value={pwInput}
                    onChange={(e) => setPwInput(e.target.value)}
                  />
                  <button
                    type="button"
                    onClick={() => setShowPw((v) => !v)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-[#667085] hover:text-[#161616] cursor-pointer p-1"
                    aria-label={showPw ? "Hide password" : "Show password"}
                  >
                    {showPw ? <EyeOff size={16} /> : <Eye size={16} />}
                  </button>
                </div>
              </>
            ) : null}
            {authErr ? <p className="text-xs font-semibold text-[#D92D20] mb-2">{authErr}</p> : null}
            {authMode === "forgot" && forgotSent ? (
              <div className="p-3.5 rounded-xl bg-[#ECFDF3] border border-[#36A875] text-xs font-semibold text-[#067647] mb-3">
                If an account exists for that email, we have sent a password reset link. Check your inbox.
              </div>
            ) : null}
            <button
              type="button"
              disabled={authBusy}
              className="pf-btn pf-btn-primary w-full mt-2 disabled:opacity-60"
              onClick={async () => {
                if (!/^\S+@\S+\.\S+$/.test(emailInput.trim())) {
                  setAuthErr("Please enter a valid email address.")
                  return
                }
                if (authMode === "forgot") {
                  setAuthErr("")
                  setAuthBusy(true)
                  try {
                    const res = await fetch("/api/auth/forgot-password", {
                      method: "POST",
                      headers: { "Content-Type": "application/json" },
                      body: JSON.stringify({ email: emailInput.trim() }),
                    })
                    if (!res.ok) {
                      setAuthErr("Unable to send reset link right now. Please try again.")
                      return
                    }
                    setForgotSent(true)
                  } catch {
                    setAuthErr("Network error. Please try again.")
                  } finally {
                    setAuthBusy(false)
                  }
                  return
                }
                if (pwInput.length < 6) {
                  setAuthErr("Password needs at least 6 characters.")
                  return
                }
                setAuthErr("")
                setAuthBusy(true)
                try {
                  const endpoint =
                    authMode === "signup" ? "/api/auth/register" : "/api/auth/login"
                  const res = await fetch(endpoint, {
                    method: "POST",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify({
                      email: emailInput.trim(),
                      password: pwInput,
                      name: nameInput.trim() || undefined,
                      accountType: isVendorAuth ? "vendor" : undefined,
                      plan: isVendorAuth ? "vendor_free" : state.plan || "premium",
                      country: state.country,
                    }),
                  })
                  const data = (await res.json()) as {
                    ok?: boolean
                    error?: string
                    user?: {
                      email: string
                      name?: string | null
                      accountType?: string
                      country?: string
                      plan?: PlanKey
                      planStatus?: PlanStatus
                      trialEndsAt?: string | null
                    }
                  }
                  if (!res.ok || !data.ok || !data.user) {
                    setAuthErr(data.error || "Authentication failed.")
                    return
                  }
                  if (authMode === "signin") {
                    const switchedUser =
                      state.email && state.email.toLowerCase() !== data.user!.email.toLowerCase()
                    let cachedWorkspace: Partial<AppState> = {}
                    try {
                      const cachedRaw = localStorage.getItem(workspaceCacheKey(data.user!.email))
                      if (cachedRaw) {
                        const parsedCache = JSON.parse(cachedRaw) as Partial<AppState>
                        if (parsedCache.events && parsedCache.events.length > 0) {
                          cachedWorkspace = {
                            events: parsedCache.events,
                            clients: parsedCache.clients,
                            cur: parsedCache.cur ?? parsedCache.events[0]?.id ?? null,
                            nextId: parsedCache.nextId,
                            profile: parsedCache.profile,
                          }
                        }
                      }
                    } catch {
                      // Ignore storage errors
                    }
                    markWelcomeTourCompleted(data.user!.email)
                    const nextState: AppState = {
                      ...state,
                      ...(switchedUser ? { events: [], clients: [], cur: null } : {}),
                      ...cachedWorkspace,
                      authenticated: true,
                      authProvider: "email",
                      email: data.user!.email,
                      type: (data.user!.accountType as AccountType) || state.type || "ind",
                      country: (data.user!.country as CountryCode) || state.country,
                      plan: (data.user!.plan as PlanKey) || state.plan || "premium",
                      planStatus: (data.user!.planStatus as PlanStatus) || "trialing",
                      trialEndsAt: data.user!.trialEndsAt ?? null,
                      welcomeTourDone: true,
                      profile: {
                        ...(switchedUser ? {} : state.profile ?? {}),
                        ...(cachedWorkspace.profile ?? {}),
                        name:
                          cachedWorkspace.profile?.name ||
                          data.user!.name ||
                          (switchedUser ? undefined : state.profile?.name),
                      },
                      screen: "main",
                    }
                    try {
                      localStorage.setItem(STORAGE_KEY, JSON.stringify(nextState))
                    } catch {
                      // Ignore
                    }
                    setAppLoading(true)
                    window.location.href = "/app"
                    return
                  }
                  setState((p) => ({
                    ...p,
                    events: [],
                    clients: [],
                    cur: null,
                    authenticated: true,
                    authProvider: "email",
                    email: data.user!.email,
                    type: isVendorAuth ? "vendor" : p.type,
                    plan: isVendorAuth
                      ? "vendor_free"
                      : (data.user!.plan as PlanKey) || p.plan || "premium",
                    planStatus: isVendorAuth
                      ? "active"
                      : (data.user!.planStatus as PlanStatus) || "trialing",
                    trialEndsAt: data.user!.trialEndsAt ?? null,
                    profile: {
                      name: data.user!.name || nameInput.trim() || undefined,
                    },
                    screen: isVendorAuth ? "country" : "type",
                  }))
                  triggerToast(
                    isVendorAuth
                      ? "Vendor account created!"
                      : "Account created — welcome email sent!"
                  )
                } catch {
                  setAuthErr("Network error. Please try again.")
                } finally {
                  setAuthBusy(false)
                }
              }}
            >
              {authBusy
                ? "Please wait..."
                : authMode === "forgot"
                  ? "Send Reset Link"
                  : authMode === "signup"
                    ? isVendorAuth
                      ? "Create Free Vendor Account"
                      : "Create Account & Start Free Trial"
                    : "Sign In"}{" "}
              <ArrowRight size={16} />
            </button>
            {authMode === "forgot" ? (
              <button
                type="button"
                onClick={() => {
                  setAuthMode("signin")
                  setAuthErr("")
                }}
                className="w-full text-center text-xs font-bold text-[#475467] hover:text-[#161616] mt-2 cursor-pointer"
              >
                &larr; Back to Sign In
              </button>
            ) : null}

            <div className="mt-5 px-3.5 py-2.5 rounded-xl bg-[#fdf4e8] border border-[#161616]/15 flex items-center justify-between gap-2">
              <span className="text-xs font-semibold text-[#475467]">
                {isVendorAuth ? "Planning an event?" : "Event vendor?"}
              </span>
              <Link
                href={isVendorAuth ? "/auth" : "/vendor/auth"}
                className="text-xs font-extrabold text-[#b8357c] hover:underline"
              >
                {isVendorAuth ? "Planner Sign In" : "Vendor Portal"} &rarr;
              </Link>
            </div>
          </div>
        ) : null}

        {!appLoading && state.screen === "type" ? (
          <div className="pf-center-card pf-fade-in text-left max-w-lg mx-auto">
            <button
              type="button"
              onClick={() => setState((p) => ({ ...p, screen: "signup" }))}
              className="text-xs font-semibold text-[#475467] hover:text-[#161616] mb-5 inline-flex items-center gap-1 cursor-pointer"
            >
              <ArrowLeft size={14} /> Back
            </button>
            <h2 className="text-2xl font-extrabold text-[#161616] mb-1">How will you use Planfori?</h2>
            <p className="text-xs text-[#475467] mb-5">Choose the planner workspace tailored to your workflow.</p>
            <div className="grid sm:grid-cols-2 gap-3 mb-5">
              {(
                [
                  ["ind", User, "Individual", "Plan your own weddings, birthdays & family events"],
                  ["pro", Briefcase, "Pro Planner", "Manage multiple clients, teams & events"],
                ] as const
              ).map(([key, Icon, title, desc]) => (
                <button
                  key={key}
                  type="button"
                  onClick={() => setState((p) => ({ ...p, type: key }))}
                  className={`pf-select-card text-left ${state.type === key ? "pf-selected" : ""}`}
                >
                  <span className="pf-icon-badge pf-icon-pink mb-3">
                    <Icon size={18} />
                  </span>
                  <strong className="text-[#161616] text-sm block">{title}</strong>
                  <span className="text-xs text-[#475467] mt-1 block leading-relaxed">{desc}</span>
                </button>
              ))}
            </div>
            <button
              type="button"
              disabled={!state.type}
              className="pf-btn pf-btn-primary w-full disabled:opacity-40"
              onClick={() => setState((p) => ({ ...p, screen: "country" }))}
            >
              Continue <ArrowRight size={16} />
            </button>
          </div>
        ) : null}

        {!appLoading && state.screen === "country" ? (
          <div className="pf-center-card pf-fade-in text-left max-w-lg mx-auto">
            <button
              type="button"
              onClick={() =>
                setState((p) => ({ ...p, screen: isVendorAuth ? "signup" : "type" }))
              }
              className="text-xs font-semibold text-[#475467] hover:text-[#161616] mb-5 inline-flex items-center gap-1 cursor-pointer"
            >
              <ArrowLeft size={14} /> Back
            </button>
            <h2 className="text-2xl font-extrabold text-[#161616] mb-1">Confirm your region &amp; currency</h2>
            <p className="text-xs text-[#475467] mb-5">
              We pre-selected{" "}
              <b className="text-[#161616]">
                {countryInfo.country} ({countryInfo.currency} · {countryInfo.symbol.trim()})
              </b>{" "}
              based on your device. Choose any country below.
            </p>

            <div className="space-y-4 mb-5">
              <div>
                <label className="pf-label">Country / Region</label>
                <select
                  className="pf-input mb-0"
                  value={normalizeCountryName(state.country)}
                  onChange={(e) => setState((p) => ({ ...p, country: e.target.value }))}
                >
                  {COUNTRIES.map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
              </div>

              <div className="p-4 rounded-2xl bg-[#fdf4e8] border border-[#161616]/20 flex items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  <CountryBadge code={state.country} />
                  <div>
                    <div className="text-sm font-extrabold text-[#161616]">
                      {countryInfo.country}
                    </div>
                    <div className="text-xs text-[#475467]">
                      Workspace currency: {countryInfo.currency} ({countryInfo.symbol.trim()})
                    </div>
                  </div>
                </div>
                <span className="pf-chip pf-chip-pink">{countryInfo.currency}</span>
              </div>
            </div>

            <button
              type="button"
              className="pf-btn pf-btn-primary w-full"
              onClick={() => {
                if (state.authenticated) {
                  fetch("/api/auth/me", {
                    method: "PATCH",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify({
                      accountType: isVendorAuth ? "vendor" : state.type || "ind",
                      country: state.country,
                    }),
                  }).catch(() => {})
                }
                const nextState: AppState = {
                  ...state,
                  type: isVendorAuth ? "vendor" : state.type || "ind",
                  screen: "main",
                  nav: "home",
                }
                try {
                  localStorage.setItem(STORAGE_KEY, JSON.stringify(nextState))
                } catch {
                  // Ignore
                }
                if (isAuthRoute) {
                  window.location.href = "/app"
                  return
                }
                triggerToast("Workspace ready")
                setState(nextState)
              }}
            >
              Enter Workspace <ArrowRight size={16} />
            </button>
          </div>
        ) : null}

        {!appLoading && state.screen === "wiz" ? (
          <div className="fixed inset-0 z-50 bg-[#fdf4e8] flex flex-col overflow-y-auto pf-fade-in" role="dialog" aria-modal="true" aria-label="Create Event">
            <div className="sticky top-0 z-10 bg-[#161616] text-white px-5 py-3.5 border-b border-white/10">
              <div className="max-w-2xl mx-auto flex items-center gap-3">
                <button
                  type="button"
                  onClick={() =>
                    setState((p) =>
                      p.step > 0 ? { ...p, step: p.step - 1 } : { ...p, screen: "main" }
                    )
                  }
                  className="p-2 rounded-full bg-white/10 hover:bg-white/20 text-white cursor-pointer"
                  aria-label="Back"
                >
                  {state.step > 0 ? <ArrowLeft size={16} /> : <X size={16} />}
                </button>
                <div className="flex-1">
                  <div className="flex items-center justify-between text-xs font-bold mb-1.5">
                    <span>Create New Event</span>
                    <span className="text-[#ffadd9]">Step {state.step + 1} of 6</span>
                  </div>
                  <div className="h-1.5 rounded-full bg-white/15 overflow-hidden">
                    <div
                      className="h-full bg-[#ffadd9] transition-all duration-300"
                      style={{ width: `${((state.step + 1) / 6) * 100}%` }}
                    />
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setState((p) => ({ ...p, screen: "main" }))}
                  className="text-xs font-bold text-white/75 hover:text-white cursor-pointer px-2"
                >
                  Exit
                </button>
              </div>
            </div>

            <div className="flex-1 flex items-center justify-center p-5">
              <div className="pf-card max-w-xl w-full space-y-5 pf-fade-in">
                {state.step === 0 ? (
                  <>
                    <div>
                      <span className="pf-chip pf-chip-pink mb-2">Step 1 · Category</span>
                      <h2 className="text-2xl font-extrabold text-[#161616]">What are we celebrating?</h2>
                      <p className="text-xs text-[#475467] mt-1">Pick an event category to tailor your budget and checklist.</p>
                    </div>
                    <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                      {Object.keys(EVENT_ICONS).map((cat) => (
                        <button
                          key={cat}
                          type="button"
                          onClick={() => {
                            setWizErr("")
                            setWizData((w) => ({ ...w, cat }))
                            setState((p) => ({ ...p, step: 1 }))
                          }}
                          className={`pf-select-card text-left ${wizData.cat === cat ? "pf-selected" : ""}`}
                        >
                          <span className="pf-icon-badge pf-icon-pink mb-2.5">
                            <EventIcon cat={cat} size={18} />
                          </span>
                          <span className="text-sm font-bold text-[#161616] block">{cat}</span>
                        </button>
                      ))}
                    </div>
                  </>
                ) : null}

                {state.step === 1 ? (
                  <>
                    <div>
                      <span className="pf-chip pf-chip-pink mb-2">Step 2 · Event Name</span>
                      <h2 className="text-2xl font-extrabold text-[#161616]">Give your {wizData.cat.toLowerCase()} a name</h2>
                      <p className="text-xs text-[#475467] mt-1">You can always rename it later.</p>
                    </div>
                    <input
                      autoFocus
                      type="text"
                      className="pf-input"
                      style={{ marginBottom: 0 }}
                      placeholder="e.g. Ada’s 30th Birthday"
                      value={wizData.name}
                      onChange={(e) => setWizData((w) => ({ ...w, name: e.target.value }))}
                      onKeyDown={(e) => {
                        if (e.key === "Enter") {
                          if (!wizData.name.trim()) {
                            setWizErr("Please enter an event name.")
                            return
                          }
                          setWizErr("")
                          setState((p) => ({ ...p, step: 2 }))
                        }
                      }}
                    />
                    {wizErr ? <p className="text-xs font-semibold text-[#D92D20]">{wizErr}</p> : null}
                    <button
                      type="button"
                      className="pf-btn pf-btn-primary w-full"
                      onClick={() => {
                        if (!wizData.name.trim()) {
                          setWizErr("Please enter an event name.")
                          return
                        }
                        setWizErr("")
                        setState((p) => ({ ...p, step: 2 }))
                      }}
                    >
                      Continue <ArrowRight size={16} />
                    </button>
                  </>
                ) : null}

                {state.step === 2 ? (
                  <>
                    <div>
                      <span className="pf-chip pf-chip-pink mb-2">Step 3 · Date</span>
                      <h2 className="text-2xl font-extrabold text-[#161616]">When is {wizData.name || "the event"}?</h2>
                      <p className="text-xs text-[#475467] mt-1">We’ll build your countdown and task due dates around this date.</p>
                    </div>
                    <input
                      autoFocus
                      className="pf-input"
                      style={{ marginBottom: 0 }}
                      type="date"
                      value={wizData.date}
                      onChange={(e) => setWizData((w) => ({ ...w, date: e.target.value }))}
                    />
                    {wizErr ? <p className="text-xs font-semibold text-[#D92D20]">{wizErr}</p> : null}
                    <button
                      type="button"
                      className="pf-btn pf-btn-primary w-full"
                      onClick={() => {
                        if (!wizData.date) {
                          setWizErr("Please choose an event date.")
                          return
                        }
                        setWizErr("")
                        setState((p) => ({ ...p, step: 3 }))
                      }}
                    >
                      Continue <ArrowRight size={16} />
                    </button>
                  </>
                ) : null}

                {state.step === 3 ? (
                  <>
                    <div>
                      <span className="pf-chip pf-chip-pink mb-2">Step 4 · Guest Count</span>
                      <h2 className="text-2xl font-extrabold text-[#161616]">How many guests are you expecting?</h2>
                      <p className="text-xs text-[#475467] mt-1">Tap a quick estimate or enter an exact number.</p>
                    </div>
                    <div className="flex flex-wrap gap-2">
                      {["50", "100", "200", "350", "500"].map((preset) => (
                        <button
                          key={preset}
                          type="button"
                          onClick={() => setWizData((w) => ({ ...w, guests: preset }))}
                          className={`px-3.5 py-1.5 rounded-full text-xs font-extrabold border cursor-pointer transition ${
                            wizData.guests === preset
                              ? "bg-[#161616] text-[#ffadd9] border-[#161616]"
                              : "bg-white text-[#161616] border-[#E4E7EC] hover:border-[#161616]"
                          }`}
                        >
                          {preset} guests
                        </button>
                      ))}
                    </div>
                    <input
                      autoFocus
                      className="pf-input"
                      style={{ marginBottom: 0 }}
                      type="number"
                      min={1}
                      value={wizData.guests}
                      onChange={(e) => setWizData((w) => ({ ...w, guests: e.target.value }))}
                      onKeyDown={(e) => {
                        if (e.key === "Enter") {
                          setWizErr("")
                          setState((p) => ({ ...p, step: 4 }))
                        }
                      }}
                    />
                    <button
                      type="button"
                      className="pf-btn pf-btn-primary w-full"
                      onClick={() => {
                        setWizErr("")
                        setState((p) => ({ ...p, step: 4 }))
                      }}
                    >
                      Continue <ArrowRight size={16} />
                    </button>
                  </>
                ) : null}

                {state.step === 4 ? (
                  <>
                    <div>
                      <span className="pf-chip pf-chip-pink mb-2">Step 5 · Location</span>
                      <h2 className="text-2xl font-extrabold text-[#161616]">Where will it take place?</h2>
                      <p className="text-xs text-[#475467] mt-1">Enter a city, neighborhood, or venue name.</p>
                    </div>
                    <input
                      autoFocus
                      type="text"
                      className="pf-input"
                      style={{ marginBottom: 0 }}
                      placeholder="e.g. Victoria Island, Lagos"
                      value={wizData.loc}
                      onChange={(e) => setWizData((w) => ({ ...w, loc: e.target.value }))}
                      onKeyDown={(e) => {
                        if (e.key === "Enter") {
                          if (!wizData.loc.trim()) {
                            setWizErr("Please enter a location.")
                            return
                          }
                          setWizErr("")
                          setState((p) => ({ ...p, step: 5 }))
                        }
                      }}
                    />
                    {state.type === "pro" && state.clients.length > 0 ? (
                      <div>
                        <label className="pf-label">Client</label>
                        <select
                          className="pf-input"
                          style={{ marginBottom: 0 }}
                          value={wizData.client}
                          onChange={(e) => setWizData((w) => ({ ...w, client: e.target.value }))}
                        >
                          {state.clients.map((c) => (
                            <option key={c.n} value={c.n}>
                              {c.n}
                            </option>
                          ))}
                        </select>
                      </div>
                    ) : null}
                    {wizErr ? <p className="text-xs font-semibold text-[#D92D20]">{wizErr}</p> : null}
                    <button
                      type="button"
                      className="pf-btn pf-btn-primary w-full"
                      onClick={() => {
                        if (!wizData.loc.trim()) {
                          setWizErr("Please enter a location.")
                          return
                        }
                        setWizErr("")
                        setState((p) => ({ ...p, step: 5 }))
                      }}
                    >
                      Continue <ArrowRight size={16} />
                    </button>
                  </>
                ) : null}

                {state.step === 5 ? (
                  <>
                    <div>
                      <span className="pf-chip pf-chip-pink mb-2">Step 6 · Budget</span>
                      <h2 className="text-2xl font-extrabold text-[#161616]">Set your event budget</h2>
                      <p className="text-xs text-[#475467] mt-1">Choose auto-allocation or allocate manually.</p>
                    </div>
                    <div>
                      <label className="pf-label">Total Budget ({currencySymbol})</label>
                      <input
                        autoFocus
                        className="pf-input"
                        style={{ marginBottom: 0 }}
                        type="number"
                        value={wizData.budget}
                        onChange={(e) => setWizData((w) => ({ ...w, budget: e.target.value }))}
                      />
                    </div>
                    <div className="grid grid-cols-2 gap-3">
                      {(
                        [
                          ["auto", Wand2, "Auto-allocate", "Suggested category splits"],
                          ["manual", SlidersHorizontal, "Manual", "Allocate everything yourself"],
                        ] as const
                      ).map(([m, Icon, title, desc]) => (
                        <button
                          key={m}
                          type="button"
                          onClick={() => setWizData((w) => ({ ...w, mode: m }))}
                          className={`pf-select-card text-left ${wizData.mode === m ? "pf-selected" : ""}`}
                        >
                          <span className="pf-icon-badge pf-icon-ink mb-2">
                            <Icon size={16} />
                          </span>
                          <strong className="text-sm text-[#161616] block">{title}</strong>
                          <span className="text-[11px] text-[#475467]">{desc}</span>
                        </button>
                      ))}
                    </div>
                    {wizData.mode === "auto" && Number(wizData.budget) > 0 ? (
                      <div className="p-3.5 rounded-xl bg-[#fdf4e8] border border-[#E4E7EC] space-y-2">
                        <div className="text-xs font-bold text-[#161616]">
                          Suggested {wizData.cat} allocation (editable anytime)
                        </div>
                        {(EVENT_BUDGET_TEMPLATES[wizData.cat] ?? EVENT_BUDGET_TEMPLATES.Wedding).map((item) => (
                          <div key={item.name} className="flex justify-between items-center text-xs text-[#475467]">
                            <span className="inline-flex items-center gap-2">
                              <CategoryIcon cat={item.name} size={13} />
                              {item.name} ({item.pct}%)
                            </span>
                            <b className="text-[#161616] tabular-nums">
                              {money((Number(wizData.budget) * item.pct) / 100)}
                            </b>
                          </div>
                        ))}
                      </div>
                    ) : null}
                    {wizErr ? <p className="text-xs font-semibold text-[#D92D20]">{wizErr}</p> : null}
                    <button
                      type="button"
                      className="pf-btn pf-btn-primary pf-cta-float w-full"
                      onClick={() => {
                        const b = Number(wizData.budget)
                        if (!(b > 0)) {
                          setWizErr("Enter a budget greater than 0.")
                          return
                        }
                        const created = buildEvent(state.nextId, {
                          name: wizData.name.trim(),
                          cat: wizData.cat,
                          date: wizData.date,
                          loc: wizData.loc.trim(),
                          guests: Number(wizData.guests) || 100,
                          budget: b,
                          mode: wizData.mode,
                          client: state.type === "pro" ? wizData.client || null : null,
                        })
                        setState((prev) => ({
                          ...prev,
                          nextId: prev.nextId + 1,
                          events: [...prev.events, created],
                          cur: created.id,
                          screen: "ws",
                          tab: "overview",
                        }))
                        triggerToast("Event workspace created")
                      }}
                    >
                      Create Event Workspace
                    </button>
                  </>
                ) : null}
              </div>
            </div>
          </div>
        ) : null}

        {!appLoading && state.screen === "main" ? (
          <div className="pf-app-layout">
            <aside className="pf-sidebar">
              <div className="space-y-1">
                {(state.type === "vendor"
                  ? ([
                      ["home", "Vendor Studio", Home],
                      ["vendors", "Portfolio Works", Camera],
                      ["events", "Souvenirs & Ideas", Gift],
                      ["me", "Profile", User],
                    ] as const)
                  : ([
                      ["home", state.type === "pro" ? "Dashboard" : "Home", Home],
                      ...(state.type === "pro" ? ([["clients", "Clients", Users]] as const) : []),
                      ["events", "Events", Calendar],
                      ["vendors", "Vendors", Compass],
                      ["alerts", "Alerts", Bell],
                      ["me", "Profile", User],
                    ] as const)
                ).map(([key, label, Icon]) => (
                  <button
                    key={key}
                    type="button"
                    onClick={() => setState((p) => ({ ...p, nav: key }))}
                    className={`pf-side-link ${state.nav === key ? "pf-side-link-active" : ""}`}
                  >
                    <Icon size={17} />
                    <span>{label}</span>
                    {key === "alerts" && alerts.length > 0 ? (
                      <span className="ml-auto text-[10px] px-1.5 py-0.5 rounded-full bg-[#e0559f] text-white font-bold">
                        {alerts.length}
                      </span>
                    ) : null}
                  </button>
                ))}
              </div>
              {state.type !== "vendor" ? (
                <button type="button" onClick={startWizard} className="pf-btn pf-btn-primary pf-cta-float w-full mt-6 text-xs">
                  <Plus size={15} /> New Event
                </button>
              ) : null}
              <div className="mt-auto pt-4 border-t border-white/10">
                <button
                  type="button"
                  onClick={handleSignOut}
                  className="pf-side-link text-[#f97066] hover:bg-white/10"
                >
                  <LogOut size={17} />
                  <span>Log out</span>
                </button>
              </div>
            </aside>

            <main className="pf-main-pane pf-fade-in">
              {/* VENDOR PORTAL: STUDIO HOME */}
              {state.type === "vendor" && state.nav === "home" ? (
                <div className="space-y-5 max-w-4xl pf-fade-in">
                  <div className="pf-hero-banner">
                    <div>
                      <span className="pf-chip pf-chip-pink mb-2">Vendor Studio</span>
                      <h1 className="text-2xl font-extrabold text-white">{myVendor.name}</h1>
                      <p className="text-xs text-[#d5d2d6] mt-1">
                        {myVendor.cat} · {myVendor.loc} · Starting from {money(myVendor.basePrice)}
                      </p>
                    </div>
                    <div className="flex gap-2">
                      <button
                        type="button"
                        onClick={() => setState((p) => ({ ...p, nav: "vendors" }))}
                        className="pf-btn pf-btn-primary pf-cta-float"
                      >
                        <Camera size={15} /> Upload Works
                      </button>
                    </div>
                  </div>

                  <div className="grid grid-cols-3 gap-3">
                    <div className="pf-stat-card">
                      <div className="text-xs font-bold text-[#475467]">Portfolio Works</div>
                      <div className="text-2xl font-extrabold text-[#161616] mt-1 tabular-nums">
                        {myVendor.works.length}
                      </div>
                    </div>
                    <div className="pf-stat-card">
                      <div className="text-xs font-bold text-[#475467]">Souvenir Listings</div>
                      <div className="text-2xl font-extrabold text-[#161616] mt-1 tabular-nums">
                        {myVendor.souvenirs.length}
                      </div>
                    </div>
                    <div className="pf-stat-card">
                      <div className="text-xs font-bold text-[#e0559f]">Average Rating</div>
                      <div className="text-2xl font-extrabold text-[#161616] mt-1 tabular-nums flex items-center gap-1">
                        {vendorRatingStats(myVendor).avg} <Star size={16} className="text-[#e0559f] fill-[#e0559f]" />
                      </div>
                    </div>
                  </div>

                  <div className="pf-card space-y-3">
                    <h2 className="text-base font-extrabold text-[#161616]">Business Profile</h2>
                    <div className="grid sm:grid-cols-2 gap-3">
                      <div>
                        <label className="pf-label">Business Name</label>
                        <input
                          className="pf-input mb-0"
                          value={myVendor.name}
                          onChange={(e) => updateMyVendor((v) => ({ ...v, name: e.target.value }))}
                        />
                      </div>
                      <div>
                        <label className="pf-label">Category</label>
                        <select
                          className="pf-input mb-0"
                          value={myVendor.cat}
                          onChange={(e) => updateMyVendor((v) => ({ ...v, cat: e.target.value }))}
                        >
                          {["Venue", "Catering", "Decoration", "Photo & Video", "Attire", "Entertainment", "Transport", "Souvenirs"].map((c) => (
                            <option key={c} value={c}>{c}</option>
                          ))}
                        </select>
                      </div>
                      <div>
                        <label className="pf-label">City / Service Area</label>
                        <input
                          className="pf-input mb-0"
                          value={myVendor.loc}
                          onChange={(e) => updateMyVendor((v) => ({ ...v, loc: e.target.value }))}
                        />
                      </div>
                      <div>
                        <label className="pf-label">Starting Price ({currencySymbol})</label>
                        <input
                          type="number"
                          className="pf-input mb-0"
                          value={myVendor.basePrice || ""}
                          onChange={(e) => updateMyVendor((v) => ({ ...v, basePrice: Number(e.target.value) || 0 }))}
                        />
                      </div>
                    </div>
                    <div>
                      <label className="pf-label">About Your Services</label>
                      <textarea
                        className="pf-input mb-0"
                        value={myVendor.bio}
                        onChange={(e) => updateMyVendor((v) => ({ ...v, bio: e.target.value }))}
                      />
                    </div>
                    <button
                      type="button"
                      onClick={() => triggerToast("Vendor profile published to directory")}
                      className="pf-btn pf-btn-primary"
                    >
                      Save Business Profile
                    </button>
                  </div>
                </div>
              ) : null}

              {/* VENDOR PORTAL: PORTFOLIO WORKS (PICTURES & VIDEOS) */}
              {state.type === "vendor" && state.nav === "vendors" ? (
                <div className="space-y-5 max-w-4xl pf-fade-in">
                  <div>
                    <h1 className="text-2xl font-extrabold text-[#161616]">Portfolio Works</h1>
                    <p className="text-xs text-[#475467] mt-0.5">
                      Upload pictures and videos of your past events. Images are automatically compressed in WebP to save space without losing quality.
                    </p>
                  </div>
                  <div className="pf-card space-y-3">
                    <div className="grid sm:grid-cols-2 gap-3 items-center">
                      <input
                        className="pf-input mb-0"
                        placeholder="Work title or event caption..."
                        value={workCaption}
                        onChange={(e) => setWorkCaption(e.target.value)}
                      />
                      <label className="pf-btn pf-btn-primary pf-cta-float cursor-pointer text-center">
                        <Camera size={15} /> Upload Photo or Video
                        <input
                          type="file"
                          accept="image/*,video/mp4,video/webm,video/quicktime"
                          className="hidden"
                          onChange={async (e) => {
                            const file = e.target.files?.[0]
                            if (!file) return
                            const uploaded = await uploadMediaWithR2Fallback(file, `vendors/${myVendor.id}`)
                            updateMyVendor((v) => ({
                              ...v,
                              works: [
                                {
                                  id: `vw_${Date.now()}`,
                                  type: uploaded.mediaType,
                                  url: uploaded.url,
                                  caption: workCaption.trim() || `${myVendor.name} showcase`,
                                  date: isoDate(new Date()),
                                },
                                ...v.works,
                              ],
                            }))
                            setWorkCaption("")
                            triggerToast(
                              uploaded.mediaType === "video"
                                ? "Portfolio video added"
                                : "Compressed photo added to portfolio"
                            )
                          }}
                        />
                      </label>
                    </div>
                  </div>
                  {myVendor.works.length === 0 ? (
                    <div className="pf-card text-center py-10 text-sm text-[#475467]">
                      No portfolio works yet. Upload your best photos or videos above.
                    </div>
                  ) : (
                    <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
                      {myVendor.works.map((w) => (
                        <div key={w.id} className="pf-card p-3 space-y-2">
                          {w.type === "video" ? (
                            <video
                              src={w.url}
                              controls
                              className="w-full h-44 rounded-xl object-cover border border-[#161616] bg-black"
                            />
                          ) : (
                            <img
                              src={w.url}
                              alt={w.caption || "Work"}
                              className="w-full h-44 rounded-xl object-cover border border-[#161616]"
                            />
                          )}
                          <div className="flex items-center justify-between gap-2">
                            <div className="min-w-0">
                              <div className="text-xs font-bold text-[#161616] truncate">{w.caption}</div>
                              <div className="text-[10px] text-[#475467] uppercase">{w.type} · {w.date}</div>
                            </div>
                            <button
                              type="button"
                              aria-label="Delete work"
                              onClick={() => {
                                updateMyVendor((v) => ({
                                  ...v,
                                  works: v.works.filter((x) => x.id !== w.id),
                                }))
                                triggerToast("Work removed")
                              }}
                              className="p-1.5 text-[#475467] hover:text-[#D92D20] cursor-pointer"
                            >
                              <Trash2 size={14} />
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              ) : null}

              {/* VENDOR PORTAL: SOUVENIR SUGGESTIONS & SELLABLE SOUVENIRS */}
              {state.type === "vendor" && state.nav === "events" ? (
                <div className="space-y-5 max-w-4xl pf-fade-in">
                  <div>
                    <h1 className="text-2xl font-extrabold text-[#161616]">Souvenirs &amp; Free Suggestions</h1>
                    <p className="text-xs text-[#475467] mt-0.5">
                      Share free souvenir ideas for event hosts or list packaged souvenirs for sale.
                    </p>
                  </div>
                  <div className="pf-card space-y-3">
                    <div className="grid sm:grid-cols-2 gap-3">
                      <div>
                        <label className="pf-label">Souvenir Title</label>
                        <input
                          className="pf-input mb-0"
                          placeholder="e.g. Custom Scented Candle Pack"
                          value={souvTitle}
                          onChange={(e) => setSouvTitle(e.target.value)}
                        />
                      </div>
                      <div>
                        <label className="pf-label">Listing Type</label>
                        <select
                          className="pf-input mb-0"
                          value={souvIsFree ? "free" : "paid"}
                          onChange={(e) => setSouvIsFree(e.target.value === "free")}
                        >
                          <option value="free">Free Souvenir Suggestion / Idea</option>
                          <option value="paid">Sellable Souvenir (Per Unit Price)</option>
                        </select>
                      </div>
                      {!souvIsFree ? (
                        <div>
                          <label className="pf-label">Unit Price ({currencySymbol})</label>
                          <input
                            type="number"
                            className="pf-input mb-0"
                            placeholder="e.g. 2500"
                            value={souvPrice}
                            onChange={(e) => setSouvPrice(e.target.value)}
                          />
                        </div>
                      ) : null}
                      <div>
                        <label className="pf-label">Photo (optional)</label>
                        <div className="flex gap-2 items-center">
                          <input
                            className="pf-input mb-0 flex-1"
                            placeholder="Image URL or upload..."
                            value={souvImg}
                            onChange={(e) => setSouvImg(e.target.value)}
                          />
                          <label className="px-3.5 py-3 rounded-xl border border-[#161616] bg-[#fdf4e8] text-xs font-extrabold cursor-pointer shrink-0">
                            Upload
                            <input
                              type="file"
                              accept="image/*"
                              className="hidden"
                              onChange={(e) => readImageFile(e.target.files?.[0], setSouvImg)}
                            />
                          </label>
                        </div>
                      </div>
                    </div>
                    <div>
                      <label className="pf-label">Description</label>
                      <textarea
                        className="pf-input mb-0"
                        placeholder="Describe materials, packaging, or why guests will love it..."
                        value={souvDesc}
                        onChange={(e) => setSouvDesc(e.target.value)}
                      />
                    </div>
                    <button
                      type="button"
                      className="pf-btn pf-btn-primary"
                      onClick={() => {
                        if (!souvTitle.trim()) return
                        updateMyVendor((v) => ({
                          ...v,
                          souvenirs: [
                            {
                              id: `vs_${Date.now()}`,
                              vendorId: v.id,
                              vendorName: v.name,
                              title: souvTitle.trim(),
                              description: souvDesc.trim() || "Curated event favor",
                              isFree: souvIsFree,
                              price: souvIsFree ? 0 : Math.max(0, Number(souvPrice) || 0),
                              imageUrl: souvImg.trim() || "/partyhub-profile.png",
                            },
                            ...v.souvenirs,
                          ],
                        }))
                        setSouvTitle("")
                        setSouvDesc("")
                        setSouvPrice("")
                        setSouvImg("")
                        triggerToast("Souvenir published for hosts")
                      }}
                    >
                      Publish Souvenir
                    </button>
                  </div>

                  <div className="grid sm:grid-cols-2 gap-4">
                    {myVendor.souvenirs.map((s) => (
                      <div key={s.id} className="pf-card flex items-start justify-between gap-3">
                        <div className="flex items-start gap-3 min-w-0">
                          <img
                            src={s.imageUrl || "/partyhub-profile.png"}
                            alt={s.title}
                            className="w-14 h-14 rounded-xl object-cover border border-[#161616] shrink-0"
                          />
                          <div className="min-w-0">
                            <div className="font-bold text-sm text-[#161616] truncate">{s.title}</div>
                            <div className="text-xs text-[#475467] mt-0.5">{s.description}</div>
                            <span className={`mt-1.5 inline-block ${s.isFree ? "pf-chip pf-chip-pink" : "pf-chip pf-chip-ink"}`}>
                              {s.isFree ? "Free Suggestion" : `${money(s.price)} / pc`}
                            </span>
                          </div>
                        </div>
                        <button
                          type="button"
                          aria-label="Remove souvenir"
                          onClick={() => {
                            updateMyVendor((v) => ({
                              ...v,
                              souvenirs: v.souvenirs.filter((x) => x.id !== s.id),
                            }))
                            triggerToast("Souvenir removed")
                          }}
                          className="p-1.5 text-[#475467] hover:text-[#D92D20] cursor-pointer"
                        >
                          <Trash2 size={14} />
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              ) : null}

              {state.type !== "vendor" && state.nav === "home" ? (
                <div className="space-y-6">
                  <div className="pf-hero-banner">
                    <div>
                      <span className="text-[11px] uppercase tracking-wider font-bold text-[#e0559f]">
                        {state.type === "pro" ? "Professional Planner Workspace" : "Personal Event Hub"}
                      </span>
                      <h1 className="text-2xl sm:text-3xl font-extrabold text-white mt-1 tracking-tight">
                        Welcome{state.profile?.name ? `, ${state.profile.name}` : state.email ? `, ${state.email.split("@")[0]}` : ""}
                      </h1>
                      <p className="text-xs sm:text-sm text-[#CBD5E1] mt-1">
                        {state.events.length
                          ? "Track your active events, budgets, vendor bookings, and upcoming deadlines."
                          : "Your workspace is clean and ready. Follow the quick walkthrough below to plan your first event."}
                      </p>
                    </div>
                    <button type="button" onClick={startWizard} className="pf-btn pf-btn-primary pf-cta-float shrink-0">
                      <Plus size={16} /> New Event
                    </button>
                  </div>

                  {state.events.length === 0 ? (
                    <div className="pf-card bg-[#fdf4e8] flex flex-wrap items-center justify-between gap-4 pf-fade-in">
                      <div>
                        <span className="pf-chip pf-chip-pink mb-1">Clean Workspace</span>
                        <h2 className="text-lg font-extrabold text-[#161616]">
                          Ready to plan your first event?
                        </h2>
                        <p className="text-xs text-[#475467] mt-0.5">
                          Create an event to generate a tailored budget, checklist, website, and QR gallery.
                        </p>
                      </div>
                      <div className="flex flex-wrap gap-2">
                        <button
                          type="button"
                          onClick={() => {
                            setTourStep(0)
                            setTourForceOpen(true)
                          }}
                          className="pf-btn pf-btn-outline"
                        >
                          Guided Tour
                        </button>
                        <button
                          type="button"
                          onClick={startWizard}
                          className="pf-btn pf-btn-primary"
                        >
                          <Plus size={15} /> Create Your First Event
                        </button>
                      </div>
                    </div>
                  ) : null}

                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                    {state.type === "pro" ? (
                      <>
                        <div className="pf-stat-card">
                          <div className="flex items-center justify-between">
                            <span className="text-xs font-semibold text-[#475467]">Clients</span>
                            <span className="pf-icon-badge pf-icon-ink"><Users size={15} /></span>
                          </div>
                          <strong className="text-2xl font-extrabold text-[#161616] block mt-2 tabular-nums">
                            {state.clients.length}
                          </strong>
                        </div>
                        <div className="pf-stat-card">
                          <div className="flex items-center justify-between">
                            <span className="text-xs font-semibold text-[#475467]">Active Events</span>
                            <span className="pf-icon-badge pf-icon-pink"><Calendar size={15} /></span>
                          </div>
                          <strong className="text-2xl font-extrabold text-[#161616] block mt-2 tabular-nums">
                            {state.events.length}
                          </strong>
                        </div>
                        <div className="pf-stat-card">
                          <div className="flex items-center justify-between">
                            <span className="text-xs font-semibold text-[#475467]">Open Tasks</span>
                            <span className="pf-icon-badge pf-icon-cream"><CheckCircle2 size={15} /></span>
                          </div>
                          <strong className="text-2xl font-extrabold text-[#161616] block mt-2 tabular-nums">
                            {state.events.reduce((a, e) => a + e.tasks.filter((t) => !t.done).length, 0)}
                          </strong>
                        </div>
                        <div className="pf-stat-card">
                          <div className="flex items-center justify-between">
                            <span className="text-xs font-semibold text-[#475467]">Payments Due</span>
                            <span className="pf-icon-badge pf-icon-pink"><CreditCard size={15} /></span>
                          </div>
                          <strong className="text-2xl font-extrabold text-[#e0559f] block mt-2 tabular-nums">
                            {state.events.reduce(
                              (a, e) =>
                                a + e.vend.filter((x) => x.status === "Booked" && (x.quote ?? 0) > paidForVendor(x)).length,
                              0
                            )}
                          </strong>
                        </div>
                      </>
                    ) : (
                      <>
                        <div className="pf-stat-card">
                          <div className="flex items-center justify-between">
                            <span className="text-xs font-semibold text-[#475467]">Total Events</span>
                            <span className="pf-icon-badge pf-icon-pink"><Calendar size={15} /></span>
                          </div>
                          <strong className="text-2xl font-extrabold text-[#161616] block mt-2 tabular-nums">
                            {state.events.length}
                          </strong>
                        </div>
                        <div className="pf-stat-card">
                          <div className="flex items-center justify-between">
                            <span className="text-xs font-semibold text-[#475467]">Upcoming</span>
                            <span className="pf-icon-badge pf-icon-cream"><Clock size={15} /></span>
                          </div>
                          <strong className="text-2xl font-extrabold text-[#e0559f] block mt-2 tabular-nums">
                            {state.events.filter((e) => daysLeft(e.date) >= 0).length}
                          </strong>
                        </div>
                      </>
                    )}
                  </div>

                  {state.events.length > 0 ? (
                    <div>
                      <div className="flex items-center justify-between gap-2 mb-3">
                        <h2 className="text-base font-bold text-[#161616]">Your Events</h2>
                        <span className="text-[11px] font-semibold text-[#667085]">Slide card left to delete</span>
                      </div>
                      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
                        {state.events.map((e) => (
                          <SlideToDelete
                            key={e.id}
                            onRequestDelete={() =>
                              setPendingDelete({ kind: "event", id: e.id, label: e.name })
                            }
                          >
                            <button
                              type="button"
                              onClick={() => setState((p) => ({ ...p, cur: e.id, screen: "ws", tab: "overview" }))}
                              className="pf-card w-full text-left hover:border-[#CBD5E1] transition cursor-pointer flex flex-col justify-between"
                            >
                              <div className="flex justify-between items-start gap-3">
                                <div className="flex items-center gap-3">
                                  <span className="w-10 h-10 rounded-xl bg-[#fdf4e8] border border-[#161616] flex items-center justify-center text-[#e0559f] shrink-0">
                                    <EventIcon cat={e.cat} size={18} />
                                  </span>
                                  <div>
                                    <div className="font-bold text-[#161616] text-sm">{e.name}</div>
                                    <div className="text-xs text-[#475467] mt-0.5">
                                      {formatDate(e.date)} · {e.loc}
                                      {e.client ? ` · ${e.client}` : ""}
                                    </div>
                                  </div>
                                </div>
                                <span className="pf-chip pf-chip-pink shrink-0">
                                  {daysLeft(e.date) < 0 ? "Done" : `${daysLeft(e.date)}d`}
                                </span>
                              </div>
                              <div className="mt-4">
                                <div className="pf-bar">
                                  <div className="pf-bar-fill" style={{ width: `${eventPct(e)}%` }} />
                                </div>
                                <div className="flex justify-between items-center text-xs text-[#475467] mt-2">
                                  <span className="font-medium tabular-nums">{eventPct(e)}% complete</span>
                                  <span className="text-[#161616] font-semibold inline-flex items-center gap-1">
                                    Open <ArrowRight size={12} />
                                  </span>
                                </div>
                              </div>
                            </button>
                          </SlideToDelete>
                        ))}
                      </div>
                    </div>
                  ) : null}
                </div>
              ) : null}

              {state.type !== "vendor" && state.nav === "events" ? (
                <div>
                  <div className="flex justify-between items-center mb-5">
                    <h1 className="text-2xl font-extrabold text-[#161616]">My Events</h1>
                    <button type="button" onClick={startWizard} className="pf-btn pf-btn-primary">
                      <Plus size={16} /> New Event
                    </button>
                  </div>
                  {state.events.length === 0 ? (
                    <div className="pf-card text-center py-12 text-[#475467]">
                      No events yet. Create your first event to get started.
                    </div>
                  ) : (
                    <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
                      {state.events.map((e) => (
                        <SlideToDelete
                          key={e.id}
                          onRequestDelete={() =>
                            setPendingDelete({ kind: "event", id: e.id, label: e.name })
                          }
                        >
                          <button
                            type="button"
                            onClick={() => setState((p) => ({ ...p, cur: e.id, screen: "ws", tab: "overview" }))}
                            className="pf-card w-full text-left hover:border-[#CBD5E1] transition cursor-pointer"
                          >
                            <div className="flex justify-between items-center gap-2">
                              <span className="inline-flex items-center gap-2 font-bold text-[#161616] text-sm">
                                <EventIcon cat={e.cat} size={16} />
                                {e.name}
                              </span>
                              <span className="pf-chip pf-chip-pink">{eventPct(e)}%</span>
                            </div>
                            <div className="text-xs text-[#475467] mt-2 tabular-nums">
                              {formatDate(e.date)} · {e.loc} · {money(e.budget)}
                            </div>
                          </button>
                        </SlideToDelete>
                      ))}
                    </div>
                  )}
                </div>
              ) : null}

              {state.nav === "clients" ? (
                <div>
                  <div className="flex justify-between items-center mb-5">
                    <h1 className="text-2xl font-extrabold text-[#161616]">Clients</h1>
                    <button
                      type="button"
                      className="pf-btn pf-btn-primary"
                      onClick={() => {
                        setSheetInput1("")
                        setSheetInput2("")
                        setSheet({ type: "client" })
                      }}
                    >
                      <Plus size={16} /> Add Client
                    </button>
                  </div>
                  <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
                    {state.clients.map((c) => (
                      <div key={c.n} className="pf-card flex items-start gap-3">
                        <span className="pf-icon-badge pf-icon-ink">
                          <User size={16} />
                        </span>
                        <div>
                          <div className="font-bold text-[#161616] text-sm">{c.n}</div>
                          <div className="text-xs text-[#475467] mt-1">
                            {c.p || "No phone"} · {state.events.filter((e) => e.client === c.n).length} event(s)
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              ) : null}

              {state.type !== "vendor" && state.nav === "vendors" ? (
                <div>
                  <h1 className="text-2xl font-extrabold text-[#161616] mb-1">Vendor Directory</h1>
                  <p className="text-xs text-[#475467] mb-4">
                    Shortlisting for: <b>{(currentEvent ?? state.events[0])?.name || "Create an event first"}</b>
                  </p>
                  <div className="relative mb-3 max-w-md">
                    <Search
                      size={16}
                      className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-[#667085]"
                    />
                    <input
                      className="pf-input mb-0"
                      style={{ paddingLeft: "38px" }}
                      placeholder="Search vendors by name or city..."
                      value={vendorSearch}
                      onChange={(e) => setVendorSearch(e.target.value)}
                    />
                  </div>
                  <div className="flex gap-2 overflow-x-auto pb-2 mb-4">
                    {["All", ...Array.from(new Set(vendorCatalog.map((v) => v.cat)))].map((cat) => (
                      <button
                        key={cat}
                        type="button"
                        onClick={() => setVendorFilter(cat)}
                        className={`pf-pill-btn ${vendorFilter === cat ? "pf-pill-btn-active" : ""}`}
                      >
                        {cat}
                      </button>
                    ))}
                  </div>
                  {vendorCatalog.length === 0 ? (
                    <div className="pf-card text-center py-12 space-y-2 mb-4">
                      <Compass size={26} className="mx-auto text-[#e0559f]" />
                      <div className="text-base font-extrabold text-[#161616]">
                        No vendors listed yet
                      </div>
                      <p className="text-xs text-[#475467] max-w-md mx-auto">
                        Verified event vendors who register through the Vendor Portal will appear here with their photos, videos, and souvenir packages.
                      </p>
                    </div>
                  ) : null}
                  <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
                    {vendorCatalog
                      .map((v, idx) => ({ v, idx }))
                      .filter(
                        ({ v }) =>
                          (vendorFilter === "All" || v.cat === vendorFilter) &&
                          (v.name.toLowerCase().includes(vendorSearch.toLowerCase()) ||
                            v.loc.toLowerCase().includes(vendorSearch.toLowerCase()))
                      )
                      .map(({ v, idx }) => {
                        const target = currentEvent ?? state.events[0]
                        const listed = target ? target.vend.some((ev) => ev.vid === idx) : false
                        const stats = vendorRatingStats(v)
                        return (
                          <div key={v.id} className="pf-card flex flex-col justify-between gap-3">
                            <div className="flex items-start gap-3">
                              <span className="pf-icon-badge pf-icon-pink">
                                <CategoryIcon cat={v.cat} size={16} />
                              </span>
                              <div className="min-w-0 flex-1">
                                <div className="font-bold text-[#161616] text-sm truncate">{v.name}</div>
                                <div className="text-xs text-[#475467] mt-0.5">
                                  {v.cat} · {v.loc}
                                </div>
                              </div>
                              <span className="inline-flex items-center gap-1 text-xs font-bold text-[#161616]">
                                <Star size={12} className="text-[#e0559f] fill-[#e0559f]" />
                                {stats.avg}
                              </span>
                            </div>
                            <div className="text-[11px] text-[#475467] flex items-center gap-2">
                              <span>{v.works.length} portfolio {v.works.length === 1 ? "work" : "works"}</span>
                              {v.souvenirs.length > 0 ? <span>· {v.souvenirs.length} souvenirs</span> : null}
                            </div>
                            <div className="flex items-center justify-between gap-2 pt-3 border-t border-[#F2F4F7]">
                              <span className="text-xs font-semibold text-[#161616] tabular-nums">
                                From {money(vp(v.basePrice))}
                              </span>
                              <div className="flex items-center gap-1.5">
                                <button
                                  type="button"
                                  onClick={() => setActiveVendorId(v.id)}
                                  className="px-2.5 py-1.5 rounded-full border border-[#161616] bg-[#fdf4e8] text-[11px] font-bold cursor-pointer"
                                >
                                  Portfolio &amp; Rate
                                </button>
                                <button
                                  type="button"
                                  onClick={() => toggleShortlist(idx)}
                                  className={listed ? "pf-action-pink" : "pf-action-dark"}
                                >
                                  {listed ? "Shortlisted ✓" : "Shortlist"}
                                </button>
                              </div>
                            </div>
                          </div>
                        )
                      })}
                  </div>
                </div>
              ) : null}

              {state.nav === "alerts" ? (
                <div className="max-w-2xl space-y-4">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <h1 className="text-2xl font-extrabold text-[#161616]">Notifications</h1>
                      <p className="text-xs text-[#475467]">
                        Click any notification to jump straight to that task, vendor balance, or guest list.
                      </p>
                    </div>
                    {alerts.length > 0 ? (
                      <button
                        type="button"
                        onClick={() => {
                          setState((p) => ({
                            ...p,
                            dismissedAlertIds: Array.from(
                              new Set([
                                ...(p.dismissedAlertIds ?? []),
                                ...alerts.map((a) => a.id),
                              ])
                            ),
                          }))
                          triggerToast("All notifications marked as read")
                        }}
                        className="text-xs font-bold px-3.5 py-2 rounded-full bg-white border border-[#161616]/25 text-[#161616] hover:bg-[#fdf4e8] cursor-pointer"
                      >
                        Mark all read
                      </button>
                    ) : null}
                  </div>
                  {alerts.length === 0 ? (
                    <div className="pf-card text-center py-10 text-[#475467] space-y-2">
                      <p className="text-sm font-semibold">All caught up!</p>
                      <p className="text-xs">
                        No upcoming deadlines, pending RSVPs, or vendor balances due.
                      </p>
                    </div>
                  ) : (
                    <div className="space-y-2.5">
                      {alerts.map((a) => {
                        const Icon = a.icon
                        const badgeClass =
                          a.tone === "red"
                            ? "bg-[#FEE4E2] text-[#D92D20]"
                            : a.tone === "orange"
                            ? "pf-icon-pink"
                            : "pf-icon-ink"
                        return (
                          <div
                            key={a.id}
                            className="pf-card flex items-center justify-between gap-3 hover:border-[#e0559f] transition-colors"
                          >
                            <button
                              type="button"
                              onClick={() => {
                                if (a.eventId && a.targetTab) {
                                  setState((p) => ({
                                    ...p,
                                    screen: "ws",
                                    cur: a.eventId!,
                                    tab: a.targetTab!,
                                  }))
                                } else {
                                  setUpgradeModal({ highlightPlan: "premium" })
                                }
                              }}
                              className="flex items-center gap-3.5 text-left flex-1 min-w-0 cursor-pointer bg-transparent border-0 p-0"
                            >
                              <span className={`pf-icon-badge shrink-0 ${badgeClass}`}>
                                <Icon size={16} />
                              </span>
                              <div className="min-w-0">
                                <div className="font-semibold text-sm text-[#161616] truncate">
                                  {a.title}
                                </div>
                                <div className="text-xs text-[#475467] truncate">{a.sub}</div>
                              </div>
                            </button>
                            <button
                              type="button"
                              onClick={() =>
                                setState((p) => ({
                                  ...p,
                                  dismissedAlertIds: [...(p.dismissedAlertIds ?? []), a.id],
                                }))
                              }
                              className="text-xs font-bold text-[#667085] hover:text-[#161616] px-2 py-1 cursor-pointer shrink-0"
                              aria-label="Dismiss notification"
                            >
                              <X size={15} />
                            </button>
                          </div>
                        )
                      })}
                    </div>
                  )}
                </div>
              ) : null}

              {state.nav === "me" ? (
                (() => {
                  const displayName = state.profile?.name || state.email?.split("@")[0] || "Demo User"
                  const totalGuestsAll = state.events.reduce((s, e) => s + (e.guests || 0), 0)
                  const totalBudgetAll = state.events.reduce((s, e) => s + (e.budget || 0), 0)
                  const totalGiftsAll = state.events.reduce(
                    (s, e) =>
                      s +
                      (e.giftContributions ?? []).reduce(
                        (gs, g) => gs + (Number(g.amount) || 0),
                        0
                      ),
                    0
                  )

                  const patchProfile = (patch: Partial<UserProfile>) => {
                    setState((p) => ({
                      ...p,
                      profile: { ...(p.profile ?? {}), ...patch },
                    }))
                  }

                  return (
                    <div className="max-w-4xl space-y-5 pf-fade-in">
                      {/* Profile Hero Banner */}
                      <div className="pf-hero-banner">
                        <div className="flex items-center gap-4 min-w-0">
                          <label className="relative group cursor-pointer shrink-0">
                            {state.profile?.avatarUrl ? (
                              <img
                                src={state.profile.avatarUrl}
                                alt={displayName}
                                className="w-16 h-16 rounded-2xl object-cover border-2 border-[#ffadd9]"
                              />
                            ) : (
                              <span className="w-16 h-16 rounded-2xl bg-[#ffadd9] text-[#161616] font-extrabold text-2xl flex items-center justify-center border-2 border-white">
                                {displayName.charAt(0).toUpperCase()}
                              </span>
                            )}
                            <span className="absolute -bottom-1.5 -right-1.5 w-7 h-7 rounded-full bg-[#161616] border border-[#ffadd9] text-white flex items-center justify-center">
                              <Camera size={12} />
                            </span>
                            <input
                              type="file"
                              accept="image/*"
                              className="hidden"
                              onChange={(e) =>
                                readImageFile(e.target.files?.[0], (url) => {
                                  patchProfile({ avatarUrl: url })
                                  triggerToast("Profile photo updated")
                                })
                              }
                            />
                          </label>
                          <div className="min-w-0">
                            <div className="flex flex-wrap items-center gap-2">
                              <h1 className="text-xl sm:text-2xl font-extrabold text-white truncate">
                                {displayName}
                              </h1>
                              <span className="pf-chip pf-chip-pink">
                                {state.type === "pro" ? "Pro Planner" : "Host"}
                              </span>
                            </div>
                            <p className="text-xs sm:text-sm text-[#d5d2d6] truncate mt-0.5">
                              {state.email || "demo@planfori.com"}
                              {state.profile?.city ? ` · ${state.profile.city}` : ""}
                            </p>
                          </div>
                        </div>
                        <div className="flex items-center gap-2">
                          <CountryBadge code={state.country} />
                          <span className="text-xs font-bold text-[#ffadd9]">
                            {countryInfo.country} ({countryInfo.symbol.trim()})
                          </span>
                        </div>
                      </div>

                      {/* Account Overview Stats */}
                      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
                        <div className="pf-stat-card">
                          <div className="text-xs font-bold text-[#475467]">Events</div>
                          <div className="text-2xl font-extrabold text-[#161616] mt-1 tabular-nums">
                            {state.events.length}
                          </div>
                        </div>
                        <div className="pf-stat-card">
                          <div className="text-xs font-bold text-[#475467]">Total Guests</div>
                          <div className="text-2xl font-extrabold text-[#161616] mt-1 tabular-nums">
                            {totalGuestsAll.toLocaleString()}
                          </div>
                        </div>
                        <div className="pf-stat-card">
                          <div className="text-xs font-bold text-[#475467]">Budgets Managed</div>
                          <div className="text-xl font-extrabold text-[#161616] mt-1 tabular-nums truncate">
                            {money(totalBudgetAll)}
                          </div>
                        </div>
                        <div className="pf-stat-card">
                          <div className="text-xs font-bold text-[#e0559f]">Gifts Received</div>
                          <div className="text-xl font-extrabold text-[#161616] mt-1 tabular-nums truncate">
                            {money(totalGiftsAll)}
                          </div>
                        </div>
                      </div>

                      <div className="grid md:grid-cols-2 gap-5 items-start">
                        {/* Personal & Brand Details */}
                        <div className="pf-card space-y-3">
                          <div className="flex items-center justify-between">
                            <h2 className="text-base font-extrabold text-[#161616]">Account Details</h2>
                            <span className="text-[11px] font-semibold text-[#475467]">Auto-saved</span>
                          </div>
                          <div>
                            <label className="pf-label">Full Name</label>
                            <input
                              className="pf-input mb-0"
                              placeholder="Your full name..."
                              value={state.profile?.name || ""}
                              onChange={(e) => patchProfile({ name: e.target.value })}
                            />
                          </div>
                          <div>
                            <label className="pf-label">Email Address</label>
                            <input
                              type="email"
                              className="pf-input mb-0"
                              placeholder="you@example.com"
                              value={state.email}
                              onChange={(e) => setState((p) => ({ ...p, email: e.target.value }))}
                            />
                          </div>
                          <div className="grid grid-cols-2 gap-2.5">
                            <div>
                              <label className="pf-label">Phone / WhatsApp</label>
                              <input
                                className="pf-input mb-0"
                                placeholder="+234 800..."
                                value={state.profile?.phone || ""}
                                onChange={(e) => patchProfile({ phone: e.target.value })}
                              />
                            </div>
                            <div>
                              <label className="pf-label">City</label>
                              <input
                                className="pf-input mb-0"
                                placeholder={state.country === "GH" ? "Accra" : "Lagos"}
                                value={state.profile?.city || ""}
                                onChange={(e) => patchProfile({ city: e.target.value })}
                              />
                            </div>
                          </div>
                          <div>
                            <label className="pf-label">
                              {state.type === "pro" ? "Planning Business Name" : "Household / Host Name"}
                            </label>
                            <input
                              className="pf-input mb-0"
                              placeholder={
                                state.type === "pro" ? "e.g. Velvet & Co Events" : "e.g. Tola & Femi"
                              }
                              value={state.profile?.brand || ""}
                              onChange={(e) => patchProfile({ brand: e.target.value })}
                            />
                          </div>
                          <button
                            type="button"
                            onClick={() => triggerToast("Profile saved")}
                            className="pf-btn pf-btn-primary w-full"
                          >
                            Save Profile
                          </button>
                        </div>

                        {/* Workspace Preferences & Actions */}
                        <div className="space-y-4">
                          <div className="pf-card space-y-3">
                            <h2 className="text-base font-extrabold text-[#161616]">
                              Country &amp; Currency
                            </h2>
                            <div className="grid sm:grid-cols-2 gap-3">
                              <div>
                                <label className="pf-label">Country / Region</label>
                                <select
                                  className="pf-input mb-0"
                                  value={normalizeCountryName(state.country)}
                                  onChange={(e) => {
                                    const nextCountry = e.target.value
                                    setState((p) => ({
                                      ...p,
                                      country: nextCountry,
                                      currencyOverride: undefined,
                                    }))
                                    if (state.authenticated) {
                                      fetch("/api/auth/me", {
                                        method: "PATCH",
                                        headers: { "Content-Type": "application/json" },
                                        body: JSON.stringify({ country: nextCountry }),
                                      }).catch(() => {})
                                    }
                                    triggerToast(`Country updated to ${nextCountry}`)
                                  }}
                                >
                                  {COUNTRIES.map((c) => (
                                    <option key={c} value={c}>
                                      {c}
                                    </option>
                                  ))}
                                </select>
                              </div>
                              <div>
                                <label className="pf-label">Currency</label>
                                <select
                                  className="pf-input mb-0"
                                  value={activeCurrencyCode}
                                  onChange={(e) => {
                                    const nextCurr = e.target.value
                                    setState((p) => ({ ...p, currencyOverride: nextCurr }))
                                    triggerToast(`Currency switched to ${nextCurr}`)
                                  }}
                                >
                                  {[
                                    ["NGN", "NGN (₦) — Nigerian Naira"],
                                    ["GHS", "GHS (GH₵) — Ghanaian Cedi"],
                                    ["USD", "USD ($) — US Dollar"],
                                    ["GBP", "GBP (£) — British Pound"],
                                    ["EUR", "EUR (€) — Euro"],
                                    ["CAD", "CAD (CA$) — Canadian Dollar"],
                                    ["AUD", "AUD (A$) — Australian Dollar"],
                                    ["ZAR", "ZAR (R) — South African Rand"],
                                    ["KES", "KES (KSh) — Kenyan Shilling"],
                                    ["INR", "INR (₹) — Indian Rupee"],
                                    ["AED", "AED — UAE Dirham"],
                                  ].map(([code, label]) => (
                                    <option key={code} value={code}>
                                      {label}
                                    </option>
                                  ))}
                                </select>
                              </div>
                            </div>

                            <div className="pt-2 border-t border-[#E4E7EC] flex items-center justify-between gap-3">
                              <div>
                                <div className="text-xs font-extrabold text-[#161616]">
                                  Account Type:{" "}
                                  {state.type === "vendor"
                                    ? "Event Vendor"
                                    : state.type === "pro"
                                      ? "Pro Planner"
                                      : "Event Host"}
                                </div>
                                <div className="text-[11px] text-[#475467]">
                                  {state.type === "vendor"
                                    ? "Vendor Portal account"
                                    : state.type === "pro"
                                      ? "Multi-client planner workspace"
                                      : "Upgrade to Planners for client workspaces"}
                                </div>
                              </div>
                              <span className="pf-chip pf-chip-pink shrink-0">
                                {state.type === "vendor"
                                  ? "Vendor"
                                  : state.type === "pro"
                                    ? "Pro"
                                    : "Host"}
                              </span>
                            </div>
                          </div>

                          <div className="pf-card bg-[#fdf4e8] space-y-3">
                            <div className="flex flex-wrap items-center justify-between gap-2">
                              <div>
                                <div className="text-[11px] font-extrabold uppercase tracking-wider text-[#b8357c] flex items-center gap-1.5">
                                  <Crown size={13} /> Current Plan
                                </div>
                                <h2 className="text-base font-extrabold text-[#161616] mt-0.5">
                                  {entitlements.definition.name}
                                  {entitlements.definition.priceNgn > 0
                                    ? ` · ${formatNgn(entitlements.definition.priceNgn)}/mo`
                                    : " · Free"}
                                </h2>
                                <p className="text-xs text-[#475467]">
                                  {entitlements.status === "active"
                                    ? "Active subscription"
                                    : entitlements.status === "trialing"
                                      ? `14-day free trial · ${entitlements.trialDaysLeft} day(s) remaining`
                                      : "Trial expired — upgrade to unlock Premium tools"}
                                </p>
                              </div>
                              <button
                                type="button"
                                className="pf-btn pf-btn-primary"
                                onClick={() =>
                                  setUpgradeModal({
                                    highlightPlan:
                                      entitlements.effectivePlanKey === "premium"
                                        ? "concierge"
                                        : entitlements.effectivePlanKey,
                                  })
                                }
                              >
                                <Sparkles size={14} />{" "}
                                {entitlements.effectivePlanKey === "premium"
                                  ? "Upgrade Plan"
                                  : "Manage Plan"}
                              </button>
                            </div>
                          </div>

                          <div className="pf-card bg-[#fdf4e8] space-y-2.5">
                            <h2 className="text-sm font-extrabold text-[#161616]">Workspace Data</h2>
                            <div className="flex flex-wrap gap-2">
                              <button
                                type="button"
                                className="pf-action-dark"
                                onClick={() => {
                                  const blob = new Blob([JSON.stringify(state, null, 2)], {
                                    type: "application/json",
                                  })
                                  const url = URL.createObjectURL(blob)
                                  const a = document.createElement("a")
                                  a.href = url
                                  a.download = "planfori-backup.json"
                                  a.click()
                                  URL.revokeObjectURL(url)
                                  triggerToast("Workspace backup exported")
                                }}
                              >
                                Export Backup JSON
                              </button>
                              <button
                                type="button"
                                className="pf-btn pf-btn-danger"
                                onClick={handleSignOut}
                              >
                                <LogOut size={15} /> Sign Out
                              </button>
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  )
                })()
              ) : null}
            </main>

            <nav className="pf-mobile-nav">
              {(state.type === "vendor"
                ? ([
                    ["home", "Studio", Home],
                    ["vendors", "Works", Camera],
                    ["events", "Souvenirs", Gift],
                    ["me", "Profile", User],
                  ] as const)
                : ([
                    ["home", "Home", Home],
                    ...(state.type === "pro" ? ([["clients", "Clients", Users]] as const) : []),
                    ["events", "Events", Calendar],
                    ["vendors", "Vendors", Compass],
                    ["alerts", "Alerts", Bell],
                    ["me", "Profile", User],
                  ] as const)
              ).map(([key, label, Icon]) => (
                <button
                  key={key}
                  type="button"
                  onClick={() => setState((p) => ({ ...p, nav: key }))}
                  className={`pf-mobile-nav-item ${state.nav === key ? "pf-mobile-nav-active" : ""}`}
                >
                  <Icon size={18} />
                  <span>{label}</span>
                </button>
              ))}
            </nav>
          </div>
        ) : null}

        {!appLoading && state.screen === "ws" && currentEvent ? (
          <div className="pf-ws-shell pf-fade-in">
            <div className="pf-ws-header">
              <button
                type="button"
                onClick={() => setState((p) => ({ ...p, screen: "main" }))}
                className="p-2 rounded-lg bg-white/10 text-white hover:bg-white/20 cursor-pointer"
              >
                <ArrowLeft size={18} />
              </button>
              <div className="min-w-0 flex-1">
                <h1 className="text-lg font-extrabold text-white truncate flex items-center gap-2">
                  <EventIcon cat={currentEvent.cat} size={18} />
                  {currentEvent.name}
                </h1>
                <p className="text-xs text-[#CBD5E1] truncate">
                  {formatDate(currentEvent.date)} · {currentEvent.loc}
                  {currentEvent.client ? ` · Client: ${currentEvent.client}` : ""}
                </p>
              </div>
              <span className="pf-chip pf-chip-pink shrink-0">
                {daysLeft(currentEvent.date) < 0 ? "Done" : `${daysLeft(currentEvent.date)}d left`}
              </span>
            </div>

            <div className="pf-ws-body">
              {state.tab === "overview" ? (
                <div className="space-y-4 max-w-5xl mx-auto">
                  <div className="pf-card flex items-center gap-6 bg-[#fdf4e8]">
                    <svg width="88" height="88" viewBox="0 0 100 100" className="shrink-0">
                      <circle cx="50" cy="50" r="42" fill="none" stroke="#E4E7EC" strokeWidth="9" />
                      <circle
                        cx="50"
                        cy="50"
                        r="42"
                        fill="none"
                        stroke="#e0559f"
                        strokeWidth="9"
                        strokeLinecap="round"
                        strokeDasharray={`${(2 * Math.PI * 42 * eventPct(currentEvent)) / 100} ${2 * Math.PI * 42}`}
                        transform="rotate(-90 50 50)"
                      />
                      <text x="50" y="57" textAnchor="middle" fontSize="20" fontWeight="800" fill="#161616">
                        {eventPct(currentEvent)}%
                      </text>
                    </svg>
                    <div>
                      <div className="text-2xl font-extrabold text-[#161616]">
                        {daysLeft(currentEvent.date) < 0
                          ? "Event Completed"
                          : `${daysLeft(currentEvent.date)} days to go`}
                      </div>
                      <div className="text-xs text-[#475467] mt-1">
                        {currentEvent.guests} estimated guests · {currentEvent.cat}
                      </div>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
                    <div className="pf-stat-card">
                      <span className="text-xs font-semibold text-[#475467]">Budget Used</span>
                      <strong className="text-lg font-extrabold text-[#161616] block mt-1 tabular-nums">
                        {money(spentForEvent(currentEvent))}
                      </strong>
                      <span className="text-[11px] text-[#475467] tabular-nums">
                        of {money(currentEvent.budget)}
                      </span>
                    </div>
                    <div className="pf-stat-card">
                      <span className="text-xs font-semibold text-[#475467]">Tasks</span>
                      <strong className="text-lg font-extrabold text-[#161616] block mt-1 tabular-nums">
                        {currentEvent.tasks.filter((t) => t.done).length}/{currentEvent.tasks.length}
                      </strong>
                      <span className="text-[11px] text-[#e0559f] font-semibold">{eventPct(currentEvent)}% done</span>
                    </div>
                    <div className="pf-stat-card">
                      <span className="text-xs font-semibold text-[#475467]">Vendors Booked</span>
                      <strong className="text-lg font-extrabold text-[#161616] block mt-1 tabular-nums">
                        {currentEvent.vend.filter((v) => v.status === "Booked").length}/{currentEvent.vend.length}
                      </strong>
                    </div>
                    <div className="pf-stat-card">
                      <span className="text-xs font-semibold text-[#475467]">Outstanding Pay</span>
                      <strong className="text-lg font-extrabold text-[#e0559f] block mt-1 tabular-nums">
                        {money(
                          currentEvent.vend
                            .filter((v) => v.status === "Booked")
                            .reduce((a, v) => a + Math.max(0, (v.quote ?? 0) - paidForVendor(v)), 0)
                        )}
                      </strong>
                    </div>
                    <div className="pf-stat-card">
                      <span className="text-xs font-semibold text-[#475467]">Guest RSVPs</span>
                      <strong className="text-lg font-extrabold text-[#161616] block mt-1 tabular-nums">
                        {currentEvent.gl.filter((g) => g.r === "Yes").length} yes / {currentEvent.gl.length}
                      </strong>
                    </div>
                    <div className="pf-stat-card">
                      <span className="text-xs font-semibold text-[#475467]">Souvenirs</span>
                      <strong className="text-lg font-extrabold text-[#161616] block mt-1 tabular-nums">
                        {money(currentEvent.guests * currentEvent.souv.unit)}
                      </strong>
                    </div>
                  </div>
                </div>
              ) : null}

              {state.tab === "budget" ? (
                <div className="space-y-3 max-w-4xl mx-auto">
                  <div className="pf-card-dark">
                    <div className="flex flex-wrap justify-between items-center gap-3">
                      <div>
                        <span className="text-xs text-[#ffadd9] font-bold uppercase">Total Budget</span>
                        <div className="text-2xl font-extrabold text-white tabular-nums">{money(currentEvent.budget)}</div>
                      </div>
                      <div>
                        <span className="text-xs text-[#CBD5E1] uppercase">Remaining to Allocate</span>
                        <div
                          className={`text-xl font-extrabold tabular-nums ${
                            currentEvent.budget - allocatedForEvent(currentEvent) < 0
                              ? "text-[#FF6B6B]"
                              : "text-[#e0559f]"
                          }`}
                        >
                          {money(currentEvent.budget - allocatedForEvent(currentEvent))}
                        </div>
                      </div>
                    </div>
                    <div className="flex flex-wrap gap-2 mt-4">
                      <button
                        type="button"
                        className="px-3.5 py-1.5 rounded-lg bg-[#e0559f] text-white text-xs font-semibold cursor-pointer inline-flex items-center gap-1.5"
                        onClick={() => {
                          setSheetInput1(String(currentEvent.budget || ""))
                          setSheet({ type: "changeBudget" })
                        }}
                      >
                        <Pencil size={13} /> Change Budget
                      </button>
                      <button
                        type="button"
                        className="px-3.5 py-1.5 rounded-lg bg-white/15 text-white text-xs font-semibold cursor-pointer"
                        onClick={() => {
                          setSheetInput1("")
                          setSheet({ type: "increaseBudget" })
                        }}
                      >
                        + Increase Budget
                      </button>
                      <button
                        type="button"
                        className="px-3.5 py-1.5 rounded-lg bg-white/10 text-white text-xs font-semibold cursor-pointer inline-flex items-center gap-1.5"
                        onClick={() => {
                          const splits =
                            EVENT_BUDGET_TEMPLATES[currentEvent.cat] ?? EVENT_BUDGET_TEMPLATES.Wedding
                          updateCurrentEvent((e) => {
                            const nextAlloc = { ...e.alloc }
                            splits.forEach((item) => {
                              nextAlloc[item.name] = Math.round((e.budget * item.pct) / 100)
                            })
                            return { ...e, alloc: nextAlloc }
                          })
                          triggerToast(`${currentEvent.cat} budget suggestions applied`)
                        }}
                      >
                        <Wand2 size={13} /> Auto Re-suggest
                      </button>
                    </div>
                    <div className="text-[11px] text-[#667085] mt-2">Slide any budget category left to delete</div>
                  </div>

                  {Object.keys(currentEvent.alloc).map((cat) => {
                    const allocAmt = currentEvent.alloc[cat] ?? 0
                    const catExpenses = currentEvent.exp
                      .map((x, idx) => ({ ...x, idx }))
                      .filter((x) => x.cat === cat)
                    const spentAmt = spentForEvent(currentEvent, cat)
                    const over = spentAmt > allocAmt && allocAmt > 0
                    return (
                      <SlideToDelete
                        key={cat}
                        onRequestDelete={() =>
                          setPendingDelete({ kind: "budget", cat, label: cat })
                        }
                      >
                        <div className="pf-card">
                          <div className="flex justify-between items-center gap-2">
                            <span className="font-bold text-[#161616] text-sm inline-flex items-center gap-2">
                              <span className="pf-icon-badge pf-icon-ink w-7 h-7 rounded-lg">
                                <CategoryIcon cat={cat} size={14} />
                              </span>
                              {cat}
                            </span>
                            <div className="flex items-center gap-2">
                              <span className="font-extrabold text-[#161616] text-sm tabular-nums">
                                {money(allocAmt)}
                              </span>
                              <button
                                type="button"
                                aria-label={`Edit ${cat} budget`}
                                onClick={() =>
                                  setEditingBudgetCat({
                                    originalCat: cat,
                                    name: cat,
                                    amount: String(allocAmt),
                                  })
                                }
                                className="p-1.5 rounded-lg text-[#667085] hover:text-[#161616] hover:bg-[#fdf4e8] cursor-pointer transition-colors"
                              >
                                <Pencil size={13} />
                              </button>
                            </div>
                          </div>
                          {editingBudgetCat?.originalCat === cat ? (
                            <div className="mt-2.5 p-2.5 rounded-xl bg-[#fdf4e8] border border-[#161616]/15 grid sm:grid-cols-[1fr_140px_auto] gap-2 items-center">
                              <input
                                type="text"
                                className="pf-input min-w-0"
                                style={{ marginBottom: 0, color: "#161616", backgroundColor: "#ffffff" }}
                                value={editingBudgetCat.name}
                                onChange={(e) =>
                                  setEditingBudgetCat((prev) =>
                                    prev ? { ...prev, name: e.target.value } : prev
                                  )
                                }
                                placeholder="Category name"
                              />
                              <input
                                type="number"
                                min={0}
                                className="pf-input min-w-0"
                                style={{ marginBottom: 0, color: "#161616", backgroundColor: "#ffffff" }}
                                value={editingBudgetCat.amount}
                                onChange={(e) =>
                                  setEditingBudgetCat((prev) =>
                                    prev ? { ...prev, amount: e.target.value } : prev
                                  )
                                }
                                placeholder="Amount"
                              />
                              <div className="flex gap-1.5 shrink-0">
                                <button
                                  type="button"
                                  className="pf-btn pf-btn-primary px-3 py-1.5 text-xs"
                                  onClick={() => {
                                    const nextName = editingBudgetCat.name.trim()
                                    if (!nextName) return
                                    const nextAmt = Math.max(0, Number(editingBudgetCat.amount) || 0)
                                    updateCurrentEvent((e) => {
                                      const nextAlloc: Record<string, number> = {}
                                      for (const [k, v] of Object.entries(e.alloc)) {
                                        if (k === editingBudgetCat.originalCat) {
                                          nextAlloc[nextName] = nextAmt
                                        } else {
                                          nextAlloc[k] = v
                                        }
                                      }
                                      return {
                                        ...e,
                                        alloc: nextAlloc,
                                        exp: e.exp.map((x) =>
                                          x.cat === editingBudgetCat.originalCat
                                            ? { ...x, cat: nextName }
                                            : x
                                        ),
                                      }
                                    })
                                    setEditingBudgetCat(null)
                                    triggerToast("Budget category updated")
                                  }}
                                >
                                  Save
                                </button>
                                <button
                                  type="button"
                                  className="pf-btn pf-btn-outline px-3 py-1.5 text-xs"
                                  onClick={() => setEditingBudgetCat(null)}
                                >
                                  Cancel
                                </button>
                              </div>
                            </div>
                          ) : null}
                        <div className="pf-bar mt-2.5">
                          <div
                            className={`pf-bar-fill ${over ? "bg-[#D92D20]" : ""}`}
                            style={{
                              width: `${
                                allocAmt ? Math.min(100, (100 * spentAmt) / allocAmt) : spentAmt ? 100 : 0
                              }%`,
                            }}
                          />
                        </div>
                        <div className="flex justify-between items-center mt-2">
                          <span className="text-xs text-[#475467] tabular-nums">
                            Spent: <b>{money(spentAmt)}</b>{" "}
                            {over ? <span className="text-[#D92D20] font-bold">(Over)</span> : null}
                          </span>
                          <button
                            type="button"
                            onClick={() => {
                              setSheetInput1("")
                              setSheetInput2("")
                              setSheet({ type: "expense", cat })
                            }}
                            className="text-xs font-semibold text-[#e0559f] cursor-pointer"
                          >
                            + Log Expense
                          </button>
                        </div>
                        {catExpenses.length > 0 ? (
                          <div className="mt-2.5 pt-2 border-t border-[#F2F4F7] space-y-1.5">
                            {catExpenses.map((ex) => (
                              <div key={ex.idx} className="flex items-center justify-between text-xs text-[#475467]">
                                <span>{ex.note || "Expense"}</span>
                                <div className="flex items-center gap-2">
                                  <b className="text-[#161616] tabular-nums">{money(ex.amt)}</b>
                                  <button
                                    type="button"
                                    aria-label="Delete expense"
                                    onClick={() => {
                                      updateCurrentEvent((e) => ({
                                        ...e,
                                        exp: e.exp.filter((_, i) => i !== ex.idx),
                                      }))
                                      triggerToast("Expense deleted")
                                    }}
                                    className="text-[#98A2B3] hover:text-[#D92D20] cursor-pointer"
                                  >
                                    <Trash2 size={12} />
                                  </button>
                                </div>
                              </div>
                            ))}
                          </div>
                        ) : null}
                      </div>
                      </SlideToDelete>
                    )
                  })}

                  <div className="pf-card flex gap-2">
                    <input
                      className="pf-input mb-0 flex-1"
                      placeholder="Add custom budget category..."
                      value={customCat}
                      onChange={(e) => setCustomCat(e.target.value)}
                    />
                    <button
                      type="button"
                      className="pf-btn pf-btn-navy shrink-0"
                      onClick={() => {
                        if (!customCat.trim()) return
                        updateCurrentEvent((e) => ({
                          ...e,
                          alloc: { ...e.alloc, [customCat.trim()]: 0 },
                        }))
                        setCustomCat("")
                      }}
                    >
                      Add
                    </button>
                  </div>
                </div>
              ) : null}

              {state.tab === "tasks" ? (
                <div className="space-y-3 max-w-4xl mx-auto">
                  <div className="pf-card">
                    <div className="flex justify-between text-sm font-bold text-[#161616] mb-2">
                      <span>Checklist Progress <span className="text-[11px] font-medium text-[#667085] ml-1">(Slide task left to delete)</span></span>
                      <span className="tabular-nums">{eventPct(currentEvent)}%</span>
                    </div>
                    <div className="pf-bar">
                      <div className="pf-bar-fill" style={{ width: `${eventPct(currentEvent)}%` }} />
                    </div>
                  </div>
                  {currentEvent.tasks.map((t, idx) =>
                    editingTask?.idx === idx ? (
                      <div key={t.id} className="pf-card grid sm:grid-cols-[1fr_160px_auto] gap-2 items-center bg-[#fdf4e8]">
                        <input
                          type="text"
                          autoFocus
                          className="pf-input min-w-0 select-text"
                          style={{ marginBottom: 0, color: "#161616", backgroundColor: "#ffffff" }}
                          value={editingTask.title}
                          onChange={(e) =>
                            setEditingTask((prev) =>
                              prev ? { ...prev, title: e.target.value } : prev
                            )
                          }
                          onKeyDown={(e) => {
                            if (e.key === "Enter") {
                              const title = editingTask.title.trim()
                              if (!title) return
                              updateCurrentEvent((ev) => ({
                                ...ev,
                                tasks: ev.tasks.map((item, i) =>
                                  i === idx
                                    ? { ...item, t: title, due: editingTask.due || item.due }
                                    : item
                                ),
                              }))
                              setEditingTask(null)
                              triggerToast("Task updated")
                            } else if (e.key === "Escape") {
                              setEditingTask(null)
                            }
                          }}
                          placeholder="Rename task..."
                        />
                        <input
                          type="date"
                          className="pf-input min-w-0"
                          style={{ marginBottom: 0, color: "#161616", backgroundColor: "#ffffff" }}
                          value={editingTask.due}
                          onChange={(e) =>
                            setEditingTask((prev) =>
                              prev ? { ...prev, due: e.target.value } : prev
                            )
                          }
                        />
                        <div className="flex gap-1.5 shrink-0">
                          <button
                            type="button"
                            className="pf-btn pf-btn-primary px-3 py-1.5 text-xs"
                            onClick={() => {
                              const title = editingTask.title.trim()
                              if (!title) return
                              updateCurrentEvent((e) => ({
                                ...e,
                                tasks: e.tasks.map((item, i) =>
                                  i === idx
                                    ? { ...item, t: title, due: editingTask.due || item.due }
                                    : item
                                ),
                              }))
                              setEditingTask(null)
                              triggerToast("Task updated")
                            }}
                          >
                            Save
                          </button>
                          <button
                            type="button"
                            className="pf-btn pf-btn-outline px-3 py-1.5 text-xs"
                            onClick={() => setEditingTask(null)}
                          >
                            Cancel
                          </button>
                        </div>
                      </div>
                    ) : (
                      <SlideToDelete
                        key={t.id}
                        onRequestDelete={() =>
                          setPendingDelete({ kind: "task", idx, label: t.t })
                        }
                      >
                        <div
                          className={`pf-card w-full flex items-center gap-3 text-left transition ${
                            t.done ? "bg-[#fdf4e8] border-[#A6F4C5]" : "hover:border-[#CBD5E1]"
                          }`}
                        >
                          <button
                            type="button"
                            onClick={() => toggleTask(idx)}
                            className="flex-1 flex items-center gap-3 text-left cursor-pointer min-w-0 bg-transparent border-0 p-0"
                          >
                            <span
                              className={`w-5 h-5 rounded-md border-2 flex items-center justify-center shrink-0 transition-transform ${
                                t.done
                                  ? "bg-[#e0559f] border-[#e0559f] text-white scale-105"
                                  : "border-[#D0D5DD]"
                              }`}
                            >
                              {t.done ? <Check size={13} /> : null}
                            </span>
                            <span
                              className={`flex-1 text-sm font-semibold truncate ${
                                t.done ? "line-through text-[#667085]" : "text-[#161616]"
                              }`}
                            >
                              {t.t}
                            </span>
                          </button>
                          <span className="pf-chip pf-chip-ink shrink-0">{formatDate(t.due)}</span>
                          <button
                            type="button"
                            aria-label={`Edit task ${t.t}`}
                            onClick={() =>
                              setEditingTask({ idx, title: t.t, due: t.due })
                            }
                            className="p-1.5 rounded-lg text-[#667085] hover:text-[#161616] hover:bg-[#fdf4e8] cursor-pointer transition-colors shrink-0"
                          >
                            <Pencil size={14} />
                          </button>
                          <button
                            type="button"
                            aria-label={`Delete task ${t.t}`}
                            onClick={() =>
                              setPendingDelete({ kind: "task", idx, label: t.t })
                            }
                            className="p-1.5 rounded-lg text-[#98A2B3] hover:text-[#D92D20] hover:bg-[#FEF3F2] cursor-pointer transition-colors shrink-0"
                          >
                            <Trash2 size={14} />
                          </button>
                        </div>
                      </SlideToDelete>
                    )
                  )}
                  <div className="pf-card flex flex-col sm:flex-row gap-2">
                    <input
                      className="pf-input mb-0 flex-1"
                      placeholder="Add custom task..."
                      value={customTask}
                      onChange={(e) => setCustomTask(e.target.value)}
                    />
                    <input
                      type="date"
                      className="pf-input mb-0 sm:w-40"
                      value={customTaskDue}
                      onChange={(e) => setCustomTaskDue(e.target.value)}
                    />
                    <button
                      type="button"
                      className="pf-btn pf-btn-primary shrink-0"
                      onClick={() => {
                        if (!customTask.trim()) return
                        updateCurrentEvent((e) => ({
                          ...e,
                          tasks: [
                            ...e.tasks,
                            { id: `t_${Date.now()}`, t: customTask.trim(), due: customTaskDue, done: false },
                          ],
                        }))
                        setCustomTask("")
                        triggerToast("Task added")
                      }}
                    >
                      Add Task
                    </button>
                  </div>
                </div>
              ) : null}

              {state.tab === "vendors" && !canAccessFeature(entitlements, "vendors")
                ? renderUpgradeGate(
                    "vendors",
                    "Vendor Discovery & Payment Tracking",
                    "Shortlist vetted vendors, request quotes, and track every deposit and balance on Premium."
                  )
                : null}

              {state.tab === "vendors" && canAccessFeature(entitlements, "vendors") ? (
                <div className="space-y-3 max-w-5xl mx-auto">
                  <div className="flex gap-2 overflow-x-auto pb-1">
                    {["All", ...Array.from(new Set(vendorCatalog.map((v) => v.cat)))].map((cat) => (
                      <button
                        key={cat}
                        type="button"
                        onClick={() => setVendorFilter(cat)}
                        className={`pf-pill-btn ${vendorFilter === cat ? "pf-pill-btn-active" : ""}`}
                      >
                        {cat}
                      </button>
                    ))}
                  </div>
                  {vendorCatalog.length === 0 ? (
                    <div className="pf-card text-center py-12 space-y-2">
                      <Compass size={26} className="mx-auto text-[#e0559f]" />
                      <div className="text-base font-extrabold text-[#161616]">
                        No vendors listed yet
                      </div>
                      <p className="text-xs text-[#475467] max-w-md mx-auto">
                        Verified event vendors who register through the Vendor Portal will appear here with their photos, videos, and souvenir packages.
                      </p>
                    </div>
                  ) : null}
                  <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
                    {vendorCatalog
                      .map((v, idx) => ({ v, idx }))
                      .filter(({ v }) => vendorFilter === "All" || v.cat === vendorFilter)
                      .map(({ v, idx }) => {
                        const listed = currentEvent.vend.some((ev) => ev.vid === idx)
                        const stats = vendorRatingStats(v)
                        return (
                          <div key={v.id} className="pf-card flex flex-col justify-between gap-3">
                            <div className="flex items-start gap-3">
                              <span className="pf-icon-badge pf-icon-pink">
                                <CategoryIcon cat={v.cat} size={16} />
                              </span>
                              <div className="min-w-0 flex-1">
                                <div className="font-bold text-sm text-[#161616] truncate">{v.name}</div>
                                <div className="text-xs text-[#475467]">
                                  {v.cat} · {v.loc}
                                </div>
                              </div>
                              <span className="inline-flex items-center gap-1 text-xs font-bold text-[#161616]">
                                <Star size={12} className="text-[#e0559f] fill-[#e0559f]" />
                                {stats.avg}
                              </span>
                            </div>
                            <div className="flex items-center justify-between gap-2 pt-3 border-t border-[#F2F4F7]">
                              <span className="text-xs font-semibold text-[#161616] tabular-nums">
                                From {money(vp(v.basePrice))}
                              </span>
                              <div className="flex items-center gap-1.5">
                                <button
                                  type="button"
                                  onClick={() => setActiveVendorId(v.id)}
                                  className="px-2.5 py-1.5 rounded-full border border-[#161616] bg-[#fdf4e8] text-[11px] font-bold cursor-pointer"
                                >
                                  Portfolio &amp; Rate
                                </button>
                                <button
                                  type="button"
                                  onClick={() => toggleShortlist(idx)}
                                  className={listed ? "pf-action-pink" : "pf-action-dark"}
                                >
                                  {listed ? "Shortlisted ✓" : "Shortlist"}
                                </button>
                              </div>
                            </div>
                          </div>
                        )
                      })}
                  </div>
                </div>
              ) : null}

              {state.tab === "bookings" ? (
                <div className="space-y-3 max-w-4xl mx-auto">
                  {currentEvent.vend.length === 0 ? (
                    <div className="pf-card text-center py-10 text-[#475467]">
                      Shortlist vendors first, then book and track payments here.
                    </div>
                  ) : (
                    currentEvent.vend.map((x, idx) => {
                      const paid = paidForVendor(x)
                      const bal = x.quote ? Math.max(0, x.quote - paid) : 0
                      return (
                        <div key={x.vid} className="pf-card">
                          <div className="flex justify-between items-center">
                            <span className="font-bold text-[#161616] inline-flex items-center gap-2">
                              <span className="pf-icon-badge pf-icon-ink w-7 h-7 rounded-lg">
                                <CategoryIcon cat={x.cat} size={14} />
                              </span>
                              {x.name}
                            </span>
                            <span className={`pf-chip ${x.status === "Booked" ? "pf-chip-pink" : "pf-chip-pink"}`}>
                              {x.status}
                            </span>
                          </div>
                          <div className="text-xs text-[#475467] mt-2 tabular-nums">
                            Quote: {x.quote ? money(x.quote) : "Not set"} · Paid: {money(paid)}
                          </div>
                          {x.quote ? (
                            <>
                              <div className="pf-bar mt-2">
                                <div
                                  className="pf-bar-fill"
                                  style={{ width: `${Math.min(100, (100 * paid) / x.quote)}%` }}
                                />
                              </div>
                              <div className="text-xs font-bold text-[#e0559f] mt-1 tabular-nums">
                                Balance: {money(bal)}
                              </div>
                            </>
                          ) : null}
                          <div className="flex flex-wrap gap-2 mt-3">
                            <button
                              type="button"
                              className="px-3 py-1.5 rounded-lg border border-[#E4E7EC] text-xs font-semibold text-[#161616] cursor-pointer"
                              onClick={() => {
                                setSheetInput1(x.quote ? String(x.quote) : "")
                                setSheet({ type: "quote", vendIdx: idx })
                              }}
                            >
                              Set Quote
                            </button>
                            {x.quote && x.status !== "Booked" ? (
                              <button
                                type="button"
                                className="pf-action-pink"
                                onClick={() => {
                                  updateCurrentEvent((e) => ({
                                    ...e,
                                    vend: e.vend.map((v, i) => (i === idx ? { ...v, status: "Booked" } : v)),
                                  }))
                                  triggerToast("Vendor booking confirmed")
                                }}
                              >
                                Confirm Booking
                              </button>
                            ) : null}
                            {x.status === "Booked" ? (
                              <button
                                type="button"
                                className="pf-action-pink"
                                onClick={() => {
                                  setSheetInput1("")
                                  setSheetInput2("")
                                  setSheet({ type: "payment", vendIdx: idx })
                                }}
                              >
                                Record Payment
                              </button>
                            ) : null}
                          </div>
                        </div>
                      )
                    })
                  )}
                </div>
              ) : null}

              {state.tab === "guests" ? (
                <div className="space-y-4 max-w-4xl mx-auto">
                  {/* Clear 3-Way Section Switcher: RSVP vs Gift Registry vs Souvenirs */}
                  <div className="grid sm:grid-cols-3 gap-2.5 p-2 rounded-2xl bg-white border-2 border-[#161616]">
                    {(
                      [
                        {
                          key: "rsvp",
                          label: "Guest List & RSVP",
                          sub: `${currentEvent.gl.filter((g) => g.r === "Yes").length} confirmed · Invitations`,
                          Icon: Users,
                        },
                        {
                          key: "registry",
                          label: "Gift Registry",
                          sub: `${money(
                            (currentEvent.giftContributions ?? []).reduce(
                              (acc, c) => acc + (Number(c.amount) || 0),
                              0
                            )
                          )} received from guests`,
                          Icon: Gift,
                        },
                        {
                          key: "souvenirs",
                          label: "Souvenirs & Favors",
                          sub: `${currentEvent.guests} pcs · ${currentEvent.souv.state} for guests`,
                          Icon: Sparkles,
                        },
                      ] as const
                    ).map(({ key, label, sub, Icon }) => {
                      const active = guestsSubTab === key
                      return (
                        <button
                          key={key}
                          type="button"
                          onClick={() => setGuestsSubTab(key)}
                          className={`p-3 rounded-xl border text-left cursor-pointer transition-all flex items-start gap-2.5 ${
                            active
                              ? "bg-[#161616] text-white border-[#161616] shadow-[3px_3px_0_#ffadd9]"
                              : "bg-[#fdf4e8] text-[#161616] border-[#161616]/25 hover:border-[#161616]"
                          }`}
                        >
                          <span
                            className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0 ${
                              active ? "bg-[#ffadd9] text-[#161616]" : "bg-white text-[#e0559f] border border-[#161616]/20"
                            }`}
                          >
                            <Icon size={16} />
                          </span>
                          <span className="min-w-0">
                            <span className="block text-xs font-extrabold">{label}</span>
                            <span
                              className={`block text-[11px] truncate ${
                                active ? "text-[#ffadd9]" : "text-[#475467]"
                              }`}
                            >
                              {sub}
                            </span>
                          </span>
                        </button>
                      )
                    })}
                  </div>

                  {guestsSubTab === "rsvp" ? (
                    <div className="space-y-4 pf-fade-in">
                      <div className="grid grid-cols-3 gap-3">
                        <div className="pf-stat-card text-center">
                          <span className="text-xs text-[#e0559f] font-bold">Attending</span>
                          <strong className="text-2xl font-extrabold text-[#161616] block tabular-nums">
                            {currentEvent.gl.filter((g) => g.r === "Yes").length}
                          </strong>
                        </div>
                        <div className="pf-stat-card text-center">
                          <span className="text-xs text-[#e0559f] font-bold">Pending</span>
                          <strong className="text-2xl font-extrabold text-[#161616] block tabular-nums">
                            {currentEvent.gl.filter((g) => g.r === "Pending").length}
                          </strong>
                        </div>
                        <div className="pf-stat-card text-center">
                          <span className="text-xs text-[#D92D20] font-bold">Declined</span>
                          <strong className="text-2xl font-extrabold text-[#161616] block tabular-nums">
                            {currentEvent.gl.filter((g) => g.r === "No").length}
                          </strong>
                        </div>
                      </div>

                      {/* Send Invitation (RSVP) Bar */}
                      <div className="pf-card-dark flex flex-wrap items-center justify-between gap-3">
                        <div>
                          <div className="text-xs uppercase tracking-wider font-bold text-[#ffadd9]">
                            Guest Attendance &amp; RSVP Invitations
                          </div>
                          <div className="text-sm font-semibold text-white mt-0.5">
                            {currentEvent.gl.filter((g) => g.invited).length} of {currentEvent.gl.length} guests invited
                          </div>
                        </div>
                        <div className="flex flex-wrap gap-2">
                          <button
                            type="button"
                            onClick={() => {
                              const rSlug =
                                (currentEvent.website?.subdomain ||
                                  currentEvent.name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "")) ||
                                `event-${currentEvent.id}`
                              const url = `${window.location.origin}/e/${rSlug}#rsvp`
                              if (navigator.clipboard) navigator.clipboard.writeText(url).catch(() => {})
                              triggerToast("RSVP invite link copied")
                            }}
                            className="px-3 py-1.5 rounded-full bg-white/10 text-white text-xs font-bold cursor-pointer inline-flex items-center gap-1.5"
                          >
                            <Copy size={13} /> Copy RSVP Link
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              updateCurrentEvent((e) => ({
                                ...e,
                                gl: e.gl.map((g) => ({ ...g, invited: true })),
                              }))
                              triggerToast("Invitations sent to all guests")
                            }}
                            className="pf-action-pink inline-flex items-center gap-1.5"
                          >
                            <Send size={13} /> Send All Invites
                          </button>
                          <button
                            type="button"
                            onClick={() => setState((p) => ({ ...p, tab: "website" }))}
                            className="px-3 py-1.5 rounded-full bg-white text-[#161616] text-xs font-bold cursor-pointer inline-flex items-center gap-1.5"
                          >
                            <Globe size={13} /> Preview Event Site
                          </button>
                        </div>
                      </div>

                  <div className="pf-card grid sm:grid-cols-4 gap-2">
                    <input
                      className="pf-input mb-0 sm:col-span-1"
                      placeholder="Guest name..."
                      value={guestName}
                      onChange={(e) => setGuestName(e.target.value)}
                    />
                    <input
                      className="pf-input mb-0 sm:col-span-1"
                      placeholder="Email (for RSVP)..."
                      type="email"
                      value={guestEmail}
                      onChange={(e) => setGuestEmail(e.target.value)}
                    />
                    <select
                      className="pf-input mb-0"
                      value={guestGroup}
                      onChange={(e) => setGuestGroup(e.target.value)}
                    >
                      <option>Family</option>
                      <option>Friends</option>
                      <option>Colleagues</option>
                      <option>VIP</option>
                    </select>
                    <button
                      type="button"
                      className="pf-btn pf-btn-primary shrink-0"
                      onClick={() => {
                        if (!guestName.trim()) return
                        const maxGuests = entitlements.effectiveDefinition.maxGuestsPerEvent
                        if (maxGuests !== null && currentEvent.gl.length >= maxGuests) {
                          setUpgradeModal({
                            reason: `Your ${entitlements.effectiveDefinition.name} plan allows up to ${maxGuests} guests per event. Upgrade to Premium for up to 500 guests or Concierge/Planners for unlimited.`,
                            highlightPlan: "premium",
                          })
                          return
                        }
                        updateCurrentEvent((e) => ({
                          ...e,
                          gl: [
                            ...e.gl,
                            {
                              n: guestName.trim(),
                              email: guestEmail.trim() || undefined,
                              g: guestGroup,
                              r: "Pending",
                              invited: false,
                            },
                          ],
                        }))
                        setGuestName("")
                        setGuestEmail("")
                        triggerToast("Guest added")
                      }}
                    >
                      Add Guest
                    </button>
                  </div>

                  <div className="space-y-2">
                    {currentEvent.gl.map((g, idx) => (
                      <div key={`${g.n}_${idx}`} className="pf-card flex flex-wrap justify-between items-center gap-2">
                        <div>
                          <span className="font-bold text-sm text-[#161616]">{g.n}</span>{" "}
                          <span className="pf-chip pf-chip-ink ml-1">{g.g}</span>
                          {g.email ? <span className="text-xs text-[#475467] ml-2">{g.email}</span> : null}
                        </div>
                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => {
                              updateCurrentEvent((e) => ({
                                ...e,
                                gl: e.gl.map((item, i) => (i === idx ? { ...item, invited: true } : item)),
                              }))
                              triggerToast(`Invitation sent to ${g.n}`)
                            }}
                            className={g.invited ? "pf-chip pf-chip-pink" : "pf-action-dark"}
                          >
                            {g.invited ? "Invited ✓" : "Send Invite"}
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              const next: Record<Rsvp, Rsvp> = { Pending: "Yes", Yes: "No", No: "Pending" }
                              updateCurrentEvent((e) => ({
                                ...e,
                                gl: e.gl.map((item, i) => (i === idx ? { ...item, r: next[item.r] } : item)),
                              }))
                            }}
                            className={`pf-chip cursor-pointer ${
                              g.r === "Yes" ? "pf-chip-pink" : g.r === "No" ? "pf-chip-red" : "pf-chip-ink"
                            }`}
                          >
                            RSVP: {g.r}
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                    </div>
                  ) : null}

                  {/* Gift Registry & Host Payout Account */}
                  {guestsSubTab === "registry" && !canAccessFeature(entitlements, "gifts")
                    ? renderUpgradeGate(
                        "gifts",
                        "Gift Registry & Direct Payouts",
                        "Let guests contribute toward your wishlist items or send cash gifts directly with Paystack on Premium."
                      )
                    : null}

                  {guestsSubTab === "registry" && canAccessFeature(entitlements, "gifts") ? (
                  <div className="pf-card space-y-5 pf-fade-in">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div>
                        <div className="flex items-center gap-2 font-extrabold text-[#161616]">
                          <Gift size={18} className="text-[#e0559f]" />
                          <span>Gift Registry ({(currentEvent.registry ?? []).length})</span>
                        </div>
                        <p className="text-xs text-[#475467] mt-0.5">
                          Share your gift link so guests can contribute to items or transfer directly to your account.
                        </p>
                      </div>
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="pf-chip pf-chip-pink tabular-nums">
                          Received:{" "}
                          {money(
                            (currentEvent.giftContributions ?? []).reduce(
                              (acc, c) => acc + (Number(c.amount) || 0),
                              0
                            )
                          )}
                        </span>
                        {(() => {
                          const gSlug =
                            (currentEvent.website?.subdomain ||
                              currentEvent.name
                                .toLowerCase()
                                .replace(/[^a-z0-9]+/g, "-")
                                .replace(/^-|-$/g, "")) || `event-${currentEvent.id}`
                          return (
                            <>
                              <button
                                type="button"
                                onClick={() => {
                                  const url = `${window.location.origin}/e/${gSlug}#registry`
                                  if (navigator.clipboard) navigator.clipboard.writeText(url).catch(() => {})
                                  triggerToast("Gift Registry link copied")
                                }}
                                className="pf-action-dark inline-flex items-center gap-1"
                              >
                                <Copy size={12} /> Copy Gift Link
                              </button>
                              <a
                                href={`/e/${gSlug}#registry`}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="pf-action-pink inline-flex items-center gap-1"
                              >
                                <ExternalLink size={12} /> Open Gift Page
                              </a>
                            </>
                          )
                        })()}
                      </div>
                    </div>

                    {/* Host Account Details for Guests */}
                    <div className="p-4 rounded-2xl bg-[#fdf4e8] border border-[#161616] space-y-3">
                      <div className="flex items-center justify-between gap-2">
                        <div className="text-xs font-extrabold uppercase tracking-wider text-[#161616] flex items-center gap-1.5">
                          <Wallet size={14} className="text-[#e0559f]" />
                          Your Payout / Account Details
                        </div>
                        <span className="text-[11px] font-semibold text-[#475467]">
                          Displayed on your public Gift Page
                        </span>
                      </div>
                      <div className="grid sm:grid-cols-2 gap-3">
                        <div>
                          <label className="pf-label">Bank / Mobile Money</label>
                          <input
                            className="pf-input mb-0"
                            placeholder="e.g. GTBank, OPay, MTN MoMo"
                            value={currentEvent.giftAccount?.bankName || ""}
                            onChange={(e) =>
                              updateCurrentEvent((ev) => ({
                                ...ev,
                                giftAccount: {
                                  bankName: e.target.value,
                                  accountNumber: ev.giftAccount?.accountNumber || "",
                                  accountName: ev.giftAccount?.accountName || "",
                                  paymentNote: ev.giftAccount?.paymentNote || "",
                                },
                              }))
                            }
                          />
                        </div>
                        <div>
                          <label className="pf-label">Account / Wallet Number</label>
                          <input
                            className="pf-input mb-0"
                            placeholder="e.g. 0123456789"
                            value={currentEvent.giftAccount?.accountNumber || ""}
                            onChange={(e) =>
                              updateCurrentEvent((ev) => ({
                                ...ev,
                                giftAccount: {
                                  bankName: ev.giftAccount?.bankName || "",
                                  accountNumber: e.target.value,
                                  accountName: ev.giftAccount?.accountName || "",
                                  paymentNote: ev.giftAccount?.paymentNote || "",
                                },
                              }))
                            }
                          />
                        </div>
                        <div>
                          <label className="pf-label">Account Holder Name</label>
                          <input
                            className="pf-input mb-0"
                            placeholder="e.g. Tola & Femi"
                            value={currentEvent.giftAccount?.accountName || ""}
                            onChange={(e) =>
                              updateCurrentEvent((ev) => ({
                                ...ev,
                                giftAccount: {
                                  bankName: ev.giftAccount?.bankName || "",
                                  accountNumber: ev.giftAccount?.accountNumber || "",
                                  accountName: e.target.value,
                                  paymentNote: ev.giftAccount?.paymentNote || "",
                                },
                              }))
                            }
                          />
                        </div>
                        <div>
                          <label className="pf-label">Transfer Note for Guests</label>
                          <input
                            className="pf-input mb-0"
                            placeholder="Include your full name in narration"
                            value={currentEvent.giftAccount?.paymentNote || ""}
                            onChange={(e) =>
                              updateCurrentEvent((ev) => ({
                                ...ev,
                                giftAccount: {
                                  bankName: ev.giftAccount?.bankName || "",
                                  accountNumber: ev.giftAccount?.accountNumber || "",
                                  accountName: ev.giftAccount?.accountName || "",
                                  paymentNote: e.target.value,
                                },
                              }))
                            }
                          />
                        </div>
                      </div>
                    </div>

                    {/* Add Gift Item */}
                    <div className="p-4 rounded-2xl border border-[#161616]/20 bg-[#fcfcfd] space-y-3">
                      <div className="text-xs font-extrabold uppercase tracking-wider text-[#161616]">
                        Add Registry Gift Item
                      </div>
                      <div className="grid sm:grid-cols-2 gap-3">
                        <div>
                          <label className="pf-label">Gift Item Name</label>
                          <input
                            className="pf-input mb-0"
                            placeholder="e.g. Espresso Machine, Honeymoon Fund"
                            value={regName}
                            onChange={(e) => setRegName(e.target.value)}
                          />
                        </div>
                        <div>
                          <label className="pf-label">Target Amount ({currencySymbol})</label>
                          <input
                            type="number"
                            className="pf-input mb-0"
                            placeholder="e.g. 250000"
                            value={regPrice}
                            onChange={(e) => setRegPrice(e.target.value)}
                          />
                        </div>
                        <div>
                          <label className="pf-label">Category / Store Note</label>
                          <input
                            className="pf-input mb-0"
                            placeholder="e.g. Kitchen, Travel, Home"
                            value={regNote}
                            onChange={(e) => setRegNote(e.target.value)}
                          />
                        </div>
                        <div>
                          <label className="pf-label">Item Photo</label>
                          <div className="flex gap-2 items-center">
                            {regImage ? (
                              <img
                                src={regImage}
                                alt="Preview"
                                className="w-11 h-11 rounded-xl object-cover border border-[#161616] shrink-0"
                              />
                            ) : null}
                            <input
                              className="pf-input mb-0 flex-1"
                              placeholder="Paste URL or upload..."
                              value={regImage}
                              onChange={(e) => setRegImage(e.target.value)}
                            />
                            <label className="px-3.5 py-3 rounded-xl border border-[#161616] bg-[#fdf4e8] text-xs font-extrabold cursor-pointer shrink-0">
                              Upload
                              <input
                                type="file"
                                accept="image/*"
                                className="hidden"
                                onChange={(e) => readImageFile(e.target.files?.[0], setRegImage)}
                              />
                            </label>
                          </div>
                        </div>
                      </div>
                      <button
                        type="button"
                        className="pf-btn pf-btn-navy"
                        onClick={() => {
                          if (!regName.trim()) return
                          const item: RegistryItem = {
                            id: `reg_${Date.now()}`,
                            name: regName.trim(),
                            price: Number(regPrice) || 0,
                            note: regNote.trim() || "Gift",
                            imageUrl: regImage.trim() || "/partyhub-discovery.png",
                          }
                          updateCurrentEvent((e) => ({
                            ...e,
                            registry: [...(e.registry ?? []), item],
                          }))
                          setRegName("")
                          setRegPrice("")
                          setRegNote("")
                          setRegImage("")
                          triggerToast("Added to gift registry")
                        }}
                      >
                        <Plus size={15} /> Add Gift Item
                      </button>
                    </div>

                    {(currentEvent.registry ?? []).length === 0 ? (
                      <p className="text-xs text-[#475467]">
                        No registry items yet. Add gifts with photos so guests can contribute toward them or send a custom gift to your account.
                      </p>
                    ) : (
                      <div className="space-y-2">
                        {(currentEvent.registry ?? []).map((item) => {
                          const itemContribs = (currentEvent.giftContributions ?? []).filter(
                            (c) => c.itemId === item.id
                          )
                          const giftedTotal = itemContribs.reduce((s, c) => s + (Number(c.amount) || 0), 0)
                          const pct =
                            item.price > 0 ? Math.min(100, Math.round((giftedTotal / item.price) * 100)) : 0
                          return (
                            <div
                              key={item.id}
                              className="p-3 rounded-xl bg-[#fdf4e8] border border-[#161616] space-y-2"
                            >
                              <div className="flex flex-wrap items-center justify-between gap-3">
                                <div className="flex items-center gap-3 min-w-0">
                                  <img
                                    src={item.imageUrl || "/partyhub-discovery.png"}
                                    alt={item.name}
                                    className="w-14 h-14 rounded-xl object-cover border border-[#161616] shrink-0 bg-white"
                                  />
                                  <div className="min-w-0">
                                    <div className="font-bold text-sm text-[#161616] truncate">{item.name}</div>
                                    <div className="text-xs text-[#475467] tabular-nums">
                                      Goal: {item.price > 0 ? money(item.price) : "Any amount"} · {item.note}
                                    </div>
                                    <div className="text-[11px] font-bold text-[#b8357c] tabular-nums mt-0.5">
                                      Gifted: {money(giftedTotal)} ({itemContribs.length}{" "}
                                      {itemContribs.length === 1 ? "gift" : "gifts"})
                                    </div>
                                  </div>
                                </div>
                                <div className="flex items-center gap-2">
                                  <button
                                    type="button"
                                    aria-label="Remove registry item"
                                    onClick={() => {
                                      updateCurrentEvent((e) => ({
                                        ...e,
                                        registry: (e.registry ?? []).filter((r) => r.id !== item.id),
                                      }))
                                      triggerToast("Gift removed from registry")
                                    }}
                                    className="p-1.5 rounded-lg text-[#475467] hover:text-[#D92D20] cursor-pointer"
                                  >
                                    <Trash2 size={14} />
                                  </button>
                                </div>
                              </div>
                              {item.price > 0 ? (
                                <div className="w-full h-2 rounded-full bg-white border border-[#161616]/20 overflow-hidden">
                                  <div
                                    className="h-full bg-[#e0559f]"
                                    style={{ width: `${pct}%` }}
                                  />
                                </div>
                              ) : null}
                            </div>
                          )
                        })}
                      </div>
                    )}

                    {/* Record Offline / Received Gift & Contributions Log */}
                    <div className="pt-4 border-t border-[#E4E7EC] space-y-3">
                      <div className="text-xs font-extrabold uppercase tracking-wider text-[#161616]">
                        Record a Received Gift / Transfer
                      </div>
                      <div className="grid sm:grid-cols-2 gap-2.5">
                        <input
                          className="pf-input mb-0"
                          placeholder="Giver name (e.g. Uncle Tunde)"
                          value={hostGiftGiver}
                          onChange={(e) => setHostGiftGiver(e.target.value)}
                        />
                        <input
                          type="number"
                          className="pf-input mb-0"
                          placeholder={`Amount (${currencySymbol})`}
                          value={hostGiftAmount}
                          onChange={(e) => setHostGiftAmount(e.target.value)}
                        />
                        <select
                          className="pf-input mb-0"
                          value={hostGiftItemId}
                          onChange={(e) => setHostGiftItemId(e.target.value)}
                        >
                          <option value="custom">Custom Cash / Direct Gift</option>
                          {(currentEvent.registry ?? []).map((item) => (
                            <option key={item.id} value={item.id}>
                              Toward: {item.name}
                            </option>
                          ))}
                        </select>
                        <select
                          className="pf-input mb-0"
                          value={hostGiftMethod}
                          onChange={(e) => setHostGiftMethod(e.target.value)}
                        >
                          <option value="Bank Transfer">Bank Transfer</option>
                          <option value="Mobile Money">Mobile Money</option>
                          <option value="Cash">Cash</option>
                          <option value="Physical Gift">Physical Gift</option>
                        </select>
                      </div>
                      <div className="flex flex-col sm:flex-row gap-2">
                        <input
                          className="pf-input mb-0 flex-1"
                          placeholder="Optional note or wish..."
                          value={hostGiftMessage}
                          onChange={(e) => setHostGiftMessage(e.target.value)}
                        />
                        <button
                          type="button"
                          className="pf-action-dark shrink-0"
                          onClick={() => {
                            const amt = Number(hostGiftAmount) || 0
                            if (!hostGiftGiver.trim() || amt <= 0) {
                              triggerToast("Enter giver name and amount")
                              return
                            }
                            const matched = (currentEvent.registry ?? []).find(
                              (r) => r.id === hostGiftItemId
                            )
                            const entry: GiftContribution = {
                              id: `gift_${Date.now()}`,
                              itemId: matched?.id,
                              itemName: matched ? matched.name : "Custom Cash Gift",
                              giverName: hostGiftGiver.trim(),
                              amount: amt,
                              message: hostGiftMessage.trim() || undefined,
                              method: hostGiftMethod,
                              date: isoDate(new Date()),
                            }
                            updateCurrentEvent((ev) => ({
                              ...ev,
                              giftContributions: [entry, ...(ev.giftContributions ?? [])],
                            }))
                            setHostGiftGiver("")
                            setHostGiftAmount("")
                            setHostGiftMessage("")
                            triggerToast("Gift recorded")
                          }}
                        >
                          Log Gift
                        </button>
                      </div>

                      <div className="text-xs font-extrabold uppercase tracking-wider text-[#161616] pt-2">
                        Gifts &amp; Contributions Received ({(currentEvent.giftContributions ?? []).length})
                      </div>
                      {(currentEvent.giftContributions ?? []).length === 0 ? (
                        <p className="text-xs text-[#475467]">
                          When guests send gifts from your event website or you log one above, their gifts and messages appear here.
                        </p>
                      ) : (
                        <div className="space-y-2 max-h-60 overflow-y-auto pr-1">
                          {(currentEvent.giftContributions ?? []).map((c) => (
                            <div
                              key={c.id}
                              className="p-2.5 rounded-xl bg-white border border-[#161616]/20 flex flex-wrap items-center justify-between gap-2"
                            >
                              <div className="min-w-0">
                                <div className="text-xs font-bold text-[#161616]">
                                  {c.giverName} <span className="text-[#475467] font-normal">gifted</span>{" "}
                                  {c.itemName}
                                </div>
                                {c.message ? (
                                  <div className="text-[11px] text-[#475467] italic truncate">
                                    “{c.message}”
                                  </div>
                                ) : null}
                                <div className="text-[10px] text-[#475467]">
                                  {c.method} · {c.date}
                                </div>
                              </div>
                              <div className="flex items-center gap-2">
                                <span className="pf-chip pf-chip-pink tabular-nums">{money(c.amount)}</span>
                                <button
                                  type="button"
                                  aria-label="Remove contribution"
                                  onClick={() => {
                                    updateCurrentEvent((ev) => ({
                                      ...ev,
                                      giftContributions: (ev.giftContributions ?? []).filter(
                                        (item) => item.id !== c.id
                                      ),
                                    }))
                                    triggerToast("Gift entry removed")
                                  }}
                                  className="p-1 rounded text-[#475467] hover:text-[#D92D20] cursor-pointer"
                                >
                                  <Trash2 size={13} />
                                </button>
                              </div>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>
                  ) : null}

                  {guestsSubTab === "souvenirs" && !canAccessFeature(entitlements, "souvenirs")
                    ? renderUpgradeGate(
                        "souvenirs",
                        "Souvenirs & Party Favors Tracker",
                        "Plan takeaway favors, track vendor souvenir packs, and manage guest quantities on Premium."
                      )
                    : null}

                  {guestsSubTab === "souvenirs" && canAccessFeature(entitlements, "souvenirs") ? (
                  <div className="pf-card bg-[#fdf4e8] pf-fade-in space-y-3">
                    <div>
                      <div className="flex items-center gap-2 font-extrabold text-[#161616]">
                        <Sparkles size={18} className="text-[#e0559f]" />
                        <span>Event Souvenirs &amp; Party Favors (For Your Guests)</span>
                      </div>
                      <p className="text-xs text-[#475467] mt-0.5">
                        Plan takeaway favors and thank-you packs you will hand out to guests attending your event.
                      </p>
                    </div>
                    <div>
                      <label className="pf-label">Unit Cost per Favor ({currencySymbol})</label>
                      <input
                        type="number"
                        className="pf-input mb-0"
                        value={currentEvent.souv.unit || ""}
                        onChange={(ev) => {
                          const val = Number(ev.target.value) || 0
                          updateCurrentEvent((e) => ({ ...e, souv: { ...e.souv, unit: val } }))
                        }}
                      />
                    </div>
                    <div className="text-xs text-[#475467] mb-3 tabular-nums">
                      Quantity for {currentEvent.guests} guests: <b>{currentEvent.guests} pcs</b> · Total:{" "}
                      <b className="text-[#161616]">{money(currentEvent.guests * currentEvent.souv.unit)}</b>
                    </div>
                    <div className="flex flex-wrap gap-2">
                      <button
                        type="button"
                        onClick={() => {
                          const cycle: Record<SouvenirState, SouvenirState> = {
                            Idea: "Ordered",
                            Ordered: "Delivered",
                            Delivered: "Idea",
                          }
                          updateCurrentEvent((e) => ({
                            ...e,
                            souv: { ...e.souv, state: cycle[e.souv.state] },
                          }))
                        }}
                        className="pf-chip pf-chip-pink cursor-pointer"
                      >
                        Status: {currentEvent.souv.state}
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          const total = currentEvent.guests * currentEvent.souv.unit
                          if (total > 0) {
                            updateCurrentEvent((e) => ({
                              ...e,
                              exp: [...e.exp, { cat: "Souvenirs", amt: total, note: "Guest Souvenirs" }],
                            }))
                            triggerToast("Added to Souvenirs budget")
                          }
                        }}
                        className="pf-action-dark"
                      >
                        Log to Budget
                      </button>
                    </div>

                    {/* Vendor Souvenir Suggestions & Shop */}
                    {vendorCatalog.some((v) => v.souvenirs.length > 0) ? (
                      <div className="pt-4 border-t border-[#161616]/15 space-y-2.5">
                        <div className="text-xs font-extrabold uppercase tracking-wider text-[#161616]">
                          Vendor Souvenir Suggestions &amp; Shop
                        </div>
                        <div className="grid sm:grid-cols-2 gap-3">
                          {vendorCatalog
                            .flatMap((v) => v.souvenirs)
                            .map((item) => (
                              <div
                                key={item.id}
                                className="p-3 rounded-xl bg-white border border-[#161616] flex items-center justify-between gap-3"
                              >
                                <div className="flex items-center gap-2.5 min-w-0">
                                  <img
                                    src={item.imageUrl || "/partyhub-profile.png"}
                                    alt={item.title}
                                    className="w-12 h-12 rounded-xl object-cover border border-[#161616] shrink-0"
                                  />
                                  <div className="min-w-0">
                                    <div className="text-xs font-extrabold text-[#161616] truncate">
                                      {item.title}
                                    </div>
                                    <div className="text-[11px] text-[#475467] truncate">
                                      By {item.vendorName}
                                    </div>
                                    <span className="text-[11px] font-bold text-[#b8357c]">
                                      {item.isFree ? "Free Idea" : `${money(item.price)} / pc`}
                                    </span>
                                  </div>
                                </div>
                                <button
                                  type="button"
                                  onClick={() => {
                                    if (!item.isFree && item.price > 0) {
                                      updateCurrentEvent((e) => ({
                                        ...e,
                                        souv: { ...e.souv, unit: item.price },
                                      }))
                                      triggerToast(`Applied ${item.title} (${money(item.price)}/pc)`)
                                    } else {
                                      triggerToast(`Saved idea: ${item.title}`)
                                    }
                                  }}
                                  className="pf-action-dark shrink-0"
                                >
                                  {item.isFree ? "Use Idea" : "Select"}
                                </button>
                              </div>
                            ))}
                        </div>
                      </div>
                    ) : null}
                  </div>
                  ) : null}
                </div>
              ) : null}

              {/* CUSTOM EVENT WEBSITE TAB */}
              {state.tab === "website" && !canAccessFeature(entitlements, "website")
                ? renderUpgradeGate(
                    "website",
                    "Custom Event Website, RSVPs & QR Gallery",
                    "Publish a bespoke wedding or event website with live countdown, RSVPs, gift registry, and QR digital gallery on Premium."
                  )
                : null}

              {state.tab === "website" && canAccessFeature(entitlements, "website") ? (
                (() => {
                  const theme = EVENT_WEBSITE_THEMES[currentEvent.cat] ?? EVENT_WEBSITE_THEMES.Wedding
                  const site = normalizeWebsiteConfig(currentEvent.website, {
                    name: currentEvent.name,
                    loc: currentEvent.loc,
                    headline: theme.defaultHeadline,
                    welcomeMessage: theme.defaultMessage,
                    dressCode: theme.defaultDressCode,
                    primaryColor: theme.bg,
                    accentColor: theme.accent,
                    schedule: theme.schedule,
                  })
                  const cleanSlug = site.subdomain
                  const subdomainUrl = `https://${cleanSlug}.planfori.com`
                  const localLivePath = `/e/${cleanSlug}`

                  const patchSite = (patch: Partial<EventWebsiteConfig>) => {
                    updateCurrentEvent((ev) => ({
                      ...ev,
                      website: { ...site, ...patch },
                    }))
                  }

                  const moveItem = <T,>(arr: T[], idx: number, dir: -1 | 1): T[] => {
                    const next = [...arr]
                    const j = idx + dir
                    if (j < 0 || j >= next.length) return next
                    ;[next[idx], next[j]] = [next[j], next[idx]]
                    return next
                  }

                  if (!site.created && !websiteWizardOpen) {
                    return (
                      <div className="pf-card max-w-xl mx-auto text-center py-12 px-6 space-y-5 pf-fade-in">
                        <div className="w-14 h-14 rounded-2xl bg-[#161616] text-[#ffadd9] inline-flex items-center justify-center mx-auto">
                          <Globe size={26} />
                        </div>
                        <div className="space-y-2">
                          <span className="pf-chip pf-chip-pink">{currentEvent.cat} Website</span>
                          <h2 className="text-2xl font-extrabold text-[#161616]">
                            Create your custom event website
                          </h2>
                          <p className="text-sm text-[#475467] max-w-md mx-auto leading-relaxed">
                            Set up your couple or host title, choose a color theme, upload your hero and love story photos, and publish a live RSVP &amp; gift website in a few guided steps.
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={() => {
                            setWebsiteWizardStep(0)
                            setWebsiteWizardOpen(true)
                          }}
                          className="pf-btn pf-btn-primary pf-cta-float px-7"
                        >
                          <Sparkles size={16} /> Create Event Website
                        </button>
                      </div>
                    )
                  }

                  const fullWebsiteUrl =
                    typeof window !== "undefined"
                      ? `${window.location.origin}${localLivePath}`
                      : subdomainUrl

                  return (
                    <div className="max-w-6xl mx-auto space-y-5">
                      {/* Organized Website Action Bar */}
                      <div className="pf-card flex flex-wrap items-center justify-between gap-3">
                        <div className="min-w-0">
                          <div className="flex items-center gap-2">
                            <h2 className="text-lg font-extrabold text-[#161616] truncate">
                              {site.coupleNames || currentEvent.name}
                            </h2>
                            <span className="pf-chip pf-chip-pink">{currentEvent.cat}</span>
                          </div>
                          <p className="text-xs text-[#475467] truncate mt-0.5">{fullWebsiteUrl}</p>
                        </div>
                        <div className="flex flex-wrap items-center gap-2">
                          <button
                            type="button"
                            onClick={() => {
                              setWebsiteWizardStep(0)
                              setWebsiteWizardOpen(true)
                            }}
                            className="pf-btn pf-btn-primary px-4 py-2 text-xs"
                          >
                            <Pencil size={13} /> Edit Website Details
                          </button>
                          <button
                            type="button"
                            onClick={() => setWebsiteStudioOpen((v) => !v)}
                            className={`pf-btn px-4 py-2 text-xs ${
                              websiteStudioOpen ? "pf-action-dark" : "pf-btn-outline"
                            }`}
                          >
                            <SlidersHorizontal size={13} /> {websiteStudioOpen ? "Hide Customize" : "Customize Look & Sections"}
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              if (navigator.clipboard) navigator.clipboard.writeText(fullWebsiteUrl).catch(() => {})
                              triggerToast("Website URL copied")
                            }}
                            className="pf-btn pf-btn-outline px-4 py-2 text-xs"
                          >
                            <Copy size={13} /> Copy Website URL
                          </button>
                          <a
                            href={localLivePath}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="pf-action-dark inline-flex items-center gap-1.5 px-4 py-2"
                          >
                            <ExternalLink size={13} /> Go to Website
                          </a>
                        </div>
                      </div>

                      <div className={`grid gap-6 items-start ${websiteStudioOpen ? "lg:grid-cols-12" : "grid-cols-1"}`}>
                      {/* Host-Only Website Studio */}
                      {websiteStudioOpen ? (
                      <div className="lg:col-span-5 pf-card space-y-4">
                        <div className="flex items-center justify-between gap-2">
                          <div>
                            <h3 className="text-base font-extrabold text-[#161616]">Customize Studio</h3>
                            <p className="text-xs text-[#475467]">Fine-tune basics, look, content &amp; sections</p>
                          </div>
                          <button
                            type="button"
                            onClick={() => setWebsiteStudioOpen(false)}
                            className="p-1.5 rounded-lg hover:bg-[#fdf4e8] text-[#475467] cursor-pointer"
                            aria-label="Close customize panel"
                          >
                            <X size={15} />
                          </button>
                        </div>

                        {/* Segmented Builder Tabs */}
                        <div className="flex flex-wrap gap-1 p-1.5 rounded-2xl bg-[#fdf4e8] border border-[#161616]">
                          {(
                            [
                              ["basics", "Basics"],
                              ["look", "Look"],
                              ["content", "Content"],
                              ["sections", "Sections"],
                            ] as const
                          ).map(([key, label]) => (
                            <button
                              key={key}
                              type="button"
                              onClick={() => setWebsiteEditorTab(key)}
                              className={`flex-1 min-w-[68px] py-2 px-2 rounded-xl text-[11px] font-extrabold cursor-pointer transition-all ${
                                websiteEditorTab === key
                                  ? "bg-[#161616] text-[#ffadd9] shadow-sm"
                                  : "text-[#161616] hover:bg-white/70"
                              }`}
                            >
                              {label}
                            </button>
                          ))}
                        </div>

                        {websiteEditorTab === "basics" ? (
                          <div className="space-y-3.5 pf-fade-in">
                            <div>
                              <label className="pf-label">Custom Subdomain URL</label>
                              <div className="flex items-center rounded-xl border-[1.5px] border-[#cbd2df] bg-white overflow-hidden focus-within:border-[#161616] focus-within:shadow-[0_0_0_3.5px_rgba(255,173,217,0.55)]">
                                <input
                                  className="flex-1 min-w-0 px-3.5 py-2.5 text-sm font-semibold text-[#161616] bg-transparent outline-none"
                                  value={site.subdomain}
                                  onChange={(e) => patchSite({ subdomain: e.target.value })}
                                  placeholder="tola-and-femi"
                                />
                                <span className="px-3 py-2.5 bg-[#fdf4e8] border-l border-[#cbd2df] text-xs font-extrabold text-[#475467] shrink-0">
                                  .planfori.com
                                </span>
                              </div>
                              <div className="mt-2 p-2.5 rounded-xl bg-[#fdf4e8] border border-[#161616] flex flex-wrap items-center justify-between gap-2">
                                <span className="text-xs font-bold text-[#161616] truncate">{subdomainUrl}</span>
                                <div className="flex items-center gap-1.5">
                                  <button
                                    type="button"
                                    onClick={() => {
                                      if (navigator.clipboard) navigator.clipboard.writeText(subdomainUrl).catch(() => {})
                                      triggerToast("Subdomain URL copied")
                                    }}
                                    className="pf-action-dark inline-flex items-center gap-1"
                                  >
                                    <Copy size={12} /> Copy
                                  </button>
                                  <a
                                    href={localLivePath}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="pf-action-pink inline-flex items-center gap-1"
                                  >
                                    <ExternalLink size={12} /> Open Guest Site
                                  </a>
                                </div>
                              </div>
                            </div>

                            <div>
                              <label className="pf-label">Couple / Host Title</label>
                              <input
                                className="pf-input mb-0"
                                value={site.coupleNames}
                                onChange={(e) => patchSite({ coupleNames: e.target.value })}
                                placeholder="e.g. Tomi & Dayo"
                              />
                            </div>

                            <label className="flex items-center justify-between gap-2 p-3 rounded-xl border border-[#161616] bg-[#fdf4e8] text-xs font-extrabold text-[#161616] cursor-pointer">
                              <span>Botanical Floral Corners</span>
                              <input
                                type="checkbox"
                                className="w-4 h-4 accent-[#e0559f]"
                                checked={site.showFlorals}
                                onChange={(e) => patchSite({ showFlorals: e.target.checked })}
                              />
                            </label>

                            <div className="grid grid-cols-2 gap-2.5">
                              <div>
                                <label className="pf-label">Start Time</label>
                                <input
                                  type="time"
                                  className="pf-input mb-0"
                                  value={site.startTime}
                                  onChange={(e) => patchSite({ startTime: e.target.value })}
                                />
                              </div>
                              <div>
                                <label className="pf-label">Hashtag</label>
                                <input
                                  className="pf-input mb-0"
                                  value={site.hashtag}
                                  onChange={(e) => patchSite({ hashtag: e.target.value })}
                                  placeholder="#TolaAndFemi"
                                />
                              </div>
                            </div>

                            <div>
                              <label className="pf-label">Opening Tagline</label>
                              <input
                                className="pf-input mb-0"
                                value={site.headline}
                                onChange={(e) => patchSite({ headline: e.target.value })}
                                placeholder="We are getting married"
                              />
                            </div>

                            <div>
                              <label className="pf-label">Welcome Message</label>
                              <textarea
                                className="pf-input mb-0"
                                value={site.welcomeMessage}
                                onChange={(e) => patchSite({ welcomeMessage: e.target.value })}
                              />
                            </div>

                            <div className="grid sm:grid-cols-2 gap-2.5">
                              <div>
                                <label className="pf-label">Venue Address</label>
                                <input
                                  className="pf-input mb-0"
                                  value={site.venueAddress}
                                  onChange={(e) => patchSite({ venueAddress: e.target.value })}
                                />
                              </div>
                              <div>
                                <label className="pf-label">Dress Code Summary</label>
                                <input
                                  className="pf-input mb-0"
                                  value={site.dressCode}
                                  onChange={(e) => patchSite({ dressCode: e.target.value })}
                                />
                              </div>
                            </div>
                          </div>
                        ) : null}

                        {websiteEditorTab === "look" ? (
                          <div className="space-y-4 pf-fade-in">
                            <div>
                              <label className="pf-label">Editorial Colour Themes</label>
                              <div className="flex flex-wrap gap-1.5 mb-3">
                                {Object.entries(WEBSITE_THEMES).map(([label, t]) => (
                                  <button
                                    key={label}
                                    type="button"
                                    onClick={() =>
                                      patchSite({
                                        primaryColor: t.primary,
                                        accentColor: t.accent,
                                        surfaceColor: t.surface,
                                        inkColor: t.ink,
                                      })
                                    }
                                    className="px-3 py-1.5 rounded-full border border-[#161616] bg-white text-xs font-bold cursor-pointer inline-flex items-center gap-1.5 hover:bg-[#fdf4e8]"
                                  >
                                    <span className="w-3 h-3 rounded-full" style={{ background: t.primary }} />
                                    <span className="w-3 h-3 rounded-full" style={{ background: t.accent }} />
                                    {label}
                                  </button>
                                ))}
                              </div>
                              <div className="grid grid-cols-4 gap-2">
                                <label className="text-[11px] font-bold text-[#475467]">
                                  Primary
                                  <input
                                    type="color"
                                    value={site.primaryColor}
                                    onChange={(e) => patchSite({ primaryColor: e.target.value })}
                                    className="w-full h-9 rounded-xl border border-[#161616] cursor-pointer mt-1"
                                  />
                                </label>
                                <label className="text-[11px] font-bold text-[#475467]">
                                  Accent
                                  <input
                                    type="color"
                                    value={site.accentColor}
                                    onChange={(e) => patchSite({ accentColor: e.target.value })}
                                    className="w-full h-9 rounded-xl border border-[#161616] cursor-pointer mt-1"
                                  />
                                </label>
                                <label className="text-[11px] font-bold text-[#475467]">
                                  Background
                                  <input
                                    type="color"
                                    value={site.surfaceColor}
                                    onChange={(e) => patchSite({ surfaceColor: e.target.value })}
                                    className="w-full h-9 rounded-xl border border-[#161616] cursor-pointer mt-1"
                                  />
                                </label>
                                <label className="text-[11px] font-bold text-[#475467]">
                                  Text
                                  <input
                                    type="color"
                                    value={site.inkColor}
                                    onChange={(e) => patchSite({ inkColor: e.target.value })}
                                    className="w-full h-9 rounded-xl border border-[#161616] cursor-pointer mt-1"
                                  />
                                </label>
                              </div>
                            </div>

                            <label className="flex items-center justify-between gap-2 p-3 rounded-xl border border-[#161616] bg-[#fdf4e8] text-xs font-extrabold text-[#161616] cursor-pointer">
                              <span>Botanical Floral Corners</span>
                              <input
                                type="checkbox"
                                className="w-4 h-4 accent-[#e0559f]"
                                checked={site.showFlorals}
                                onChange={(e) => patchSite({ showFlorals: e.target.checked })}
                              />
                            </label>

                            <div className="grid grid-cols-2 gap-2.5">
                              <div>
                                <label className="pf-label">Cover Layout</label>
                                <select
                                  className="pf-input mb-0"
                                  value={site.heroLayout}
                                  onChange={(e) => {
                                    const v = e.target.value
                                    patchSite({
                                      heroLayout:
                                        v === "split" ? "split" : v === "full" ? "full" : "editorial",
                                    })
                                  }}
                                >
                                  <option value="editorial">Warm Cream Editorial</option>
                                  <option value="full">Full Editorial Cover</option>
                                  <option value="split">Split 50/50 Cover</option>
                                </select>
                              </div>
                              <div>
                                <label className="pf-label">Corner Radius ({site.radius}px)</label>
                                <input
                                  type="range"
                                  min={0}
                                  max={32}
                                  value={site.radius}
                                  onChange={(e) => patchSite({ radius: Number(e.target.value) })}
                                  className="w-full accent-[#e0559f] mt-3"
                                />
                              </div>
                            </div>

                            <div>
                              <label className="pf-label">Hero Cover Photo</label>
                              <div className="flex gap-2 items-center">
                                {site.heroImageUrl ? (
                                  <img
                                    src={site.heroImageUrl}
                                    alt="Hero preview"
                                    className="w-11 h-11 rounded-xl object-cover border border-[#161616] shrink-0"
                                  />
                                ) : null}
                                <input
                                  className="pf-input mb-0 flex-1"
                                  value={site.heroImageUrl}
                                  onChange={(e) => patchSite({ heroImageUrl: e.target.value })}
                                  placeholder="Image URL or upload..."
                                />
                                <label className="px-3.5 py-3 rounded-xl border border-[#161616] bg-[#fdf4e8] text-xs font-extrabold cursor-pointer shrink-0">
                                  Upload
                                  <input
                                    type="file"
                                    accept="image/*"
                                    className="hidden"
                                    onChange={(e) =>
                                      readImageFile(e.target.files?.[0], (url) => patchSite({ heroImageUrl: url }))
                                    }
                                  />
                                </label>
                              </div>
                            </div>

                            <div className="grid grid-cols-3 gap-2">
                              <div>
                                <label className="pf-label">Script Font</label>
                                <select
                                  className="pf-input mb-0 text-xs"
                                  value={site.scriptFont}
                                  onChange={(e) => patchSite({ scriptFont: e.target.value })}
                                >
                                  {WEBSITE_FONTS.script.map((f) => (
                                    <option key={f} value={f}>{f}</option>
                                  ))}
                                </select>
                              </div>
                              <div>
                                <label className="pf-label">Heading Font</label>
                                <select
                                  className="pf-input mb-0 text-xs"
                                  value={site.headFont}
                                  onChange={(e) => patchSite({ headFont: e.target.value })}
                                >
                                  {WEBSITE_FONTS.head.map((f) => (
                                    <option key={f} value={f}>{f}</option>
                                  ))}
                                </select>
                              </div>
                              <div>
                                <label className="pf-label">Body Font</label>
                                <select
                                  className="pf-input mb-0 text-xs"
                                  value={site.bodyFont}
                                  onChange={(e) => patchSite({ bodyFont: e.target.value })}
                                >
                                  {WEBSITE_FONTS.body.map((f) => (
                                    <option key={f} value={f}>{f}</option>
                                  ))}
                                </select>
                              </div>
                            </div>
                          </div>
                        ) : null}

                        {websiteEditorTab === "content" ? (
                          <div className="space-y-4 max-h-[560px] overflow-y-auto pr-1 pf-fade-in">
                            <div className="p-3 rounded-2xl bg-[#fdf4e8] border border-[#161616] space-y-2.5">
                              <label className="flex items-center justify-between text-xs font-extrabold text-[#161616] cursor-pointer">
                                <span>Wax-Seal Envelope Invitation</span>
                                <input
                                  type="checkbox"
                                  className="w-4 h-4 accent-[#e0559f]"
                                  checked={site.envelope}
                                  onChange={(e) => patchSite({ envelope: e.target.checked })}
                                />
                              </label>
                              <input
                                className="pf-input mb-0"
                                placeholder="Families line..."
                                value={site.families}
                                onChange={(e) => patchSite({ families: e.target.value })}
                              />
                              <input
                                className="pf-input mb-0"
                                placeholder="Invitation wording..."
                                value={site.inviteText}
                                onChange={(e) => patchSite({ inviteText: e.target.value })}
                              />
                            </div>

                            <div className="space-y-2">
                              <div className="flex items-center justify-between">
                                <label className="pf-label mb-0">Our Story Cards ({site.storyCards.length})</label>
                                <button
                                  type="button"
                                  className="pf-action-dark"
                                  onClick={() =>
                                    patchSite({
                                      storyCards: [...site.storyCards, { title: "New chapter", text: "Write a short memory..." }],
                                    })
                                  }
                                >
                                  + Add Card
                                </button>
                              </div>
                              {site.storyCards.map((sc, idx) => (
                                <div key={idx} className="p-2.5 rounded-xl border border-[#161616]/25 bg-white space-y-1.5">
                                  <div className="flex gap-1.5 items-center">
                                    <input
                                      className="pf-input mb-0 flex-1"
                                      value={sc.title}
                                      onChange={(e) =>
                                        patchSite({
                                          storyCards: site.storyCards.map((item, i) =>
                                            i === idx ? { ...item, title: e.target.value } : item
                                          ),
                                        })
                                      }
                                    />
                                    <button
                                      type="button"
                                      onClick={() =>
                                        patchSite({ storyCards: site.storyCards.filter((_, i) => i !== idx) })
                                      }
                                      className="p-1.5 text-[#D92D20] cursor-pointer"
                                      aria-label="Remove story card"
                                    >
                                      <Trash2 size={14} />
                                    </button>
                                  </div>
                                  <textarea
                                    className="pf-input mb-0"
                                    value={sc.text}
                                    onChange={(e) =>
                                      patchSite({
                                        storyCards: site.storyCards.map((item, i) =>
                                          i === idx ? { ...item, text: e.target.value } : item
                                        ),
                                      })
                                    }
                                  />
                                </div>
                              ))}
                            </div>

                            <div className="space-y-2">
                              <div className="flex items-center justify-between">
                                <label className="pf-label mb-0">Dress Code Swatches ({site.swatches.length})</label>
                                <button
                                  type="button"
                                  className="pf-action-dark"
                                  onClick={() =>
                                    patchSite({
                                      swatches: [...site.swatches, { name: "Gold", color: "#c79a52" }],
                                    })
                                  }
                                >
                                  + Swatch
                                </button>
                              </div>
                              <div className="space-y-1.5">
                                {site.swatches.map((sw, idx) => (
                                  <div key={idx} className="flex items-center gap-2">
                                    <input
                                      type="color"
                                      value={sw.color}
                                      onChange={(e) =>
                                        patchSite({
                                          swatches: site.swatches.map((item, i) =>
                                            i === idx ? { ...item, color: e.target.value } : item
                                          ),
                                        })
                                      }
                                      className="w-10 h-10 rounded-lg border border-[#161616] cursor-pointer shrink-0"
                                    />
                                    <input
                                      className="pf-input mb-0 flex-1"
                                      value={sw.name}
                                      onChange={(e) =>
                                        patchSite({
                                          swatches: site.swatches.map((item, i) =>
                                            i === idx ? { ...item, name: e.target.value } : item
                                          ),
                                        })
                                      }
                                    />
                                    <button
                                      type="button"
                                      onClick={() =>
                                        patchSite({ swatches: site.swatches.filter((_, i) => i !== idx) })
                                      }
                                      className="p-1.5 text-[#D92D20] cursor-pointer"
                                    >
                                      <Trash2 size={14} />
                                    </button>
                                  </div>
                                ))}
                              </div>
                              <textarea
                                className="pf-input mb-0"
                                placeholder="Aso-ebi details (leave blank to hide)..."
                                value={site.asoebi}
                                onChange={(e) => patchSite({ asoebi: e.target.value })}
                              />
                            </div>

                            <div className="p-3 rounded-2xl bg-[#fdf4e8] border border-[#161616] space-y-2">
                              <div className="text-xs font-extrabold uppercase tracking-wider text-[#161616]">
                                Guest RSVP Options
                              </div>
                              <div>
                                <label className="pf-label">Reply-by Date</label>
                                <input
                                  type="date"
                                  className="pf-input mb-0"
                                  value={site.rsvpBy}
                                  onChange={(e) => patchSite({ rsvpBy: e.target.value })}
                                />
                              </div>
                              <div className="grid grid-cols-3 gap-2 pt-1">
                                {(
                                  [
                                    ["askPlusOne", "Plus One"],
                                    ["askAsoebi", "Aso-ebi"],
                                    ["askMeal", "Meal Choice"],
                                  ] as const
                                ).map(([k, lbl]) => (
                                  <label key={k} className="flex items-center gap-1.5 text-xs font-bold cursor-pointer">
                                    <input
                                      type="checkbox"
                                      className="accent-[#e0559f]"
                                      checked={site[k]}
                                      onChange={(e) => patchSite({ [k]: e.target.checked })}
                                    />
                                    {lbl}
                                  </label>
                                ))}
                              </div>
                              {site.askMeal ? (
                                <input
                                  className="pf-input mb-0"
                                  placeholder="Meal options (comma separated)"
                                  value={site.meals}
                                  onChange={(e) => patchSite({ meals: e.target.value })}
                                />
                              ) : null}
                            </div>

                            <div className="space-y-2">
                              <div className="flex items-center justify-between">
                                <label className="pf-label mb-0">Guest FAQs ({site.faqs.length})</label>
                                <button
                                  type="button"
                                  className="pf-action-dark"
                                  onClick={() =>
                                    patchSite({ faqs: [...site.faqs, { q: "New question?", a: "Answer here." }] })
                                  }
                                >
                                  + Add FAQ
                                </button>
                              </div>
                              {site.faqs.map((fq, idx) => (
                                <div key={idx} className="p-2.5 rounded-xl border border-[#161616]/25 bg-white space-y-1.5">
                                  <div className="flex gap-1.5 items-center">
                                    <input
                                      className="pf-input mb-0 flex-1"
                                      value={fq.q}
                                      onChange={(e) =>
                                        patchSite({
                                          faqs: site.faqs.map((item, i) =>
                                            i === idx ? { ...item, q: e.target.value } : item
                                          ),
                                        })
                                      }
                                    />
                                    <button
                                      type="button"
                                      onClick={() => patchSite({ faqs: site.faqs.filter((_, i) => i !== idx) })}
                                      className="p-1.5 text-[#D92D20] cursor-pointer"
                                    >
                                      <Trash2 size={14} />
                                    </button>
                                  </div>
                                  <input
                                    className="pf-input mb-0"
                                    value={fq.a}
                                    onChange={(e) =>
                                      patchSite({
                                        faqs: site.faqs.map((item, i) =>
                                          i === idx ? { ...item, a: e.target.value } : item
                                        ),
                                      })
                                    }
                                  />
                                </div>
                              ))}
                            </div>
                          </div>
                        ) : null}

                        {websiteEditorTab === "sections" ? (
                          <div className="space-y-2 pf-fade-in">
                            <p className="text-xs text-[#475467]">
                              Show, hide, and reorder sections on your guest website.
                            </p>
                            {site.sections.map(([secKey, enabled], idx) => (
                              <div
                                key={secKey}
                                className="flex items-center justify-between gap-2 p-2.5 rounded-xl border border-[#161616] bg-[#fdf4e8]"
                              >
                                <label className="flex items-center gap-2 text-xs font-extrabold text-[#161616] cursor-pointer flex-1">
                                  <input
                                    type="checkbox"
                                    className="w-4 h-4 accent-[#e0559f]"
                                    checked={enabled}
                                    onChange={(e) =>
                                      patchSite({
                                        sections: site.sections.map((pair, i) =>
                                          i === idx ? [pair[0], e.target.checked] : pair
                                        ),
                                      })
                                    }
                                  />
                                  {SECTION_LABELS[secKey]}
                                </label>
                                <div className="flex items-center gap-1">
                                  <button
                                    type="button"
                                    onClick={() => patchSite({ sections: moveItem(site.sections, idx, -1) })}
                                    className="px-2 py-1 rounded-lg border border-[#161616] bg-white text-[10px] font-bold cursor-pointer"
                                  >
                                    Up
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => patchSite({ sections: moveItem(site.sections, idx, 1) })}
                                    className="px-2 py-1 rounded-lg border border-[#161616] bg-white text-[10px] font-bold cursor-pointer"
                                  >
                                    Down
                                  </button>
                                </div>
                              </div>
                            ))}
                          </div>
                        ) : null}
                      </div>
                      ) : null}

                      {/* Live Interactive Guest Website Preview */}
                      <div className={`${websiteStudioOpen ? "lg:col-span-7" : "w-full"} space-y-3`}>
                        <div className="flex flex-wrap items-center justify-between gap-2 px-3 py-2 rounded-2xl bg-[#161616] text-white border border-[#161616]">
                          <div className="flex items-center gap-2 min-w-0">
                            <span className="w-2.5 h-2.5 rounded-full bg-[#ffadd9] shrink-0" />
                            <span className="text-xs font-bold truncate">{subdomainUrl}</span>
                          </div>
                          <div className="flex items-center gap-1.5 flex-wrap">
                            <button
                              type="button"
                              onClick={() => setWebsitePreviewMode("live")}
                              className={`px-2.5 py-1 rounded-full text-[11px] font-bold cursor-pointer ${
                                websitePreviewMode === "live" ? "bg-white text-[#161616]" : "text-white/80"
                              }`}
                            >
                              Actual Site
                            </button>
                            <button
                              type="button"
                              onClick={() => setWebsitePreviewMode("mock")}
                              className={`px-2.5 py-1 rounded-full text-[11px] font-bold cursor-pointer ${
                                websitePreviewMode === "mock" ? "bg-white text-[#161616]" : "text-white/80"
                              }`}
                            >
                              Quick Preview
                            </button>
                            <span className="h-3.5 w-px bg-white/20 mx-0.5" />
                            <button
                              type="button"
                              onClick={() => setPreviewDevice("desktop")}
                              className={`px-2.5 py-1 rounded-full text-[11px] font-bold cursor-pointer ${
                                previewDevice === "desktop" ? "bg-[#ffadd9] text-[#161616]" : "text-white/80"
                              }`}
                            >
                              Desktop
                            </button>
                            <button
                              type="button"
                              onClick={() => setPreviewDevice("mobile")}
                              className={`px-2.5 py-1 rounded-full text-[11px] font-bold cursor-pointer ${
                                previewDevice === "mobile" ? "bg-[#ffadd9] text-[#161616]" : "text-white/80"
                              }`}
                            >
                              Mobile
                            </button>
                            {websitePreviewMode === "live" ? (
                              <button
                                type="button"
                                onClick={() => setPreviewRefreshKey((k) => k + 1)}
                                title="Reload actual website preview"
                                className="p-1.5 rounded-full text-white/80 hover:text-white hover:bg-white/10 cursor-pointer"
                              >
                                <RotateCcw size={12} />
                              </button>
                            ) : null}
                            <a
                              href={localLivePath}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="px-2.5 py-1 rounded-full bg-white text-[#161616] text-[11px] font-extrabold inline-flex items-center gap-1"
                            >
                              <ExternalLink size={11} /> Live
                            </a>
                          </div>
                        </div>

                        <div
                          className={`mx-auto transition-all duration-300 rounded-2xl overflow-hidden border-2 border-[#161616] bg-white shadow-[8px_8px_0_#161616] ${
                            previewDevice === "mobile" ? "max-w-[390px]" : "w-full"
                          }`}
                        >
                        {websitePreviewMode === "live" ? (
                          <iframe
                            ref={previewIframeRef}
                            key={`${cleanSlug}-${previewRefreshKey}`}
                            src={`${localLivePath}?preview=1`}
                            title={`${currentEvent.name} live website preview`}
                            className="w-full h-[760px] border-0 bg-white block"
                            onLoad={() => {
                              try {
                                previewIframeRef.current?.contentWindow?.postMessage(
                                  { type: "planfori-preview-update", event: currentEvent },
                                  window.location.origin,
                                )
                              } catch {
                                // Ignore
                              }
                            }}
                          />
                        ) : (
                        <>
                        <div
                          className="relative p-8 sm:p-10 text-center overflow-hidden"
                          style={{ background: site.primaryColor, color: "#ffffff" }}
                        >
                          {site.showFlorals ? (
                            <>
                              <BotanicalCorner
                                primaryColor={site.primaryColor}
                                accentColor={site.accentColor}
                                position="top-left"
                                className="w-28 h-28 absolute top-0 left-0 z-10 opacity-90"
                              />
                              <BotanicalCorner
                                primaryColor={site.primaryColor}
                                accentColor={site.accentColor}
                                position="top-right"
                                className="w-28 h-28 absolute top-0 right-0 z-10 opacity-90"
                              />
                            </>
                          ) : null}
                          {site.heroImageUrl ? (
                            <img
                              src={site.heroImageUrl}
                              alt={site.coupleNames}
                              className="absolute inset-0 w-full h-full object-cover opacity-30"
                            />
                          ) : null}
                          <div className="relative z-10">
                            <IntertwinedHeartsCrest color={site.accentColor} />
                            <h2 className="pf-disp-title text-3xl sm:text-5xl text-white mt-1">
                              {site.coupleNames}
                            </h2>
                            <p
                              className="pf-script-accent text-2xl sm:text-4xl mt-1"
                              style={{ color: site.accentColor }}
                            >
                              {site.headline}
                            </p>
                            <p className="text-xs sm:text-sm opacity-90 max-w-md mx-auto mt-3">
                              {site.welcomeMessage}
                            </p>
                            <div className="mt-4">
                              <EventCountdown
                                dateStr={currentEvent.date}
                                accentColor={site.accentColor}
                                compact
                              />
                            </div>
                            <div className="flex flex-wrap justify-center gap-2.5 mt-5 text-xs font-bold">
                              <span className="px-3 py-1.5 rounded-full bg-black/35 backdrop-blur-sm">
                                {formatDate(currentEvent.date)}
                              </span>
                              <span className="px-3 py-1.5 rounded-full bg-black/35 backdrop-blur-sm">
                                {site.venueAddress}
                              </span>
                              <span className="px-3 py-1.5 rounded-full bg-black/35 backdrop-blur-sm">
                                Dress Code: {site.dressCode}
                              </span>
                            </div>
                          </div>
                        </div>

                        <div className="p-6 space-y-6" style={{ background: site.surfaceColor }}>
                          {site.envelope ? (
                            <div className="py-2">
                              <WaxSealEnvelope
                                coupleNames={site.coupleNames}
                                initials={site.coupleNames
                                  .split(/&|and|\s+/)
                                  .filter(Boolean)
                                  .slice(0, 2)
                                  .map((w) => w[0]?.toUpperCase() || "")
                                  .join(" & ")}
                                families={site.families}
                                inviteText={site.inviteText}
                                dateText={formatDate(currentEvent.date)}
                                venueAddress={site.venueAddress}
                                primaryColor={site.primaryColor}
                                accentColor={site.accentColor}
                                scriptFont={site.scriptFont}
                                headFont={site.headFont}
                                radiusPx={`${site.radius}px`}
                                showFlorals={site.showFlorals}
                              />
                            </div>
                          ) : null}
                          {site.showStory ? (
                            <div className="p-4 rounded-2xl bg-white border border-[#161616] grid sm:grid-cols-3 gap-4 items-center">
                              {site.storyImageUrl ? (
                                <img
                                  src={site.storyImageUrl}
                                  alt={site.storyTitle}
                                  className="w-full h-32 rounded-xl object-cover border border-[#161616]"
                                />
                              ) : null}
                              <div className={site.storyImageUrl ? "sm:col-span-2" : "sm:col-span-3"}>
                                <h3 className="text-sm font-extrabold uppercase tracking-wider text-[#161616]">
                                  {site.storyTitle}
                                </h3>
                                <p className="text-xs text-[#475467] mt-1.5 leading-relaxed">
                                  {site.storyText}
                                </p>
                              </div>
                            </div>
                          ) : null}

                          {site.showGallery && (site.galleryUrls.length > 0 || (currentEvent.galleryPhotos ?? []).length > 0) ? (
                            <div>
                              <div className="flex items-center justify-between gap-2 mb-2">
                                <h3 className="text-sm font-extrabold uppercase tracking-wider text-[#161616] flex items-center gap-1.5">
                                  <Camera size={14} className="text-[#e0559f]" />
                                  Digital Occasion Gallery
                                </h3>
                                <span className="text-[11px] font-bold text-[#475467]">
                                  QR-ready live album
                                </span>
                              </div>
                              <div className="grid grid-cols-3 gap-2.5">
                                {site.galleryUrls
                                  .filter((url) => Boolean(url && url.trim()))
                                  .map((url, idx) => (
                                  <img
                                    key={`g_${idx}`}
                                    src={url}
                                    alt={`Moment ${idx + 1}`}
                                    className="w-full h-24 rounded-xl object-cover border border-[#161616]"
                                  />
                                ))}
                                {(currentEvent.galleryPhotos ?? [])
                                  .filter((photo) => Boolean(photo.url && photo.url.trim()))
                                  .map((photo) => (
                                  <div key={photo.id} className="relative rounded-xl overflow-hidden border border-[#161616]">
                                    <img
                                      src={photo.url}
                                      alt={photo.caption || photo.uploadedBy}
                                      className="w-full h-24 object-cover"
                                    />
                                    <div className="absolute bottom-0 inset-x-0 bg-black/65 text-white text-[10px] px-2 py-0.5 truncate">
                                      By {photo.uploadedBy}
                                    </div>
                                  </div>
                                ))}
                              </div>
                            </div>
                          ) : null}

                          <div>
                            <h3 className="text-sm font-extrabold uppercase tracking-wider text-[#161616] mb-2">
                              Event Schedule
                            </h3>
                            <div className="grid sm:grid-cols-3 gap-2.5">
                              {site.schedule.map(([time, title]) => (
                                <div key={title} className="p-3 rounded-xl bg-white border border-[#161616]">
                                  <div className="text-[11px] font-extrabold" style={{ color: "#b8357c" }}>
                                    {time}
                                  </div>
                                  <div className="text-xs font-bold text-[#161616] mt-0.5">{title}</div>
                                </div>
                              ))}
                            </div>
                          </div>

                          {site.showRsvp ? (
                            <div className="p-4 rounded-xl bg-white border border-[#161616]">
                              <h3 className="text-sm font-extrabold uppercase tracking-wider text-[#161616] mb-2">
                                Confirm Your Attendance (Live RSVP)
                              </h3>
                              <div className="flex flex-col sm:flex-row gap-2">
                                <input
                                  className="pf-input mb-0 flex-1"
                                  placeholder="Your full name..."
                                  value={rsvpTestName}
                                  onChange={(e) => setRsvpTestName(e.target.value)}
                                />
                                <select
                                  className="pf-input mb-0 sm:w-36"
                                  value={rsvpTestStatus}
                                  onChange={(e) => setRsvpTestStatus(e.target.value as Rsvp)}
                                >
                                  <option value="Yes">Attending</option>
                                  <option value="No">Cannot Attend</option>
                                </select>
                                <button
                                  type="button"
                                  className="pf-action-dark shrink-0"
                                  onClick={() => {
                                    if (!rsvpTestName.trim()) return
                                    updateCurrentEvent((e) => ({
                                      ...e,
                                      gl: [
                                        ...e.gl,
                                        {
                                          n: rsvpTestName.trim(),
                                          g: "Website RSVP",
                                          r: rsvpTestStatus,
                                          invited: true,
                                        },
                                      ],
                                    }))
                                    setRsvpTestName("")
                                    triggerToast("Guest RSVP recorded from website")
                                  }}
                                >
                                  Submit RSVP
                                </button>
                              </div>
                            </div>
                          ) : null}

                          {site.showRegistry ? (
                            <div className="p-4 rounded-xl bg-white border border-[#161616] space-y-3">
                              <div className="flex flex-wrap items-center justify-between gap-2">
                                <h3 className="text-sm font-extrabold uppercase tracking-wider text-[#161616]">
                                  Gift the Couple / Host
                                </h3>
                                <a
                                  href={localLivePath}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="text-[11px] font-bold text-[#b8357c] underline"
                                >
                                  Open guest gifting page
                                </a>
                              </div>
                              {currentEvent.giftAccount?.accountNumber ? (
                                <div className="p-3 rounded-xl bg-[#fdf4e8] border border-[#161616] text-xs">
                                  <div className="font-extrabold text-[#161616]">
                                    Send directly to: {currentEvent.giftAccount.bankName} ·{" "}
                                    {currentEvent.giftAccount.accountNumber}
                                  </div>
                                  <div className="text-[#475467]">
                                    {currentEvent.giftAccount.accountName}
                                    {currentEvent.giftAccount.paymentNote
                                      ? ` — ${currentEvent.giftAccount.paymentNote}`
                                      : ""}
                                  </div>
                                </div>
                              ) : null}
                              {(currentEvent.registry ?? []).length === 0 ? (
                                <p className="text-xs text-[#475467]">
                                  Add gifts in the Guests &amp; Registry tab to display them here. Guests can also send custom cash or gift contributions.
                                </p>
                              ) : (
                                <div className="grid sm:grid-cols-2 gap-2.5">
                                  {(currentEvent.registry ?? []).map((item) => {
                                    const gifted = (currentEvent.giftContributions ?? [])
                                      .filter((c) => c.itemId === item.id)
                                      .reduce((s, c) => s + (Number(c.amount) || 0), 0)
                                    return (
                                      <div
                                        key={item.id}
                                        className="p-3 rounded-xl border border-[#161616] flex items-center justify-between gap-2.5"
                                        style={{ background: site.surfaceColor }}
                                      >
                                        <div className="flex items-center gap-2.5 min-w-0">
                                          <img
                                            src={item.imageUrl || "/partyhub-discovery.png"}
                                            alt={item.name}
                                            className="w-11 h-11 rounded-lg object-cover border border-[#161616] shrink-0 bg-white"
                                          />
                                          <div className="min-w-0">
                                            <div className="text-xs font-bold text-[#161616] truncate">{item.name}</div>
                                            <div className="text-[11px] text-[#475467] tabular-nums">
                                              {money(gifted)} / {item.price > 0 ? money(item.price) : "Any"}
                                            </div>
                                          </div>
                                        </div>
                                        <a
                                          href={`${localLivePath}#registry`}
                                          target="_blank"
                                          rel="noopener noreferrer"
                                          className="pf-action-dark shrink-0"
                                        >
                                          Gift
                                        </a>
                                      </div>
                                    )
                                  })}
                                </div>
                              )}
                            </div>
                          ) : null}
                        </div>
                        </>
                        )}
                      </div>
                      </div>
                      </div>
                    </div>
                  )
                })()
              ) : null}
              {/* SEPARATE DIGITAL GALLERY TAB */}
              {state.tab === "gallery" && !canAccessFeature(entitlements, "gallery")
                ? renderUpgradeGate(
                    "gallery",
                    "QR Digital Gallery & Guest Media Uploads",
                    "Create a dedicated digital photo & video album with a printable QR code and shareable link on Premium."
                  )
                : null}

              {state.tab === "gallery" && canAccessFeature(entitlements, "gallery") ? (
                (() => {
                  const theme = EVENT_WEBSITE_THEMES[currentEvent.cat] ?? EVENT_WEBSITE_THEMES.Wedding
                  const site = normalizeWebsiteConfig(currentEvent.website, {
                    name: currentEvent.name,
                    loc: currentEvent.loc,
                    headline: theme.defaultHeadline,
                    welcomeMessage: theme.defaultMessage,
                    dressCode: theme.defaultDressCode,
                    primaryColor: theme.bg,
                    accentColor: theme.accent,
                    schedule: theme.schedule,
                  })
                  const cleanSlug = site.subdomain
                  const galleryLocalPath = `/g/${cleanSlug}`
                  const galleryFullUrl =
                    typeof window !== "undefined"
                      ? `${window.location.origin}${galleryLocalPath}`
                      : `https://planfori.com${galleryLocalPath}`

                  const patchGallerySite = (patch: Partial<EventWebsiteConfig>) => {
                    updateCurrentEvent((ev) => ({
                      ...ev,
                      website: { ...site, ...patch },
                    }))
                  }

                  if (!site.galleryCreated && !galleryWizardOpen) {
                    return (
                      <div className="pf-card max-w-xl mx-auto text-center py-12 px-6 space-y-5 pf-fade-in">
                        <div className="w-14 h-14 rounded-2xl bg-[#161616] text-[#ffadd9] inline-flex items-center justify-center mx-auto">
                          <Camera size={26} />
                        </div>
                        <div className="space-y-2">
                          <span className="pf-chip pf-chip-pink">Digital Gallery</span>
                          <h2 className="text-2xl font-extrabold text-[#161616]">
                            Set up your event digital gallery
                          </h2>
                          <p className="text-sm text-[#475467] max-w-md mx-auto leading-relaxed">
                            Create a dedicated photo &amp; video gallery separate from your event website. Guests can scan a QR code or open your link to view and upload moments live.
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={() => {
                            setGalleryWizardStep(0)
                            setGalleryWizardOpen(true)
                          }}
                          className="pf-btn pf-btn-primary pf-cta-float px-7"
                        >
                          <Camera size={16} /> Create Digital Gallery
                        </button>
                      </div>
                    )
                  }

                  return (
                    <div className="max-w-5xl mx-auto space-y-6 pf-fade-in">
                      {galleryJustCreated ? (
                        <div className="p-6 rounded-3xl bg-[#ECFDF3] border-2 border-[#36A875] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                          <div className="flex items-start gap-3">
                            <span className="w-10 h-10 rounded-2xl bg-[#36A875] text-white flex items-center justify-center shrink-0">
                              <CheckCircle2 size={20} />
                            </span>
                            <div>
                              <h2 className="text-lg font-extrabold text-[#067647]">
                                Your Digital Gallery is Live!
                              </h2>
                              <p className="text-xs text-[#067647]/85 mt-0.5">
                                Share the link or QR code below so guests can view and upload photos &amp; videos.
                              </p>
                            </div>
                          </div>
                          <div className="flex items-center gap-2 shrink-0">
                            <button
                              type="button"
                              onClick={() => {
                                if (navigator.clipboard) navigator.clipboard.writeText(galleryFullUrl).catch(() => {})
                                triggerToast("Gallery URL copied")
                              }}
                              className="pf-action-dark inline-flex items-center gap-1"
                            >
                              <Copy size={12} /> Copy URL
                            </button>
                            <a
                              href={galleryLocalPath}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="pf-btn pf-btn-primary px-4 py-2 text-xs"
                            >
                              <ExternalLink size={13} /> Open Gallery
                            </a>
                          </div>
                        </div>
                      ) : null}

                      <div className="grid lg:grid-cols-12 gap-6 items-start">
                        <div className="lg:col-span-5 pf-card space-y-4">
                          <div className="flex items-center justify-between gap-2">
                            <div>
                              <h2 className="text-lg font-extrabold text-[#161616]">
                                {site.galleryTitle || `${currentEvent.name} Gallery`}
                              </h2>
                              <p className="text-xs text-[#475467]">
                                Share via QR code or direct URL
                              </p>
                            </div>
                            <span className="pf-chip pf-chip-pink">Live</span>
                          </div>

                          <div className="p-3 rounded-xl bg-[#fdf4e8] border border-[#161616]/20 flex items-center justify-between gap-2">
                            <span className="text-xs font-bold text-[#161616] truncate">{galleryFullUrl}</span>
                            <div className="flex items-center gap-1.5 shrink-0">
                              <button
                                type="button"
                                onClick={() => {
                                  if (navigator.clipboard) navigator.clipboard.writeText(galleryFullUrl).catch(() => {})
                                  triggerToast("Gallery URL copied")
                                }}
                                className="pf-action-dark inline-flex items-center gap-1"
                              >
                                <Copy size={12} /> Copy
                              </button>
                              <a
                                href={galleryLocalPath}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="pf-action-pink inline-flex items-center gap-1"
                              >
                                <ExternalLink size={12} /> Open
                              </a>
                            </div>
                          </div>

                          <QrCodeCard
                            eventName={site.galleryTitle || currentEvent.name}
                            coupleNames={site.coupleNames}
                            eventDate={formatDate(currentEvent.date)}
                            subdomainUrl={galleryFullUrl}
                            galleryLocalPath={galleryLocalPath}
                            accentColor={site.accentColor}
                            onToast={triggerToast}
                          />
                        </div>

                        <div className="lg:col-span-7 pf-card space-y-4">
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <div>
                              <h3 className="text-base font-extrabold text-[#161616]">
                                Photos &amp; Videos ({site.galleryUrls.length + (currentEvent.galleryPhotos ?? []).length})
                              </h3>
                              <p className="text-xs text-[#475467]">
                                Upload photos or videos to your digital gallery
                              </p>
                            </div>
                            <label className="pf-btn pf-btn-primary px-4 py-2 text-xs cursor-pointer">
                              {galleryUploadProgress !== null ? `Uploading ${galleryUploadProgress}%` : "+ Upload Photo / Video"}
                              <input
                                type="file"
                                accept="image/*,video/*"
                                className="hidden"
                                disabled={galleryUploadProgress !== null}
                                onChange={async (e) => {
                                  const file = e.target.files?.[0]
                                  e.target.value = ""
                                  if (!file) return
                                  setGalleryUploadProgress(0)
                                  try {
                                    const uploaded = await uploadMediaWithR2Fallback(
                                      file,
                                      `galleries/${cleanSlug || "event"}`,
                                      (pct) => setGalleryUploadProgress(pct)
                                    )
                                    updateCurrentEvent((ev) => ({
                                      ...ev,
                                      galleryPhotos: [
                                        ...(ev.galleryPhotos ?? []),
                                        {
                                          id: `gal_${Date.now()}`,
                                          url: uploaded.url,
                                          storageKey: uploaded.storageKey,
                                          uploadedBy: site.coupleNames || "Host",
                                          caption: uploaded.mediaType === "video" ? "Host video" : "Host upload",
                                          date: isoDate(new Date()),
                                        },
                                      ],
                                    }))
                                    triggerToast(
                                      uploaded.mediaType === "video"
                                        ? "Video uploaded to digital gallery"
                                        : "Photo uploaded to digital gallery"
                                    )
                                  } catch (err) {
                                    triggerToast(
                                      err instanceof Error ? err.message : "Could not upload media"
                                    )
                                  } finally {
                                    setGalleryUploadProgress(null)
                                  }
                                }}
                              />
                            </label>
                          </div>

                          {galleryUploadProgress !== null ? (
                            <div className="space-y-1">
                              <div className="flex items-center justify-between text-[11px] font-bold text-[#475467]">
                                <span>Uploading media…</span>
                                <span>{galleryUploadProgress}%</span>
                              </div>
                              <div className="h-2 w-full rounded-full bg-[#fdf4e8] overflow-hidden border border-[#161616]/20">
                                <div
                                  className="h-full bg-[#e0559f] transition-all duration-150"
                                  style={{ width: `${galleryUploadProgress}%` }}
                                />
                              </div>
                            </div>
                          ) : null}

                          <div className="flex gap-2 items-center">
                            <input
                              className="pf-input mb-0 flex-1"
                              style={{ marginBottom: 0 }}
                              value={newGalleryUrl}
                              onChange={(e) => setNewGalleryUrl(e.target.value)}
                              placeholder="Or paste photo/video URL..."
                            />
                            <button
                              type="button"
                              className="pf-action-dark shrink-0"
                              onClick={() => {
                                if (!newGalleryUrl.trim()) return
                                patchGallerySite({ galleryUrls: [...site.galleryUrls, newGalleryUrl.trim()] })
                                setNewGalleryUrl("")
                              }}
                            >
                              Add URL
                            </button>
                          </div>

                          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                            {(currentEvent.galleryPhotos ?? [])
                              .filter((photo) => Boolean(photo.url && photo.url.trim()))
                              .map((photo) => (
                                <div key={photo.id} className="relative rounded-2xl overflow-hidden border-2 border-[#161616] bg-[#fdf4e8]">
                                  {isVideoMedia(photo.url) ? (
                                    <video
                                      src={photo.url}
                                      controls
                                      playsInline
                                      preload="metadata"
                                      className="w-full h-36 object-cover bg-black"
                                    />
                                  ) : (
                                    <img
                                      src={photo.url}
                                      alt={photo.caption || photo.uploadedBy}
                                      className="w-full h-36 object-cover"
                                    />
                                  )}
                                  <button
                                    type="button"
                                    aria-label="Remove media"
                                    onClick={() =>
                                      updateCurrentEvent((ev) => ({
                                        ...ev,
                                        galleryPhotos: (ev.galleryPhotos ?? []).filter((p) => p.id !== photo.id),
                                      }))
                                    }
                                    className="absolute top-2 right-2 w-6 h-6 rounded-full bg-[#161616] text-white text-xs flex items-center justify-center cursor-pointer"
                                  >
                                    ×
                                  </button>
                                  <div className="px-2.5 py-1.5 bg-white border-t border-[#161616]/15 text-[11px] font-bold text-[#161616] truncate">
                                    {photo.uploadedBy}
                                  </div>
                                </div>
                              ))}
                            {site.galleryUrls
                              .filter((url) => Boolean(url && url.trim()))
                              .map((url, idx) => (
                                <div key={`preset_${idx}`} className="relative rounded-2xl overflow-hidden border border-[#161616] bg-[#fdf4e8]">
                                  <img
                                    src={url}
                                    alt={`Gallery ${idx + 1}`}
                                    className="w-full h-36 object-cover"
                                  />
                                  <button
                                    type="button"
                                    aria-label="Remove photo"
                                    onClick={() =>
                                      patchGallerySite({
                                        galleryUrls: site.galleryUrls.filter((_, i) => i !== idx),
                                      })
                                    }
                                    className="absolute top-2 right-2 w-6 h-6 rounded-full bg-[#161616] text-white text-xs flex items-center justify-center cursor-pointer"
                                  >
                                    ×
                                  </button>
                                </div>
                              ))}
                          </div>
                        </div>
                      </div>
                    </div>
                  )
                })()
              ) : null}
            </div>

            {/* Mobile "More" Drawer above Bottom Nav */}
            {mobileMoreOpen ? (
              <div
                className="md:hidden fixed inset-0 z-30 bg-black/40"
                onClick={() => setMobileMoreOpen(false)}
              >
                <div
                  className="fixed bottom-[74px] left-3 right-3 p-3 rounded-2xl bg-[#161616] border-2 border-[#ffadd9] shadow-[0_16px_38px_rgba(0,0,0,0.45)] grid grid-cols-3 gap-2 pf-fade-in"
                  onClick={(e) => e.stopPropagation()}
                >
                  {(
                    [
                      ["vendors", "Vendors", Compass],
                      ["bookings", "Bookings", CreditCard],
                      ["website", "Website", Globe],
                      ["gallery", "Gallery", Camera],
                    ] as const
                  ).map(([key, label, Icon]) => {
                    const active = state.tab === key
                    return (
                      <button
                        key={key}
                        type="button"
                        onClick={() => {
                          setState((p) => ({ ...p, tab: key }))
                          setMobileMoreOpen(false)
                        }}
                        className={`flex flex-col items-center justify-center gap-1.5 py-3 px-2 rounded-xl text-xs font-extrabold cursor-pointer transition-all ${
                          active
                            ? "bg-[#ffadd9] text-[#161616]"
                            : "bg-white/10 text-white hover:bg-white/15"
                        }`}
                      >
                        <Icon size={18} />
                        <span>{label}</span>
                      </button>
                    )
                  })}
                </div>
              </div>
            ) : null}

            <nav className="pf-ws-bottom-nav">
              {/* Mobile: 5 clean items + More drawer */}
              <div className="flex md:hidden w-full gap-1">
                {(
                  [
                    ["overview", "Overview", Layers3],
                    ["budget", "Budget", Wallet],
                    ["tasks", "Tasks", CheckCircle2],
                    ["guests", "Guests", Users],
                  ] as const
                ).map(([key, label, Icon]) => {
                  const active = state.tab === key
                  return (
                    <button
                      key={key}
                      type="button"
                      onClick={() => {
                        setState((p) => ({ ...p, tab: key }))
                        setMobileMoreOpen(false)
                      }}
                      className={`pf-ws-nav-btn ${active ? "pf-ws-nav-active" : ""}`}
                    >
                      <Icon size={18} />
                      <span>{label}</span>
                    </button>
                  )
                })}
                <button
                  type="button"
                  onClick={() => setMobileMoreOpen((v) => !v)}
                  className={`pf-ws-nav-btn ${
                    mobileMoreOpen ||
                    state.tab === "vendors" ||
                    state.tab === "bookings" ||
                    state.tab === "website" ||
                    state.tab === "gallery"
                      ? "pf-ws-nav-active"
                      : ""
                  }`}
                >
                  <SlidersHorizontal size={18} />
                  <span>
                    {state.tab === "vendors"
                      ? "Vendors"
                      : state.tab === "bookings"
                        ? "Bookings"
                        : state.tab === "website"
                          ? "Website"
                          : state.tab === "gallery"
                            ? "Gallery"
                            : "More"}
                  </span>
                </button>
              </div>

              {/* Desktop / Tablet: all 7 tabs centered */}
              <div className="hidden md:flex w-full max-w-4xl mx-auto gap-1">
                {(
                  [
                    ["overview", "Overview", Layers3],
                    ["budget", "Budget", Wallet],
                    ["tasks", "Tasks", CheckCircle2],
                    ["vendors", "Vendors", Compass],
                    ["bookings", "Bookings", CreditCard],
                    ["guests", "Guests", Users],
                    ["website", "Website", Globe],
                    ["gallery", "Gallery", Camera],
                  ] as const
                ).map(([key, label, Icon]) => {
                  const active = state.tab === key
                  return (
                    <button
                      key={key}
                      type="button"
                      onClick={() => setState((p) => ({ ...p, tab: key }))}
                      className={`pf-ws-nav-btn ${active ? "pf-ws-nav-active" : ""}`}
                    >
                      <Icon size={18} />
                      <span>{label}</span>
                    </button>
                  )
                })}
              </div>
            </nav>
          </div>
        ) : null}
      </div>

      {sheet ? (
        <div className="pf-modal-backdrop" onClick={() => setSheet(null)}>
          <div className="pf-modal-card" onClick={(e) => e.stopPropagation()}>
            {sheet.type === "client" ? (
              <>
                <h3 className="text-lg font-extrabold text-[#161616] mb-3">Add Client</h3>
                <label className="pf-label">Client Name</label>
                <input className="pf-input" value={sheetInput1} onChange={(e) => setSheetInput1(e.target.value)} />
                <label className="pf-label">Phone</label>
                <input className="pf-input" value={sheetInput2} onChange={(e) => setSheetInput2(e.target.value)} />
                <button
                  type="button"
                  className="pf-btn pf-btn-primary w-full mt-2"
                  onClick={() => {
                    if (!sheetInput1.trim()) return
                    setState((p) => ({
                      ...p,
                      clients: [...p.clients, { n: sheetInput1.trim(), p: sheetInput2.trim() }],
                    }))
                    triggerToast("Client added")
                    setSheet(null)
                  }}
                >
                  Save Client
                </button>
              </>
            ) : null}

            {sheet.type === "changeBudget" ? (
              <>
                <h3 className="text-lg font-extrabold text-[#161616] mb-3">Change Total Budget</h3>
                <label className="pf-label">New Total Budget ({currencySymbol})</label>
                <input
                  type="number"
                  min={0}
                  className="pf-input"
                  value={sheetInput1}
                  onChange={(e) => setSheetInput1(e.target.value)}
                />
                <button
                  type="button"
                  className="pf-btn pf-btn-primary w-full mt-2"
                  onClick={() => {
                    const nextBudget = Math.max(0, Number(sheetInput1) || 0)
                    updateCurrentEvent((e) => ({ ...e, budget: nextBudget }))
                    triggerToast("Total budget updated")
                    setSheet(null)
                  }}
                >
                  Save Total Budget
                </button>
              </>
            ) : null}

            {sheet.type === "increaseBudget" ? (
              <>
                <h3 className="text-lg font-extrabold text-[#161616] mb-3">Increase Budget</h3>
                <label className="pf-label">Additional Amount ({currencySymbol})</label>
                <input
                  type="number"
                  className="pf-input"
                  value={sheetInput1}
                  onChange={(e) => setSheetInput1(e.target.value)}
                />
                <button
                  type="button"
                  className="pf-btn pf-btn-primary w-full mt-2"
                  onClick={() => {
                    const add = Number(sheetInput1) || 0
                    if (add > 0) {
                      updateCurrentEvent((e) => ({ ...e, budget: e.budget + add }))
                      triggerToast("Budget increased")
                    }
                    setSheet(null)
                  }}
                >
                  Add to Budget
                </button>
              </>
            ) : null}

            {sheet.type === "expense" ? (
              <>
                <h3 className="text-lg font-extrabold text-[#161616] mb-3">Log {sheet.cat} Expense</h3>
                <label className="pf-label">Description</label>
                <input className="pf-input" value={sheetInput1} onChange={(e) => setSheetInput1(e.target.value)} />
                <label className="pf-label">Actual Amount ({currencySymbol})</label>
                <input
                  type="number"
                  className="pf-input"
                  value={sheetInput2}
                  onChange={(e) => setSheetInput2(e.target.value)}
                />
                <button
                  type="button"
                  className="pf-btn pf-btn-primary w-full mt-2"
                  onClick={() => {
                    const amt = Number(sheetInput2) || 0
                    if (amt > 0) {
                      updateCurrentEvent((e) => ({
                        ...e,
                        exp: [...e.exp, { cat: sheet.cat, amt, note: sheetInput1.trim() }],
                      }))
                      triggerToast("Expense logged")
                    }
                    setSheet(null)
                  }}
                >
                  Save Expense
                </button>
              </>
            ) : null}

            {sheet.type === "quote" ? (
              <>
                <h3 className="text-lg font-extrabold text-[#161616] mb-3">Vendor Quotation</h3>
                <label className="pf-label">Quoted Amount ({currencySymbol})</label>
                <input
                  type="number"
                  className="pf-input"
                  value={sheetInput1}
                  onChange={(e) => setSheetInput1(e.target.value)}
                />
                <button
                  type="button"
                  className="pf-btn pf-btn-primary w-full mt-2"
                  onClick={() => {
                    const q = Number(sheetInput1) || 0
                    updateCurrentEvent((e) => ({
                      ...e,
                      vend: e.vend.map((v, i) => (i === sheet.vendIdx ? { ...v, quote: q } : v)),
                    }))
                    triggerToast("Quotation saved")
                    setSheet(null)
                  }}
                >
                  Save Quote
                </button>
              </>
            ) : null}

            {sheet.type === "payment" ? (
              <>
                <h3 className="text-lg font-extrabold text-[#161616] mb-3">Record Payment</h3>
                <label className="pf-label">Amount ({currencySymbol})</label>
                <input
                  type="number"
                  className="pf-input"
                  value={sheetInput1}
                  onChange={(e) => setSheetInput1(e.target.value)}
                />
                <label className="pf-label">Note (Deposit, Part-payment, Final)</label>
                <input className="pf-input" value={sheetInput2} onChange={(e) => setSheetInput2(e.target.value)} />
                <button
                  type="button"
                  className="pf-btn pf-btn-primary w-full mt-2"
                  onClick={() => {
                    const amt = Number(sheetInput1) || 0
                    if (amt > 0) {
                      updateCurrentEvent((e) => ({
                        ...e,
                        vend: e.vend.map((v, i) =>
                          i === sheet.vendIdx
                            ? {
                                ...v,
                                pay: [
                                  ...v.pay,
                                  { amt, note: sheetInput2.trim() || "Payment", date: isoDate(new Date()) },
                                ],
                              }
                            : v
                        ),
                      }))
                      triggerToast("Payment recorded")
                    }
                    setSheet(null)
                  }}
                >
                  Save Payment
                </button>
              </>
            ) : null}
          </div>
        </div>
      ) : null}

      {/* Confirm Delete Modal (Tasks & Events) */}
      {pendingDelete ? (
        <div
          className="pf-modal-backdrop"
          role="dialog"
          aria-modal="true"
          onClick={() => setPendingDelete(null)}
        >
          <div className="pf-modal-card space-y-4" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-start justify-between gap-2">
              <div className="flex items-center gap-2.5">
                <span className="w-10 h-10 rounded-full bg-[#fee4e2] text-[#d92d20] flex items-center justify-center shrink-0">
                  <Trash2 size={18} />
                </span>
                <div>
                  <h3 className="text-base font-extrabold text-[#161616]">
                    Delete{" "}
                    {pendingDelete.kind === "event"
                      ? "Event"
                      : pendingDelete.kind === "budget"
                        ? "Budget Item"
                        : "Task"}
                    ?
                  </h3>
                  <p className="text-xs text-[#475467]">This action cannot be undone.</p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setPendingDelete(null)}
                className="text-[#475467] cursor-pointer"
                aria-label="Cancel"
              >
                <X size={18} />
              </button>
            </div>
            <div className="p-3 rounded-xl bg-white border border-[#161616]/20 text-sm font-bold text-[#161616]">
              {pendingDelete.label}
            </div>
            <div className="flex gap-2 justify-end">
              <button
                type="button"
                onClick={() => setPendingDelete(null)}
                className="pf-btn pf-btn-outline"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => {
                  if (pendingDelete.kind === "task") {
                    updateCurrentEvent((e) => ({
                      ...e,
                      tasks: e.tasks.filter((_, i) => i !== pendingDelete.idx),
                    }))
                    triggerToast("Task deleted")
                  } else if (pendingDelete.kind === "budget") {
                    const targetCat = pendingDelete.cat
                    updateCurrentEvent((e) => {
                      const nextAlloc = { ...e.alloc }
                      delete nextAlloc[targetCat]
                      return {
                        ...e,
                        alloc: nextAlloc,
                        exp: e.exp.filter((x) => x.cat !== targetCat),
                      }
                    })
                    triggerToast(`Removed ${targetCat} from budget`)
                  } else {
                    const targetEvent = state.events.find((ev) => ev.id === pendingDelete.id)
                    setState((prev) => {
                      const remaining = prev.events.filter((ev) => ev.id !== pendingDelete.id)
                      const nextCur =
                        prev.cur === pendingDelete.id ? (remaining[0]?.id ?? null) : prev.cur
                      return {
                        ...prev,
                        events: remaining,
                        cur: nextCur,
                        screen: nextCur === null && prev.screen === "ws" ? "main" : prev.screen,
                      }
                    })
                    if (state.authenticated && targetEvent) {
                      fetch("/api/events", {
                        method: "DELETE",
                        headers: { "Content-Type": "application/json" },
                        body: JSON.stringify({
                          dbId: targetEvent.dbId,
                          subdomain: targetEvent.website?.subdomain,
                        }),
                      }).catch(() => {})
                    }
                    triggerToast("Event deleted")
                  }
                  setPendingDelete(null)
                }}
                className="pf-btn pf-btn-danger"
              >
                Confirm Delete
              </button>
            </div>
          </div>
        </div>
      ) : null}
      {/* Vendor Portfolio, Souvenirs & Ratings Modal */}
      {activeVendorId ? (
        (() => {
          const v = vendorCatalog.find((item) => item.id === activeVendorId)
          if (!v) return null
          const stats = vendorRatingStats(v)
          return (
            <div
              className="pf-modal-backdrop"
              role="dialog"
              aria-modal="true"
              onClick={() => setActiveVendorId(null)}
            >
              <div
                className="pf-modal-card max-w-2xl max-h-[88vh] overflow-y-auto space-y-4"
                onClick={(e) => e.stopPropagation()}
              >
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <span className="pf-chip pf-chip-pink mb-1">{v.cat}</span>
                    <h3 className="text-xl font-extrabold text-[#161616]">{v.name}</h3>
                    <p className="text-xs text-[#475467]">
                      {v.loc} · Starting from {money(vp(v.basePrice))} ·{" "}
                      <b className="text-[#161616]">★ {stats.avg}</b> ({stats.count}{" "}
                      {stats.count === 1 ? "review" : "reviews"})
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setActiveVendorId(null)}
                    className="text-[#475467] cursor-pointer"
                    aria-label="Close"
                  >
                    <X size={18} />
                  </button>
                </div>

                <p className="text-xs text-[#161616] leading-relaxed">{v.bio}</p>

                {/* Works Gallery */}
                <div>
                  <div className="text-xs font-extrabold uppercase tracking-wider text-[#161616] mb-2">
                    Portfolio Works ({v.works.length})
                  </div>
                  {v.works.length === 0 ? (
                    <p className="text-xs text-[#475467]">No portfolio media uploaded yet.</p>
                  ) : (
                    <div className="grid grid-cols-2 gap-2.5">
                      {v.works.map((w) => (
                        <div key={w.id} className="rounded-xl overflow-hidden border border-[#161616] bg-white">
                          {w.type === "video" ? (
                            <video src={w.url} controls className="w-full h-32 object-cover bg-black" />
                          ) : (
                            <img src={w.url} alt={w.caption || v.name} className="w-full h-32 object-cover" />
                          )}
                          {w.caption ? (
                            <div className="px-2.5 py-1.5 text-[11px] font-bold text-[#161616] truncate">
                              {w.caption}
                            </div>
                          ) : null}
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                {/* Vendor Souvenirs */}
                {v.souvenirs.length > 0 ? (
                  <div>
                    <div className="text-xs font-extrabold uppercase tracking-wider text-[#161616] mb-2">
                      Souvenirs &amp; Free Ideas ({v.souvenirs.length})
                    </div>
                    <div className="grid sm:grid-cols-2 gap-2">
                      {v.souvenirs.map((s) => (
                        <div key={s.id} className="p-2.5 rounded-xl bg-white border border-[#161616] flex items-center gap-2.5">
                          <img
                            src={s.imageUrl || "/partyhub-profile.png"}
                            alt={s.title}
                            className="w-10 h-10 rounded-lg object-cover border border-[#161616] shrink-0"
                          />
                          <div className="min-w-0">
                            <div className="text-xs font-bold text-[#161616] truncate">{s.title}</div>
                            <div className="text-[11px] text-[#b8357c] font-bold">
                              {s.isFree ? "Free Suggestion" : `${money(s.price)} / pc`}
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                ) : null}

                {/* Rate & Review */}
                <div className="p-3.5 rounded-2xl bg-white border border-[#161616] space-y-2.5">
                  <div className="text-xs font-extrabold uppercase tracking-wider text-[#161616]">
                    Rate &amp; Review {v.name}
                  </div>
                  <div className="flex items-center gap-1">
                    {[1, 2, 3, 4, 5].map((star) => (
                      <button
                        key={star}
                        type="button"
                        onClick={() => setReviewRating(star)}
                        className="p-1 cursor-pointer"
                        aria-label={`Rate ${star} stars`}
                      >
                        <Star
                          size={18}
                          className={
                            star <= reviewRating
                              ? "text-[#e0559f] fill-[#e0559f]"
                              : "text-[#CBD5E1]"
                          }
                        />
                      </button>
                    ))}
                    <span className="text-xs font-bold text-[#475467] ml-2">{reviewRating} / 5</span>
                  </div>
                  <div className="flex gap-2">
                    <input
                      className="pf-input mb-0 flex-1"
                      placeholder="Share your experience with this vendor..."
                      value={reviewComment}
                      onChange={(e) => setReviewComment(e.target.value)}
                    />
                    <button
                      type="button"
                      className="pf-btn pf-btn-primary shrink-0"
                      onClick={() => {
                        const review: VendorReview = {
                          id: `vr_${Date.now()}`,
                          author: state.profile?.name || state.email?.split("@")[0] || "Host",
                          rating: reviewRating,
                          comment: reviewComment.trim() || "Great service!",
                          date: isoDate(new Date()),
                        }
                        setState((prev) => {
                          const list = prev.vendorCatalog ?? []
                          return {
                            ...prev,
                            vendorCatalog: list.map((item) =>
                              item.id === v.id
                                ? { ...item, reviews: [review, ...item.reviews] }
                                : item
                            ),
                          }
                        })
                        fetch(`/api/vendors/${encodeURIComponent(v.id)}/reviews`, {
                          method: "POST",
                          headers: { "Content-Type": "application/json" },
                          body: JSON.stringify(review),
                        }).catch(() => {})
                        setReviewComment("")
                        triggerToast("Rating submitted")
                      }}
                    >
                      Submit
                    </button>
                  </div>
                  {v.reviews.length > 0 ? (
                    <div className="space-y-1.5 pt-2 max-h-36 overflow-y-auto">
                      {v.reviews.map((r) => (
                        <div key={r.id} className="text-xs text-[#475467] border-t border-[#F2F4F7] pt-1.5">
                          <b className="text-[#161616]">{r.author}</b> · ★ {r.rating} — “{r.comment}”
                        </div>
                      ))}
                    </div>
                  ) : null}
                </div>
              </div>
            </div>
          )
        })()
      ) : null}

      {/* Interactive Welcome Guide Overlay (one step at a time with Skip) */}
      {(tourForceOpen ||
        (hydrated &&
          !appLoading &&
          !isAuthRoute &&
          state.authenticated &&
          state.screen === "main" &&
          state.type !== "vendor" &&
          state.events.length === 0 &&
          !state.welcomeTourDone &&
          !hasCompletedWelcomeTour(state.email))) ? (
        (() => {
          const finishTour = () => {
            markWelcomeTourCompleted(state.email)
            setTourForceOpen(false)
            setTourStep(0)
            setState((p) => ({ ...p, welcomeTourDone: true }))
          }
          const TOUR_STEPS = [
            {
              icon: Globe,
              badge: "Step 1 of 4 · Region & Currency",
              title: "Confirm your country & currency",
              desc: `Your workspace is currently set to ${countryInfo.country} (${countryInfo.currency}). You can switch countries or override your display currency anytime in Profile.`,
              actionLabel: "Open Profile Settings",
              onAction: () => {
                finishTour()
                setState((p) => ({ ...p, nav: "me" }))
              },
            },
            {
              icon: Calendar,
              badge: "Step 2 of 4 · Create Event",
              title: "Start with your first event",
              desc: "Tap New Event to pick your occasion (Wedding, Birthday, Memorial, Graduation, or Custom), set your date and guest count, and unlock your event workspace.",
              actionLabel: "Create First Event",
              onAction: () => {
                finishTour()
                startWizard()
              },
            },
            {
              icon: Wallet,
              badge: "Step 3 of 4 · Smart Budgets & Tasks",
              title: "Auto-allocate budgets & checklists",
              desc: "Planfori automatically splits your budget across Venue, Catering, Decor, Photography, and more—and builds a countdown checklist tailored to your event.",
              actionLabel: "Try Budget Wizard",
              onAction: () => {
                finishTour()
                startWizard()
              },
            },
            {
              icon: Sparkles,
              badge: "Step 4 of 4 · Website, Gifts & QR Gallery",
              title: "Share your custom website & QR gallery",
              desc: "Customize your own wedding or event website, collect RSVPs and cash/wishlist gifts, and print a QR code so guests can upload photos live.",
              actionLabel: "Explore Plans",
              onAction: () => {
                finishTour()
                setUpgradeModal({ highlightPlan: "premium" })
              },
            },
          ] as const
          const current = TOUR_STEPS[Math.min(tourStep, TOUR_STEPS.length - 1)]
          const StepIcon = current.icon
          const isLast = tourStep >= TOUR_STEPS.length - 1
          const closeTour = () => {
            finishTour()
          }

          return (
            <div className="pf-modal-backdrop" role="dialog" aria-modal="true" aria-label="Welcome guide">
              <div
                className="pf-modal-card max-w-md space-y-5 pf-fade-in"
                onClick={(e) => e.stopPropagation()}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="pf-chip pf-chip-pink">{current.badge}</span>
                  <button
                    type="button"
                    onClick={closeTour}
                    className="text-xs font-bold text-[#667085] hover:text-[#161616] cursor-pointer"
                  >
                    Skip tour
                  </button>
                </div>

                <div className="w-12 h-12 rounded-2xl bg-[#161616] text-[#ffadd9] flex items-center justify-center">
                  <StepIcon size={22} />
                </div>

                <div className="space-y-2">
                  <h3 className="text-xl font-extrabold text-[#161616]">{current.title}</h3>
                  <p className="text-xs sm:text-sm text-[#475467] leading-relaxed">
                    {current.desc}
                  </p>
                </div>

                <button
                  type="button"
                  onClick={current.onAction}
                  className="text-xs font-extrabold text-[#b8357c] hover:underline inline-flex items-center gap-1 cursor-pointer"
                >
                  {current.actionLabel} <ArrowRight size={13} />
                </button>

                {/* Progress dots */}
                <div className="flex items-center justify-center gap-1.5 pt-1">
                  {TOUR_STEPS.map((_, idx) => (
                    <button
                      key={idx}
                      type="button"
                      aria-label={`Go to step ${idx + 1}`}
                      onClick={() => setTourStep(idx)}
                      className={`h-2 rounded-full transition-all cursor-pointer ${
                        idx === tourStep
                          ? "w-6 bg-[#e0559f]"
                          : "w-2 bg-[#E4E7EC] hover:bg-[#CBD5E1]"
                      }`}
                    />
                  ))}
                </div>

                <div className="flex items-center justify-between gap-2 pt-2 border-t border-[#E4E7EC]">
                  <button
                    type="button"
                    disabled={tourStep === 0}
                    onClick={() => setTourStep((s) => Math.max(0, s - 1))}
                    className="pf-btn pf-btn-outline px-4 py-2 text-xs disabled:opacity-40"
                  >
                    <ArrowLeft size={14} /> Back
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      if (isLast) {
                        closeTour()
                      } else {
                        setTourStep((s) => s + 1)
                      }
                    }}
                    className="pf-btn pf-btn-primary px-5 py-2 text-xs"
                  >
                    {isLast ? "Finish Tour" : "Next Step"} <ArrowRight size={14} />
                  </button>
                </div>
              </div>
            </div>
          )
        })()
      ) : null}

      {/* Upgrade Plan Modal */}
      {upgradeModal ? (
        <div className="pf-modal-backdrop" onClick={() => setUpgradeModal(null)}>
          <div
            className="pf-modal-card max-w-3xl max-h-[90vh] overflow-y-auto space-y-5"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-3">
              <div>
                <span className="pf-chip pf-chip-pink mb-1">
                  <Crown size={12} /> 14-day free trial on all plans
                </span>
                <h3 className="text-xl sm:text-2xl font-extrabold text-[#161616]">
                  Upgrade Your Planfori Plan
                </h3>
                {upgradeModal.reason ? (
                  <p className="text-xs sm:text-sm text-[#475467] mt-1">{upgradeModal.reason}</p>
                ) : (
                  <p className="text-xs sm:text-sm text-[#475467] mt-1">
                    Unlock custom event websites, gift registries, QR digital galleries, and multi-event workspaces.
                  </p>
                )}
              </div>
              <button
                type="button"
                onClick={() => setUpgradeModal(null)}
                className="text-[#475467] cursor-pointer p-1"
                aria-label="Close upgrade modal"
              >
                <X size={18} />
              </button>
            </div>

            <div className="grid sm:grid-cols-2 gap-3.5">
              {PLAN_ORDER.map((planKey) => {
                const def = PLANS[planKey]
                const isCurrent =
                  entitlements.effectivePlanKey === planKey && !entitlements.isTrialExpired
                const isHighlight = upgradeModal.highlightPlan === planKey
                return (
                  <div
                    key={planKey}
                    className={`p-4 rounded-2xl border-2 flex flex-col justify-between gap-3 transition-all ${
                      isHighlight
                        ? "bg-[#fdf4e8] border-[#e0559f] shadow-[4px_4px_0_#161616]"
                        : "bg-white border-[#161616]/25"
                    }`}
                  >
                    <div className="space-y-2">
                      <div className="flex items-baseline justify-between gap-2">
                        <h4 className="text-base font-extrabold text-[#161616]">{def.name}</h4>
                        <strong className="text-xl font-black text-[#161616]">
                          {formatNgn(def.priceNgn)}
                          <span className="text-xs font-semibold text-[#475467]">/mo</span>
                        </strong>
                      </div>
                      <p className="text-[11px] font-semibold text-[#b8357c]">{def.tagline}</p>
                      <ul className="space-y-1.5 pt-1">
                        {def.highlights.map((h) => (
                          <li
                            key={h}
                            className="flex items-start gap-2 text-xs text-[#475467] leading-snug"
                          >
                            <Check size={13} className="text-[#36A875] shrink-0 mt-0.5" />
                            <span>{h}</span>
                          </li>
                        ))}
                      </ul>
                    </div>

                    <button
                      type="button"
                      disabled={isCurrent || upgradeBusyPlan === planKey}
                      onClick={() => handlePlanCheckout(planKey)}
                      className={`pf-btn w-full ${
                        isCurrent
                          ? "bg-[#E4E7EC] text-[#475467] cursor-default"
                          : isHighlight
                            ? "pf-btn-primary"
                            : "pf-action-dark"
                      }`}
                    >
                      {isCurrent ? (
                        <>
                          <ShieldCheck size={15} /> Current Plan
                        </>
                      ) : upgradeBusyPlan === planKey ? (
                        "Starting checkout..."
                      ) : (
                        <>
                          <CreditCard size={14} /> Upgrade to {def.name}
                        </>
                      )}
                    </button>
                  </div>
                )
              })}
            </div>
          </div>
        </div>
      ) : null}

      {/* Full-Screen Interactive Website Setup Wizard */}
      {websiteWizardOpen && currentEvent ? (
        (() => {
          const theme = EVENT_WEBSITE_THEMES[currentEvent.cat] ?? EVENT_WEBSITE_THEMES.Wedding
          const site = normalizeWebsiteConfig(currentEvent.website, {
            name: currentEvent.name,
            loc: currentEvent.loc,
            headline: theme.defaultHeadline,
            welcomeMessage: theme.defaultMessage,
            dressCode: theme.defaultDressCode,
            primaryColor: theme.bg,
            accentColor: theme.accent,
            schedule: theme.schedule,
          })
          const patchSite = (patch: Partial<EventWebsiteConfig>) => {
            updateCurrentEvent((ev) => ({
              ...ev,
              website: { ...site, ...patch },
            }))
          }
          const totalSteps = 5
          return (
            <div className="fixed inset-0 z-50 bg-[#fdf4e8] flex flex-col overflow-y-auto pf-fade-in" role="dialog" aria-modal="true" aria-label="Create Event Website">
              <div className="sticky top-0 z-10 bg-[#161616] text-white px-5 py-3.5 border-b border-white/10">
                <div className="max-w-2xl mx-auto flex items-center gap-3">
                  <button
                    type="button"
                    onClick={() => setWebsiteWizardOpen(false)}
                    className="p-2 rounded-full bg-white/10 hover:bg-white/20 text-white cursor-pointer"
                    aria-label="Close website setup"
                  >
                    <X size={16} />
                  </button>
                  <div className="flex-1">
                    <div className="flex items-center justify-between text-xs font-bold mb-1.5">
                      <span>Create Event Website</span>
                      <span className="text-[#ffadd9]">Step {websiteWizardStep + 1} of {totalSteps}</span>
                    </div>
                    <div className="h-1.5 rounded-full bg-white/15 overflow-hidden">
                      <div
                        className="h-full bg-[#ffadd9] transition-all duration-300"
                        style={{ width: `${((websiteWizardStep + 1) / totalSteps) * 100}%` }}
                      />
                    </div>
                  </div>
                </div>
              </div>

              <div className="flex-1 flex items-center justify-center p-5">
                <div className="pf-card max-w-xl w-full space-y-5 pf-fade-in">
                  {websiteWizardStep === 0 ? (
                    <>
                      <div>
                        <span className="pf-chip pf-chip-pink mb-2">Step 1 · Basics</span>
                        <h2 className="text-2xl font-extrabold text-[#161616]">Name &amp; Website Link</h2>
                        <p className="text-xs text-[#475467] mt-1">
                          Set the main title, headline, and custom link for your guest website.
                        </p>
                      </div>
                      <div className="space-y-3">
                        <div>
                          <label className="pf-label">Couple / Host Title</label>
                          <input
                            className="pf-input"
                            style={{ marginBottom: 0 }}
                            value={site.coupleNames}
                            onChange={(e) => patchSite({ coupleNames: e.target.value })}
                            placeholder="e.g. Tola & Femi"
                          />
                        </div>
                        <div>
                          <label className="pf-label">Headline</label>
                          <input
                            className="pf-input"
                            style={{ marginBottom: 0 }}
                            value={site.headline}
                            onChange={(e) => patchSite({ headline: e.target.value })}
                            placeholder="We’re getting married!"
                          />
                        </div>
                        <div>
                          <label className="pf-label">Custom Subdomain</label>
                          <div className="flex items-center rounded-xl border-[1.5px] border-[#cbd2df] bg-white overflow-hidden">
                            <input
                              className="flex-1 min-w-0 px-3.5 py-2.5 text-sm font-semibold text-[#161616] bg-transparent outline-none"
                              value={site.subdomain}
                              onChange={(e) => patchSite({ subdomain: e.target.value })}
                              placeholder="tola-and-femi"
                            />
                            <span className="px-3 py-2.5 bg-[#fdf4e8] border-l border-[#cbd2df] text-xs font-extrabold text-[#475467]">
                              .planfori.com
                            </span>
                          </div>
                        </div>
                      </div>
                    </>
                  ) : null}

                  {websiteWizardStep === 1 ? (
                    <>
                      <div>
                        <span className="pf-chip pf-chip-pink mb-2">Step 2 · Visual Theme</span>
                        <h2 className="text-2xl font-extrabold text-[#161616]">Pick your color palette</h2>
                        <p className="text-xs text-[#475467] mt-1">
                          Choose an editorial color theme for your invitation &amp; event page.
                        </p>
                      </div>
                      <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
                        {Object.entries(WEBSITE_THEMES).map(([label, t]) => {
                          const selected = site.primaryColor.toLowerCase() === t.primary.toLowerCase()
                          return (
                            <button
                              key={label}
                              type="button"
                              onClick={() =>
                                patchSite({
                                  primaryColor: t.primary,
                                  accentColor: t.accent,
                                  surfaceColor: t.surface,
                                  inkColor: t.ink,
                                })
                              }
                              className={`p-3 rounded-2xl border-2 text-left cursor-pointer transition-all ${
                                selected
                                  ? "border-[#161616] bg-[#fdf4e8] shadow-[3px_3px_0_#161616]"
                                  : "border-[#E4E7EC] bg-white hover:border-[#161616]/50"
                              }`}
                            >
                              <div className="flex items-center gap-1.5 mb-2">
                                <span className="w-5 h-5 rounded-full border border-[#161616]/20" style={{ background: t.primary }} />
                                <span className="w-5 h-5 rounded-full border border-[#161616]/20" style={{ background: t.accent }} />
                                <span className="w-5 h-5 rounded-full border border-[#161616]/20" style={{ background: t.surface }} />
                              </div>
                              <div className="text-xs font-extrabold text-[#161616]">{label}</div>
                            </button>
                          )
                        })}
                      </div>
                    </>
                  ) : null}

                  {websiteWizardStep === 2 ? (
                    <>
                      <div>
                        <span className="pf-chip pf-chip-pink mb-2">Step 3 · Hero Photo</span>
                        <h2 className="text-2xl font-extrabold text-[#161616]">Upload your cover photo</h2>
                        <p className="text-xs text-[#475467] mt-1">
                          This is the first image guests see at the top of your event website.
                        </p>
                      </div>
                      <div className="space-y-3">
                        {site.heroImageUrl ? (
                          <img
                            src={site.heroImageUrl}
                            alt="Hero preview"
                            className="w-full h-56 object-cover rounded-2xl border-2 border-[#161616]"
                          />
                        ) : null}
                        <label className="pf-btn pf-btn-primary w-full cursor-pointer">
                          <Camera size={15} /> {websiteHeroProgress !== null ? `Uploading ${websiteHeroProgress}%` : "Upload Hero Photo"}
                          <input
                            type="file"
                            accept="image/*"
                            className="hidden"
                            disabled={websiteHeroProgress !== null}
                            onChange={async (e) => {
                              const file = e.target.files?.[0]
                              e.target.value = ""
                              if (!file) return
                              setWebsiteHeroProgress(0)
                              try {
                                const uploaded = await uploadMediaWithR2Fallback(
                                  file,
                                  `websites/${site.subdomain || "event"}`,
                                  (pct) => setWebsiteHeroProgress(pct)
                                )
                                patchSite({ heroImageUrl: uploaded.url })
                                triggerToast("Hero photo uploaded")
                              } catch (err) {
                                triggerToast(err instanceof Error ? err.message : "Upload failed")
                              } finally {
                                setWebsiteHeroProgress(null)
                              }
                            }}
                          />
                        </label>
                        {websiteHeroProgress !== null ? (
                          <div className="h-2 w-full rounded-full bg-[#fdf4e8] overflow-hidden border border-[#161616]/20">
                            <div className="h-full bg-[#e0559f] transition-all duration-150" style={{ width: `${websiteHeroProgress}%` }} />
                          </div>
                        ) : null}
                      </div>
                    </>
                  ) : null}

                  {websiteWizardStep === 3 ? (
                    <>
                      <div>
                        <span className="pf-chip pf-chip-pink mb-2">Step 4 · Love Story &amp; Welcome</span>
                        <h2 className="text-2xl font-extrabold text-[#161616]">Share your story</h2>
                        <p className="text-xs text-[#475467] mt-1">
                          Add your welcome message, story text, and an optional story photo.
                        </p>
                      </div>
                      <div className="space-y-3">
                        <div>
                          <label className="pf-label">Welcome Message</label>
                          <textarea
                            className="pf-input"
                            style={{ marginBottom: 0 }}
                            rows={2}
                            value={site.welcomeMessage}
                            onChange={(e) => patchSite({ welcomeMessage: e.target.value })}
                          />
                        </div>
                        <div>
                          <label className="pf-label">Story Title</label>
                          <input
                            className="pf-input"
                            style={{ marginBottom: 0 }}
                            value={site.storyTitle}
                            onChange={(e) => patchSite({ storyTitle: e.target.value })}
                          />
                        </div>
                        <div>
                          <label className="pf-label">Love Story / About</label>
                          <textarea
                            className="pf-input"
                            style={{ marginBottom: 0 }}
                            rows={3}
                            value={site.storyText}
                            onChange={(e) => patchSite({ storyText: e.target.value })}
                          />
                        </div>
                        <div className="flex items-center gap-3">
                          {site.storyImageUrl ? (
                            <img
                              src={site.storyImageUrl}
                              alt="Story preview"
                              className="w-16 h-16 rounded-xl object-cover border border-[#161616]"
                            />
                          ) : null}
                          <label className="pf-btn pf-btn-outline px-4 py-2 text-xs cursor-pointer">
                            {websiteStoryProgress !== null ? `Uploading ${websiteStoryProgress}%` : "Upload Story Photo"}
                            <input
                              type="file"
                              accept="image/*"
                              className="hidden"
                              disabled={websiteStoryProgress !== null}
                              onChange={async (e) => {
                                const file = e.target.files?.[0]
                                e.target.value = ""
                                if (!file) return
                                setWebsiteStoryProgress(0)
                                try {
                                  const uploaded = await uploadMediaWithR2Fallback(
                                    file,
                                    `websites/${site.subdomain || "event"}`,
                                    (pct) => setWebsiteStoryProgress(pct)
                                  )
                                  patchSite({ storyImageUrl: uploaded.url })
                                  triggerToast("Story photo uploaded")
                                } catch (err) {
                                  triggerToast(err instanceof Error ? err.message : "Upload failed")
                                } finally {
                                  setWebsiteStoryProgress(null)
                                }
                              }}
                            />
                          </label>
                        </div>
                      </div>
                    </>
                  ) : null}

                  {websiteWizardStep === 4 ? (
                    <>
                      <div>
                        <span className="pf-chip pf-chip-pink mb-2">Step 5 · Venue &amp; Dress Code</span>
                        <h2 className="text-2xl font-extrabold text-[#161616]">Final event details</h2>
                        <p className="text-xs text-[#475467] mt-1">
                          Add your venue address and dress code, then publish your website.
                        </p>
                      </div>
                      <div className="space-y-3">
                        <div>
                          <label className="pf-label">Venue Address</label>
                          <input
                            className="pf-input"
                            style={{ marginBottom: 0 }}
                            value={site.venueAddress}
                            onChange={(e) => patchSite({ venueAddress: e.target.value })}
                            placeholder="Eko Hotel & Suites, Victoria Island, Lagos"
                          />
                        </div>
                        <div>
                          <label className="pf-label">Dress Code</label>
                          <input
                            className="pf-input"
                            style={{ marginBottom: 0 }}
                            value={site.dressCode}
                            onChange={(e) => patchSite({ dressCode: e.target.value })}
                            placeholder="Black Tie / Aso-Ebi"
                          />
                        </div>
                      </div>
                    </>
                  ) : null}

                  <div className="flex items-center justify-between pt-3 border-t border-[#E4E7EC]">
                    <button
                      type="button"
                      disabled={websiteWizardStep === 0}
                      onClick={() => setWebsiteWizardStep((s) => Math.max(0, s - 1))}
                      className="pf-btn pf-btn-outline px-4 py-2 text-xs disabled:opacity-40"
                    >
                      <ArrowLeft size={14} /> Back
                    </button>
                    {websiteWizardStep < totalSteps - 1 ? (
                      <button
                        type="button"
                        onClick={() => setWebsiteWizardStep((s) => s + 1)}
                        className="pf-btn pf-btn-primary px-6 py-2.5 text-xs"
                      >
                        Next <ArrowRight size={14} />
                      </button>
                    ) : (
                      <button
                        type="button"
                        onClick={() => {
                          patchSite({ created: true })
                          setWebsiteWizardOpen(false)
                          setWebsiteWizardStep(0)
                          triggerToast("Event website created!")
                        }}
                        className="pf-btn pf-btn-primary pf-cta-float px-6 py-2.5 text-xs"
                      >
                        <CheckCircle2 size={15} /> Publish Website
                      </button>
                    )}
                  </div>
                </div>
              </div>
            </div>
          )
        })()
      ) : null}

      {/* Full-Screen Interactive Digital Gallery Setup Wizard */}
      {galleryWizardOpen && currentEvent ? (
        (() => {
          const theme = EVENT_WEBSITE_THEMES[currentEvent.cat] ?? EVENT_WEBSITE_THEMES.Wedding
          const site = normalizeWebsiteConfig(currentEvent.website, {
            name: currentEvent.name,
            loc: currentEvent.loc,
            headline: theme.defaultHeadline,
            welcomeMessage: theme.defaultMessage,
            dressCode: theme.defaultDressCode,
            primaryColor: theme.bg,
            accentColor: theme.accent,
            schedule: theme.schedule,
          })
          const patchGallery = (patch: Partial<EventWebsiteConfig>) => {
            updateCurrentEvent((ev) => ({
              ...ev,
              website: { ...site, ...patch },
            }))
          }
          const totalSteps = 3
          return (
            <div className="fixed inset-0 z-50 bg-[#fdf4e8] flex flex-col overflow-y-auto pf-fade-in" role="dialog" aria-modal="true" aria-label="Create Digital Gallery">
              <div className="sticky top-0 z-10 bg-[#161616] text-white px-5 py-3.5 border-b border-white/10">
                <div className="max-w-2xl mx-auto flex items-center gap-3">
                  <button
                    type="button"
                    onClick={() => setGalleryWizardOpen(false)}
                    className="p-2 rounded-full bg-white/10 hover:bg-white/20 text-white cursor-pointer"
                    aria-label="Close gallery setup"
                  >
                    <X size={16} />
                  </button>
                  <div className="flex-1">
                    <div className="flex items-center justify-between text-xs font-bold mb-1.5">
                      <span>Create Digital Gallery</span>
                      <span className="text-[#ffadd9]">Step {galleryWizardStep + 1} of {totalSteps}</span>
                    </div>
                    <div className="h-1.5 rounded-full bg-white/15 overflow-hidden">
                      <div
                        className="h-full bg-[#ffadd9] transition-all duration-300"
                        style={{ width: `${((galleryWizardStep + 1) / totalSteps) * 100}%` }}
                      />
                    </div>
                  </div>
                </div>
              </div>

              <div className="flex-1 flex items-center justify-center p-5">
                <div className="pf-card max-w-xl w-full space-y-5 pf-fade-in">
                  {galleryWizardStep === 0 ? (
                    <>
                      <div>
                        <span className="pf-chip pf-chip-pink mb-2">Step 1 · Gallery Details</span>
                        <h2 className="text-2xl font-extrabold text-[#161616]">Name your digital gallery</h2>
                        <p className="text-xs text-[#475467] mt-1">
                          Customize your gallery title and shareable link slug.
                        </p>
                      </div>
                      <div className="space-y-3">
                        <div>
                          <label className="pf-label">Gallery Title</label>
                          <input
                            className="pf-input"
                            style={{ marginBottom: 0 }}
                            value={site.galleryTitle}
                            onChange={(e) => patchGallery({ galleryTitle: e.target.value })}
                            placeholder="e.g. Tola & Femi Digital Gallery"
                          />
                        </div>
                        <div>
                          <label className="pf-label">Gallery Link Slug</label>
                          <div className="flex items-center rounded-xl border-[1.5px] border-[#cbd2df] bg-white overflow-hidden">
                            <span className="px-3 py-2.5 bg-[#fdf4e8] border-r border-[#cbd2df] text-xs font-extrabold text-[#475467]">
                              /g/
                            </span>
                            <input
                              className="flex-1 min-w-0 px-3.5 py-2.5 text-sm font-semibold text-[#161616] bg-transparent outline-none"
                              value={site.subdomain}
                              onChange={(e) => patchGallery({ subdomain: e.target.value })}
                              placeholder="tola-and-femi"
                            />
                          </div>
                        </div>
                      </div>
                    </>
                  ) : null}

                  {galleryWizardStep === 1 ? (
                    <>
                      <div>
                        <span className="pf-chip pf-chip-pink mb-2">Step 2 · Welcome &amp; Media</span>
                        <h2 className="text-2xl font-extrabold text-[#161616]">Upload initial photos or videos</h2>
                        <p className="text-xs text-[#475467] mt-1">
                          Add a welcome prompt and upload starter photos or videos (optional).
                        </p>
                      </div>
                      <div className="space-y-3">
                        <div>
                          <label className="pf-label">Guest Welcome Prompt</label>
                          <textarea
                            className="pf-input"
                            style={{ marginBottom: 0 }}
                            rows={2}
                            value={site.galleryWelcome}
                            onChange={(e) => patchGallery({ galleryWelcome: e.target.value })}
                          />
                        </div>
                        <label className="pf-btn pf-btn-primary w-full cursor-pointer">
                          <Camera size={15} /> {galleryUploadProgress !== null ? `Uploading ${galleryUploadProgress}%` : "Upload Photo or Video"}
                          <input
                            type="file"
                            accept="image/*,video/*"
                            className="hidden"
                            disabled={galleryUploadProgress !== null}
                            onChange={async (e) => {
                              const file = e.target.files?.[0]
                              e.target.value = ""
                              if (!file) return
                              setGalleryUploadProgress(0)
                              try {
                                const uploaded = await uploadMediaWithR2Fallback(
                                  file,
                                  `galleries/${site.subdomain || "event"}`,
                                  (pct) => setGalleryUploadProgress(pct)
                                )
                                updateCurrentEvent((ev) => ({
                                  ...ev,
                                  galleryPhotos: [
                                    ...(ev.galleryPhotos ?? []),
                                    {
                                      id: `gal_${Date.now()}`,
                                      url: uploaded.url,
                                      storageKey: uploaded.storageKey,
                                      uploadedBy: site.coupleNames || "Host",
                                      caption: uploaded.mediaType === "video" ? "Host video" : "Host upload",
                                      date: isoDate(new Date()),
                                    },
                                  ],
                                }))
                                triggerToast("Media added to gallery")
                              } catch (err) {
                                triggerToast(err instanceof Error ? err.message : "Upload failed")
                              } finally {
                                setGalleryUploadProgress(null)
                              }
                            }}
                          />
                        </label>
                        {galleryUploadProgress !== null ? (
                          <div className="h-2 w-full rounded-full bg-[#fdf4e8] overflow-hidden border border-[#161616]/20">
                            <div className="h-full bg-[#e0559f] transition-all duration-150" style={{ width: `${galleryUploadProgress}%` }} />
                          </div>
                        ) : null}
                        {(currentEvent.galleryPhotos ?? []).length > 0 ? (
                          <div className="flex flex-wrap gap-2">
                            {(currentEvent.galleryPhotos ?? []).map((p) =>
                              isVideoMedia(p.url) ? (
                                <video key={p.id} src={p.url} muted playsInline className="w-14 h-14 rounded-xl object-cover border border-[#161616]" />
                              ) : (
                                <img key={p.id} src={p.url} alt={p.uploadedBy} className="w-14 h-14 rounded-xl object-cover border border-[#161616]" />
                              )
                            )}
                          </div>
                        ) : null}
                      </div>
                    </>
                  ) : null}

                  {galleryWizardStep === 2 ? (
                    <>
                      <div>
                        <span className="pf-chip pf-chip-pink mb-2">Step 3 · Launch</span>
                        <h2 className="text-2xl font-extrabold text-[#161616]">Ready to launch your gallery</h2>
                        <p className="text-xs text-[#475467] mt-1">
                          Once created, you’ll get your printable QR code and shareable gallery URL immediately.
                        </p>
                      </div>
                      <div className="p-4 rounded-2xl bg-[#fdf4e8] border border-[#161616]/20 space-y-1.5 text-xs">
                        <div><b>Title:</b> {site.galleryTitle}</div>
                        <div><b>URL:</b> /g/{site.subdomain}</div>
                        <div><b>Media items:</b> {(currentEvent.galleryPhotos ?? []).length + site.galleryUrls.length}</div>
                      </div>
                    </>
                  ) : null}

                  <div className="flex items-center justify-between pt-3 border-t border-[#E4E7EC]">
                    <button
                      type="button"
                      disabled={galleryWizardStep === 0}
                      onClick={() => setGalleryWizardStep((s) => Math.max(0, s - 1))}
                      className="pf-btn pf-btn-outline px-4 py-2 text-xs disabled:opacity-40"
                    >
                      <ArrowLeft size={14} /> Back
                    </button>
                    {galleryWizardStep < totalSteps - 1 ? (
                      <button
                        type="button"
                        onClick={() => setGalleryWizardStep((s) => s + 1)}
                        className="pf-btn pf-btn-primary px-6 py-2.5 text-xs"
                      >
                        Next <ArrowRight size={14} />
                      </button>
                    ) : (
                      <button
                        type="button"
                        onClick={() => {
                          patchGallery({ galleryCreated: true })
                          setGalleryWizardOpen(false)
                          setGalleryWizardStep(0)
                          setGalleryJustCreated(true)
                          triggerToast("Digital gallery created!")
                        }}
                        className="pf-btn pf-btn-primary pf-cta-float px-6 py-2.5 text-xs"
                      >
                        <CheckCircle2 size={15} /> Create Digital Gallery
                      </button>
                    )}
                  </div>
                </div>
              </div>
            </div>
          )
        })()
      ) : null}
    </div>
  )
}
