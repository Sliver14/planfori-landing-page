"use client"

import Link from "next/link"
import { useParams } from "next/navigation"
import { useEffect, useMemo, useState } from "react"
import {
  Camera,
  Check,
  CheckCircle2,
  ChevronDown,
  Clock,
  Copy,
  CreditCard,
  Gift,
  Heart,
  Hotel,
  MapPin,
  Shirt,
  Sparkles,
  Wallet,
} from "lucide-react"
import { EventCountdown } from "@/components/event-countdown"
import {
  BotanicalCorner,
  RuleHeading,
  WaxSealEnvelope,
} from "@/components/wedding-stationery"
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

interface GalleryPhoto {
  id: string
  url: string
  caption?: string
  uploadedBy: string
  createdAt: string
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
  gallery?: GalleryPhoto[]
  website?: Partial<EventWebsiteConfig>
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
      imageUrl: "https://images.unsplash.com/photo-1507525428034-b723cf961d3e?w=600&q=80",
      note: "Help us kick off our first week together by the coast.",
    },
    {
      id: "reg_2",
      name: "Espresso & Brunch Bar",
      price: 250000,
      imageUrl: "https://images.unsplash.com/photo-1514432324607-a09d9b4aefdd?w=600&q=80",
      note: "For slow Sunday mornings in our new home.",
    },
  ],
  giftAccount: {
    bankName: "GTBank",
    accountNumber: "0123456789",
    accountName: "Amara & Tunde Celebration",
  },
  giftContributions: [],
  gallery: [],
  website: {
    coupleNames: "Amara & Tunde",
    headline: "We're getting married — celebrate with us",
    primaryColor: "#ad7562",
    accentColor: "#c4a05a",
    surfaceColor: "#f6f1e3",
    inkColor: "#1f1b18",
    heroLayout: "editorial",
    headFont: "DM Serif Display",
    bodyFont: "DM Sans",
  },
}

const DEFAULT_HERO_PHOTO =
  "https://images.unsplash.com/photo-1519741497674-611481863552?w=1100&q=80"
const DEFAULT_STORY_PHOTO =
  "https://images.unsplash.com/photo-1511285560929-80b456fea0bc?w=900&q=80"
const DEFAULT_MOSAIC_PHOTOS = [
  "https://images.unsplash.com/photo-1522673607200-164d1b6ce486?w=700&q=80",
  "https://images.unsplash.com/photo-1519225421980-715cb0215aed?w=700&q=80",
  "https://images.unsplash.com/photo-1529634806980-85c3dd6d34ac?w=700&q=80",
  "https://images.unsplash.com/photo-1465495976277-4387d4b0b4c6?w=700&q=80",
  "https://images.unsplash.com/photo-1511285560929-80b456fea0bc?w=700&q=80",
]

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

function getCoupleInitials(names: string): string {
  const parts = names
    .split(/&|and|\+/i)
    .map((s) => s.trim())
    .filter(Boolean)
  if (parts.length >= 2) {
    return `${parts[0][0] || "A"}&${parts[1][0] || "T"}`.toUpperCase()
  }
  return names.slice(0, 2).toUpperCase() || "A&T"
}

function SparkleAccent({ color = "#43b5c4", size = 18 }: { color?: string; size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path
        d="M12 2L14.2 9.8L22 12L14.2 14.2L12 22L9.8 14.2L2 12L9.8 9.8L12 2Z"
        fill={color}
      />
    </svg>
  )
}

