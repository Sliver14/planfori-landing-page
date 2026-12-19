"use client"

import Link from "next/link"
import { useParams } from "next/navigation"
import { useEffect, useMemo, useState } from "react"
import {
  ArrowUpRight,
  Calendar,
  Check,
  CheckCircle2,
  ChevronDown,
  Clock,
  Copy,
  CreditCard,
  Gift,
  Heart,
  Hotel,
  Image as ImageIcon,
  MapPin,
  Menu,
  Shirt,
  Wallet,
  X,
} from "lucide-react"
import { EventCountdown } from "@/components/event-countdown"
import {
  EventWebsiteConfig,
  normalizeWebsiteConfig,
  WEBSITE_FONTS,
  WebsiteSectionKey,
} from "@/lib/website-config"

interface GuestItem {
  n: string
  g?: string
  r?: string
  invited?: boolean
}

interface RegistryItem {
  id: string
  name: string
  price: number
  imageUrl?: string
  note?: string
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

interface StoredEvent {
  id?: string
  slug?: string
  name: string
  type: string
  date: string
  loc?: string
  guests: number
  budget: number
  gl: GuestItem[]
  registry: RegistryItem[]
  giftAccount?: { bankName: string; accountNumber: string; accountName: string }
  giftContributions?: GiftContribution[]
  website?: Partial<EventWebsiteConfig>
}

const STOCK_PLACEHOLDER_PATHS = new Set([
  "/celebration-editorial.png",
  "/partyhub-matching.png",
  "/partyhub-discovery.png",
  "/partyhub-profile.png",
])

function resolveUploadedImage(url?: string | null): string {
  const clean = (url || "").trim()
  if (!clean || STOCK_PLACEHOLDER_PATHS.has(clean)) return ""
  return clean
}

const FALLBACK_EVENT: StoredEvent = {
  id: "demo-wedding",
  slug: "amara-and-tunde",
  name: "Amara & Tunde",
  type: "Wedding",
  date: "2026-10-17",
  loc: "The Civic Centre, Victoria Island, Lagos",
  guests: 150,
  budget: 8500000,
  gl: [],
  registry: [
    {
      id: "reg_1",
      name: "Honeymoon Flight & Villa",
      price: 600000,
      note: "Help us kick off our first week together by the coast.",
    },
    {
      id: "reg_2",
      name: "Espresso & Brunch Bar",
      price: 250000,
      note: "For slow Sunday mornings in our new home.",
    },
  ],
  giftAccount: {
    bankName: "GTBank",
    accountNumber: "0123456789",
    accountName: "Amara & Tunde Celebration",
  },
  giftContributions: [],
  website: {
    coupleNames: "Amara & Tunde",
    headline: "Join us as we celebrate this new chapter together.",
    primaryColor: "#1c1917",
    accentColor: "#a8a29e",
    surfaceColor: "#fafaf9",
    inkColor: "#1c1917",
    heroLayout: "editorial",
    headFont: "Cormorant Garamond",
    bodyFont: "Plus Jakarta Sans",
  },
}

function formatPrettyDate(raw: string): string {
  if (!raw) return "Date to be announced"
  const parsed = new Date(raw)
  if (Number.isNaN(parsed.getTime())) return raw
  return parsed.toLocaleDateString("en-US", {
    weekday: "long",
    month: "long",
    day: "numeric",
    year: "numeric",
  })
}

function formatShortDate(raw: string): string {
  if (!raw) return "TBD"
  const parsed = new Date(raw)
  if (Number.isNaN(parsed.getTime())) return raw
  return parsed.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  })
}

function getContrastText(hex: string): string {
  const clean = hex.replace("#", "").trim()
  if (clean.length !== 3 && clean.length !== 6) return "#ffffff"
  const full = clean.length === 3 ? clean.split("").map((c) => c + c).join("") : clean
  const r = parseInt(full.slice(0, 2), 16)
  const g = parseInt(full.slice(2, 4), 16)
  const b = parseInt(full.slice(4, 6), 16)
  if ([r, g, b].some((n) => Number.isNaN(n))) return "#ffffff"
  const luminance = (0.299 * r + 0.587 * g + 0.114 * b) / 255
  return luminance > 0.62 ? "#1c1917" : "#ffffff"
}

function ImagePlaceholder({
  label = "Upload photo",
  className = "",
  iconSize = 32,
}: {
  label?: string
  className?: string
  iconSize?: number
}) {
  return (
    <div
      className={`flex flex-col items-center justify-center gap-2.5 bg-stone-100 text-stone-400 border border-dashed border-stone-300 ${className}`}
      role="img"
      aria-label={label}
    >
      <div className="w-12 h-12 rounded-2xl bg-white border border-stone-200 flex items-center justify-center shadow-xs">
        <ImageIcon size={iconSize} className="text-stone-400" strokeWidth={1.5} />
      </div>
      <span className="text-[11px] font-medium uppercase tracking-[0.18em] text-stone-400">
        {label}
      </span>
    </div>
  )
}

