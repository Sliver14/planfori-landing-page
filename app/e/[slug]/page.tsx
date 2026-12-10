"use client"

import React, { useEffect, useState } from "react"
import { useParams } from "next/navigation"
import Link from "next/link"
import {
  Calendar,
  Camera,
  CheckCircle2,
  Copy,
  Gift,
  Heart,
  MapPin,
  Sparkles,
  Upload,
  Wallet,
} from "lucide-react"
import { uploadImageWithR2Fallback } from "@/lib/storage/client-upload"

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

interface EventWebsiteData {
  id: number
  name: string
  cat: string
  date: string
  loc: string
  gl: { n: string; g: string; r: "Pending" | "Yes" | "No"; invited?: boolean }[]
  registry: RegistryItem[]
  giftAccount?: GiftAccountDetails
  giftContributions?: GiftContribution[]
  galleryPhotos?: GalleryPhoto[]
  website: {
    subdomain: string
    coupleNames: string
    headline: string
    welcomeMessage: string
    dressCode: string
    venueAddress: string
    heroImageUrl: string
    storyTitle: string
    storyText: string
    storyImageUrl: string
    galleryUrls: string[]
    primaryColor: string
    accentColor: string
    surfaceColor: string
    schedule: [string, string][]
    showStory: boolean
    showGallery: boolean
    showRsvp: boolean
    showRegistry: boolean
  }
}

const STORAGE_KEY = "planfori-web-app-v3"

const FALLBACK_EVENT: EventWebsiteData = {
  id: 1,
  name: "Tola & Femi’s Wedding",
  cat: "Wedding",
  date: "2026-10-18",
  loc: "Victoria Island, Lagos",
  gl: [],
  registry: [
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
  ],
  giftAccount: {
    bankName: "GTBank",
    accountNumber: "0123456789",
    accountName: "Tola & Femi Wedding Fund",
    paymentNote: "Include your full name in transfer narration",
  },
  giftContributions: [
    {
      id: "gift_1",
      itemId: "reg_1",
      itemName: "Breville Espresso Machine",
      giverName: "Ada Okafor",
      amount: 450000,
      message: "Wishing you endless happy mornings together!",
      method: "Bank Transfer",
      date: "2026-08-10",
    },
  ],
  galleryPhotos: [
    {
      id: "gal_1",
      url: "/celebration-editorial.png",
      uploadedBy: "Tola & Femi",
      caption: "Pre-wedding highlight",
      date: "2026-08-10",
    },
  ],
  website: {
    subdomain: "tola-and-femi",
    coupleNames: "Tola & Femi",
    headline: "Join Us as We Say I Do",
    welcomeMessage: "We are thrilled to celebrate our special day with our closest family and friends.",
    dressCode: "Formal / Traditional Glam",
    venueAddress: "The Civic Marquee, Victoria Island, Lagos",
    heroImageUrl: "/celebration-editorial.png",
    storyTitle: "Our Love Story",
    storyText:
      "From our very first conversation in Lagos to this unforgettable milestone, we cannot wait to celebrate surrounded by the people we love most.",
    storyImageUrl: "/partyhub-matching.png",
    galleryUrls: ["/celebration-editorial.png", "/partyhub-discovery.png", "/partyhub-profile.png"],
    primaryColor: "#161616",
    accentColor: "#ffadd9",
    surfaceColor: "#fdf4e8",
    schedule: [
      ["11:00 AM", "Ceremony & Vows"],
      ["2:00 PM", "Reception & Dinner"],
      ["6:00 PM", "After-Party & Toast"],
    ],
    showStory: true,
    showGallery: true,
    showRsvp: true,
    showRegistry: true,
  },
}

