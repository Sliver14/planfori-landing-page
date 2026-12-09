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
  CreditCard,
  Crown,
  Flower2,
  Gift,
  GraduationCap,
  Heart,
  Home,
  Layers3,
  LogOut,
  Mail,
  Mic,
  Music,
  Plus,
  Receipt,
  RotateCcw,
  Search,
  Shirt,
  SlidersHorizontal,
  Star,
  Trash2,
  User,
  Users,
  Utensils,
  Wallet,
  Wand2,
  X,
} from "lucide-react"

type AccountType = "ind" | "pro"
type CountryCode = "NG" | "GH"
type Screen = "welcome" | "signup" | "type" | "country" | "main" | "wiz" | "ws"
type MainNav = "home" | "clients" | "events" | "vendors" | "alerts" | "me"
type WsTab = "overview" | "budget" | "tasks" | "vendors" | "bookings" | "guests"
type Rsvp = "Pending" | "Yes" | "No"
type SouvenirState = "Idea" | "Ordered" | "Delivered"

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
}

interface ExpenseItem {
  cat: string
  amt: number
  note: string
}

interface EventData {
  id: number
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
  tasks: TaskItem[]
}

interface ClientItem {
  n: string
  p: string
}

interface AppState {
  screen: Screen
  type: AccountType | null
  country: CountryCode
  email: string
  events: EventData[]
  clients: ClientItem[]
  cur: number | null
  tab: WsTab
  nav: MainNav
  step: number
  nextId: number
}

const STORAGE_KEY = "planfori-web-app-v2"

const CATEGORIES = [
  "Venue",
  "Catering",
  "Decoration",
  "Photo & Video",
  "Attire",
  "Entertainment",
  "Transport",
  "Souvenirs",
  "Misc",
] as const

type LucideIconComponent = React.ComponentType<{ size?: number; className?: string }>

const CAT_ICONS: Record<string, LucideIconComponent> = {
  Venue: Building2,
  Catering: Utensils,
  Decoration: Flower2,
  "Photo & Video": Camera,
  Attire: Shirt,
  Entertainment: Music,
  Transport: Car,
  Souvenirs: Gift,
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

const RULES: Record<string, number[]> = {
  Wedding: [22, 28, 12, 8, 10, 6, 4, 4, 6],
  "Traditional Wedding": [20, 30, 10, 8, 15, 6, 4, 3, 4],
  Birthday: [25, 30, 10, 8, 5, 12, 3, 4, 3],
  "Baby Shower": [22, 28, 15, 8, 5, 8, 3, 8, 3],
  Burial: [20, 35, 8, 6, 12, 3, 10, 2, 4],
  Graduation: [20, 30, 8, 12, 8, 10, 4, 5, 3],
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
  const splits = RULES[input.cat] ?? RULES.Wedding
  CATEGORIES.forEach((k, i) => {
    alloc[k] = input.mode === "auto" ? Math.round((input.budget * splits[i]) / 100) : 0
  })
  const templates = TASK_TEMPLATES[input.cat] ?? TASK_TEMPLATES.Wedding
  const base = new Date(`${input.date}T00:00:00`)
  const tasks: TaskItem[] = templates.map(([t, offset], idx) => ({
    id: `t_${id}_${idx}`,
    t,
    due: isoDate(addDays(base, -offset)),
    done: false,
  }))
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
    { n: "Ada Okafor", g: "Family", r: "Yes" },
    { n: "Chuka Eze", g: "Friends", r: "Pending" },
    { n: "Mr. Bello", g: "VIP", r: "Yes" },
  ]
  demoEvt.souv = { unit: 1200, state: "Ordered" }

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
  return (
    <span
      className={`inline-flex items-center justify-center w-9 h-6 rounded-md text-[10px] font-extrabold tracking-wider border ${
        code === "NG"
          ? "bg-[#E6F6EE] text-[#006B3F] border-[#B7E4CC]"
          : "bg-[#FFF5D6] text-[#8A5A00] border-[#F6DF96]"
      }`}
    >
      {code}
    </span>
  )
}

