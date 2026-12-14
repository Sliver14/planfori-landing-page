"use client"

import React, { useEffect, useState } from "react"
import { useParams } from "next/navigation"
import Link from "next/link"
import {
  ArrowLeft,
  Calendar,
  Camera,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Download,
  ExternalLink,
  Heart,
  Upload,
  X,
} from "lucide-react"
import { uploadMediaWithR2Fallback } from "@/lib/storage/client-upload"

function isVideoMediaUrl(url: string): boolean {
  return url.startsWith("data:video/") || /\.(mp4|webm|mov|m4v|3gp|ogg)(\?|$)/i.test(url)
}

interface GalleryPhoto {
  id: string
  url: string
  uploadedBy: string
  caption?: string
  date: string
}

interface GalleryEventData {
  id: number
  name: string
  cat: string
  date: string
  loc: string
  galleryPhotos?: GalleryPhoto[]
  website: {
    subdomain: string
    coupleNames: string
    heroImageUrl: string
    galleryUrls: string[]
    primaryColor: string
    accentColor: string
    surfaceColor: string
  }
}

const STORAGE_KEY = "planfori-web-app-v3"

const FALLBACK_GALLERY: GalleryEventData = {
  id: 1,
  name: "Tola & Femi’s Wedding",
  cat: "Wedding",
  date: "2026-10-18",
  loc: "Victoria Island, Lagos",
  galleryPhotos: [
    {
      id: "gal_1",
      url: "/celebration-editorial.png",
      uploadedBy: "Tola & Femi",
      caption: "Pre-wedding highlight",
      date: "2026-08-10",
    },
    {
      id: "gal_2",
      url: "/partyhub-discovery.png",
      uploadedBy: "Ada Okafor",
      caption: "Counting down to the big day!",
      date: "2026-08-12",
    },
  ],
  website: {
    subdomain: "tola-and-femi",
    coupleNames: "Tola & Femi",
    heroImageUrl: "/celebration-editorial.png",
    galleryUrls: ["/celebration-editorial.png", "/partyhub-discovery.png", "/partyhub-profile.png"],
    primaryColor: "#161616",
    accentColor: "#ffadd9",
    surfaceColor: "#fdf4e8",
  },
}