export default function PublicEventWebsitePage() {
  const params = useParams<{ slug: string }>()
  const slug = typeof params?.slug === "string" ? params.slug : "amara-and-tunde"

  const [guestParam, setGuestParam] = useState("")
  const [eventData, setEventData] = useState<StoredEvent>(FALLBACK_EVENT)
  const [country, setCountry] = useState<"NG" | "GH">("NG")
  const [toast, setToast] = useState<string | null>(null)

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
        headline: "Celebrate with us",
        welcomeMessage: "We are thrilled to share this special day with you.",
        dressCode: "Classic Formal & Gold Accents",
        primaryColor: "#ad7562",
        accentColor: "#c4a05a",
        schedule: [
          ["11:00 AM", "Ceremony & Vows"],
          ["1:30 PM", "Cocktail Hour & Portraits"],
          ["3:00 PM", "Reception Dinner & Dancing"],
        ],
      }),
    [eventData.website, eventData.name, eventData.loc],
  )

  const sym = country === "GH" ? "₵" : "₦"
  const radiusPx = `${site.radius}px`
  const contributions = eventData.giftContributions ?? []
  const galleryPhotos = eventData.gallery ?? []
  const heroPhoto = site.heroImageUrl || DEFAULT_HERO_PHOTO
  const storyPhoto = site.storyImageUrl || DEFAULT_STORY_PHOTO

  const enabledSections = useMemo(
    () => site.sections.filter(([, enabled]) => enabled).map(([key]) => key),
    [site.sections],
  )
  const hasSection = (k: WebsiteSectionKey) => enabledSections.includes(k)

  const mosaicPhotos = useMemo(() => {
    const fromGallery = galleryPhotos.map((p) => p.url)
    const combined = [...fromGallery, ...site.galleryUrls, ...DEFAULT_MOSAIC_PHOTOS]
    const unique: string[] = []
    for (const u of combined) {
      if (u && !unique.includes(u)) unique.push(u)
      if (unique.length >= 6) break
    }
    return unique
  }, [galleryPhotos, site.galleryUrls])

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
    hasSection("schedule") ? { key: "schedule", label: "Schedule", href: "#schedule-s" } : null,
    hasSection("gallery") ? { key: "gallery", label: "Gallery", href: "#gallery-s" } : null,
    hasSection("gifts") ? { key: "gifts", label: "Gifts", href: "#gifts-s" } : null,
    hasSection("faq") ? { key: "faq", label: "FAQ", href: "#faq-s" } : null,
  ].filter(Boolean) as { key: WebsiteSectionKey; label: string; href: string }[]

  const fontHref = useMemo(() => {
    const families = new Set<string>([
      "DM Serif Display",
      "Montserrat:wght@400;500;600;700",
      "Great Vibes",
      "Cormorant Garamond:wght@500;700",
      "Playfair Display:wght@500;700",
      "DM Sans:wght@400;500;700",
    ])
    const allFonts = [...WEBSITE_FONTS.script, ...WEBSITE_FONTS.head, ...WEBSITE_FONTS.body]
    for (const family of allFonts) {
      if (family === site.scriptFont || family === site.headFont || family === site.bodyFont) {
        families.add(family)
      }
    }
    const paramsStr = Array.from(families)
      .map((f) => `family=${encodeURIComponent(f).replace(/%3A/g, ":")}`)
      .join("&")
    return `https://fonts.googleapis.com/css2?${paramsStr}&display=swap`
  }, [site.scriptFont, site.headFont, site.bodyFont])

  const renderSection = (sec: WebsiteSectionKey) => {
    switch (sec) {
      case "invitation":
        if (!site.envelope) return null
        return (
          <section
            key="invitation"
            id="invitation-s"
            className="py-14 sm:py-20 px-4 sm:px-6 bg-white border-b border-[#eadfd4]"
          >
            <div className="max-w-4xl mx-auto text-center space-y-6">
              <div>
                <p
                  className="text-[11px] font-bold uppercase tracking-[0.26em] mb-1"
                  style={{ color: site.primaryColor }}
                >
                  {guestParam ? `Dear ${guestParam},` : "You are warmly invited"}
                </p>
                <h2
                  className="text-3xl sm:text-5xl"
                  style={{ fontFamily: `'${site.scriptFont}', cursive`, color: site.primaryColor }}
                >
                  Your Digital Invitation
                </h2>
              </div>

              <WaxSealEnvelope
                coupleNames={site.coupleNames}
                initials={getCoupleInitials(site.coupleNames)}
                families={site.families}
                inviteText={site.inviteText}
                dateText={formatPrettyDate(eventData.date)}
                venueAddress={site.venueAddress}
                guestName={guestParam || undefined}
                primaryColor={site.primaryColor}
                accentColor={site.accentColor}
                scriptFont={site.scriptFont}
                headFont={site.headFont}
                radiusPx={radiusPx}
                showFlorals={site.showFlorals}
              />
            </div>
          </section>
        )

      case "story":
        return (
          <section
            key="story"
            id="story-s"
            className="py-16 sm:py-24 px-4 sm:px-6 bg-white relative overflow-hidden"
          >
            <div className="max-w-6xl mx-auto grid md:grid-cols-2 gap-10 lg:gap-14 items-center">
              {/* Left framed editorial photo */}
              <div className="relative">
                <div className="bg-white p-3 sm:p-4 shadow-2xl border border-[#eadfd4] rotate-[-1.5deg] relative z-10">
                  <img
                    src={storyPhoto}
                    alt={site.coupleNames}
                    className="w-full h-72 sm:h-96 object-cover"
                  />
                </div>
                <div
                  className="hidden sm:block absolute -inset-3 border pointer-events-none rotate-[1.2deg]"
                  style={{ borderColor: site.accentColor }}
                />
                {site.showFlorals ? (
                  <BotanicalCorner
                    primaryColor={site.primaryColor}
                    accentColor={site.accentColor}
                    position="bottom-left"
                    className="w-24 h-24 absolute -bottom-6 -left-6 z-20 opacity-90"
                  />
                ) : null}
              </div>

              {/* Right editorial story copy + milestones */}
              <div className="space-y-5 relative">
                <div className="hidden sm:flex items-center gap-2 justify-end opacity-80">
                  <SparkleAccent color="#43b5c4" size={20} />
                  <SparkleAccent color="#d989b5" size={13} />
                </div>
                <div>
                  <span
                    className="text-xs font-bold uppercase tracking-[0.22em]"
                    style={{ color: site.primaryColor }}
                  >
                    Our Story
                  </span>
                  <h2
                    className="text-3xl sm:text-5xl mt-1 leading-tight"
                    style={{ fontFamily: `'${site.headFont}', serif`, color: "#1f1b18" }}
                  >
                    {site.storyTitle}
                  </h2>
                </div>
                <p className="text-sm sm:text-base text-[#5c534c] leading-relaxed">
                  {site.storyText}
                </p>

                <div className="space-y-3 pt-2">
                  {site.storyCards.map((sc, idx) => (
                    <div
                      key={idx}
                      className="flex items-start gap-3 p-3.5 rounded-xl bg-[#faf6f0] border border-[#eadfd4]"
                    >
                      <span
                        className="w-6 h-6 rounded-full flex items-center justify-center shrink-0 mt-0.5 text-white"
                        style={{ background: site.primaryColor }}
                      >
                        <Check size={13} />
                      </span>
                      <div>
                        <div
                          className="text-sm font-bold"
                          style={{ fontFamily: `'${site.headFont}', serif`, color: "#1f1b18" }}
                        >
                          {sc.title}
                        </div>
                        <p className="text-xs sm:text-sm text-[#5c534c] mt-0.5 leading-relaxed">
                          {sc.text}
                        </p>
                      </div>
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
            className="py-14 sm:py-20 px-4 sm:px-6"
            style={{ background: "#f3e9df" }}
          >
            <div className="max-w-5xl mx-auto space-y-10">
              {/* 3-tile pastel quick details strip (Wedding Central style) */}
              <div className="grid sm:grid-cols-3 gap-4">
                <a
                  href="#schedule-s"
                  className="p-6 sm:p-8 text-center transition-transform hover:-translate-y-1 border border-black/5 shadow-sm"
                  style={{ background: "#fff4e6", borderRadius: radiusPx }}
                >
                  <span className="text-[11px] uppercase tracking-[0.22em] text-[#7a6d62] block mb-1.5">
                    Save the Date
                  </span>
                  <div
                    className="text-xl sm:text-2xl font-bold text-[#1f1b18]"
                    style={{ fontFamily: `'${site.headFont}', serif` }}
                  >
                    {formatPrettyDate(eventData.date).split(",")[0]}
                  </div>
                  <div className="text-xs text-[#5c534c] mt-1">{formatPrettyDate(eventData.date)}</div>
                </a>

                <a
                  href="#venue-card"
                  className="p-6 sm:p-8 text-center transition-transform hover:-translate-y-1 border border-black/5 shadow-sm"
                  style={{ background: "#fefee2", borderRadius: radiusPx }}
                >
                  <span className="text-[11px] uppercase tracking-[0.22em] text-[#7a6d62] block mb-1.5">
                    Ceremony &amp; Reception
                  </span>
                  <div
                    className="text-xl sm:text-2xl font-bold text-[#1f1b18]"
                    style={{ fontFamily: `'${site.headFont}', serif` }}
                  >
                    Venue &amp; Directions
                  </div>
                  <div className="text-xs text-[#5c534c] mt-1">{site.venueAddress}</div>
                </a>

                <a
                  href="#gifts-s"
                  className="p-6 sm:p-8 text-center transition-transform hover:-translate-y-1 border border-black/5 shadow-sm"
                  style={{ background: "#effde9", borderRadius: radiusPx }}
                >
                  <span className="text-[11px] uppercase tracking-[0.22em] text-[#7a6d62] block mb-1.5">
                    Gift Registry
                  </span>
                  <div
                    className="text-xl sm:text-2xl font-bold text-[#1f1b18]"
                    style={{ fontFamily: `'${site.headFont}', serif` }}
                  >
                    Wishes &amp; Gifts
                  </div>
                  <div className="text-xs text-[#5c534c] mt-1">
                    {eventData.registry.length} curated items &amp; direct transfer
                  </div>
                </a>
              </div>

              {/* Venue Detail Card */}
              <div
                id="venue-card"
                className="bg-white p-7 sm:p-10 shadow-md border border-[#eadfd4] text-center max-w-2xl mx-auto"
                style={{ borderRadius: radiusPx }}
              >
                <div
                  className="w-11 h-11 rounded-full mx-auto mb-3 flex items-center justify-center text-white"
                  style={{ background: site.primaryColor }}
                >
                  <MapPin size={18} />
                </div>
                <h3
                  className="text-2xl sm:text-3xl font-bold mb-1"
                  style={{ fontFamily: `'${site.headFont}', serif`, color: "#1f1b18" }}
                >
                  Celebration Venue
                </h3>
                <p className="text-sm text-[#5c534c] mb-5">{site.venueAddress}</p>
                <a
                  href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(site.venueAddress)}`}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-2 px-6 py-3 rounded-full text-xs font-extrabold uppercase tracking-wider text-white transition-transform hover:-translate-y-0.5"
                  style={{ background: site.primaryColor }}
                >
                  <MapPin size={14} /> Open in Google Maps
                </a>
              </div>
            </div>
          </section>
        )

      case "schedule":
        return (
          <section key="schedule" id="schedule-s" className="py-16 sm:py-20 px-4 sm:px-6 bg-white">
            <div className="max-w-3xl mx-auto">
              <RuleHeading
                title="Order of the Day"
                scriptFont={site.scriptFont}
                primaryColor={site.primaryColor}
                kicker="Schedule & Timing"
              />
              <div
                className="mt-8 pl-6 sm:pl-8 space-y-6 text-left"
                style={{ borderLeft: `2px solid ${site.accentColor}` }}
              >
                {site.schedule.map(([time, title], idx) => (
                  <div
                    key={idx}
                    className="relative bg-[#faf6f0] p-4 sm:p-5 border border-[#eadfd4] flex flex-wrap items-center gap-3"
                    style={{ borderRadius: radiusPx }}
                  >
                    <span
                      className="absolute -left-[33px] sm:-left-[41px] top-1/2 -translate-y-1/2 w-3.5 h-3.5 rounded-full"
                      style={{ background: "#ffffff", border: `3px solid ${site.primaryColor}` }}
                    />
                    <span
                      className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold text-white"
                      style={{ background: site.primaryColor }}
                    >
                      <Clock size={12} /> {time}
                    </span>
                    <h3
                      className="text-base sm:text-lg font-bold text-[#1f1b18]"
                      style={{ fontFamily: `'${site.headFont}', serif` }}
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
            className="py-12 px-4 sm:px-6"
            style={{ background: "#faf6f0" }}
          >
            <div className="max-w-2xl mx-auto text-center space-y-4">
              <span
                className="text-xs font-bold uppercase tracking-[0.24em]"
                style={{ color: site.primaryColor }}
              >
                Counting the days
              </span>
              <h2
                className="text-3xl sm:text-4xl"
                style={{ fontFamily: `'${site.headFont}', serif`, color: "#1f1b18" }}
              >
                Until We Say &ldquo;I Do&rdquo;
              </h2>
              <div className="pt-2">
                <EventCountdown dateStr={eventData.date} accentColor={site.primaryColor} />
              </div>
            </div>
          </section>
        )

      case "dress":
        return (
          <section key="dress" id="dress-s" className="py-14 px-4 sm:px-6 bg-white">
            <div className="max-w-4xl mx-auto text-center space-y-6">
              <div
                className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-[0.24em]"
                style={{ color: site.primaryColor }}
              >
                <Shirt size={14} /> Dress Code &amp; Palette
              </div>
              <h2
                className="text-3xl sm:text-4xl"
                style={{ fontFamily: `'${site.headFont}', serif`, color: "#1f1b18" }}
              >
                {site.dressCode}
              </h2>
              <div className="flex flex-wrap justify-center gap-4 pt-2">
                {site.swatches.map((sw, idx) => (
                  <div
                    key={idx}
                    className="bg-[#faf6f0] border border-[#eadfd4] px-4 py-3 flex items-center gap-3"
                    style={{ borderRadius: radiusPx }}
                  >
                    <span
                      className="w-7 h-7 rounded-full border border-black/15 shadow-inner"
                      style={{ background: sw.color }}
                    />
                    <span className="text-xs font-bold text-[#1f1b18]">{sw.name}</span>
                  </div>
                ))}
              </div>
              {site.asoebi ? (
                <p className="text-xs font-semibold text-[#5c534c]">
                  Aso-Ebi Note: <span className="text-[#1f1b18]">{site.asoebi}</span>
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
            className="py-14 px-4 sm:px-6"
            style={{ background: "#f3e9df" }}
          >
            <div className="max-w-5xl mx-auto">
              <div className="text-center mb-8">
                <span
                  className="text-xs font-bold uppercase tracking-[0.24em]"
                  style={{ color: site.primaryColor }}
                >
                  Accommodations
                </span>
                <h2
                  className="text-3xl sm:text-4xl mt-1"
                  style={{ fontFamily: `'${site.headFont}', serif`, color: "#1f1b18" }}
                >
                  Travel &amp; Stays
                </h2>
              </div>
              <div className="grid sm:grid-cols-2 gap-5">
                {site.stayOptions.map((st, idx) => (
                  <div
                    key={idx}
                    className="bg-white p-6 border border-[#eadfd4] shadow-sm flex flex-col justify-between gap-4"
                    style={{ borderRadius: radiusPx }}
                  >
                    <div>
                      <div
                        className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider mb-1.5"
                        style={{ color: site.primaryColor }}
                      >
                        <Hotel size={14} /> Partner Stay
                      </div>
                      <h3
                        className="text-xl font-bold text-[#1f1b18]"
                        style={{ fontFamily: `'${site.headFont}', serif` }}
                      >
                        {st.name}
                      </h3>
                      <p className="text-sm text-[#5c534c] mt-1">{st.text}</p>
                    </div>
                    {st.link ? (
                      <a
                        href={st.link}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wider"
                        style={{ color: site.primaryColor }}
                      >
                        View Hotel &rarr;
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
          <section key="faq" id="faq-s" className="py-16 sm:py-20 px-4 sm:px-6 bg-white">
            <div
              className="max-w-5xl mx-auto p-7 sm:p-12 border border-[#eadfd4] shadow-sm"
              style={{
                background:
                  "linear-gradient(135deg, rgba(250,246,240,0.96), rgba(243,233,223,0.92))",
                borderRadius: radiusPx,
              }}
            >
              <div className="text-center mb-8">
                <span
                  className="text-xs font-bold uppercase tracking-[0.24em]"
                  style={{ color: site.primaryColor }}
                >
                  FAQ
                </span>
                <h2
                  className="text-3xl sm:text-4xl mt-1"
                  style={{ fontFamily: `'${site.headFont}', serif`, color: "#1f1b18" }}
                >
                  Popular Wedding Questions
                </h2>
              </div>

              <div className="grid sm:grid-cols-2 gap-3.5 text-left">
                {site.faqs.map((fq, idx) => (
                  <details
                    key={idx}
                    className="group bg-white px-5 py-4 rounded-xl border border-[#eadfd4] shadow-xs"
                  >
                    <summary className="list-none cursor-pointer flex items-center justify-between gap-3 font-semibold text-sm text-[#1f1b18]">
                      <span>{fq.q}</span>
                      <span
                        className="w-6 h-6 rounded-full flex items-center justify-center text-white shrink-0 transition-transform group-open:rotate-180"
                        style={{ background: site.primaryColor }}
                      >
                        <ChevronDown size={14} />
                      </span>
                    </summary>
                    <p className="text-xs sm:text-sm text-[#5c534c] mt-3 leading-relaxed border-t border-[#f3e9df] pt-2.5">
                      {fq.a}
                    </p>
                  </details>
                ))}
              </div>
            </div>
          </section>
        )

      case "gallery":
        return (
          <section
            key="gallery"
            id="gallery-s"
            className="py-16 sm:py-20 px-4 sm:px-6"
            style={{ background: "#f6f1e3" }}
          >
            <div className="max-w-6xl mx-auto text-center space-y-8">
              <div>
                <span
                  className="text-xs font-bold uppercase tracking-[0.24em]"
                  style={{ color: site.primaryColor }}
                >
                  Gallery
                </span>
                <h2
                  className="text-3xl sm:text-5xl mt-1"
                  style={{ fontFamily: `'${site.headFont}', serif`, color: "#1f1b18" }}
                >
                  Our Favorite Moments
                </h2>
              </div>

              {/* 3-column mosaic with tall span-2 center feature photo */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 auto-rows-[210px]">
                {mosaicPhotos.slice(0, 5).map((url, idx) => {
                  const isCenterFeature = idx === 1
                  return (
                    <div
                      key={`${url}_${idx}`}
                      className={`overflow-hidden bg-white p-2 shadow-md border border-[#eadfd4] ${
                        isCenterFeature ? "sm:row-span-2" : ""
                      }`}
                      style={{ borderRadius: radiusPx }}
                    >
                      <img
                        src={url}
                        alt={`${site.coupleNames} moment ${idx + 1}`}
                        className="w-full h-full object-cover transition-transform duration-500 hover:scale-105"
                        style={{ borderRadius: `calc(${radiusPx} - 6px)` }}
                      />
                    </div>
                  )
                })}
              </div>

              <div>
                <Link
                  href={`/g/${slug}`}
                  className="inline-flex items-center gap-2 px-7 py-3.5 rounded-full text-xs font-extrabold uppercase tracking-wider text-white shadow-md transition-transform hover:-translate-y-0.5"
                  style={{ background: site.primaryColor }}
                >
                  <Camera size={15} /> Open Live Digital Gallery &amp; Upload Photos
                </Link>
              </div>
            </div>
          </section>
        )

      case "gifts":
        return (
          <section key="gifts" id="gifts-s" className="py-16 sm:py-20 px-4 sm:px-6 bg-white">
            <div id="registry" className="max-w-5xl mx-auto space-y-10">
              <div className="text-center space-y-2">
                <span
                  className="text-xs font-bold uppercase tracking-[0.24em]"
                  style={{ color: site.primaryColor }}
                >
                  Registry &amp; Wishes
                </span>
                <h2
                  className="text-3xl sm:text-5xl"
                  style={{ fontFamily: `'${site.headFont}', serif`, color: "#1f1b18" }}
                >
                  Send a Gift to {site.coupleNames}
                </h2>
                <p className="text-sm text-[#5c534c] max-w-lg mx-auto">
                  Your presence is the greatest gift. If you wish to bless our new chapter, you can
                  contribute to a wishlist item or transfer directly below.
                </p>
              </div>

              {/* Gold & Rose-Brown two-card showcase matching Wedding Central */}
              <div className="grid md:grid-cols-2 gap-6 items-stretch">
                {/* Gold Direct Transfer Card */}
                <div
                  className="bg-[#faf6f0] border border-[#eadfd4] overflow-hidden shadow-sm flex flex-col justify-between"
                  style={{ borderRadius: radiusPx }}
                >
                  <div className="p-6 text-white" style={{ background: site.accentColor }}>
                    <div className="text-[11px] font-bold uppercase tracking-[0.2em] opacity-90 flex items-center gap-1.5">
                      <Wallet size={14} /> Direct Bank Transfer
                    </div>
                    <div
                      className="text-2xl sm:text-3xl font-bold mt-2 tracking-wide"
                      style={{ fontFamily: `'${site.headFont}', serif` }}
                    >
                      {eventData.giftAccount?.accountNumber || "0123456789"}
                    </div>
                  </div>
                  <div className="p-6 space-y-3 text-sm text-[#5c534c]">
                    <div className="flex items-center gap-2">
                      <Check size={14} style={{ color: site.primaryColor }} />
                      <span>Bank: {eventData.giftAccount?.bankName || "GTBank"}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <Check size={14} style={{ color: site.primaryColor }} />
                      <span>
                        Account: {eventData.giftAccount?.accountName || site.coupleNames}
                      </span>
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
                      className="mt-2 inline-flex items-center gap-2 px-5 py-2.5 rounded-full text-xs font-extrabold uppercase tracking-wider text-white cursor-pointer"
                      style={{ background: "#f7a04c" }}
                    >
                      <Copy size={13} /> Copy Account Number
                    </button>
                  </div>
                </div>

                {/* Rose-Brown Online Checkout Summary Card */}
                <div
                  className="bg-[#faf6f0] border border-[#eadfd4] overflow-hidden shadow-sm flex flex-col justify-between"
                  style={{ borderRadius: radiusPx }}
                >
                  <div className="p-6 text-white" style={{ background: site.primaryColor }}>
                    <div className="text-[11px] font-bold uppercase tracking-[0.2em] opacity-90 flex items-center gap-1.5">
                      <Gift size={14} /> Instant Online Gift
                    </div>
                    <div
                      className="text-2xl sm:text-3xl font-bold mt-2"
                      style={{ fontFamily: `'${site.headFont}', serif` }}
                    >
                      Cards, Transfer &amp; MoMo
                    </div>
                  </div>
                  <div className="p-6 space-y-3 text-sm text-[#5c534c]">
                    <div className="flex items-center gap-2">
                      <Check size={14} style={{ color: site.primaryColor }} />
                      <span>Pick any wishlist item below or enter a custom gift</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <Check size={14} style={{ color: site.primaryColor }} />
                      <span>Leave a personal note &amp; blessing for the couple</span>
                    </div>
                    <a
                      href="#gift-form"
                      className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full text-xs font-extrabold uppercase tracking-wider text-white"
                      style={{ background: site.primaryColor }}
                    >
                      <Heart size={13} /> Send a Gift Below
                    </a>
                  </div>
                </div>
              </div>

              {/* Registry Wishlist Grid */}
              {eventData.registry.length > 0 ? (
                <div className="grid sm:grid-cols-2 gap-5">
                  {eventData.registry.map((item) => {
                    const giftedTotal = contributions
                      .filter((c) => c.itemId === item.id)
                      .reduce((s, c) => s + (Number(c.amount) || 0), 0)
                    const pct =
                      item.price > 0 ? Math.min(100, Math.round((giftedTotal / item.price) * 100)) : 0
                    const isSelected = selectedItemId === item.id
                    return (
                      <div
                        key={item.id}
                        className="bg-[#faf6f0] p-4 sm:p-5 border transition-all flex gap-4 items-center"
                        style={{
                          borderRadius: radiusPx,
                          borderColor: isSelected ? site.primaryColor : "#eadfd4",
                        }}
                      >
                        {item.imageUrl ? (
                          <img
                            src={item.imageUrl}
                            alt={item.name}
                            className="w-24 h-24 rounded-xl object-cover shrink-0"
                          />
                        ) : null}
                        <div className="flex-1 min-w-0 space-y-1.5">
                          <div className="flex items-start justify-between gap-2">
                            <h4
                              className="text-base font-bold text-[#1f1b18] truncate"
                              style={{ fontFamily: `'${site.headFont}', serif` }}
                            >
                              {item.name}
                            </h4>
                            <span
                              className="text-xs font-extrabold shrink-0"
                              style={{ color: site.primaryColor }}
                            >
                              {sym}
                              {item.price.toLocaleString()}
                            </span>
                          </div>
                          {item.note ? (
                            <p className="text-xs text-[#5c534c] line-clamp-2">{item.note}</p>
                          ) : null}
                          <div className="h-1.5 w-full rounded-full bg-white overflow-hidden">
                            <div
                              className="h-full rounded-full transition-all"
                              style={{ width: `${pct}%`, background: site.accentColor }}
                            />
                          </div>
                          <div className="flex items-center justify-between pt-1">
                            <span className="text-[11px] text-[#7a6d62]">
                              {pct}% funded ({sym}
                              {giftedTotal.toLocaleString()})
                            </span>
                            <button
                              type="button"
                              onClick={() => {
                                setSelectedItemId(item.id)
                                setGiftAmount(String(Math.max(5000, item.price - giftedTotal)))
                              }}
                              className="text-xs font-extrabold cursor-pointer"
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

              {/* Gift Confirmation & Online Payment Form */}
              <div
                id="gift-form"
                className="bg-[#faf6f0] p-6 sm:p-8 border border-[#eadfd4] space-y-4"
                style={{ borderRadius: radiusPx }}
              >
                <div className="flex items-center justify-between flex-wrap gap-2">
                  <h3
                    className="text-xl font-bold text-[#1f1b18]"
                    style={{ fontFamily: `'${site.headFont}', serif` }}
                  >
                    Record or Pay Your Gift
                  </h3>
                  {selectedItemId ? (
                    <button
                      type="button"
                      onClick={() => setSelectedItemId("")}
                      className="text-xs font-bold underline cursor-pointer"
                      style={{ color: site.primaryColor }}
                    >
                      Clear selected item
                    </button>
                  ) : null}
                </div>

                {!selectedItemId ? (
                  <input
                    className="pf-input mb-0 bg-white"
                    placeholder="Gift title (e.g. Cash Gift, Honeymoon Toast)"
                    value={customGiftTitle}
                    onChange={(e) => setCustomGiftTitle(e.target.value)}
                  />
                ) : null}

                <div className="grid sm:grid-cols-3 gap-3">
                  <input
                    className="pf-input mb-0 bg-white"
                    placeholder="Your Full Name"
                    value={giverName}
                    onChange={(e) => setGiverName(e.target.value)}
                  />
                  <input
                    type="number"
                    className="pf-input mb-0 bg-white"
                    placeholder={`Amount (${sym})`}
                    value={giftAmount}
                    onChange={(e) => setGiftAmount(e.target.value)}
                  />
                  <select
                    className="pf-input mb-0 bg-white"
                    value={giftMethod}
                    onChange={(e) => setGiftMethod(e.target.value)}
                  >
                    <option value="Bank Transfer">Sent via Bank Transfer</option>
                    <option value="Mobile Money">Sent via Mobile Money</option>
                    <option value="Physical Gift">Physical Gift</option>
                  </select>
                </div>

                <textarea
                  className="pf-input mb-0 bg-white"
                  placeholder="Write a warm note or transfer reference..."
                  value={giftMessage}
                  onChange={(e) => setGiftMessage(e.target.value)}
                />

                <div className="flex flex-wrap gap-3">
                  <button
                    type="button"
                    onClick={() => {
                      const amountNum = Number(giftAmount) || 0
                      if (!giverName.trim() || amountNum <= 0) {
                        notify("Please enter your name and gift amount")
                        return
                      }
                      const matched = eventData.registry.find((r) => r.id === selectedItemId)
                      const entry: GiftContribution = {
                        id: `gift_${Date.now()}`,
                        itemId: matched?.id,
                        itemName: matched ? matched.name : customGiftTitle.trim() || "Cash Gift",
                        giverName: giverName.trim(),
                        amount: amountNum,
                        message: giftMessage.trim() || undefined,
                        method: giftMethod,
                        date: new Date().toISOString().slice(0, 10),
                      }
                      persistUpdate({ ...eventData, giftContributions: [entry, ...contributions] })
                      fetch(`/api/events/${encodeURIComponent(slug)}/gifts`, {
                        method: "POST",
                        headers: { "Content-Type": "application/json" },
                        body: JSON.stringify(entry),
                      }).catch(() => {})
                      setGiftAmount("")
                      setGiftMessage("")
                      setCustomGiftTitle("")
                      notify("Thank you! Your gift has been recorded.")
                    }}
                    className="px-6 py-3 rounded-full text-xs font-extrabold uppercase tracking-wider text-white cursor-pointer"
                    style={{ background: site.primaryColor }}
                  >
                    Confirm Gift
                  </button>
                  <button
                    type="button"
                    onClick={async () => {
                      const amountNum = Number(giftAmount) || 0
                      if (!giverName.trim() || amountNum <= 0) {
                        notify("Please enter your name and gift amount")
                        return
                      }
                      try {
                        const res = await fetch("/api/payments/checkout", {
                          method: "POST",
                          headers: { "Content-Type": "application/json" },
                          body: JSON.stringify({
                            type: "gift",
                            slug,
                            giverName: giverName.trim(),
                            amount: amountNum,
                            currency: country === "GH" ? "GHS" : "NGN",
                            origin: window.location.origin,
                          }),
                        })
                        const data = (await res.json()) as { authorizationUrl?: string }
                        if (data.authorizationUrl) {
                          window.location.href = data.authorizationUrl
                          return
                        }
                      } catch {
                        // Fallback
                      }
                      notify("Online payment is temporarily unavailable. Please use bank transfer or try again shortly.")
                    }}
                    className="px-6 py-3 rounded-full text-xs font-extrabold uppercase tracking-wider text-white cursor-pointer inline-flex items-center gap-1.5"
                    style={{ background: "#f7a04c" }}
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
            className="py-16 sm:py-24 px-4 sm:px-6 text-white"
            style={{ background: site.primaryColor }}
          >
            <div id="rsvp" className="max-w-4xl mx-auto text-center space-y-6">
              <div>
                <span className="text-xs font-bold uppercase tracking-[0.26em] text-white/80">
                  RSVP
                </span>
                <h2
                  className="text-3xl sm:text-5xl mt-1"
                  style={{ fontFamily: `'${site.headFont}', serif` }}
                >
                  Will You Celebrate With Us?
                </h2>
                {site.rsvpBy ? (
                  <p className="text-xs sm:text-sm text-white/85 mt-2">
                    Kindly respond by {site.rsvpBy}
                  </p>
                ) : null}
              </div>

              <div
                className="max-w-xl mx-auto bg-white text-[#1f1b18] p-6 sm:p-8 shadow-2xl text-left space-y-4"
                style={{ borderRadius: radiusPx }}
              >
                <div className="grid sm:grid-cols-2 gap-3">
                  <div>
                    <label className="pf-label">Your Full Name</label>
                    <input
                      className="pf-input mb-0"
                      placeholder="e.g. Chinedu Okafor"
                      value={rsvpName}
                      onChange={(e) => setRsvpName(e.target.value)}
                    />
                  </div>
                  <div>
                    <label className="pf-label">Attendance</label>
                    <select
                      className="pf-input mb-0"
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
                  <div className="grid sm:grid-cols-2 gap-3">
                    {site.askPlusOne ? (
                      <div>
                        <label className="pf-label">Party Size</label>
                        <select
                          className="pf-input mb-0"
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
                        <label className="pf-label">Aso-Ebi Interest</label>
                        <select
                          className="pf-input mb-0"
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
                    <label className="pf-label">Meal Choice</label>
                    <select
                      className="pf-input mb-0"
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
                  <label className="pf-label">Wishes for the couple</label>
                  <textarea
                    className="pf-input mb-0"
                    placeholder="Share a short blessing or song request..."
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
                  className="w-full py-3.5 rounded-full text-xs font-extrabold uppercase tracking-wider text-white cursor-pointer shadow-md"
                  style={{ background: "#f7a04c" }}
                >
                  Send RSVP
                </button>
              </div>

              {/* Staggered mini polaroid strip (Wedding Central rose-brown footer band) */}
              <div className="pt-8 grid grid-cols-3 sm:grid-cols-6 gap-3 max-w-4xl mx-auto">
                {mosaicPhotos.slice(0, 6).map((url, idx) => (
                  <div
                    key={`strip_${idx}`}
                    className={`bg-white p-1.5 shadow-lg transition-transform hover:scale-105 ${
                      idx % 2 === 1 ? "sm:translate-y-4" : ""
                    }`}
                  >
                    <img src={url} alt="" className="w-full aspect-square object-cover" />
                  </div>
                ))}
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
      className="min-h-screen flex flex-col"
      style={{ background: site.surfaceColor, color: site.inkColor, fontFamily: site.bodyFont }}
    >
      <link rel="stylesheet" href={fontHref} />

      {toast ? (
        <div className="pf-toast" role="status">
          <CheckCircle2 size={15} className="text-[#36A875]" />
          <span>{toast}</span>
        </div>
      ) : null}

      {/* Sticky Editorial Header */}
      <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-[#eadfd4]">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 h-20 flex items-center justify-between gap-4">
          <nav className="hidden md:flex items-center gap-6 text-xs font-semibold text-[#5c534c]">
            {navItems.map((n) => (
              <a key={n.key} href={n.href} className="hover:text-[#1f1b18] transition-colors">
                {n.label}
              </a>
            ))}
          </nav>

          <Link href={`/e/${slug}`} className="text-center mx-auto md:mx-0">
            <div
              className="text-2xl sm:text-[26px] leading-none text-[#1f1b18]"
              style={{ fontFamily: `'${site.headFont}', serif` }}
            >
              {site.coupleNames}
            </div>
            <div className="text-[10px] uppercase tracking-[0.34em] text-[#9b8d80] mt-1">
              {eventData.type} &middot;{" "}
              {formatPrettyDate(eventData.date).split(",")[1]?.trim() || "Celebration"}
            </div>
          </Link>

          <div className="flex items-center gap-2.5">
            <Link
              href={`/g/${slug}`}
              className="hidden sm:inline-flex items-center gap-1.5 text-xs font-semibold text-[#5c534c] hover:text-[#1f1b18] px-3 py-2"
            >
              <Camera size={14} /> Gallery
            </Link>
            <a
              href="#rsvp-s"
              className="px-4 py-2 rounded-md text-[11px] font-bold uppercase tracking-wider border transition-colors"
              style={{
                borderColor: site.accentColor,
                color: site.primaryColor,
              }}
            >
              RSVP
            </a>
          </div>
        </div>
      </header>

      {/* Hero: Warm Cream Editorial | Split 50/50 | Full Cover */}
      {site.heroLayout === "editorial" ? (
        <section
          className="relative overflow-hidden py-14 sm:py-20 px-4 sm:px-6 border-b border-[#eadfd4]"
          style={{ background: site.surfaceColor }}
        >
          {/* Warm radial gold glow blob */}
          <div
            className="pointer-events-none absolute -top-24 -left-16 w-[440px] h-[440px] rounded-full blur-3xl opacity-45"
            style={{ background: "radial-gradient(circle, #f7a04c 0%, transparent 70%)" }}
          />
          <div className="max-w-6xl mx-auto grid md:grid-cols-2 gap-10 lg:gap-12 items-center relative z-10">
            {/* Left Copy + Countdown + Two Tilted Mini Polaroids */}
            <div className="space-y-5">
              <div
                className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-[0.2em]"
                style={{ color: site.primaryColor }}
              >
                <MapPin size={14} /> {site.venueAddress}
              </div>

              <h1
                className="text-4xl sm:text-6xl leading-[1.08] text-[#1f1b18]"
                style={{ fontFamily: `'${site.headFont}', serif` }}
              >
                {site.coupleNames}
              </h1>

              <p className="text-base sm:text-lg text-[#5c534c] max-w-md leading-relaxed">
                {guestParam ? `Welcome, ${guestParam}. ${site.headline}` : site.headline}
              </p>

              <div className="flex flex-wrap items-center gap-3 pt-1">
                <a
                  href="#rsvp-s"
                  className="px-7 py-3.5 rounded-md text-xs font-extrabold uppercase tracking-wider text-white shadow-md transition-transform hover:-translate-y-0.5"
                  style={{ background: "#f7a04c" }}
                >
                  RSVP Now
                </a>
                <Link
                  href={`/g/${slug}`}
                  className="px-6 py-3.5 rounded-md text-xs font-bold uppercase tracking-wider bg-white border border-[#eadfd4] text-[#1f1b18] hover:bg-[#faf6f0] inline-flex items-center gap-2"
                >
                  <Camera size={14} /> Digital Gallery
                </Link>
              </div>

              <div className="pt-2">
                <EventCountdown dateStr={eventData.date} accentColor={site.primaryColor} compact />
              </div>

              {/* Two tilted mini polaroid frames */}
              <div className="flex items-end gap-5 pt-3">
                <div className="bg-white p-2 pb-5 shadow-lg border border-[#eadfd4] -rotate-3 w-36 sm:w-44">
                  <img
                    src={mosaicPhotos[0] || storyPhoto}
                    alt=""
                    className="w-full h-24 sm:h-28 object-cover"
                  />
                </div>
                <div className="bg-white p-2 pb-4 shadow-lg border border-[#eadfd4] rotate-3 w-28 sm:w-32">
                  <img
                    src={mosaicPhotos[2] || storyPhoto}
                    alt=""
                    className="w-full h-20 sm:h-24 object-cover"
                  />
                </div>
              </div>
            </div>

            {/* Right Large Tilted Hero Frame with Intersecting Gold/Rose Hairlines */}
            <div className="relative">
              <div className="hidden sm:block absolute -top-5 -left-6 z-20">
                <SparkleAccent color="#43b5c4" size={22} />
              </div>
              <div
                className="hidden sm:block absolute -inset-3 border pointer-events-none -rotate-1"
                style={{ borderColor: site.accentColor }}
              />
              <div
                className="hidden sm:block absolute -inset-2 border pointer-events-none rotate-2"
                style={{ borderColor: site.primaryColor, opacity: 0.45 }}
              />
              <div className="relative z-10 bg-white p-3 sm:p-4 shadow-2xl border border-[#eadfd4] rotate-[1.5deg]">
                <img
                  src={heroPhoto}
                  alt={site.coupleNames}
                  className="w-full h-[360px] sm:h-[460px] object-cover"
                />
                <div className="pt-3 flex items-center justify-between text-xs text-[#7a6d62]">
                  <span className="font-semibold" style={{ color: site.primaryColor }}>
                    {site.hashtag}
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <Sparkles size={12} style={{ color: site.accentColor }} />{" "}
                    {formatPrettyDate(eventData.date)}
                  </span>
                </div>
              </div>
            </div>
          </div>
        </section>
      ) : site.heroLayout === "split" ? (
        <section
          className="grid md:grid-cols-2 min-h-[78vh] items-stretch"
          style={{ background: site.primaryColor, color: "#ffffff" }}
        >
          <div className="flex flex-col justify-center items-center text-center p-10 sm:p-14">
            <p className="text-xs uppercase tracking-[0.28em] opacity-85">{site.headline}</p>
            <h1
              className="text-5xl sm:text-7xl my-4 leading-tight"
              style={{ fontFamily: `'${site.scriptFont}', cursive` }}
            >
              {site.coupleNames}
            </h1>
            <div className="flex flex-wrap justify-center gap-4 text-xs sm:text-sm opacity-90">
              <span>{formatPrettyDate(eventData.date)}</span>
              <span>{site.hashtag}</span>
            </div>
            <div className="mt-5">
              <EventCountdown dateStr={eventData.date} accentColor="#ffffff" compact />
            </div>
            <div className="flex flex-wrap justify-center gap-2.5 mt-6">
              <a
                href="#rsvp-s"
                className="px-6 py-3 rounded-full text-xs font-extrabold uppercase tracking-wider"
                style={{ background: "#f7a04c", color: "#ffffff" }}
              >
                RSVP
              </a>
              <Link
                href={`/g/${slug}`}
                className="px-6 py-3 rounded-full text-xs font-extrabold border border-white/40 text-white"
              >
                Digital Gallery
              </Link>
            </div>
          </div>
          <div className="min-h-[320px] relative overflow-hidden">
            <img src={heroPhoto} alt={site.coupleNames} className="w-full h-full object-cover" />
          </div>
        </section>
      ) : (
        <section className="relative min-h-[78vh] flex items-center justify-center text-center text-white px-6 py-20 overflow-hidden">
          <img
            src={heroPhoto}
            alt={site.coupleNames}
            className="absolute inset-0 w-full h-full object-cover"
          />
          <div
            className="absolute inset-0"
            style={{
              background: "linear-gradient(180deg, rgba(31,27,24,0.45), rgba(63,44,44,0.72))",
            }}
          />
          <div className="relative z-10 max-w-2xl space-y-4">
            <p className="text-xs uppercase tracking-[0.3em] opacity-90">{site.headline}</p>
            <h1
              className="text-5xl sm:text-7xl leading-tight"
              style={{ fontFamily: `'${site.scriptFont}', cursive` }}
            >
              {site.coupleNames}
            </h1>
            <p className="text-sm opacity-90">
              {formatPrettyDate(eventData.date)} &middot; {site.venueAddress}
            </p>
            <div className="pt-2">
              <EventCountdown dateStr={eventData.date} accentColor="#ffffff" compact />
            </div>
            <div className="flex flex-wrap justify-center gap-3 pt-4">
              <a
                href="#rsvp-s"
                className="px-7 py-3.5 rounded-full text-xs font-extrabold uppercase tracking-wider text-white"
                style={{ background: "#f7a04c" }}
              >
                RSVP Now
              </a>
              <Link
                href={`/g/${slug}`}
                className="px-6 py-3.5 rounded-full text-xs font-bold uppercase tracking-wider bg-white/15 backdrop-blur-sm border border-white/40"
              >
                Digital Gallery
              </Link>
            </div>
          </div>
        </section>
      )}

      {/* Main Dynamic Sections */}
      <main className="flex-1">{enabledSections.map((sec) => renderSection(sec))}</main>

      {/* Espresso Footer (#3f2c2c) */}
      <footer className="py-10 px-4 sm:px-6 text-[#f6f1e3]" style={{ background: "#3f2c2c" }}>
        <div className="max-w-6xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-6 text-xs">
          <div className="flex flex-wrap items-center justify-center gap-5 text-white/75">
            {navItems.map((n) => (
              <a key={n.key} href={n.href} className="hover:text-white transition-colors">
                {n.label}
              </a>
            ))}
          </div>

          <div
            className="text-xl text-white"
            style={{ fontFamily: `'${site.headFont}', serif` }}
          >
            {site.coupleNames}
          </div>

          <div className="text-white/70">
            Crafted with{" "}
            <Link href="/" className="underline hover:text-white font-semibold">
              Planfori
            </Link>
          </div>
        </div>
      </footer>
    </div>
  )
}