export default function PublicEventWebsitePage() {
  const params = useParams<{ slug: string }>()
  const slug = typeof params?.slug === "string" ? params.slug : "amara-and-tunde"

  const [guestParam, setGuestParam] = useState("")
  const [eventData, setEventData] = useState<StoredEvent>(FALLBACK_EVENT)
  const [country, setCountry] = useState<"NG" | "GH">("NG")
  const [toast, setToast] = useState<string | null>(null)
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)

  // Guest RSVP form state
  const [rsvpName, setRsvpName] = useState("")
  const [rsvpStatus, setRsvpStatus] = useState<"Confirmed" | "Declined">("Confirmed")
  const [rsvpPlusOne, setRsvpPlusOne] = useState("Just me (1)")
  const [rsvpAsoebi, setRsvpAsoebi] = useState("Yes, reserve for me")
  const [rsvpMeal, setRsvpMeal] = useState("Jollof & Grilled Chicken")
  const [rsvpNote, setRsvpNote] = useState("")

  // Guest Gift contribution form state
  const [selectedItemId, setSelectedItemId] = useState<string>("")
  const [customGiftTitle, setCustomGiftTitle] = useState("")
  const [giverName, setGiverName] = useState("")
  const [giftAmount, setGiftAmount] = useState("")
  const [giftMethod, setGiftMethod] = useState("Bank Transfer")
  const [giftMessage, setGiftMessage] = useState("")

  const notify = (msg: string) => {
    setToast(msg)
    setTimeout(() => setToast(null), 3000)
  }

  useEffect(() => {
    const search = new URLSearchParams(window.location.search)
    const queryGuest = search.get("guest")?.trim() || ""
    const isStudioPreview = search.get("preview") === "1"
    if (queryGuest) {
      setGuestParam(queryGuest)
      setRsvpName(queryGuest)
    }

    const loadFromLocalStorage = () => {
      try {
        const raw = localStorage.getItem("planfori-web-app-v3")
        if (!raw) return false
        const parsed = JSON.parse(raw) as { events?: StoredEvent[]; country?: "NG" | "GH" }
        if (parsed.country) setCountry(parsed.country)
        const found = parsed.events?.find(
          (ev) =>
            ev.website?.subdomain === slug ||
            ev.slug === slug ||
            ev.id === slug ||
            ev.name.toLowerCase().replace(/[^a-z0-9]+/g, "-") === slug,
        )
        if (found) {
          setEventData(found)
          return true
        }
      } catch {
        // Ignore storage errors
      }
      return false
    }

    const onMessage = (ev: MessageEvent) => {
      if (ev.origin !== window.location.origin) return
      const payload = ev.data as { type?: string; event?: StoredEvent } | null
      if (payload?.type === "planfori-preview-update" && payload.event) {
        setEventData(payload.event)
      }
    }
    window.addEventListener("message", onMessage)

    let cancelled = false
    if (isStudioPreview && loadFromLocalStorage()) {
      return () => {
        cancelled = true
        window.removeEventListener("message", onMessage)
      }
    }

    fetch(`/api/events/${encodeURIComponent(slug)}`)
      .then((res) => (res.ok ? res.json() : null))
      .then((data: { event?: StoredEvent } | null) => {
        if (!cancelled && data?.event) {
          setEventData(data.event)
          return
        }
        if (!cancelled) loadFromLocalStorage()
      })
      .catch(() => {
        if (!cancelled) loadFromLocalStorage()
      })
    return () => {
      cancelled = true
      window.removeEventListener("message", onMessage)
    }
  }, [slug])

  const site = useMemo(
    () =>
      normalizeWebsiteConfig(eventData.website, {
        name: eventData.name,
        loc: eventData.loc || "Victoria Island, Lagos",
        headline: "Celebrate this special day with us",
        welcomeMessage: "We are thrilled to share this special day with you.",
        dressCode: "Classic Formal & Neutral Tones",
        primaryColor: "#1c1917",
        accentColor: "#a8a29e",
        schedule: [
          ["11:00 AM", "Ceremony & Vows"],
          ["1:30 PM", "Cocktail Hour & Portraits"],
          ["3:00 PM", "Reception Dinner & Dancing"],
        ],
      }),
    [eventData.website, eventData.name, eventData.loc],
  )

  const sym = country === "GH" ? "₵" : "₦"
  const radiusPx = `${Math.min(24, Math.max(4, site.radius))}px`
  const primaryText = getContrastText(site.primaryColor)
  const contributions = eventData.giftContributions ?? []
  const heroPhoto = resolveUploadedImage(site.heroImageUrl)
  const storyPhoto = resolveUploadedImage(site.storyImageUrl)

  const enabledSections = useMemo(
    () =>
      site.sections
        .filter(([key, enabled]) => enabled && key !== "gallery" && key !== "invitation")
        .map(([key]) => key),
    [site.sections],
  )
  const hasSection = (k: WebsiteSectionKey) => enabledSections.includes(k)

  const persistUpdate = (updated: StoredEvent) => {
    setEventData(updated)
    try {
      const raw = localStorage.getItem("planfori-web-app-v3")
      if (!raw) return
      const parsed = JSON.parse(raw) as { events?: StoredEvent[] }
      if (!Array.isArray(parsed.events)) return
      const nextEvents = parsed.events.map((ev) =>
        ev.slug === slug || ev.id === slug || ev.id === updated.id ? updated : ev,
      )
      localStorage.setItem("planfori-web-app-v3", JSON.stringify({ ...parsed, events: nextEvents }))
    } catch {
      // Non-fatal
    }
  }

  const navItems: { key: WebsiteSectionKey; label: string; href: string }[] = [
    hasSection("story") ? { key: "story", label: "Story", href: "#story-s" } : null,
    hasSection("venue") ? { key: "venue", label: "Venue", href: "#venue-s" } : null,
    hasSection("schedule") ? { key: "schedule", label: "Schedule", href: "#schedule-s" } : null,
    hasSection("gifts") ? { key: "gifts", label: "Gifts", href: "#gifts-s" } : null,
    hasSection("faq") ? { key: "faq", label: "FAQ", href: "#faq-s" } : null,
  ].filter(Boolean) as { key: WebsiteSectionKey; label: string; href: string }[]

  const fontHref = useMemo(() => {
    const families = new Set<string>([
      "Cormorant Garamond:ital,wght@0,400;0,500;0,600;0,700;1,400",
      "Playfair Display:wght@400;500;600;700",
      "Plus Jakarta Sans:wght@400;500;600;700;800",
      "Inter:wght@400;500;600;700",
      "Great Vibes",
    ])
    const allFonts = [...WEBSITE_FONTS.script, ...WEBSITE_FONTS.head, ...WEBSITE_FONTS.body]
    for (const family of allFonts) {
      if (family === site.scriptFont || family === site.headFont || family === site.bodyFont) {
        families.add(family)
      }
    }
    const paramsStr = Array.from(families)
      .map((f) => `family=${encodeURIComponent(f).replace(/%3A/g, ":").replace(/%2C/g, ",").replace(/%3B/g, "@")}`)
      .join("&")
    return `https://fonts.googleapis.com/css2?${paramsStr}&display=swap`
  }, [site.scriptFont, site.headFont, site.bodyFont])

  const renderSection = (sec: WebsiteSectionKey) => {
    switch (sec) {
      case "story":
        return (
          <section
            key="story"
            id="story-s"
            className="py-16 sm:py-24 px-4 sm:px-6 bg-white border-b border-stone-200"
          >
            <div className="max-w-6xl mx-auto grid md:grid-cols-12 gap-10 lg:gap-16 items-center">
              <div className="md:col-span-5">
                <div
                  className="overflow-hidden border border-stone-200 bg-stone-50 shadow-sm aspect-[4/5]"
                  style={{ borderRadius: radiusPx }}
                >
                  {storyPhoto ? (
                    <img
                      src={storyPhoto}
                      alt={site.coupleNames}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <ImagePlaceholder label="Story Photo" className="w-full h-full border-0" iconSize={30} />
                  )}
                </div>
              </div>

              <div className="md:col-span-7 space-y-6">
                <div className="space-y-2">
                  <p className="text-[11px] font-semibold uppercase tracking-[0.24em] text-stone-500">
                    Our Story
                  </p>
                  <h2
                    className="text-3xl sm:text-5xl font-medium tracking-tight text-stone-900 leading-[1.08]"
                    style={{ fontFamily: `'${site.headFont}', Georgia, serif` }}
                  >
                    {site.storyTitle}
                  </h2>
                </div>

                <p className="text-sm sm:text-base text-stone-600 leading-relaxed max-w-2xl">
                  {site.storyText}
                </p>

                <div className="grid sm:grid-cols-3 gap-3 pt-2">
                  {site.storyCards.map((sc, idx) => (
                    <div
                      key={idx}
                      className="p-4 sm:p-5 bg-stone-50 border border-stone-200/80 space-y-1.5"
                      style={{ borderRadius: radiusPx }}
                    >
                      <span
                        className="text-[10px] font-bold uppercase tracking-[0.2em]"
                        style={{ color: site.primaryColor }}
                      >
                        0{idx + 1}
                      </span>
                      <h3
                        className="text-base font-semibold text-stone-900 leading-snug"
                        style={{ fontFamily: `'${site.headFont}', Georgia, serif` }}
                      >
                        {sc.title}
                      </h3>
                      <p className="text-xs text-stone-500 leading-relaxed">{sc.text}</p>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </section>
        )

      case "venue":
        return (
          <section
            key="venue"
            id="venue-s"
            className="py-16 sm:py-24 px-4 sm:px-6 bg-stone-50 border-b border-stone-200"
          >
            <div className="max-w-5xl mx-auto space-y-10">
              <div className="text-center space-y-2">
                <p className="text-[11px] font-semibold uppercase tracking-[0.24em] text-stone-500">
                  The Details
                </p>
                <h2
                  className="text-3xl sm:text-5xl font-medium text-stone-900"
                  style={{ fontFamily: `'${site.headFont}', Georgia, serif` }}
                >
                  When &amp; Where
                </h2>
              </div>

              <div className="grid sm:grid-cols-3 gap-4">
                <a
                  href="#schedule-s"
                  className="group p-6 sm:p-7 bg-white border border-stone-200 hover:border-stone-400 transition-colors text-center space-y-2"
                  style={{ borderRadius: radiusPx }}
                >
                  <div className="w-10 h-10 rounded-full bg-stone-100 border border-stone-200 flex items-center justify-center mx-auto text-stone-700">
                    <Calendar size={17} />
                  </div>
                  <p className="text-[10px] font-semibold uppercase tracking-[0.22em] text-stone-500">
                    Date
                  </p>
                  <div
                    className="text-xl font-semibold text-stone-900"
                    style={{ fontFamily: `'${site.headFont}', Georgia, serif` }}
                  >
                    {formatShortDate(eventData.date)}
                  </div>
                  <p className="text-xs text-stone-500">{formatPrettyDate(eventData.date).split(",")[0]}</p>
                </a>

                <a
                  href="#venue-card"
                  className="group p-6 sm:p-7 bg-white border border-stone-200 hover:border-stone-400 transition-colors text-center space-y-2"
                  style={{ borderRadius: radiusPx }}
                >
                  <div className="w-10 h-10 rounded-full bg-stone-100 border border-stone-200 flex items-center justify-center mx-auto text-stone-700">
                    <MapPin size={17} />
                  </div>
                  <p className="text-[10px] font-semibold uppercase tracking-[0.22em] text-stone-500">
                    Location
                  </p>
                  <div
                    className="text-xl font-semibold text-stone-900 line-clamp-1"
                    style={{ fontFamily: `'${site.headFont}', Georgia, serif` }}
                  >
                    {site.venueAddress.split(",")[0] || "Event Venue"}
                  </div>
                  <p className="text-xs text-stone-500 line-clamp-1">{site.venueAddress}</p>
                </a>

                <a
                  href="#gifts-s"
                  className="group p-6 sm:p-7 bg-white border border-stone-200 hover:border-stone-400 transition-colors text-center space-y-2"
                  style={{ borderRadius: radiusPx }}
                >
                  <div className="w-10 h-10 rounded-full bg-stone-100 border border-stone-200 flex items-center justify-center mx-auto text-stone-700">
                    <Gift size={17} />
                  </div>
                  <p className="text-[10px] font-semibold uppercase tracking-[0.22em] text-stone-500">
                    Registry
                  </p>
                  <div
                    className="text-xl font-semibold text-stone-900"
                    style={{ fontFamily: `'${site.headFont}', Georgia, serif` }}
                  >
                    Wishes &amp; Gifts
                  </div>
                  <p className="text-xs text-stone-500">
                    {eventData.registry.length} wishlist item{eventData.registry.length === 1 ? "" : "s"} &amp; transfer
                  </p>
                </a>
              </div>

              <div
                id="venue-card"
                className="bg-white p-7 sm:p-10 border border-stone-200 text-center max-w-2xl mx-auto space-y-4"
                style={{ borderRadius: radiusPx }}
              >
                <div className="w-11 h-11 rounded-full mx-auto flex items-center justify-center bg-stone-100 border border-stone-200 text-stone-800">
                  <MapPin size={18} />
                </div>
                <h3
                  className="text-2xl sm:text-3xl font-medium text-stone-900"
                  style={{ fontFamily: `'${site.headFont}', Georgia, serif` }}
                >
                  Celebration Venue
                </h3>
                <p className="text-sm text-stone-600">{site.venueAddress}</p>
                <a
                  href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(site.venueAddress)}`}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-2 px-6 py-3 rounded-full text-xs font-semibold uppercase tracking-wider transition-opacity hover:opacity-90"
                  style={{ background: site.primaryColor, color: primaryText }}
                >
                  <MapPin size={14} /> Open in Google Maps <ArrowUpRight size={13} />
                </a>
              </div>
            </div>
          </section>
        )

      case "schedule":
        return (
          <section
            key="schedule"
            id="schedule-s"
            className="py-16 sm:py-24 px-4 sm:px-6 bg-white border-b border-stone-200"
          >
            <div className="max-w-3xl mx-auto space-y-10">
              <div className="text-center space-y-2">
                <p className="text-[11px] font-semibold uppercase tracking-[0.24em] text-stone-500">
                  Schedule &amp; Timing
                </p>
                <h2
                  className="text-3xl sm:text-5xl font-medium text-stone-900"
                  style={{ fontFamily: `'${site.headFont}', Georgia, serif` }}
                >
                  Order of the Day
                </h2>
              </div>

              <div className="divide-y divide-stone-200 border-t border-b border-stone-200">
                {site.schedule.map(([time, title], idx) => (
                  <div
                    key={idx}
                    className="py-5 sm:py-6 flex flex-col sm:flex-row sm:items-center gap-2 sm:gap-8"
                  >
                    <span className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-[0.14em] text-stone-500 sm:w-36 shrink-0">
                      <Clock size={13} className="text-stone-400" /> {time}
                    </span>
                    <h3
                      className="text-xl sm:text-2xl font-medium text-stone-900"
                      style={{ fontFamily: `'${site.headFont}', Georgia, serif` }}
                    >
                      {title}
                    </h3>
                  </div>
                ))}
              </div>
            </div>
          </section>
        )

      case "countdown":
        return (
          <section
            key="countdown"
            id="countdown-s"
            className="py-14 sm:py-16 px-4 sm:px-6 bg-stone-50 border-b border-stone-200"
          >
            <div className="max-w-2xl mx-auto text-center space-y-4">
              <p className="text-[11px] font-semibold uppercase tracking-[0.24em] text-stone-500">
                Counting the days
              </p>
              <h2
                className="text-3xl sm:text-4xl font-medium text-stone-900"
                style={{ fontFamily: `'${site.headFont}', Georgia, serif` }}
              >
                Until We Celebrate
              </h2>
              <div className="pt-2">
                <EventCountdown dateStr={eventData.date} accentColor={site.primaryColor} />
              </div>
            </div>
          </section>
        )

      case "dress":
        return (
          <section
            key="dress"
            id="dress-s"
            className="py-16 sm:py-20 px-4 sm:px-6 bg-white border-b border-stone-200"
          >
            <div className="max-w-4xl mx-auto text-center space-y-6">
              <div className="inline-flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.24em] text-stone-500">
                <Shirt size={14} /> Dress Code &amp; Palette
              </div>
              <h2
                className="text-3xl sm:text-4xl font-medium text-stone-900"
                style={{ fontFamily: `'${site.headFont}', Georgia, serif` }}
              >
                {site.dressCode}
              </h2>
              <div className="flex flex-wrap justify-center gap-3 pt-2">
                {site.swatches.map((sw, idx) => (
                  <div
                    key={idx}
                    className="bg-stone-50 border border-stone-200 px-4 py-2.5 flex items-center gap-3 rounded-full"
                  >
                    <span
                      className="w-5 h-5 rounded-full border border-stone-300"
                      style={{ background: sw.color }}
                    />
                    <span className="text-xs font-medium text-stone-800">{sw.name}</span>
                  </div>
                ))}
              </div>
              {site.asoebi ? (
                <p className="text-xs sm:text-sm text-stone-500 max-w-lg mx-auto">
                  <span className="font-semibold text-stone-700">Note:</span> {site.asoebi}
                </p>
              ) : null}
            </div>
          </section>
        )

      case "stay":
        return (
          <section
            key="stay"
            id="stay-s"
            className="py-16 sm:py-20 px-4 sm:px-6 bg-stone-50 border-b border-stone-200"
          >
            <div className="max-w-5xl mx-auto space-y-8">
              <div className="text-center space-y-2">
                <p className="text-[11px] font-semibold uppercase tracking-[0.24em] text-stone-500">
                  Accommodations
                </p>
                <h2
                  className="text-3xl sm:text-4xl font-medium text-stone-900"
                  style={{ fontFamily: `'${site.headFont}', Georgia, serif` }}
                >
                  Travel &amp; Stays
                </h2>
              </div>
              <div className="grid sm:grid-cols-2 gap-4">
                {site.stayOptions.map((st, idx) => (
                  <div
                    key={idx}
                    className="bg-white p-6 border border-stone-200 flex flex-col justify-between gap-4"
                    style={{ borderRadius: radiusPx }}
                  >
                    <div className="space-y-1.5">
                      <div className="flex items-center gap-2 text-[11px] font-semibold uppercase tracking-wider text-stone-500">
                        <Hotel size={14} /> Recommended Stay
                      </div>
                      <h3
                        className="text-xl font-semibold text-stone-900"
                        style={{ fontFamily: `'${site.headFont}', Georgia, serif` }}
                      >
                        {st.name}
                      </h3>
                      <p className="text-sm text-stone-600">{st.text}</p>
                    </div>
                    {st.link ? (
                      <a
                        href={st.link}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-stone-900 hover:underline"
                      >
                        View Details <ArrowUpRight size={13} />
                      </a>
                    ) : null}
                  </div>
                ))}
              </div>
            </div>
          </section>
        )

      case "faq":
        return (
          <section
            key="faq"
            id="faq-s"
            className="py-16 sm:py-24 px-4 sm:px-6 bg-white border-b border-stone-200"
          >
            <div className="max-w-3xl mx-auto space-y-8">
              <div className="text-center space-y-2">
                <p className="text-[11px] font-semibold uppercase tracking-[0.24em] text-stone-500">
                  FAQ
                </p>
                <h2
                  className="text-3xl sm:text-4xl font-medium text-stone-900"
                  style={{ fontFamily: `'${site.headFont}', Georgia, serif` }}
                >
                  Good to Know
                </h2>
              </div>

              <div className="space-y-3">
                {site.faqs.map((fq, idx) => (
                  <details
                    key={idx}
                    className="group bg-stone-50 px-5 py-4 border border-stone-200"
                    style={{ borderRadius: radiusPx }}
                  >
                    <summary className="list-none cursor-pointer flex items-center justify-between gap-3 font-medium text-sm text-stone-900">
                      <span>{fq.q}</span>
                      <ChevronDown
                        size={16}
                        className="text-stone-400 shrink-0 transition-transform group-open:rotate-180"
                      />
                    </summary>
                    <p className="text-xs sm:text-sm text-stone-600 mt-3 leading-relaxed border-t border-stone-200 pt-3">
                      {fq.a}
                    </p>
                  </details>
                ))}
              </div>
            </div>
          </section>
        )

      case "gallery":
      case "invitation":
        return null

      case "gifts":
        return (
          <section
            key="gifts"
            id="gifts-s"
            className="py-16 sm:py-24 px-4 sm:px-6 bg-white border-b border-stone-200"
          >
            <div id="registry" className="max-w-5xl mx-auto space-y-10">
              <div className="text-center space-y-2">
                <p className="text-[11px] font-semibold uppercase tracking-[0.24em] text-stone-500">
                  Registry &amp; Wishes
                </p>
                <h2
                  className="text-3xl sm:text-5xl font-medium text-stone-900"
                  style={{ fontFamily: `'${site.headFont}', Georgia, serif` }}
                >
                  Send a Gift
                </h2>
                <p className="text-sm text-stone-500 max-w-lg mx-auto">
                  Your presence is the greatest gift. If you wish to bless our next chapter, you can
                  contribute to a wishlist item or transfer directly below.
                </p>
              </div>

              <div className="grid md:grid-cols-2 gap-5 items-stretch">
                <div
                  className="bg-stone-50 border border-stone-200 p-6 sm:p-7 flex flex-col justify-between gap-5"
                  style={{ borderRadius: radiusPx }}
                >
                  <div className="space-y-2">
                    <div className="text-[11px] font-semibold uppercase tracking-[0.2em] text-stone-500 flex items-center gap-1.5">
                      <Wallet size={14} /> Direct Bank Transfer
                    </div>
                    <div
                      className="text-2xl sm:text-3xl font-semibold text-stone-900 tracking-wide tabular-nums"
                      style={{ fontFamily: `'${site.headFont}', Georgia, serif` }}
                    >
                      {eventData.giftAccount?.accountNumber || "0123456789"}
                    </div>
                    <div className="text-sm text-stone-600 space-y-1 pt-1">
                      <div>Bank: <span className="font-medium text-stone-900">{eventData.giftAccount?.bankName || "GTBank"}</span></div>
                      <div>Account: <span className="font-medium text-stone-900">{eventData.giftAccount?.accountName || site.coupleNames}</span></div>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      const acct = eventData.giftAccount?.accountNumber
                      if (navigator.clipboard && acct) {
                        navigator.clipboard.writeText(acct).catch(() => {})
                      }
                      notify("Account number copied!")
                    }}
                    className="self-start inline-flex items-center gap-2 px-5 py-2.5 rounded-full text-xs font-semibold uppercase tracking-wider cursor-pointer transition-opacity hover:opacity-90"
                    style={{ background: site.primaryColor, color: primaryText }}
                  >
                    <Copy size={13} /> Copy Account Number
                  </button>
                </div>

                <div
                  className="bg-stone-900 text-stone-100 p-6 sm:p-7 flex flex-col justify-between gap-5"
                  style={{ borderRadius: radiusPx }}
                >
                  <div className="space-y-2">
                    <div className="text-[11px] font-semibold uppercase tracking-[0.2em] text-stone-400 flex items-center gap-1.5">
                      <Gift size={14} /> Instant Online Gift
                    </div>
                    <div
                      className="text-2xl sm:text-3xl font-medium text-white"
                      style={{ fontFamily: `'${site.headFont}', Georgia, serif` }}
                    >
                      Cards, Transfer &amp; MoMo
                    </div>
                    <p className="text-sm text-stone-300 leading-relaxed pt-1">
                      Pick any wishlist item below or send a custom gift with a personal note.
                    </p>
                  </div>
                  <a
                    href="#gift-form"
                    className="self-start inline-flex items-center gap-2 px-5 py-2.5 rounded-full text-xs font-semibold uppercase tracking-wider bg-white text-stone-900 hover:bg-stone-100 transition-colors"
                  >
                    <Heart size={13} /> Send a Gift Below
                  </a>
                </div>
              </div>

              {eventData.registry.length > 0 ? (
                <div className="grid sm:grid-cols-2 gap-4">
                  {eventData.registry.map((item) => {
                    const giftedTotal = contributions
                      .filter((c) => c.itemId === item.id)
                      .reduce((s, c) => s + (Number(c.amount) || 0), 0)
                    const pct =
                      item.price > 0 ? Math.min(100, Math.round((giftedTotal / item.price) * 100)) : 0
                    const isSelected = selectedItemId === item.id
                    const itemImg = resolveUploadedImage(item.imageUrl)
                    return (
                      <div
                        key={item.id}
                        className="bg-stone-50 p-4 sm:p-5 border transition-colors flex gap-4 items-center"
                        style={{
                          borderRadius: radiusPx,
                          borderColor: isSelected ? site.primaryColor : "#e7e5e4",
                        }}
                      >
                        <div className="w-20 h-20 rounded-xl overflow-hidden shrink-0 bg-stone-100 border border-stone-200 flex items-center justify-center">
                          {itemImg ? (
                            <img
                              src={itemImg}
                              alt={item.name}
                              className="w-full h-full object-cover"
                            />
                          ) : (
                            <Gift size={22} className="text-stone-400" strokeWidth={1.5} />
                          )}
                        </div>
                        <div className="flex-1 min-w-0 space-y-1.5">
                          <div className="flex items-start justify-between gap-2">
                            <h4
                              className="text-base font-semibold text-stone-900 truncate"
                              style={{ fontFamily: `'${site.headFont}', Georgia, serif` }}
                            >
                              {item.name}
                            </h4>
                            <span className="text-xs font-semibold shrink-0 text-stone-700 tabular-nums">
                              {sym}
                              {item.price.toLocaleString()}
                            </span>
                          </div>
                          {item.note ? (
                            <p className="text-xs text-stone-500 line-clamp-2">{item.note}</p>
                          ) : null}
                          <div className="h-1.5 w-full rounded-full bg-stone-200 overflow-hidden">
                            <div
                              className="h-full rounded-full transition-all"
                              style={{ width: `${pct}%`, background: site.primaryColor }}
                            />
                          </div>
                          <div className="flex items-center justify-between pt-1">
                            <span className="text-[11px] text-stone-500 tabular-nums">
                              {pct}% funded ({sym}
                              {giftedTotal.toLocaleString()})
                            </span>
                            <button
                              type="button"
                              onClick={() => {
                                setSelectedItemId(item.id)
                                setGiftAmount(String(Math.max(5000, item.price - giftedTotal)))
                              }}
                              className="text-xs font-semibold cursor-pointer hover:underline"
                              style={{ color: site.primaryColor }}
                            >
                              {isSelected ? "Selected ✓" : "Contribute"}
                            </button>
                          </div>
                        </div>
                      </div>
                    )
                  })}
                </div>
              ) : null}

              <div
                id="gift-form"
                className="bg-stone-50 p-6 sm:p-8 border border-stone-200 space-y-4"
                style={{ borderRadius: radiusPx }}
              >
                <div className="flex items-center justify-between flex-wrap gap-2">
                  <h3
                    className="text-xl sm:text-2xl font-medium text-stone-900"
                    style={{ fontFamily: `'${site.headFont}', Georgia, serif` }}
                  >
                    Record or Pay Your Gift
                  </h3>
                  <span className="text-[11px] font-medium text-stone-500">
                    Secure checkout via Paystack
                  </span>
                </div>

                <div className="grid sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-medium text-stone-600 mb-1.5">Gift Item</label>
                    <select
                      className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-stone-300 text-sm text-stone-900 outline-none focus:border-stone-900"
                      value={selectedItemId}
                      onChange={(e) => setSelectedItemId(e.target.value)}
                    >
                      <option value="">Custom Cash / Gift</option>
                      {eventData.registry.map((r) => (
                        <option key={r.id} value={r.id}>
                          {r.name} ({sym}
                          {r.price.toLocaleString()})
                        </option>
                      ))}
                    </select>
                  </div>
                  {!selectedItemId ? (
                    <div>
                      <label className="block text-xs font-medium text-stone-600 mb-1.5">Gift Title</label>
                      <input
                        className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-stone-300 text-sm text-stone-900 outline-none focus:border-stone-900"
                        placeholder="e.g. Honeymoon Blessing"
                        value={customGiftTitle}
                        onChange={(e) => setCustomGiftTitle(e.target.value)}
                      />
                    </div>
                  ) : (
                    <div>
                      <label className="block text-xs font-medium text-stone-600 mb-1.5">Payment Method</label>
                      <select
                        className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-stone-300 text-sm text-stone-900 outline-none focus:border-stone-900"
                        value={giftMethod}
                        onChange={(e) => setGiftMethod(e.target.value)}
                      >
                        <option value="Bank Transfer">Bank Transfer</option>
                        <option value="Online Card">Online Card</option>
                        <option value="Mobile Money">Mobile Money</option>
                      </select>
                    </div>
                  )}
                  <div>
                    <label className="block text-xs font-medium text-stone-600 mb-1.5">Your Name</label>
                    <input
                      className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-stone-300 text-sm text-stone-900 outline-none focus:border-stone-900"
                      placeholder="e.g. Ada Okafor"
                      value={giverName}
                      onChange={(e) => setGiverName(e.target.value)}
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-stone-600 mb-1.5">Amount ({sym})</label>
                    <input
                      type="number"
                      className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-stone-300 text-sm text-stone-900 outline-none focus:border-stone-900"
                      placeholder="50000"
                      value={giftAmount}
                      onChange={(e) => setGiftAmount(e.target.value)}
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-medium text-stone-600 mb-1.5">Message (Optional)</label>
                  <textarea
                    rows={2}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-stone-300 text-sm text-stone-900 outline-none focus:border-stone-900"
                    placeholder="Wishing you a lifetime of joy..."
                    value={giftMessage}
                    onChange={(e) => setGiftMessage(e.target.value)}
                  />
                </div>

                <div className="flex flex-wrap gap-2.5 pt-1">
                  <button
                    type="button"
                    onClick={() => {
                      const amt = Math.max(0, Number(giftAmount) || 0)
                      if (!giverName.trim() || !(amt > 0)) {
                        notify("Please enter your name and amount")
                        return
                      }
                      const chosen = eventData.registry.find((r) => r.id === selectedItemId)
                      const contrib: GiftContribution = {
                        id: `gift_${Date.now()}`,
                        itemId: chosen?.id,
                        itemName: chosen?.name || customGiftTitle.trim() || "Cash Gift",
                        giverName: giverName.trim(),
                        amount: amt,
                        message: giftMessage.trim() || undefined,
                        method: giftMethod,
                        date: new Date().toISOString().slice(0, 10),
                      }
                      persistUpdate({
                        ...eventData,
                        giftContributions: [contrib, ...contributions],
                      })
                      fetch(`/api/events/${encodeURIComponent(slug)}/gifts`, {
                        method: "POST",
                        headers: { "Content-Type": "application/json" },
                        body: JSON.stringify(contrib),
                      }).catch(() => {})
                      setGiftAmount("")
                      setGiftMessage("")
                      setCustomGiftTitle("")
                      notify("Thank you! Your gift has been recorded.")
                    }}
                    className="inline-flex items-center gap-2 px-6 py-3 rounded-full text-xs font-semibold uppercase tracking-wider cursor-pointer transition-opacity hover:opacity-90"
                    style={{ background: site.primaryColor, color: primaryText }}
                  >
                    <Check size={14} /> Confirm Gift Transfer
                  </button>

                  <button
                    type="button"
                    onClick={async () => {
                      const amt = Math.max(0, Number(giftAmount) || 0)
                      if (!giverName.trim() || !(amt > 0)) {
                        notify("Please enter your name and amount")
                        return
                      }
                      const chosen = eventData.registry.find((r) => r.id === selectedItemId)
                      try {
                        const res = await fetch("/api/payments/checkout", {
                          method: "POST",
                          headers: { "Content-Type": "application/json" },
                          body: JSON.stringify({
                            type: "gift",
                            email: "guest@planfori.com",
                            currency: country === "GH" ? "GHS" : "NGN",
                            amount: amt,
                            slug,
                            itemId: chosen?.id,
                            itemName: chosen?.name || customGiftTitle.trim() || "Cash Gift",
                            giverName: giverName.trim(),
                            message: giftMessage.trim() || undefined,
                            origin: window.location.origin,
                          }),
                        })
                        const data = (await res.json()) as { authorizationUrl?: string }
                        if (data.authorizationUrl) {
                          window.location.href = data.authorizationUrl
                          return
                        }
                        notify("Online checkout is in demo mode — use Confirm Gift Transfer.")
                      } catch {
                        notify("Unable to start checkout right now.")
                      }
                    }}
                    className="inline-flex items-center gap-2 px-6 py-3 rounded-full text-xs font-semibold uppercase tracking-wider bg-white border border-stone-300 text-stone-900 hover:bg-stone-100 cursor-pointer"
                  >
                    <CreditCard size={14} /> Pay Online
                  </button>
                </div>
              </div>
            </div>
          </section>
        )

      case "rsvp":
        return (
          <section
            key="rsvp"
            id="rsvp-s"
            className="py-16 sm:py-24 px-4 sm:px-6"
            style={{ background: site.primaryColor, color: primaryText }}
          >
            <div id="rsvp" className="max-w-2xl mx-auto text-center space-y-6">
              <div className="space-y-2">
                <p className="text-[11px] font-semibold uppercase tracking-[0.26em] opacity-75">
                  RSVP
                </p>
                <h2
                  className="text-3xl sm:text-5xl font-medium"
                  style={{ fontFamily: `'${site.headFont}', Georgia, serif` }}
                >
                  Will You Join Us?
                </h2>
                {site.rsvpBy ? (
                  <p className="text-xs sm:text-sm opacity-80">Kindly respond by {site.rsvpBy}</p>
                ) : null}
              </div>

              <div
                className="bg-white text-stone-900 p-6 sm:p-8 shadow-xl text-left space-y-4"
                style={{ borderRadius: radiusPx }}
              >
                <div className="grid sm:grid-cols-2 gap-3.5">
                  <div>
                    <label className="block text-xs font-medium text-stone-600 mb-1.5">Your Full Name</label>
                    <input
                      className="w-full px-3.5 py-2.5 rounded-xl bg-stone-50 border border-stone-300 text-sm text-stone-900 outline-none focus:border-stone-900 focus:bg-white"
                      placeholder="e.g. Chinedu Okafor"
                      value={rsvpName}
                      onChange={(e) => setRsvpName(e.target.value)}
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-stone-600 mb-1.5">Attendance</label>
                    <select
                      className="w-full px-3.5 py-2.5 rounded-xl bg-stone-50 border border-stone-300 text-sm text-stone-900 outline-none focus:border-stone-900 focus:bg-white"
                      value={rsvpStatus}
                      onChange={(e) =>
                        setRsvpStatus(e.target.value === "Declined" ? "Declined" : "Confirmed")
                      }
                    >
                      <option value="Confirmed">Joyfully Accepts</option>
                      <option value="Declined">Regretfully Declines</option>
                    </select>
                  </div>
                </div>

                {site.askPlusOne || site.askAsoebi ? (
                  <div className="grid sm:grid-cols-2 gap-3.5">
                    {site.askPlusOne ? (
                      <div>
                        <label className="block text-xs font-medium text-stone-600 mb-1.5">Party Size</label>
                        <select
                          className="w-full px-3.5 py-2.5 rounded-xl bg-stone-50 border border-stone-300 text-sm text-stone-900 outline-none focus:border-stone-900 focus:bg-white"
                          value={rsvpPlusOne}
                          onChange={(e) => setRsvpPlusOne(e.target.value)}
                        >
                          <option value="Just me (1)">Just me (1)</option>
                          <option value="Me + 1 guest (2)">Me + 1 guest (2)</option>
                        </select>
                      </div>
                    ) : null}
                    {site.askAsoebi ? (
                      <div>
                        <label className="block text-xs font-medium text-stone-600 mb-1.5">Aso-Ebi Interest</label>
                        <select
                          className="w-full px-3.5 py-2.5 rounded-xl bg-stone-50 border border-stone-300 text-sm text-stone-900 outline-none focus:border-stone-900 focus:bg-white"
                          value={rsvpAsoebi}
                          onChange={(e) => setRsvpAsoebi(e.target.value)}
                        >
                          <option value="Yes, reserve for me">Yes, reserve for me</option>
                          <option value="No, thank you">No, thank you</option>
                        </select>
                      </div>
                    ) : null}
                  </div>
                ) : null}

                {site.askMeal ? (
                  <div>
                    <label className="block text-xs font-medium text-stone-600 mb-1.5">Meal Choice</label>
                    <select
                      className="w-full px-3.5 py-2.5 rounded-xl bg-stone-50 border border-stone-300 text-sm text-stone-900 outline-none focus:border-stone-900 focus:bg-white"
                      value={rsvpMeal}
                      onChange={(e) => setRsvpMeal(e.target.value)}
                    >
                      {site.meals.split(",").map((m) => (
                        <option key={m.trim()} value={m.trim()}>
                          {m.trim()}
                        </option>
                      ))}
                    </select>
                  </div>
                ) : null}

                <div>
                  <label className="block text-xs font-medium text-stone-600 mb-1.5">Message for the host</label>
                  <textarea
                    rows={3}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-stone-50 border border-stone-300 text-sm text-stone-900 outline-none focus:border-stone-900 focus:bg-white"
                    placeholder="Share a short wish or song request..."
                    value={rsvpNote}
                    onChange={(e) => setRsvpNote(e.target.value)}
                  />
                </div>

                <button
                  type="button"
                  onClick={() => {
                    if (!rsvpName.trim()) {
                      notify("Please enter your name")
                      return
                    }
                    const clean = rsvpName.trim()
                    persistUpdate({
                      ...eventData,
                      gl: [...eventData.gl, { n: clean, g: "Website RSVP", r: rsvpStatus, invited: true }],
                    })
                    fetch(`/api/events/${encodeURIComponent(slug)}/rsvp`, {
                      method: "POST",
                      headers: { "Content-Type": "application/json" },
                      body: JSON.stringify({ name: clean, status: rsvpStatus }),
                    }).catch(() => {})
                    setRsvpName("")
                    setRsvpNote("")
                    notify("Thank you! Your RSVP has been sent.")
                  }}
                  className="w-full py-3.5 rounded-full text-xs font-semibold uppercase tracking-wider cursor-pointer transition-opacity hover:opacity-90"
                  style={{ background: site.primaryColor, color: primaryText }}
                >
                  Send RSVP
                </button>
              </div>
            </div>
          </section>
        )

      default:
        return null
    }
  }

  return (
    <div
      className="min-h-screen flex flex-col bg-stone-50 text-stone-900 overflow-x-hidden"
      style={{ fontFamily: `'${site.bodyFont}', system-ui, sans-serif` }}
    >
      <link rel="stylesheet" href={fontHref} />

      {toast ? (
        <div className="pf-toast" role="status">
          <CheckCircle2 size={15} className="text-emerald-600" />
          <span>{toast}</span>
        </div>
      ) : null}

      {/* Minimal Sticky Header */}
      <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-stone-200">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 sm:h-20 flex items-center justify-between gap-3">
          <button
            type="button"
            className="md:hidden p-2 -ml-2 rounded-lg text-stone-700 hover:bg-stone-100 cursor-pointer"
            onClick={() => setMobileMenuOpen((v) => !v)}
            aria-label={mobileMenuOpen ? "Close menu" : "Open menu"}
          >
            {mobileMenuOpen ? <X size={20} /> : <Menu size={20} />}
          </button>

          <nav className="hidden md:flex items-center gap-6 text-xs font-medium text-stone-600">
            {navItems.map((n) => (
              <a key={n.key} href={n.href} className="hover:text-stone-900 transition-colors">
                {n.label}
              </a>
            ))}
          </nav>

          <Link href={`/e/${slug}`} className="text-center min-w-0 truncate">
            <div
              className="text-xl sm:text-2xl leading-none text-stone-900 font-semibold truncate"
              style={{ fontFamily: `'${site.headFont}', Georgia, serif` }}
            >
              {site.coupleNames}
            </div>
            <div className="text-[10px] uppercase tracking-[0.26em] text-stone-400 mt-1 hidden sm:block">
              {eventData.type} &middot; {formatShortDate(eventData.date)}
            </div>
          </Link>

          <a
            href="#rsvp-s"
            className="px-4 sm:px-5 py-2 rounded-full text-[11px] font-semibold uppercase tracking-wider transition-opacity hover:opacity-90 shrink-0"
            style={{ background: site.primaryColor, color: primaryText }}
          >
            RSVP
          </a>
        </div>

        {/* Mobile Dropdown Nav */}
        {mobileMenuOpen ? (
          <nav className="md:hidden border-t border-stone-200 bg-white px-4 py-3 flex flex-col gap-1">
            {navItems.map((n) => (
              <a
                key={n.key}
                href={n.href}
                onClick={() => setMobileMenuOpen(false)}
                className="py-2.5 px-3 rounded-lg text-sm font-medium text-stone-700 hover:bg-stone-50"
              >
                {n.label}
              </a>
            ))}
          </nav>
        ) : null}
      </header>

      {/* Hero: Editorial | Split | Full */}
      {site.heroLayout === "editorial" ? (
        <section className="py-12 sm:py-20 px-4 sm:px-6 bg-stone-50 border-b border-stone-200">
          <div className="max-w-6xl mx-auto grid md:grid-cols-12 gap-10 lg:gap-14 items-center">
            <div className="md:col-span-6 space-y-5 text-center md:text-left">
              <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-white border border-stone-200 text-[11px] font-medium text-stone-600">
                <Calendar size={13} className="text-stone-400" />
                <span>{formatPrettyDate(eventData.date)}</span>
              </div>

              <h1
                className="text-4xl sm:text-6xl lg:text-7xl font-medium leading-[1.04] tracking-tight text-stone-900"
                style={{ fontFamily: `'${site.headFont}', Georgia, serif` }}
              >
                {site.coupleNames}
              </h1>

              <p className="text-base sm:text-lg text-stone-600 max-w-md mx-auto md:mx-0 leading-relaxed">
                {guestParam ? `Welcome, ${guestParam}. ${site.headline}` : site.headline}
              </p>

              <div className="flex items-center justify-center md:justify-start gap-2 text-xs text-stone-500">
                <MapPin size={14} className="text-stone-400 shrink-0" />
                <span>{site.venueAddress}</span>
              </div>

              <div className="flex flex-wrap items-center justify-center md:justify-start gap-3 pt-2">
                <a
                  href="#rsvp-s"
                  className="px-7 py-3.5 rounded-full text-xs font-semibold uppercase tracking-wider transition-opacity hover:opacity-90"
                  style={{ background: site.primaryColor, color: primaryText }}
                >
                  RSVP Now
                </a>
                {hasSection("gifts") ? (
                  <a
                    href="#gifts-s"
                    className="px-6 py-3.5 rounded-full text-xs font-semibold uppercase tracking-wider bg-white border border-stone-300 text-stone-800 hover:bg-stone-100 transition-colors"
                  >
                    Send a Gift
                  </a>
                ) : null}
              </div>

              <div className="pt-3 flex justify-center md:justify-start">
                <EventCountdown dateStr={eventData.date} accentColor={site.primaryColor} compact />
              </div>
            </div>

            <div className="md:col-span-6">
              <div
                className="overflow-hidden border border-stone-200 bg-white shadow-sm"
                style={{ borderRadius: radiusPx }}
              >
                <div className="aspect-[4/3] max-h-[360px] w-full overflow-hidden">
                  {heroPhoto ? (
                    <img
                      src={heroPhoto}
                      alt={site.coupleNames}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <ImagePlaceholder
                      label="Cover Photo"
                      className="w-full h-full border-0"
                      iconSize={36}
                    />
                  )}
                </div>
                <div className="px-4 py-3 border-t border-stone-200 bg-white flex items-center justify-between text-[11px] text-stone-500">
                  <span className="font-medium text-stone-700">{site.hashtag}</span>
                  <span>{formatShortDate(eventData.date)}</span>
                </div>
              </div>
            </div>
          </div>
        </section>
      ) : site.heroLayout === "split" ? (
        <section
          className="grid md:grid-cols-2 min-h-[56vh] items-stretch border-b border-stone-200"
          style={{ background: site.primaryColor, color: primaryText }}
        >
          <div className="flex flex-col justify-center items-center text-center px-6 py-14 sm:p-14 space-y-4">
            <p className="text-[11px] font-medium uppercase tracking-[0.26em] opacity-75">
              {formatShortDate(eventData.date)}
            </p>
            <h1
              className="text-4xl sm:text-6xl font-medium leading-[1.06]"
              style={{ fontFamily: `'${site.headFont}', Georgia, serif` }}
            >
              {site.coupleNames}
            </h1>
            <p className="text-sm sm:text-base opacity-80 max-w-sm leading-relaxed">
              {site.headline}
            </p>
            <div className="pt-2">
              <EventCountdown dateStr={eventData.date} accentColor={primaryText} compact />
            </div>
            <div className="flex flex-wrap justify-center gap-3 pt-4">
              <a
                href="#rsvp-s"
                className="px-7 py-3 rounded-full text-xs font-semibold uppercase tracking-wider transition-opacity hover:opacity-90"
                style={{
                  background: primaryText,
                  color: site.primaryColor,
                }}
              >
                RSVP Now
              </a>
              {hasSection("gifts") ? (
                <a
                  href="#gifts-s"
                  className="px-6 py-3 rounded-full text-xs font-semibold uppercase tracking-wider border hover:opacity-80 transition-opacity"
                  style={{
                    borderColor: primaryText === "#ffffff" ? "rgba(255,255,255,0.4)" : "rgba(28,25,23,0.3)",
                    color: primaryText,
                  }}
                >
                  Send a Gift
                </a>
              ) : null}
            </div>
          </div>
          <div className="min-h-[240px] sm:min-h-[320px] relative overflow-hidden bg-stone-100">
            {heroPhoto ? (
              <img src={heroPhoto} alt={site.coupleNames} className="w-full h-full object-cover" />
            ) : (
              <ImagePlaceholder label="Cover Photo" className="w-full h-full border-0" iconSize={36} />
            )}
          </div>
        </section>
      ) : (
        <section
          className="relative min-h-[70vh] flex items-center justify-center text-center px-6 py-20 overflow-hidden border-b border-stone-200"
          style={{ background: heroPhoto ? "#1c1917" : "#f5f5f4" }}
        >
          {heroPhoto ? (
            <>
              <img
                src={heroPhoto}
                alt={site.coupleNames}
                className="absolute inset-0 w-full h-full object-cover"
              />
              <div className="absolute inset-0 bg-stone-950/55" />
            </>
          ) : null}
          <div
            className={`relative z-10 max-w-2xl space-y-5 ${
              heroPhoto ? "text-white" : "text-stone-900"
            }`}
          >
            <p className={`text-[11px] font-medium uppercase tracking-[0.28em] ${heroPhoto ? "text-white/80" : "text-stone-500"}`}>
              {formatPrettyDate(eventData.date)}
            </p>
            <h1
              className="text-5xl sm:text-7xl font-medium leading-[1.04]"
              style={{ fontFamily: `'${site.headFont}', Georgia, serif` }}
            >
              {site.coupleNames}
            </h1>
            <p className={`text-sm sm:text-base max-w-lg mx-auto leading-relaxed ${heroPhoto ? "text-white/85" : "text-stone-600"}`}>
              {site.headline}
            </p>
            <div className="pt-1 flex justify-center">
              <EventCountdown
                dateStr={eventData.date}
                accentColor={heroPhoto ? "#ffffff" : site.primaryColor}
                compact
              />
            </div>
            <div className="flex flex-wrap justify-center gap-3 pt-3">
              <a
                href="#rsvp-s"
                className="px-7 py-3.5 rounded-full text-xs font-semibold uppercase tracking-wider transition-opacity hover:opacity-90"
                style={{
                  background: heroPhoto ? "#ffffff" : site.primaryColor,
                  color: heroPhoto ? "#1c1917" : primaryText,
                }}
              >
                RSVP Now
              </a>
              {hasSection("gifts") ? (
                <a
                  href="#gifts-s"
                  className={`px-6 py-3.5 rounded-full text-xs font-semibold uppercase tracking-wider border transition-colors ${
                    heroPhoto
                      ? "border-white/40 text-white hover:bg-white/10"
                      : "border-stone-300 bg-white text-stone-800 hover:bg-stone-100"
                  }`}
                >
                  Send a Gift
                </a>
              ) : null}
            </div>
          </div>
        </section>
      )}

      {/* Main Dynamic Sections */}
      <main className="flex-1">{enabledSections.map((sec) => renderSection(sec))}</main>

      {/* Neutral Minimal Footer */}
      <footer className="py-10 px-4 sm:px-6 bg-stone-900 text-stone-300">
        <div className="max-w-6xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-5 text-xs">
          <div className="flex flex-wrap items-center justify-center gap-5 text-stone-400">
            {navItems.map((n) => (
              <a key={n.key} href={n.href} className="hover:text-white transition-colors">
                {n.label}
              </a>
            ))}
          </div>

          <div
            className="text-xl text-white font-medium"
            style={{ fontFamily: `'${site.headFont}', Georgia, serif` }}
          >
            {site.coupleNames}
          </div>

          <div className="text-stone-400">
            Made with{" "}
            <Link href="/" className="text-stone-200 underline hover:text-white font-medium">
              Planfori
            </Link>
          </div>
        </div>
      </footer>
    </div>
  )
}