export default function DedicatedDigitalGalleryPage() {
  const params = useParams<{ slug: string }>()
  const slug = (params?.slug || "").toLowerCase()

  const [eventData, setEventData] = useState<GalleryEventData>(FALLBACK_GALLERY)
  const [loading, setLoading] = useState(true)
  const [uploaderName, setUploaderName] = useState("")
  const [photoCaption, setPhotoCaption] = useState("")
  const [uploading, setUploading] = useState(false)
  const [uploadProgress, setUploadProgress] = useState<number | null>(null)
  const [lightboxIdx, setLightboxIdx] = useState<number | null>(null)
  const [toast, setToast] = useState<string | null>(null)

  useEffect(() => {
    let active = true
    ;(async () => {
      try {
        const res = await fetch(`/api/events/${encodeURIComponent(slug)}`)
        if (res.ok) {
          const data = (await res.json()) as { event?: GalleryEventData }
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
        const match = (parsed.events || []).find((ev: GalleryEventData) => {
          const sub = (ev.website?.subdomain || "").toLowerCase()
          const nameSlug = ev.name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "")
          return sub === slug || nameSlug === slug
        })
        if (active && match) setEventData(match)
      } catch {
        // Use fallback
      }
    })().finally(() => {
      if (active) setLoading(false)
    })
    return () => {
      active = false
    }
  }, [slug])

  const notify = (msg: string) => {
    setToast(msg)
    setTimeout(() => setToast(null), 2800)
  }

  const persistPhoto = (photo: GalleryPhoto) => {
    const updated: GalleryEventData = {
      ...eventData,
      galleryPhotos: [photo, ...(eventData.galleryPhotos ?? [])],
    }
    setEventData(updated)
    try {
      const raw = localStorage.getItem(STORAGE_KEY)
      if (!raw) return
      const parsed = JSON.parse(raw)
      parsed.events = (parsed.events || []).map((ev: GalleryEventData) =>
        ev.id === updated.id ? { ...ev, galleryPhotos: updated.galleryPhotos } : ev
      )
      localStorage.setItem(STORAGE_KEY, JSON.stringify(parsed))
    } catch {
      // Ignore storage errors
    }
  }

  const handleUpload = async (file: File | undefined) => {
    if (!file) return
    setUploading(true)
    setUploadProgress(0)
    try {
      const uploaded = await uploadMediaWithR2Fallback(
        file,
        `galleries/${slug || "event"}`,
        (pct) => setUploadProgress(pct)
      )
      if (!uploaded.url) {
        throw new Error("Upload did not return a valid media URL.")
      }
      const who = uploaderName.trim() || "Event Guest"
      const cap = photoCaption.trim() || undefined
      const newPhoto: GalleryPhoto = {
        id: `gal_${Date.now()}`,
        url: uploaded.url,
        uploadedBy: who,
        caption: cap,
        date: new Date().toISOString().slice(0, 10),
      }
      const saveRes = await fetch(`/api/events/${encodeURIComponent(slug)}/gallery`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          url: uploaded.url,
          storageKey: uploaded.storageKey,
          uploadedBy: who,
          caption: cap,
        }),
      }).catch(() => null)
      if (saveRes && !saveRes.ok && saveRes.status !== 503 && saveRes.status !== 404) {
        throw new Error("Could not save to gallery.")
      }
      persistPhoto(newPhoto)
      setPhotoCaption("")
      notify(uploaded.mediaType === "video" ? "Video added to the digital gallery!" : "Photo added to the digital gallery!")
    } catch (err) {
      notify(err instanceof Error ? err.message : "Could not upload media")
    } finally {
      setUploading(false)
      setUploadProgress(null)
    }
  }

  const site = eventData.website
  const allPhotos: GalleryPhoto[] = [
    ...(eventData.galleryPhotos ?? []),
    ...(site.galleryUrls || []).map((url, idx) => ({
      id: `curated_${idx}`,
      url,
      uploadedBy: site.coupleNames || eventData.name,
      caption: "Event Highlight",
      date: eventData.date,
    })),
  ].filter((p) => Boolean(p.url && p.url.trim()))

  const activePhoto = lightboxIdx !== null ? allPhotos[lightboxIdx] : null

  if (loading) {
    return (
      <div
        className="min-h-screen flex items-center justify-center px-5"
        style={{ background: site.surfaceColor, color: "#161616" }}
      >
        <div className="pf-center-card pf-fade-in max-w-sm w-full text-center py-12">
          <div
            className="w-12 h-12 rounded-full border-4 border-[#ffadd9] border-t-[#161616] animate-spin mx-auto mb-4"
            role="status"
            aria-label="Loading digital gallery"
          />
          <h2 className="text-lg font-extrabold text-[#161616]">Loading digital gallery…</h2>
          <p className="text-xs text-[#475467] mt-1">Fetching event photos and videos.</p>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen flex flex-col" style={{ background: site.surfaceColor, color: "#161616" }}>
      {toast ? (
        <div className="pf-toast" role="status">
          <CheckCircle2 size={15} className="text-[#36A875]" />
          <span>{toast}</span>
        </div>
      ) : null}

      {/* Top Editorial Header */}
      <header
        className="relative py-12 px-5 border-b-4 overflow-hidden"
        style={{ background: site.primaryColor, borderColor: site.accentColor, color: "#ffffff" }}
      >
        {site.heroImageUrl ? (
          <img
            src={site.heroImageUrl}
            alt={site.coupleNames}
            className="absolute inset-0 w-full h-full object-cover opacity-20"
          />
        ) : null}
        <div className="relative z-10 max-w-5xl mx-auto flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <Link
              href={`/e/${slug}`}
              className="inline-flex items-center gap-1.5 text-xs font-bold text-white/80 hover:text-white mb-3"
            >
              <ArrowLeft size={14} /> Back to Event Website
            </Link>
            <div className="flex flex-wrap items-center gap-2 mb-1">
              <span
                className="inline-flex items-center gap-1 px-3 py-1 rounded-full text-[11px] font-extrabold uppercase tracking-wider"
                style={{ background: site.accentColor, color: "#161616" }}
              >
                <Camera size={12} /> Digital Gallery
              </span>
              <span className="inline-flex items-center gap-1 text-xs font-bold text-white/85">
                <Calendar size={12} /> {eventData.date}
              </span>
            </div>
            <h1 className="pf-disp-title text-3xl sm:text-5xl text-white">
              {site.coupleNames || eventData.name}
            </h1>
            <p className="text-xs sm:text-sm text-white/80 mt-1">
              Snap and share your favorite moments live with everyone celebrating today.
            </p>
          </div>
          <div className="flex items-center gap-2.5 shrink-0">
            <span className="px-4 py-2 rounded-full bg-black/40 border border-white/20 text-xs font-extrabold">
              {allPhotos.length} Photos
            </span>
            <Link
              href={`/e/${slug}#registry`}
              className="px-4 py-2 rounded-full text-xs font-extrabold inline-flex items-center gap-1.5"
              style={{ background: site.accentColor, color: "#161616" }}
            >
              <Heart size={13} /> Send a Gift
            </Link>
          </div>
        </div>
      </header>

      <main className="flex-1 w-full max-w-5xl mx-auto px-5 py-8 space-y-6">
        {/* Upload Bar */}
        <section className="p-5 rounded-3xl bg-white border-2 border-[#161616] shadow-[6px_6px_0_#161616] space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="text-base font-extrabold text-[#161616]">Add Your Photos</h2>
              <p className="text-xs text-[#475467]">
                Photos appear instantly in the shared album for the host and all guests.
              </p>
            </div>
          </div>
          <div className="grid sm:grid-cols-3 gap-3 items-center">
            <input
              className="pf-input mb-0"
              placeholder="Your name..."
              value={uploaderName}
              onChange={(e) => setUploaderName(e.target.value)}
            />
            <input
              className="pf-input mb-0"
              placeholder="Caption (optional)..."
              value={photoCaption}
              onChange={(e) => setPhotoCaption(e.target.value)}
            />
            <label className="pf-btn pf-btn-primary pf-cta-float cursor-pointer inline-flex items-center justify-center gap-2 text-center">
              <Upload size={15} /> {uploading ? `Uploading ${uploadProgress ?? 0}%` : "Snap / Upload Photo or Video"}
              <input
                type="file"
                accept="image/*,video/*"
                className="hidden"
                disabled={uploading}
                onChange={(e) => {
                  const f = e.target.files?.[0]
                  e.target.value = ""
                  handleUpload(f)
                }}
              />
            </label>
          </div>
          {uploading && uploadProgress !== null ? (
            <div className="space-y-1">
              <div className="flex items-center justify-between text-[11px] font-bold text-[#475467]">
                <span>Uploading to gallery…</span>
                <span>{uploadProgress}%</span>
              </div>
              <div className="h-2 w-full rounded-full bg-[#fdf4e8] overflow-hidden border border-[#161616]/20">
                <div
                  className="h-full bg-[#e0559f] transition-all duration-150"
                  style={{ width: `${uploadProgress}%` }}
                />
              </div>
            </div>
          ) : null}
        </section>

        {/* Photo Grid */}
        <section className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
          {allPhotos.map((photo, idx) => (
            <button
              key={photo.id}
              type="button"
              onClick={() => setLightboxIdx(idx)}
              className="group text-left rounded-2xl overflow-hidden border-2 border-[#161616] bg-white hover:-translate-y-1 transition-all cursor-pointer shadow-[3px_3px_0_#161616]"
            >
              <div className="relative aspect-square overflow-hidden bg-[#fdf4e8]">
                {isVideoMediaUrl(photo.url) ? (
                  <video
                    src={photo.url}
                    muted
                    playsInline
                    preload="metadata"
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <img
                    src={photo.url}
                    alt={photo.caption || `Photo by ${photo.uploadedBy}`}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                  />
                )}
              </div>
              <div className="p-2.5 border-t border-[#161616]/15">
                <div className="text-xs font-extrabold text-[#161616] truncate">{photo.uploadedBy}</div>
                {photo.caption ? (
                  <div className="text-[11px] text-[#475467] truncate">{photo.caption}</div>
                ) : null}
              </div>
            </button>
          ))}
        </section>
      </main>

      {/* Lightbox Modal */}
      {activePhoto && lightboxIdx !== null ? (
        <div
          className="fixed inset-0 z-50 bg-black/85 flex items-center justify-center p-4"
          onClick={() => setLightboxIdx(null)}
        >
          <div
            className="relative max-w-3xl w-full bg-[#161616] border-2 border-[#ffadd9] rounded-3xl overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between px-4 py-3 border-b border-white/15 text-white">
              <div className="min-w-0">
                <div className="text-sm font-extrabold truncate">{activePhoto.uploadedBy}</div>
                {activePhoto.caption ? (
                  <div className="text-xs text-white/70 truncate">{activePhoto.caption}</div>
                ) : null}
              </div>
              <div className="flex items-center gap-2">
                <a
                  href={activePhoto.url}
                  download={`planfori-photo-${lightboxIdx + 1}.jpg`}
                  className="p-2 rounded-full bg-white/10 hover:bg-white/20 text-white"
                  aria-label="Download photo"
                >
                  <Download size={16} />
                </a>
                <button
                  type="button"
                  onClick={() => setLightboxIdx(null)}
                  className="p-2 rounded-full bg-white/10 hover:bg-white/20 text-white cursor-pointer"
                  aria-label="Close lightbox"
                >
                  <X size={16} />
                </button>
              </div>
            </div>

            <div className="relative bg-black flex items-center justify-center max-h-[70vh]">
              {isVideoMediaUrl(activePhoto.url) ? (
                <video
                  src={activePhoto.url}
                  controls
                  autoPlay
                  playsInline
                  className="max-h-[70vh] w-full max-w-2xl object-contain"
                />
              ) : (
                <img
                  src={activePhoto.url}
                  alt={activePhoto.caption || activePhoto.uploadedBy}
                  className="max-h-[70vh] w-auto object-contain"
                />
              )}
              {allPhotos.length > 1 ? (
                <>
                  <button
                    type="button"
                    onClick={() =>
                      setLightboxIdx((lightboxIdx - 1 + allPhotos.length) % allPhotos.length)
                    }
                    className="absolute left-3 p-2.5 rounded-full bg-black/60 text-white hover:bg-black cursor-pointer"
                    aria-label="Previous photo"
                  >
                    <ChevronLeft size={20} />
                  </button>
                  <button
                    type="button"
                    onClick={() => setLightboxIdx((lightboxIdx + 1) % allPhotos.length)}
                    className="absolute right-3 p-2.5 rounded-full bg-black/60 text-white hover:bg-black cursor-pointer"
                    aria-label="Next photo"
                  >
                    <ChevronRight size={20} />
                  </button>
                </>
              ) : null}
            </div>
          </div>
        </div>
      ) : null}

      <footer className="py-6 text-center text-xs font-bold text-[#475467] border-t border-[#161616]/15">
        Powered by{" "}
        <Link href="/app" className="text-[#161616] underline inline-flex items-center gap-1">
          Planfori <ExternalLink size={11} />
        </Link>
      </footer>
    </div>
  )
}