export default function PlanforiWebApp() {
  const [state, setState] = useState<AppState>(initialEmptyState)
  const [hydrated, setHydrated] = useState(false)
  const [toastMsg, setToastMsg] = useState<string | null>(null)

  // Auth inputs
  const [emailInput, setEmailInput] = useState("")
  const [pwInput, setPwInput] = useState("")
  const [authErr, setAuthErr] = useState("")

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
    | { type: "expense"; cat: string }
    | { type: "quote"; vendIdx: number }
    | { type: "payment"; vendIdx: number }
  >(null)
  const [sheetInput1, setSheetInput1] = useState("")
  const [sheetInput2, setSheetInput2] = useState("")

  // Inline forms
  const [customCat, setCustomCat] = useState("")
  const [customTask, setCustomTask] = useState("")
  const [customTaskDue, setCustomTaskDue] = useState(isoDate(addDays(new Date(), 14)))
  const [guestName, setGuestName] = useState("")
  const [guestGroup, setGuestGroup] = useState("Family")
  const [vendorSearch, setVendorSearch] = useState("")
  const [vendorFilter, setVendorFilter] = useState("All")

  useEffect(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY)
      if (saved) {
        setState(JSON.parse(saved))
      }
    } catch {
      // Ignore storage errors
    } finally {
      setHydrated(true)
    }
  }, [])

  useEffect(() => {
    if (!hydrated) return
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state))
    } catch {
      // Ignore storage errors
    }
  }, [state, hydrated])

  const currencySymbol = state.country === "GH" ? "GH₵" : "₦"
  const money = (n: number) => `${currencySymbol}${Math.round(n).toLocaleString()}`
  const vp = (base: number) => Math.round(base * (state.country === "GH" ? 0.012 : 1))

  const currentEvent = useMemo(
    () => state.events.find((e) => e.id === state.cur) ?? null,
    [state.events, state.cur]
  )

  const triggerToast = (msg: string) => {
    setToastMsg(msg)
    setTimeout(() => setToastMsg((prev) => (prev === msg ? null : prev)), 2400)
  }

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

  const startWizard = () => {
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
      <div className="min-h-screen flex items-center justify-center bg-[#F8FAFC] text-[#17243A] font-semibold">
        Loading Planfori Workspace...
      </div>
    )
  }

  const alerts: {
    icon: LucideIconComponent
    title: string
    sub: string
    tone: "red" | "orange" | "navy"
  }[] = []
  state.events.forEach((e) => {
    e.tasks
      .filter((t) => !t.done)
      .forEach((t) => {
        const d = daysLeft(t.due)
        if (d < 0) {
          alerts.push({ icon: AlertCircle, title: `Overdue: ${t.t}`, sub: e.name, tone: "red" })
        } else if (d <= 14) {
          alerts.push({ icon: Clock, title: `Due in ${d}d: ${t.t}`, sub: e.name, tone: "navy" })
        }
      })
    e.vend
      .filter((x) => x.status === "Booked" && x.quote && x.quote > paidForVendor(x))
      .forEach((x) =>
        alerts.push({
          icon: CreditCard,
          title: `${x.name} balance ${money((x.quote ?? 0) - paidForVendor(x))}`,
          sub: e.name,
          tone: "orange",
        })
      )
    const pendingRsvps = e.gl.filter((g) => g.r === "Pending").length
    if (pendingRsvps) {
      alerts.push({ icon: Mail, title: `${pendingRsvps} RSVPs pending`, sub: e.name, tone: "navy" })
    }
  })

  return (
    <div className="pf-shell">
      {toastMsg ? (
        <div className="pf-toast" role="status">
          <CheckCircle2 size={15} className="text-[#36A875]" />
          <span>{toastMsg}</span>
        </div>
      ) : null}

      <header className="pf-topbar">
        <div className="pf-topbar-inner">
          <div className="flex items-center gap-3">
            <Link href="/" className="pf-back-home">
              <ArrowLeft size={15} />
              <span className="hidden sm:inline">Landing Page</span>
            </Link>
            <div className="flex items-center gap-2 font-extrabold text-[#17243A] text-lg tracking-tight">
              <span className="w-7 h-7 rounded-lg bg-[#17243A] inline-flex items-center justify-center gap-0.5">
                <span className="w-0.5 h-2.5 bg-[#F28C45] rounded-full" />
                <span className="w-0.5 h-4 bg-white rounded-full" />
                <span className="w-0.5 h-3 bg-[#F28C45] rounded-full" />
              </span>
              Planfori
              <span className="text-[11px] font-semibold px-2 py-0.5 rounded-md bg-[#F2F4F7] text-[#475467]">
                Workspace
              </span>
            </div>
          </div>

          <div className="flex items-center gap-2.5">
            {state.screen !== "welcome" &&
            state.screen !== "signup" &&
            state.screen !== "type" &&
            state.screen !== "country" ? (
              <span className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#F8FAFC] border border-[#E4E7EC] text-[#475467] text-xs font-semibold">
                {state.country === "GH" ? "Ghana · GHS" : "Nigeria · NGN"}
              </span>
            ) : null}
            <button
              type="button"
              onClick={() => {
                setState(buildDemoState())
                triggerToast("Demo workspace loaded")
              }}
              className="text-xs font-semibold px-3 py-1.5 rounded-lg border border-[#E4E7EC] bg-white text-[#17243A] hover:bg-[#F8FAFC] transition cursor-pointer inline-flex items-center gap-1.5"
            >
              <RotateCcw size={13} />
              <span className="hidden sm:inline">Load Demo</span>
            </button>
          </div>
        </div>
      </header>

      <div className="pf-stage">
        {state.screen === "welcome" ? (
          <div className="pf-center-card pf-fade-in">
            <div className="w-12 h-12 rounded-2xl bg-[#17243A] text-white inline-flex items-center justify-center mx-auto mb-5">
              <Calendar size={24} className="text-[#F28C45]" />
            </div>
            <h1 className="text-3xl sm:text-4xl font-extrabold text-[#17243A] tracking-tight">
              Every Event. <span className="text-[#F28C45]">Planned for You.</span>
            </h1>
            <p className="text-[#475467] text-sm sm:text-base max-w-md mx-auto mt-3 leading-relaxed">
              Organize event budgets, checklists, vendors, payments, and guest experiences in one structured
              workspace.
            </p>
            <div className="flex flex-wrap justify-center gap-2 my-6">
              {(["Wedding", "Birthday", "Traditional Wedding", "Graduation"] as const).map((cat) => (
                <span
                  key={cat}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#F8FAFC] border border-[#E4E7EC] text-xs font-semibold text-[#475467]"
                >
                  <EventIcon cat={cat} size={13} />
                  {cat}
                </span>
              ))}
            </div>
            <div className="flex flex-col sm:flex-row gap-3 w-full max-w-md mx-auto">
              <button
                type="button"
                className="pf-btn pf-btn-primary flex-1"
                onClick={() => setState((p) => ({ ...p, screen: "signup" }))}
              >
                Get Started <ArrowRight size={16} />
              </button>
              <button
                type="button"
                className="pf-btn pf-btn-outline flex-1"
                onClick={() => {
                  setState(buildDemoState())
                  triggerToast("Demo workspace loaded")
                }}
              >
                Try Demo Account
              </button>
            </div>
          </div>
        ) : null}

        {state.screen === "signup" ? (
          <div className="pf-center-card pf-fade-in text-left max-w-md mx-auto">
            <button
              type="button"
              onClick={() => setState((p) => ({ ...p, screen: "welcome" }))}
              className="text-xs font-semibold text-[#475467] hover:text-[#17243A] mb-5 inline-flex items-center gap-1 cursor-pointer"
            >
              <ArrowLeft size={14} /> Back
            </button>
            <h2 className="text-2xl font-extrabold text-[#17243A] mb-1">Create your account</h2>
            <p className="text-xs text-[#475467] mb-5">Start planning your personal or client events.</p>
            <label className="pf-label">Email Address</label>
            <input
              className="pf-input"
              type="email"
              placeholder="you@example.com"
              value={emailInput}
              onChange={(e) => setEmailInput(e.target.value)}
            />
            <label className="pf-label">Password</label>
            <input
              className="pf-input"
              type="password"
              placeholder="At least 6 characters"
              value={pwInput}
              onChange={(e) => setPwInput(e.target.value)}
            />
            {authErr ? <p className="text-xs font-semibold text-[#D92D20] mb-2">{authErr}</p> : null}
            <button
              type="button"
              className="pf-btn pf-btn-primary w-full mt-2"
              onClick={() => {
                if (!/^\S+@\S+\.\S+$/.test(emailInput.trim())) {
                  setAuthErr("Please enter a valid email address.")
                  return
                }
                if (pwInput.length < 6) {
                  setAuthErr("Password needs at least 6 characters.")
                  return
                }
                setAuthErr("")
                setState((p) => ({ ...p, email: emailInput.trim(), screen: "type" }))
              }}
            >
              Continue <ArrowRight size={16} />
            </button>
          </div>
        ) : null}

        {state.screen === "type" ? (
          <div className="pf-center-card pf-fade-in text-left max-w-lg mx-auto">
            <button
              type="button"
              onClick={() => setState((p) => ({ ...p, screen: "signup" }))}
              className="text-xs font-semibold text-[#475467] hover:text-[#17243A] mb-5 inline-flex items-center gap-1 cursor-pointer"
            >
              <ArrowLeft size={14} /> Back
            </button>
            <h2 className="text-2xl font-extrabold text-[#17243A] mb-1">How will you use Planfori?</h2>
            <p className="text-xs text-[#475467] mb-5">Choose the workspace tailored to your workflow.</p>
            <div className="grid sm:grid-cols-2 gap-3 mb-5">
              {(
                [
                  ["ind", User, "Individual", "Plan your own weddings, birthdays & family events"],
                  ["pro", Briefcase, "Professional Planner", "Manage multiple clients, teams & events"],
                ] as const
              ).map(([key, Icon, title, desc]) => (
                <button
                  key={key}
                  type="button"
                  onClick={() => setState((p) => ({ ...p, type: key }))}
                  className={`pf-select-card text-left ${state.type === key ? "pf-selected" : ""}`}
                >
                  <span className="pf-icon-badge pf-icon-orange mb-3">
                    <Icon size={18} />
                  </span>
                  <strong className="text-[#17243A] text-sm block">{title}</strong>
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

        {state.screen === "country" ? (
          <div className="pf-center-card pf-fade-in text-left max-w-lg mx-auto">
            <button
              type="button"
              onClick={() => setState((p) => ({ ...p, screen: "type" }))}
              className="text-xs font-semibold text-[#475467] hover:text-[#17243A] mb-5 inline-flex items-center gap-1 cursor-pointer"
            >
              <ArrowLeft size={14} /> Back
            </button>
            <h2 className="text-2xl font-extrabold text-[#17243A] mb-1">Where are you planning?</h2>
            <p className="text-xs text-[#475467] mb-5">Sets your default currency and local vendor directory.</p>
            <div className="grid sm:grid-cols-2 gap-3 mb-5">
              {(
                [
                  ["NG", "Nigeria", "Currency: Nigerian Naira (₦)"],
                  ["GH", "Ghana", "Currency: Ghanaian Cedi (GH₵)"],
                ] as const
              ).map(([code, name, cur]) => (
                <button
                  key={code}
                  type="button"
                  onClick={() => setState((p) => ({ ...p, country: code }))}
                  className={`pf-select-card text-left ${state.country === code ? "pf-selected" : ""}`}
                >
                  <CountryBadge code={code} />
                  <strong className="text-[#17243A] text-base mt-3 block">{name}</strong>
                  <span className="text-xs text-[#475467] mt-1 block">{cur}</span>
                </button>
              ))}
            </div>
            <button
              type="button"
              className="pf-btn pf-btn-primary w-full"
              onClick={() => {
                triggerToast("Workspace ready")
                setState((p) => ({ ...p, screen: "main", nav: "home" }))
              }}
            >
              Enter Workspace <ArrowRight size={16} />
            </button>
          </div>
        ) : null}

        {state.screen === "wiz" ? (
          <div className="pf-center-card pf-fade-in text-left max-w-xl mx-auto">
            <div className="flex items-center gap-3 mb-5">
              <button
                type="button"
                onClick={() =>
                  setState((p) =>
                    p.step > 0 ? { ...p, step: p.step - 1 } : { ...p, screen: "main" }
                  )
                }
                className="p-2 rounded-lg hover:bg-[#F2F4F7] cursor-pointer"
              >
                <X size={18} />
              </button>
              <div className="flex-1 h-2 bg-[#F2F4F7] rounded-full overflow-hidden">
                <div
                  className="h-full bg-[#36A875] transition-all duration-300"
                  style={{ width: `${(state.step + 1) * 33.3}%` }}
                />
              </div>
              <span className="text-xs font-semibold text-[#475467]">Step {state.step + 1} of 3</span>
            </div>

            {state.step === 0 ? (
              <>
                <h2 className="text-2xl font-extrabold text-[#17243A] mb-4">Select event category</h2>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                  {Object.keys(EVENT_ICONS).map((cat) => (
                    <button
                      key={cat}
                      type="button"
                      onClick={() => {
                        setWizData((w) => ({ ...w, cat }))
                        setState((p) => ({ ...p, step: 1 }))
                      }}
                      className={`pf-select-card text-left ${wizData.cat === cat ? "pf-selected" : ""}`}
                    >
                      <span className="pf-icon-badge pf-icon-orange mb-2.5">
                        <EventIcon cat={cat} size={18} />
                      </span>
                      <span className="text-sm font-bold text-[#17243A] block">{cat}</span>
                    </button>
                  ))}
                </div>
              </>
            ) : null}

            {state.step === 1 ? (
              <>
                <h2 className="text-2xl font-extrabold text-[#17243A] mb-4">Event details</h2>
                <label className="pf-label">Event Name</label>
                <input
                  className="pf-input"
                  placeholder="e.g. Ada’s 30th Birthday"
                  value={wizData.name}
                  onChange={(e) => setWizData((w) => ({ ...w, name: e.target.value }))}
                />
                <div className="grid sm:grid-cols-2 gap-3">
                  <div>
                    <label className="pf-label">Event Date</label>
                    <input
                      className="pf-input"
                      type="date"
                      value={wizData.date}
                      onChange={(e) => setWizData((w) => ({ ...w, date: e.target.value }))}
                    />
                  </div>
                  <div>
                    <label className="pf-label">Estimated Guests</label>
                    <input
                      className="pf-input"
                      type="number"
                      value={wizData.guests}
                      onChange={(e) => setWizData((w) => ({ ...w, guests: e.target.value }))}
                    />
                  </div>
                </div>
                <label className="pf-label">Location</label>
                <input
                  className="pf-input"
                  placeholder="City or venue area"
                  value={wizData.loc}
                  onChange={(e) => setWizData((w) => ({ ...w, loc: e.target.value }))}
                />
                {state.type === "pro" ? (
                  <>
                    <label className="pf-label">Client</label>
                    <select
                      className="pf-input"
                      value={wizData.client}
                      onChange={(e) => setWizData((w) => ({ ...w, client: e.target.value }))}
                    >
                      {state.clients.map((c) => (
                        <option key={c.n} value={c.n}>
                          {c.n}
                        </option>
                      ))}
                    </select>
                  </>
                ) : null}
                {wizErr ? <p className="text-xs font-semibold text-[#D92D20] mb-2">{wizErr}</p> : null}
                <button
                  type="button"
                  className="pf-btn pf-btn-primary w-full mt-2"
                  onClick={() => {
                    if (!wizData.name.trim() || !wizData.date || !wizData.loc.trim()) {
                      setWizErr("Please fill in event name, date, and location.")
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
                <h2 className="text-2xl font-extrabold text-[#17243A] mb-4">Set event budget</h2>
                <label className="pf-label">Total Budget ({currencySymbol})</label>
                <input
                  className="pf-input"
                  type="number"
                  value={wizData.budget}
                  onChange={(e) => setWizData((w) => ({ ...w, budget: e.target.value }))}
                />
                <div className="grid grid-cols-2 gap-3 my-3">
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
                      <span className="pf-icon-badge pf-icon-navy mb-2">
                        <Icon size={16} />
                      </span>
                      <strong className="text-sm text-[#17243A] block">{title}</strong>
                      <span className="text-[11px] text-[#475467]">{desc}</span>
                    </button>
                  ))}
                </div>
                {wizData.mode === "auto" && Number(wizData.budget) > 0 ? (
                  <div className="p-3.5 rounded-xl bg-[#F8FAFC] border border-[#E4E7EC] mb-4 space-y-2">
                    <div className="text-xs font-bold text-[#17243A]">Suggested allocation (editable anytime)</div>
                    {(RULES[wizData.cat] ?? RULES.Wedding).map((p, idx) => (
                      <div key={CATEGORIES[idx]} className="flex justify-between items-center text-xs text-[#475467]">
                        <span className="inline-flex items-center gap-2">
                          <CategoryIcon cat={CATEGORIES[idx]} size={13} />
                          {CATEGORIES[idx]}
                        </span>
                        <b className="text-[#17243A] tabular-nums">{money((Number(wizData.budget) * p) / 100)}</b>
                      </div>
                    ))}
                  </div>
                ) : null}
                {wizErr ? <p className="text-xs font-semibold text-[#D92D20] mb-2">{wizErr}</p> : null}
                <button
                  type="button"
                  className="pf-btn pf-btn-primary w-full"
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
        ) : null}

        {state.screen === "main" ? (
          <div className="pf-app-layout">
            <aside className="pf-sidebar">
              <div className="space-y-1">
                {(
                  [
                    ["home", state.type === "pro" ? "Dashboard" : "Home", Home],
                    ...(state.type === "pro" ? ([["clients", "Clients", Users]] as const) : []),
                    ["events", "Events", Calendar],
                    ["vendors", "Vendors", Compass],
                    ["alerts", "Alerts", Bell],
                    ["me", "Profile", User],
                  ] as const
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
                      <span className="ml-auto text-[10px] px-1.5 py-0.5 rounded-full bg-[#F28C45] text-white font-bold">
                        {alerts.length}
                      </span>
                    ) : null}
                  </button>
                ))}
              </div>
              <button type="button" onClick={startWizard} className="pf-btn pf-btn-primary w-full mt-6 text-xs">
                <Plus size={15} /> New Event
              </button>
            </aside>

            <main className="pf-main-pane pf-fade-in">
              {state.nav === "home" ? (
                <div className="space-y-6">
                  <div className="pf-hero-banner">
                    <div>
                      <span className="text-[11px] uppercase tracking-wider font-bold text-[#F28C45]">
                        {state.type === "pro" ? "Professional Planner Workspace" : "Personal Event Hub"}
                      </span>
                      <h1 className="text-2xl sm:text-3xl font-extrabold text-white mt-1 tracking-tight">
                        Welcome back{state.email ? `, ${state.email.split("@")[0]}` : ""}
                      </h1>
                      <p className="text-xs sm:text-sm text-[#CBD5E1] mt-1">
                        {state.events.length
                          ? "Track your active events, budgets, vendor bookings, and upcoming deadlines."
                          : "Create your first event to start planning with automated budgets and checklists."}
                      </p>
                    </div>
                    <button type="button" onClick={startWizard} className="pf-btn pf-btn-primary shrink-0">
                      <Plus size={16} /> New Event
                    </button>
                  </div>

                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                    {state.type === "pro" ? (
                      <>
                        <div className="pf-stat-card">
                          <div className="flex items-center justify-between">
                            <span className="text-xs font-semibold text-[#475467]">Clients</span>
                            <span className="pf-icon-badge pf-icon-navy"><Users size={15} /></span>
                          </div>
                          <strong className="text-2xl font-extrabold text-[#17243A] block mt-2 tabular-nums">
                            {state.clients.length}
                          </strong>
                        </div>
                        <div className="pf-stat-card">
                          <div className="flex items-center justify-between">
                            <span className="text-xs font-semibold text-[#475467]">Active Events</span>
                            <span className="pf-icon-badge pf-icon-orange"><Calendar size={15} /></span>
                          </div>
                          <strong className="text-2xl font-extrabold text-[#17243A] block mt-2 tabular-nums">
                            {state.events.length}
                          </strong>
                        </div>
                        <div className="pf-stat-card">
                          <div className="flex items-center justify-between">
                            <span className="text-xs font-semibold text-[#475467]">Open Tasks</span>
                            <span className="pf-icon-badge pf-icon-green"><CheckCircle2 size={15} /></span>
                          </div>
                          <strong className="text-2xl font-extrabold text-[#17243A] block mt-2 tabular-nums">
                            {state.events.reduce((a, e) => a + e.tasks.filter((t) => !t.done).length, 0)}
                          </strong>
                        </div>
                        <div className="pf-stat-card">
                          <div className="flex items-center justify-between">
                            <span className="text-xs font-semibold text-[#475467]">Payments Due</span>
                            <span className="pf-icon-badge pf-icon-orange"><CreditCard size={15} /></span>
                          </div>
                          <strong className="text-2xl font-extrabold text-[#F28C45] block mt-2 tabular-nums">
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
                            <span className="pf-icon-badge pf-icon-orange"><Calendar size={15} /></span>
                          </div>
                          <strong className="text-2xl font-extrabold text-[#17243A] block mt-2 tabular-nums">
                            {state.events.length}
                          </strong>
                        </div>
                        <div className="pf-stat-card">
                          <div className="flex items-center justify-between">
                            <span className="text-xs font-semibold text-[#475467]">Upcoming</span>
                            <span className="pf-icon-badge pf-icon-green"><Clock size={15} /></span>
                          </div>
                          <strong className="text-2xl font-extrabold text-[#36A875] block mt-2 tabular-nums">
                            {state.events.filter((e) => daysLeft(e.date) >= 0).length}
                          </strong>
                        </div>
                      </>
                    )}
                  </div>

                  {state.events.length > 0 ? (
                    <div>
                      <h2 className="text-base font-bold text-[#17243A] mb-3">Your Events</h2>
                      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
                        {state.events.map((e) => (
                          <button
                            key={e.id}
                            type="button"
                            onClick={() => setState((p) => ({ ...p, cur: e.id, screen: "ws", tab: "overview" }))}
                            className="pf-card text-left hover:border-[#CBD5E1] hover:-translate-y-0.5 transition cursor-pointer flex flex-col justify-between"
                          >
                            <div className="flex justify-between items-start gap-3">
                              <div className="flex items-center gap-3">
                                <span className="w-10 h-10 rounded-xl bg-[#FFF8F0] border border-[#F1DEC8] flex items-center justify-center text-[#F28C45] shrink-0">
                                  <EventIcon cat={e.cat} size={18} />
                                </span>
                                <div>
                                  <div className="font-bold text-[#17243A] text-sm">{e.name}</div>
                                  <div className="text-xs text-[#475467] mt-0.5">
                                    {formatDate(e.date)} · {e.loc}
                                    {e.client ? ` · ${e.client}` : ""}
                                  </div>
                                </div>
                              </div>
                              <span className="pf-chip pf-chip-orange shrink-0">
                                {daysLeft(e.date) < 0 ? "Done" : `${daysLeft(e.date)}d`}
                              </span>
                            </div>
                            <div className="mt-4">
                              <div className="pf-bar">
                                <div className="pf-bar-fill" style={{ width: `${eventPct(e)}%` }} />
                              </div>
                              <div className="flex justify-between items-center text-xs text-[#475467] mt-2">
                                <span className="font-medium tabular-nums">{eventPct(e)}% complete</span>
                                <span className="text-[#17243A] font-semibold inline-flex items-center gap-1">
                                  Open <ArrowRight size={12} />
                                </span>
                              </div>
                            </div>
                          </button>
                        ))}
                      </div>
                    </div>
                  ) : null}
                </div>
              ) : null}

              {state.nav === "events" ? (
                <div>
                  <div className="flex justify-between items-center mb-5">
                    <h1 className="text-2xl font-extrabold text-[#17243A]">My Events</h1>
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
                        <button
                          key={e.id}
                          type="button"
                          onClick={() => setState((p) => ({ ...p, cur: e.id, screen: "ws", tab: "overview" }))}
                          className="pf-card text-left hover:border-[#CBD5E1] transition cursor-pointer"
                        >
                          <div className="flex justify-between items-center gap-2">
                            <span className="inline-flex items-center gap-2 font-bold text-[#17243A] text-sm">
                              <EventIcon cat={e.cat} size={16} />
                              {e.name}
                            </span>
                            <span className="pf-chip pf-chip-green">{eventPct(e)}%</span>
                          </div>
                          <div className="text-xs text-[#475467] mt-2 tabular-nums">
                            {formatDate(e.date)} · {e.loc} · {money(e.budget)}
                          </div>
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              ) : null}

              {state.nav === "clients" ? (
                <div>
                  <div className="flex justify-between items-center mb-5">
                    <h1 className="text-2xl font-extrabold text-[#17243A]">Clients</h1>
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
                        <span className="pf-icon-badge pf-icon-navy">
                          <User size={16} />
                        </span>
                        <div>
                          <div className="font-bold text-[#17243A] text-sm">{c.n}</div>
                          <div className="text-xs text-[#475467] mt-1">
                            {c.p || "No phone"} · {state.events.filter((e) => e.client === c.n).length} event(s)
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              ) : null}

              {state.nav === "vendors" ? (
                <div>
                  <h1 className="text-2xl font-extrabold text-[#17243A] mb-1">Vendor Directory</h1>
                  <p className="text-xs text-[#475467] mb-4">
                    Shortlisting for: <b>{(currentEvent ?? state.events[0])?.name || "Create an event first"}</b>
                  </p>
                  <div className="relative mb-3 max-w-md">
                    <Search size={16} className="absolute left-3.5 top-3.5 text-[#667085]" />
                    <input
                      className="pf-input pl-10"
                      placeholder="Search vendors by name or city..."
                      value={vendorSearch}
                      onChange={(e) => setVendorSearch(e.target.value)}
                    />
                  </div>
                  <div className="flex gap-2 overflow-x-auto pb-2 mb-4">
                    {["All", ...Array.from(new Set(VENDORS.map((v) => v[0])))].map((cat) => (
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
                  <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
                    {VENDORS.map((x, idx) => ({ x, idx }))
                      .filter(
                        ({ x }) =>
                          (vendorFilter === "All" || x[0] === vendorFilter) &&
                          (x[1].toLowerCase().includes(vendorSearch.toLowerCase()) ||
                            x[4].toLowerCase().includes(vendorSearch.toLowerCase()))
                      )
                      .map(({ x, idx }) => {
                        const target = currentEvent ?? state.events[0]
                        const listed = target ? target.vend.some((v) => v.vid === idx) : false
                        return (
                          <div key={x[1]} className="pf-card flex flex-col justify-between gap-3">
                            <div className="flex items-start gap-3">
                              <span className="pf-icon-badge pf-icon-orange">
                                <CategoryIcon cat={x[0]} size={16} />
                              </span>
                              <div className="min-w-0 flex-1">
                                <div className="font-bold text-[#17243A] text-sm truncate">{x[1]}</div>
                                <div className="text-xs text-[#475467] mt-0.5">
                                  {x[0]} · {x[4]}
                                </div>
                              </div>
                              <span className="inline-flex items-center gap-1 text-xs font-bold text-[#17243A]">
                                <Star size={12} className="text-[#F28C45] fill-[#F28C45]" />
                                {x[3]}
                              </span>
                            </div>
                            <div className="flex items-center justify-between pt-3 border-t border-[#F2F4F7]">
                              <span className="text-xs font-semibold text-[#17243A] tabular-nums">
                                From {money(vp(x[2]))}
                              </span>
                              <button
                                type="button"
                                onClick={() => toggleShortlist(idx)}
                                className={`px-3 py-1.5 rounded-lg text-xs font-semibold cursor-pointer transition ${
                                  listed
                                    ? "bg-[#E6F6EE] text-[#1B7A4E]"
                                    : "bg-[#17243A] text-white hover:bg-[#1F304D]"
                                }`}
                              >
                                {listed ? "Shortlisted" : "Shortlist"}
                              </button>
                            </div>
                          </div>
                        )
                      })}
                  </div>
                </div>
              ) : null}

              {state.nav === "alerts" ? (
                <div>
                  <h1 className="text-2xl font-extrabold text-[#17243A] mb-4">Notifications</h1>
                  {alerts.length === 0 ? (
                    <div className="pf-card text-center py-10 text-[#475467]">
                      All caught up. No upcoming deadlines or balances due.
                    </div>
                  ) : (
                    <div className="space-y-2.5 max-w-2xl">
                      {alerts.map((a, i) => {
                        const Icon = a.icon
                        const badgeClass =
                          a.tone === "red"
                            ? "bg-[#FEE4E2] text-[#D92D20]"
                            : a.tone === "orange"
                            ? "pf-icon-orange"
                            : "pf-icon-navy"
                        return (
                          <div key={i} className="pf-card flex items-center gap-3.5">
                            <span className={`pf-icon-badge ${badgeClass}`}>
                              <Icon size={16} />
                            </span>
                            <div>
                              <div className="font-semibold text-sm text-[#17243A]">{a.title}</div>
                              <div className="text-xs text-[#475467]">{a.sub}</div>
                            </div>
                          </div>
                        )
                      })}
                    </div>
                  )}
                </div>
              ) : null}

              {state.nav === "me" ? (
                <div className="max-w-md space-y-4">
                  <h1 className="text-2xl font-extrabold text-[#17243A]">Profile &amp; Settings</h1>
                  <div className="pf-card flex items-center gap-4">
                    <span className="w-12 h-12 rounded-2xl bg-[#17243A] text-white font-bold text-lg flex items-center justify-center">
                      {(state.email || "D").charAt(0).toUpperCase()}
                    </span>
                    <div>
                      <div className="font-bold text-[#17243A]">{state.email || "Demo User"}</div>
                      <div className="text-xs text-[#475467] mt-0.5">
                        {state.type === "pro" ? "Professional Planner" : "Individual Host"} ·{" "}
                        {state.country === "NG" ? "Nigeria (₦)" : "Ghana (GH₵)"}
                      </div>
                    </div>
                  </div>
                  <button
                    type="button"
                    className="pf-btn pf-btn-outline w-full"
                    onClick={() =>
                      setState((p) => ({ ...p, country: p.country === "NG" ? "GH" : "NG" }))
                    }
                  >
                    Switch Country / Currency ({state.country === "NG" ? "Switch to Ghana GH₵" : "Switch to Nigeria ₦"})
                  </button>
                  <button
                    type="button"
                    className="pf-btn pf-btn-outline w-full"
                    onClick={() =>
                      setState((p) => ({ ...p, type: p.type === "pro" ? "ind" : "pro", nav: "home" }))
                    }
                  >
                    Switch to {state.type === "pro" ? "Individual" : "Professional Planner"} View
                  </button>
                  <button
                    type="button"
                    className="pf-btn pf-btn-danger w-full"
                    onClick={() => {
                      localStorage.removeItem(STORAGE_KEY)
                      setState(initialEmptyState)
                    }}
                  >
                    <LogOut size={16} /> Sign Out &amp; Reset
                  </button>
                </div>
              ) : null}
            </main>

            <nav className="pf-mobile-nav">
              {(
                [
                  ["home", "Home", Home],
                  ...(state.type === "pro" ? ([["clients", "Clients", Users]] as const) : []),
                  ["events", "Events", Calendar],
                  ["vendors", "Vendors", Compass],
                  ["alerts", "Alerts", Bell],
                  ["me", "Profile", User],
                ] as const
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

        {state.screen === "ws" && currentEvent ? (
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
              <span className="pf-chip pf-chip-orange shrink-0">
                {daysLeft(currentEvent.date) < 0 ? "Done" : `${daysLeft(currentEvent.date)}d left`}
              </span>
            </div>

            <div className="pf-ws-body">
              {state.tab === "overview" ? (
                <div className="space-y-4 max-w-5xl mx-auto">
                  <div className="pf-card flex items-center gap-6 bg-[#FFF8F0]">
                    <svg width="88" height="88" viewBox="0 0 100 100" className="shrink-0">
                      <circle cx="50" cy="50" r="42" fill="none" stroke="#E4E7EC" strokeWidth="9" />
                      <circle
                        cx="50"
                        cy="50"
                        r="42"
                        fill="none"
                        stroke="#36A875"
                        strokeWidth="9"
                        strokeLinecap="round"
                        strokeDasharray={`${(2 * Math.PI * 42 * eventPct(currentEvent)) / 100} ${2 * Math.PI * 42}`}
                        transform="rotate(-90 50 50)"
                      />
                      <text x="50" y="57" textAnchor="middle" fontSize="20" fontWeight="800" fill="#17243A">
                        {eventPct(currentEvent)}%
                      </text>
                    </svg>
                    <div>
                      <div className="text-2xl font-extrabold text-[#17243A]">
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
                      <strong className="text-lg font-extrabold text-[#17243A] block mt-1 tabular-nums">
                        {money(spentForEvent(currentEvent))}
                      </strong>
                      <span className="text-[11px] text-[#475467] tabular-nums">
                        of {money(currentEvent.budget)}
                      </span>
                    </div>
                    <div className="pf-stat-card">
                      <span className="text-xs font-semibold text-[#475467]">Tasks</span>
                      <strong className="text-lg font-extrabold text-[#17243A] block mt-1 tabular-nums">
                        {currentEvent.tasks.filter((t) => t.done).length}/{currentEvent.tasks.length}
                      </strong>
                      <span className="text-[11px] text-[#36A875] font-semibold">{eventPct(currentEvent)}% done</span>
                    </div>
                    <div className="pf-stat-card">
                      <span className="text-xs font-semibold text-[#475467]">Vendors Booked</span>
                      <strong className="text-lg font-extrabold text-[#17243A] block mt-1 tabular-nums">
                        {currentEvent.vend.filter((v) => v.status === "Booked").length}/{currentEvent.vend.length}
                      </strong>
                    </div>
                    <div className="pf-stat-card">
                      <span className="text-xs font-semibold text-[#475467]">Outstanding Pay</span>
                      <strong className="text-lg font-extrabold text-[#F28C45] block mt-1 tabular-nums">
                        {money(
                          currentEvent.vend
                            .filter((v) => v.status === "Booked")
                            .reduce((a, v) => a + Math.max(0, (v.quote ?? 0) - paidForVendor(v)), 0)
                        )}
                      </strong>
                    </div>
                    <div className="pf-stat-card">
                      <span className="text-xs font-semibold text-[#475467]">Guest RSVPs</span>
                      <strong className="text-lg font-extrabold text-[#17243A] block mt-1 tabular-nums">
                        {currentEvent.gl.filter((g) => g.r === "Yes").length} yes / {currentEvent.gl.length}
                      </strong>
                    </div>
                    <div className="pf-stat-card">
                      <span className="text-xs font-semibold text-[#475467]">Souvenirs</span>
                      <strong className="text-lg font-extrabold text-[#17243A] block mt-1 tabular-nums">
                        {money(currentEvent.guests * currentEvent.souv.unit)}
                      </strong>
                    </div>
                  </div>
                </div>
              ) : null}

              {state.tab === "budget" ? (
                <div className="space-y-3 max-w-4xl mx-auto">
                  <div className="pf-card bg-[#17243A] text-white border-0">
                    <div className="flex flex-wrap justify-between items-center gap-3">
                      <div>
                        <span className="text-xs text-[#F28C45] font-bold uppercase">Total Budget</span>
                        <div className="text-2xl font-extrabold tabular-nums">{money(currentEvent.budget)}</div>
                      </div>
                      <div>
                        <span className="text-xs text-[#CBD5E1] uppercase">Remaining to Allocate</span>
                        <div
                          className={`text-xl font-extrabold tabular-nums ${
                            currentEvent.budget - allocatedForEvent(currentEvent) < 0
                              ? "text-[#FF6B6B]"
                              : "text-[#36A875]"
                          }`}
                        >
                          {money(currentEvent.budget - allocatedForEvent(currentEvent))}
                        </div>
                      </div>
                    </div>
                    <div className="flex flex-wrap gap-2 mt-4">
                      <button
                        type="button"
                        className="px-3.5 py-1.5 rounded-lg bg-[#F28C45] text-white text-xs font-semibold cursor-pointer"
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
                          const splits = RULES[currentEvent.cat] ?? RULES.Wedding
                          updateCurrentEvent((e) => {
                            const nextAlloc = { ...e.alloc }
                            CATEGORIES.forEach((k, i) => {
                              nextAlloc[k] = Math.round((e.budget * splits[i]) / 100)
                            })
                            return { ...e, alloc: nextAlloc }
                          })
                          triggerToast("Budget suggestions applied")
                        }}
                      >
                        <Wand2 size={13} /> Auto Re-suggest
                      </button>
                    </div>
                  </div>

                  {Object.keys(currentEvent.alloc).map((cat) => {
                    const allocAmt = currentEvent.alloc[cat] ?? 0
                    const catExpenses = currentEvent.exp
                      .map((x, idx) => ({ ...x, idx }))
                      .filter((x) => x.cat === cat)
                    const spentAmt = spentForEvent(currentEvent, cat)
                    const over = spentAmt > allocAmt && allocAmt > 0
                    return (
                      <div key={cat} className="pf-card">
                        <div className="flex justify-between items-center gap-2">
                          <span className="font-bold text-[#17243A] text-sm inline-flex items-center gap-2">
                            <span className="pf-icon-badge pf-icon-navy w-7 h-7 rounded-lg">
                              <CategoryIcon cat={cat} size={14} />
                            </span>
                            {cat}
                          </span>
                          <div className="flex items-center gap-2">
                            <span className="font-extrabold text-[#17243A] text-sm tabular-nums">
                              {money(allocAmt)}
                            </span>
                            <button
                              type="button"
                              title={`Delete ${cat}`}
                              aria-label={`Delete ${cat} budget item`}
                              onClick={() => {
                                updateCurrentEvent((e) => {
                                  const nextAlloc = { ...e.alloc }
                                  delete nextAlloc[cat]
                                  return {
                                    ...e,
                                    alloc: nextAlloc,
                                    exp: e.exp.filter((x) => x.cat !== cat),
                                  }
                                })
                                triggerToast(`Removed ${cat} from budget`)
                              }}
                              className="p-1.5 rounded-lg text-[#98A2B3] hover:text-[#D92D20] hover:bg-[#FEE4E2] transition cursor-pointer"
                            >
                              <Trash2 size={14} />
                            </button>
                          </div>
                        </div>
                        <input
                          type="range"
                          className="w-full accent-[#F28C45] my-2"
                          min={0}
                          max={Math.max(10000, Math.round(currentEvent.budget * 0.7))}
                          step={Math.max(1000, Math.round(currentEvent.budget / 200))}
                          value={allocAmt}
                          onChange={(ev) => {
                            const val = Number(ev.target.value)
                            updateCurrentEvent((e) => ({
                              ...e,
                              alloc: { ...e.alloc, [cat]: val },
                            }))
                          }}
                        />
                        <div className="pf-bar">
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
                            className="text-xs font-semibold text-[#F28C45] cursor-pointer"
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
                                  <b className="text-[#17243A] tabular-nums">{money(ex.amt)}</b>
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
                    <div className="flex justify-between text-sm font-bold text-[#17243A] mb-2">
                      <span>Checklist Progress</span>
                      <span className="tabular-nums">{eventPct(currentEvent)}%</span>
                    </div>
                    <div className="pf-bar">
                      <div className="pf-bar-fill" style={{ width: `${eventPct(currentEvent)}%` }} />
                    </div>
                  </div>
                  {currentEvent.tasks.map((t, idx) => (
                    <button
                      key={t.id}
                      type="button"
                      onClick={() => toggleTask(idx)}
                      className={`pf-card w-full flex items-center gap-3 text-left transition cursor-pointer ${
                        t.done ? "bg-[#F8FAFC] border-[#A6F4C5]" : "hover:border-[#CBD5E1]"
                      }`}
                    >
                      <span
                        className={`w-5 h-5 rounded-md border-2 flex items-center justify-center shrink-0 transition-transform ${
                          t.done
                            ? "bg-[#36A875] border-[#36A875] text-white scale-105"
                            : "border-[#D0D5DD]"
                        }`}
                      >
                        {t.done ? <Check size={13} /> : null}
                      </span>
                      <span
                        className={`flex-1 text-sm font-semibold ${
                          t.done ? "line-through text-[#667085]" : "text-[#17243A]"
                        }`}
                      >
                        {t.t}
                      </span>
                      <span className="pf-chip pf-chip-navy">{formatDate(t.due)}</span>
                    </button>
                  ))}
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

              {state.tab === "vendors" ? (
                <div className="space-y-3 max-w-5xl mx-auto">
                  <div className="flex gap-2 overflow-x-auto pb-1">
                    {["All", ...Array.from(new Set(VENDORS.map((v) => v[0])))].map((cat) => (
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
                  <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
                    {VENDORS.map((x, idx) => ({ x, idx }))
                      .filter(({ x }) => vendorFilter === "All" || x[0] === vendorFilter)
                      .map(({ x, idx }) => {
                        const listed = currentEvent.vend.some((v) => v.vid === idx)
                        return (
                          <div key={x[1]} className="pf-card flex flex-col justify-between gap-3">
                            <div className="flex items-start gap-3">
                              <span className="pf-icon-badge pf-icon-orange">
                                <CategoryIcon cat={x[0]} size={16} />
                              </span>
                              <div className="min-w-0 flex-1">
                                <div className="font-bold text-sm text-[#17243A] truncate">{x[1]}</div>
                                <div className="text-xs text-[#475467]">
                                  {x[0]} · {x[4]}
                                </div>
                              </div>
                              <span className="inline-flex items-center gap-1 text-xs font-bold text-[#17243A]">
                                <Star size={12} className="text-[#F28C45] fill-[#F28C45]" />
                                {x[3]}
                              </span>
                            </div>
                            <div className="flex items-center justify-between pt-3 border-t border-[#F2F4F7]">
                              <span className="text-xs font-semibold text-[#17243A] tabular-nums">
                                From {money(vp(x[2]))}
                              </span>
                              <button
                                type="button"
                                onClick={() => toggleShortlist(idx)}
                                className={`px-3 py-1.5 rounded-lg text-xs font-semibold cursor-pointer ${
                                  listed ? "bg-[#E6F6EE] text-[#1B7A4E]" : "bg-[#17243A] text-white"
                                }`}
                              >
                                {listed ? "Shortlisted" : "Shortlist"}
                              </button>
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
                            <span className="font-bold text-[#17243A] inline-flex items-center gap-2">
                              <span className="pf-icon-badge pf-icon-navy w-7 h-7 rounded-lg">
                                <CategoryIcon cat={x.cat} size={14} />
                              </span>
                              {x.name}
                            </span>
                            <span className={`pf-chip ${x.status === "Booked" ? "pf-chip-green" : "pf-chip-orange"}`}>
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
                              <div className="text-xs font-bold text-[#F28C45] mt-1 tabular-nums">
                                Balance: {money(bal)}
                              </div>
                            </>
                          ) : null}
                          <div className="flex flex-wrap gap-2 mt-3">
                            <button
                              type="button"
                              className="px-3 py-1.5 rounded-lg border border-[#E4E7EC] text-xs font-semibold text-[#17243A] cursor-pointer"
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
                                className="px-3 py-1.5 rounded-lg bg-[#36A875] text-white text-xs font-semibold cursor-pointer"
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
                                className="px-3 py-1.5 rounded-lg bg-[#F28C45] text-white text-xs font-semibold cursor-pointer"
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
                  <div className="grid grid-cols-3 gap-3">
                    <div className="pf-stat-card text-center">
                      <span className="text-xs text-[#36A875] font-bold">Attending</span>
                      <strong className="text-2xl font-extrabold text-[#17243A] block tabular-nums">
                        {currentEvent.gl.filter((g) => g.r === "Yes").length}
                      </strong>
                    </div>
                    <div className="pf-stat-card text-center">
                      <span className="text-xs text-[#F28C45] font-bold">Pending</span>
                      <strong className="text-2xl font-extrabold text-[#17243A] block tabular-nums">
                        {currentEvent.gl.filter((g) => g.r === "Pending").length}
                      </strong>
                    </div>
                    <div className="pf-stat-card text-center">
                      <span className="text-xs text-[#D92D20] font-bold">Declined</span>
                      <strong className="text-2xl font-extrabold text-[#17243A] block tabular-nums">
                        {currentEvent.gl.filter((g) => g.r === "No").length}
                      </strong>
                    </div>
                  </div>

                  <div className="pf-card flex flex-col sm:flex-row gap-2">
                    <input
                      className="pf-input mb-0 flex-1"
                      placeholder="Guest full name..."
                      value={guestName}
                      onChange={(e) => setGuestName(e.target.value)}
                    />
                    <select
                      className="pf-input mb-0 sm:w-36"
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
                        updateCurrentEvent((e) => ({
                          ...e,
                          gl: [...e.gl, { n: guestName.trim(), g: guestGroup, r: "Pending" }],
                        }))
                        setGuestName("")
                        triggerToast("Guest added")
                      }}
                    >
                      Add Guest
                    </button>
                  </div>

                  <div className="space-y-2">
                    {currentEvent.gl.map((g, idx) => (
                      <div key={`${g.n}_${idx}`} className="pf-card flex justify-between items-center">
                        <div>
                          <span className="font-bold text-sm text-[#17243A]">{g.n}</span>{" "}
                          <span className="pf-chip pf-chip-navy ml-1">{g.g}</span>
                        </div>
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
                            g.r === "Yes" ? "pf-chip-green" : g.r === "No" ? "pf-chip-red" : "pf-chip-orange"
                          }`}
                        >
                          {g.r}
                        </button>
                      </div>
                    ))}
                  </div>

                  <div className="pf-card bg-[#FFF8F0]">
                    <div className="flex items-center gap-2 font-extrabold text-[#17243A] mb-2">
                      <Gift size={18} className="text-[#F28C45]" />
                      <span>Guest Gifts &amp; Souvenirs</span>
                    </div>
                    <label className="pf-label">Unit Cost ({currencySymbol})</label>
                    <input
                      type="number"
                      className="pf-input"
                      value={currentEvent.souv.unit || ""}
                      onChange={(ev) => {
                        const val = Number(ev.target.value) || 0
                        updateCurrentEvent((e) => ({ ...e, souv: { ...e.souv, unit: val } }))
                      }}
                    />
                    <div className="text-xs text-[#475467] mb-3 tabular-nums">
                      Quantity for {currentEvent.guests} guests: <b>{currentEvent.guests} pcs</b> · Total:{" "}
                      <b className="text-[#17243A]">{money(currentEvent.guests * currentEvent.souv.unit)}</b>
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
                        className="pf-chip pf-chip-orange cursor-pointer"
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
                        className="px-3 py-1 rounded-lg bg-[#17243A] text-white text-xs font-semibold cursor-pointer"
                      >
                        Log to Budget
                      </button>
                    </div>
                  </div>
                </div>
              ) : null}
            </div>

            <nav className="pf-ws-bottom-nav">
              {(
                [
                  ["overview", "Overview", Layers3],
                  ["budget", "Budget", Wallet],
                  ["tasks", "Tasks", CheckCircle2],
                  ["vendors", "Vendors", Compass],
                  ["bookings", "Bookings", CreditCard],
                  ["guests", "Guests", Users],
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
            </nav>
          </div>
        ) : null}
      </div>

      {sheet ? (
        <div className="pf-modal-backdrop" onClick={() => setSheet(null)}>
          <div className="pf-modal-card" onClick={(e) => e.stopPropagation()}>
            {sheet.type === "client" ? (
              <>
                <h3 className="text-lg font-extrabold text-[#17243A] mb-3">Add Client</h3>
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

            {sheet.type === "increaseBudget" ? (
              <>
                <h3 className="text-lg font-extrabold text-[#17243A] mb-3">Increase Budget</h3>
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
                <h3 className="text-lg font-extrabold text-[#17243A] mb-3">Log {sheet.cat} Expense</h3>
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
                <h3 className="text-lg font-extrabold text-[#17243A] mb-3">Vendor Quotation</h3>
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
                <h3 className="text-lg font-extrabold text-[#17243A] mb-3">Record Payment</h3>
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
    </div>
  )
}