export default function PublicEventWebsitePage() {
  const params = useParams<{ slug: string }>()
  const slug = (params?.slug || "").toLowerCase()

  const [eventData, setEventData] = useState<EventWebsiteData>(FALLBACK_EVENT)
  const [country, setCountry] = useState<"NG" | "GH">("NG")
  const [rsvpName, setRsvpName] = useState("")
  const [rsvpStatus, setRsvpStatus] = useState<"Yes" | "No">("Yes")

  // Guest gifting state
  const [selectedItemId, setSelectedItemId] = useState<string>("custom")
  const [customGiftTitle, setCustomGiftTitle] = useState("")
  const [giverName, setGiverName] = useState("")
  const [giftAmount, setGiftAmount] = useState("")
  const [giftMethod, setGiftMethod] = useState("Bank Transfer")
  const [giftMessage, setGiftMessage] = useState("")

  // Digital gallery upload state
  const [uploaderName, setUploaderName] = useState("")
  const [photoCaption, setPhotoCaption] = useState("")

  const [toast, setToast] = useState<string | null>(null)

  useEffect(() => {
    let active = true
    ;(async () => {
      try {
        const res = await fetch(`/api/events/${encodeURIComponent(slug)}`)
        if (res.ok) {
          const data = (await res.json()) as { event?: EventWebsiteData }
          if (active && data.event) {
            setEventData(data.event)
            return
          }
        }
      } catch {
        // Fallback to localStorage
      }
      try {
        const raw = localStorage.getItem(STORAGE_KEY)
        if (!raw) return
        const parsed = JSON.parse(raw)
        if (parsed.country === "GH") setCountry("GH")
        const match = (parsed.events || []).find((ev: EventWebsiteData) => {
          const sub = (ev.website?.subdomain || "").toLowerCase()
          const nameSlug = ev.name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "")
          return sub === slug || nameSlug === slug
        })
        if (active && match) setEventData(match)
      } catch {
        // Fallback to showcase event
      }
    })()
    return () => {
      active = false
    }
  }, [slug])

  const persistUpdate = (updated: EventWebsiteData) => {
    setEventData(updated)
    try {
      const raw = localStorage.getItem(STORAGE_KEY)
      if (!raw) return
      const parsed = JSON.parse(raw)
      parsed.events = (parsed.events || []).map((ev: EventWebsiteData) =>
        ev.id === updated.id ? updated : ev
      )
      localStorage.setItem(STORAGE_KEY, JSON.stringify(parsed))
    } catch {
      // Ignore storage errors
    }
  }

  const notify = (msg: string) => {
    setToast(msg)
    setTimeout(() => setToast(null), 2800)
  }

  const handleGalleryUpload = async (file: File | undefined) => {
    if (!file) return
    try {
      const uploaded = await uploadImageWithR2Fallback(file, `galleries/${slug || "event"}`)
      const who = uploaderName.trim() || "Event Guest"
      const cap = photoCaption.trim() || undefined
      const newPhoto: GalleryPhoto = {
        id: `gal_${Date.now()}`,
        url: uploaded.url,
        uploadedBy: who,
        caption: cap,
        date: new Date().toISOString().slice(0, 10),
      }
      persistUpdate({
        ...eventData,
        galleryPhotos: [newPhoto, ...(eventData.galleryPhotos ?? [])],
      })
      fetch(`/api/events/${encodeURIComponent(slug)}/gallery`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          url: uploaded.url,
          storageKey: uploaded.storageKey,
          uploadedBy: who,
          caption: cap,
        }),
      }).catch(() => {})
      setPhotoCaption("")
      notify("Photo added to the digital gallery!")
    } catch {
      notify("Could not upload photo")
    }
  }

  const sym = country === "GH" ? "GH₵" : "₦"
  const site = eventData.website
  const contributions = eventData.giftContributions ?? []
  const galleryPhotos = eventData.galleryPhotos ?? []

  return (
    <div className="min-h-screen flex flex-col" style={{ background: site.surfaceColor, color: "#161616" }}>
      {toast ? (
        <div className="pf-toast" role="status">
          <CheckCircle2 size={15} className="text-[#36A875]" />
          <span>{toast}</span>
        </div>
      ) : null}

      {/* Hero */}
      <header
        className="relative py-20 px-6 text-center overflow-hidden border-b-4"
        style={{ background: site.primaryColor, borderColor: site.accentColor, color: "#ffffff" }}
      >
        {site.heroImageUrl ? (
          <img
            src={site.heroImageUrl}
            alt={site.coupleNames}
            className="absolute inset-0 w-full h-full object-cover opacity-30"
          />
        ) : null}
        <div className="relative z-10 max-w-3xl mx-auto">
          <span
            className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full text-xs font-extrabold uppercase tracking-wider mb-5"
            style={{ background: site.accentColor, color: "#161616" }}
          >
            <Heart size={13} /> {eventData.cat}
          </span>
          <h1 className="pf-disp-title text-5xl sm:text-7xl text-white">{site.coupleNames}</h1>
          <p className="pf-script-accent text-3xl sm:text-5xl mt-2" style={{ color: site.accentColor }}>
            {site.headline}
          </p>
          <p className="text-sm sm:text-base opacity-90 max-w-xl mx-auto mt-4 leading-relaxed">
            {site.welcomeMessage}
          </p>
          <div className="flex flex-wrap justify-center gap-3 mt-7 text-xs sm:text-sm font-bold">
            <span className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-black/40 backdrop-blur-sm">
              <Calendar size={14} /> {eventData.date}
            </span>
            <span className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-black/40 backdrop-blur-sm">
              <MapPin size={14} /> {site.venueAddress}
            </span>
            <span className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-black/40 backdrop-blur-sm">
              <Sparkles size={14} /> Dress Code: {site.dressCode}
            </span>
          </div>
          <div className="flex flex-wrap justify-center gap-2.5 mt-6">
            <a href="#rsvp" className="px-4 py-2 rounded-full bg-white text-[#161616] text-xs font-extrabold">
              RSVP
            </a>
            <a
              href="#registry"
              className="px-4 py-2 rounded-full text-xs font-extrabold"
              style={{ background: site.accentColor, color: "#161616" }}
            >
              Send a Gift
            </a>
            <a href="#gallery" className="px-4 py-2 rounded-full bg-black/45 text-white border border-white/30 text-xs font-extrabold">
              Digital Gallery
            </a>
          </div>
        </div>
      </header>

      <main className="flex-1 w-full max-w-4xl mx-auto px-5 py-12 space-y-10">
        {/* Story */}
        {site.showStory ? (
          <section className="p-6 sm:p-8 rounded-3xl bg-white border-2 border-[#161616] grid sm:grid-cols-3 gap-6 items-center shadow-[6px_6px_0_#161616]">
            {site.storyImageUrl ? (
              <img
                src={site.storyImageUrl}
                alt={site.storyTitle}
                className="w-full h-48 rounded-2xl object-cover border border-[#161616]"
              />
            ) : null}
            <div className={site.storyImageUrl ? "sm:col-span-2" : "sm:col-span-3"}>
              <h2 className="pf-disp-title text-2xl sm:text-3xl text-[#161616]">{site.storyTitle}</h2>
              <p className="text-sm sm:text-base text-[#475467] mt-2 leading-relaxed">{site.storyText}</p>
            </div>
          </section>
        ) : null}

        {/* Schedule */}
        <section>
          <h2 className="pf-disp-title text-2xl sm:text-3xl text-[#161616] mb-4">Order of the Day</h2>
          <div className="grid sm:grid-cols-3 gap-4">
            {site.schedule.map(([time, title]) => (
              <div key={title} className="p-5 rounded-2xl bg-white border-2 border-[#161616]">
                <div className="text-xs font-extrabold uppercase tracking-wider" style={{ color: "#b8357c" }}>
                  {time}
                </div>
                <div className="text-base font-bold text-[#161616] mt-1">{title}</div>
              </div>
            ))}
          </div>
        </section>

        {/* Digital Occasion Gallery */}
        {site.showGallery ? (
          <section id="gallery" className="p-6 sm:p-8 rounded-3xl bg-white border-2 border-[#161616] shadow-[6px_6px_0_#161616] space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="pf-disp-title text-2xl sm:text-3xl text-[#161616] flex items-center gap-2">
                  <Camera size={24} className="text-[#e0559f]" /> Digital Occasion Gallery
                </h2>
                <p className="text-xs sm:text-sm text-[#475467] mt-1">
                  Snap &amp; upload your photos from the occasion to share live with {site.coupleNames} and all guests.
                </p>
              </div>
              <span className="pf-chip pf-chip-pink">
                {site.galleryUrls.length + galleryPhotos.length} photos
              </span>
            </div>

            {/* Guest Upload Bar */}
            <div className="p-4 rounded-2xl border border-[#161616] grid sm:grid-cols-3 gap-2.5 items-center" style={{ background: site.surfaceColor }}>
              <input
                className="pf-input mb-0"
                placeholder="Your name..."
                value={uploaderName}
                onChange={(e) => setUploaderName(e.target.value)}
              />
              <input
                className="pf-input mb-0"
                placeholder="Short caption (optional)..."
                value={photoCaption}
                onChange={(e) => setPhotoCaption(e.target.value)}
              />
              <label className="pf-btn pf-btn-primary cursor-pointer inline-flex items-center justify-center gap-2 text-center">
                <Upload size={15} /> Upload Photo
                <input
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={(e) => handleGalleryUpload(e.target.files?.[0])}
                />
              </label>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
              {galleryPhotos.map((photo) => (
                <div key={photo.id} className="relative rounded-2xl overflow-hidden border-2 border-[#161616] bg-[#fdf4e8]">
                  <img
                    src={photo.url}
                    alt={photo.caption || `Photo by ${photo.uploadedBy}`}
                    className="w-full h-44 object-cover"
                  />
                  <div className="p-2.5 bg-white border-t border-[#161616]/15">
                    <div className="text-xs font-bold text-[#161616] truncate">{photo.uploadedBy}</div>
                    {photo.caption ? (
                      <div className="text-[11px] text-[#475467] truncate">{photo.caption}</div>
                    ) : null}
                  </div>
                </div>
              ))}
              {site.galleryUrls.map((url, idx) => (
                <img
                  key={`curated_${idx}`}
                  src={url}
                  alt={`Gallery ${idx + 1}`}
                  className="w-full h-44 rounded-2xl object-cover border-2 border-[#161616]"
                />
              ))}
            </div>
          </section>
        ) : null}

        {/* RSVP */}
        {site.showRsvp ? (
          <section id="rsvp" className="p-6 sm:p-8 rounded-3xl bg-white border-2 border-[#161616] shadow-[6px_6px_0_#161616]">
            <h2 className="pf-disp-title text-2xl sm:text-3xl text-[#161616] mb-1">RSVP</h2>
            <p className="text-xs sm:text-sm text-[#475467] mb-4">Let us know if you can celebrate with us.</p>
            <div className="flex flex-col sm:flex-row gap-3">
              <input
                className="pf-input mb-0 flex-1"
                placeholder="Your full name..."
                value={rsvpName}
                onChange={(e) => setRsvpName(e.target.value)}
              />
              <select
                className="pf-input mb-0 sm:w-44"
                value={rsvpStatus}
                onChange={(e) => setRsvpStatus(e.target.value as "Yes" | "No")}
              >
                <option value="Yes">Joyfully Attending</option>
                <option value="No">Regretfully Decline</option>
              </select>
              <button
                type="button"
                className="pf-btn pf-btn-primary shrink-0"
                onClick={() => {
                  if (!rsvpName.trim()) return
                  const guestNameClean = rsvpName.trim()
                  persistUpdate({
                    ...eventData,
                    gl: [
                      ...eventData.gl,
                      { n: guestNameClean, g: "Website RSVP", r: rsvpStatus, invited: true },
                    ],
                  })
                  fetch(`/api/events/${encodeURIComponent(slug)}/rsvp`, {
                    method: "POST",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify({ name: guestNameClean, status: rsvpStatus }),
                  }).catch(() => {})
                  setRsvpName("")
                  notify("Thank you! Your RSVP has been recorded.")
                }}
              >
                Confirm RSVP
              </button>
            </div>
          </section>
        ) : null}

        {/* Gift the Host / Couple */}
        {site.showRegistry ? (
          <section id="registry" className="p-6 sm:p-8 rounded-3xl bg-white border-2 border-[#161616] shadow-[6px_6px_0_#161616] space-y-6">
            <div>
              <h2 className="pf-disp-title text-2xl sm:text-3xl text-[#161616] flex items-center gap-2">
                <Gift size={24} className="text-[#e0559f]" /> Gift {site.coupleNames}
              </h2>
              <p className="text-xs sm:text-sm text-[#475467] mt-1">
                Contribute toward a registry item below or send a custom cash/gift contribution directly to the host account.
              </p>
            </div>

            {/* Host Account Details Card */}
            {eventData.giftAccount?.accountNumber ? (
              <div className="p-4 sm:p-5 rounded-2xl border-2 border-[#161616] flex flex-wrap items-center justify-between gap-3" style={{ background: site.surfaceColor }}>
                <div className="space-y-0.5">
                  <div className="text-xs font-extrabold uppercase tracking-wider text-[#b8357c] flex items-center gap-1.5">
                    <Wallet size={14} /> Direct Gift Transfer Details
                  </div>
                  <div className="text-base font-extrabold text-[#161616]">
                    {eventData.giftAccount.bankName} · {eventData.giftAccount.accountNumber}
                  </div>
                  <div className="text-xs font-bold text-[#161616]">
                    {eventData.giftAccount.accountName}
                  </div>
                  {eventData.giftAccount.paymentNote ? (
                    <div className="text-[11px] text-[#475467]">{eventData.giftAccount.paymentNote}</div>
                  ) : null}
                </div>
                <button
                  type="button"
                  onClick={() => {
                    if (navigator.clipboard && eventData.giftAccount?.accountNumber) {
                      navigator.clipboard.writeText(eventData.giftAccount.accountNumber).catch(() => {})
                    }
                    notify("Account number copied!")
                  }}
                  className="pf-action-dark inline-flex items-center gap-1.5 shrink-0"
                >
                  <Copy size={13} /> Copy Account
                </button>
              </div>
            ) : null}

            {/* Registry Wishlist Items */}
            {eventData.registry.length > 0 ? (
              <div className="grid sm:grid-cols-2 gap-4">
                {eventData.registry.map((item) => {
                  const giftedTotal = contributions
                    .filter((c) => c.itemId === item.id)
                    .reduce((s, c) => s + (Number(c.amount) || 0), 0)
                  const pct = item.price > 0 ? Math.min(100, Math.round((giftedTotal / item.price) * 100)) : 0
                  const isSelected = selectedItemId === item.id
                  return (
                    <div
                      key={item.id}
                      className={`p-4 rounded-2xl border-2 space-y-3 ${
                        isSelected ? "border-[#e0559f]" : "border-[#161616]"
                      }`}
                      style={{ background: site.surfaceColor }}
                    >
                      <div className="flex items-center justify-between gap-3">
                        <div className="flex items-center gap-3 min-w-0">
                          <img
                            src={item.imageUrl || "/partyhub-discovery.png"}
                            alt={item.name}
                            className="w-16 h-16 rounded-xl object-cover border border-[#161616] shrink-0 bg-white"
                          />
                          <div className="min-w-0">
                            <div className="font-bold text-sm text-[#161616] truncate">{item.name}</div>
                            <div className="text-xs text-[#475467] tabular-nums">
                              Goal: {item.price > 0 ? `${sym}${item.price.toLocaleString()}` : "Any amount"} · {item.note}
                            </div>
                            <div className="text-[11px] font-bold text-[#b8357c] tabular-nums mt-0.5">
                              {sym}{giftedTotal.toLocaleString()} gifted
                            </div>
                          </div>
                        </div>
                        <button
                          type="button"
                          onClick={() => {
                            setSelectedItemId(item.id)
                            if (item.price > 0 && !giftAmount) {
                              const remaining = Math.max(0, item.price - giftedTotal)
                              setGiftAmount(String(remaining > 0 ? remaining : item.price))
                            }
                          }}
                          className={isSelected ? "pf-chip pf-chip-pink shrink-0" : "pf-action-dark shrink-0"}
                        >
                          {isSelected ? "Selected" : "Contribute"}
                        </button>
                      </div>
                      {item.price > 0 ? (
                        <div className="w-full h-2 rounded-full bg-white border border-[#161616]/20 overflow-hidden">
                          <div className="h-full bg-[#e0559f]" style={{ width: `${pct}%` }} />
                        </div>
                      ) : null}
                    </div>
                  )
                })}
              </div>
            ) : null}

            {/* Send / Log Gift Contribution Form */}
            <div className="p-5 rounded-2xl bg-[#fdf4e8] border-2 border-[#161616] space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <div className="text-sm font-extrabold text-[#161616]">
                    Send Your Gift or Cash Contribution
                  </div>
                  <div className="text-xs text-[#475467]">
                    1. Pick a gift or amount · 2. Transfer to the account above · 3. Confirm below
                  </div>
                </div>
              </div>

              {/* Quick Preset Amount Chips */}
              <div>
                <label className="pf-label">Quick Select Amount</label>
                <div className="flex flex-wrap gap-2">
                  {(country === "GH" ? [200, 500, 1000, 2500] : [10000, 25000, 50000, 100000]).map((preset) => (
                    <button
                      key={preset}
                      type="button"
                      onClick={() => setGiftAmount(String(preset))}
                      className={`px-3.5 py-1.5 rounded-full text-xs font-extrabold border border-[#161616] cursor-pointer transition-all ${
                        giftAmount === String(preset)
                          ? "bg-[#161616] text-[#ffadd9]"
                          : "bg-white text-[#161616] hover:bg-[#ffadd9]/40"
                      }`}
                    >
                      {sym}{preset.toLocaleString()}
                    </button>
                  ))}
                </div>
              </div>

              <div className="grid sm:grid-cols-2 gap-3">
                <div>
                  <label className="pf-label">Gift Selection</label>
                  <select
                    className="pf-input mb-0"
                    value={selectedItemId}
                    onChange={(e) => setSelectedItemId(e.target.value)}
                  >
                    <option value="custom">Custom Gift / Cash Contribution</option>
                    {eventData.registry.map((item) => (
                      <option key={item.id} value={item.id}>
                        Contribute toward: {item.name}
                      </option>
                    ))}
                  </select>
                </div>
                {selectedItemId === "custom" ? (
                  <div>
                    <label className="pf-label">Gift Description</label>
                    <input
                      className="pf-input mb-0"
                      placeholder="e.g. Cash Gift, Dinner Set"
                      value={customGiftTitle}
                      onChange={(e) => setCustomGiftTitle(e.target.value)}
                    />
                  </div>
                ) : (
                  <div>
                    <label className="pf-label">Payment Method</label>
                    <select
                      className="pf-input mb-0"
                      value={giftMethod}
                      onChange={(e) => setGiftMethod(e.target.value)}
                    >
                      <option value="Bank Transfer">Sent via Bank Transfer</option>
                      <option value="Mobile Money">Sent via Mobile Money</option>
                      <option value="Physical Gift">Bringing / Delivering Gift</option>
                    </select>
                  </div>
                )}
                <div>
                  <label className="pf-label">Your Full Name</label>
                  <input
                    className="pf-input mb-0"
                    placeholder="Enter your full name..."
                    value={giverName}
                    onChange={(e) => setGiverName(e.target.value)}
                  />
                </div>
                <div>
                  <label className="pf-label">Gift Amount ({sym})</label>
                  <input
                    type="number"
                    className="pf-input mb-0"
                    placeholder={`Amount in ${sym}`}
                    value={giftAmount}
                    onChange={(e) => setGiftAmount(e.target.value)}
                  />
                </div>
              </div>

              {selectedItemId === "custom" ? (
                <div>
                  <label className="pf-label">Payment Method</label>
                  <select
                    className="pf-input mb-0"
                    value={giftMethod}
                    onChange={(e) => setGiftMethod(e.target.value)}
                  >
                    <option value="Bank Transfer">Sent via Bank Transfer</option>
                    <option value="Mobile Money">Sent via Mobile Money</option>
                    <option value="Physical Gift">Bringing / Delivering Gift</option>
                  </select>
                </div>
              ) : null}

              <div>
                <label className="pf-label">Warm Wish or Transfer Reference</label>
                <textarea
                  className="pf-input mb-0"
                  placeholder="Write a congratulatory message or transfer reference..."
                  value={giftMessage}
                  onChange={(e) => setGiftMessage(e.target.value)}
                />
              </div>

              <button
                type="button"
                className="pf-btn pf-btn-primary pf-cta-float"
                onClick={() => {
                  const amountNum = Number(giftAmount) || 0
                  if (!giverName.trim() || amountNum <= 0) {
                    notify("Please enter your name and gift amount")
                    return
                  }
                  const matched = eventData.registry.find((r) => r.id === selectedItemId)
                  const newContribution: GiftContribution = {
                    id: `gift_${Date.now()}`,
                    itemId: matched?.id,
                    itemName: matched ? matched.name : customGiftTitle.trim() || "Cash Gift",
                    giverName: giverName.trim(),
                    amount: amountNum,
                    message: giftMessage.trim() || undefined,
                    method: giftMethod,
                    date: new Date().toISOString().slice(0, 10),
                  }
                  persistUpdate({
                    ...eventData,
                    giftContributions: [newContribution, ...contributions],
                  })
                  fetch(`/api/events/${encodeURIComponent(slug)}/gifts`, {
                    method: "POST",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify({
                      itemId: newContribution.itemId,
                      itemName: newContribution.itemName,
                      giverName: newContribution.giverName,
                      amount: newContribution.amount,
                      message: newContribution.message,
                      method: newContribution.method,
                    }),
                  }).catch(() => {})
                  setGiverName("")
                  setGiftAmount("")
                  setGiftMessage("")
                  setCustomGiftTitle("")
                  notify("Thank you! Your gift has been recorded for the host.")
                }}
              >
                Send Gift &amp; Notify Host
              </button>
            </div>

            {/* Recent Gifts & Wishes Feed */}
            {contributions.length > 0 ? (
              <div className="space-y-2.5 pt-2">
                <div className="text-xs font-extrabold uppercase tracking-wider text-[#161616]">
                  Recent Gifts &amp; Warm Wishes ({contributions.length})
                </div>
                <div className="grid sm:grid-cols-2 gap-2.5">
                  {contributions.slice(0, 6).map((c) => (
                    <div
                      key={c.id}
                      className="p-3 rounded-2xl border border-[#161616]/20 bg-[#fdf4e8] flex items-start justify-between gap-2"
                    >
                      <div className="min-w-0">
                        <div className="text-xs font-extrabold text-[#161616]">
                          {c.giverName} · <span className="text-[#b8357c]">{c.itemName}</span>
                        </div>
                        {c.message ? (
                          <div className="text-[11px] text-[#475467] italic mt-0.5">“{c.message}”</div>
                        ) : null}
                      </div>
                      <span className="pf-chip pf-chip-pink shrink-0 tabular-nums">
                        {sym}{Number(c.amount).toLocaleString()}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            ) : null}
          </section>
        ) : null}
      </main>

      <footer className="py-6 text-center text-xs font-bold text-[#475467] border-t border-[#161616]/15">
        Powered by{" "}
        <Link href="/app" className="text-[#161616] underline">
          Planfori
        </Link>{" "}
        · {site.subdomain}.planfori.com
      </footer>
    </div>
  )
}
