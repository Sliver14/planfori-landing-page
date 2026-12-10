"use client"

import React, { useEffect, useState } from "react"
import QRCode from "qrcode"
import { Download, ExternalLink, Printer, QrCode } from "lucide-react"

interface QrCodeCardProps {
  eventName: string
  coupleNames: string
  eventDate: string
  subdomainUrl: string
  galleryLocalPath: string
  accentColor?: string
  onToast?: (msg: string) => void
}

export function QrCodeCard({
  eventName,
  coupleNames,
  eventDate,
  subdomainUrl,
  galleryLocalPath,
  accentColor = "#ffadd9",
  onToast,
}: QrCodeCardProps) {
  const [useLocalOrigin, setUseLocalOrigin] = useState(true)
  const [origin, setOrigin] = useState("")
  const [qrDataUrl, setQrDataUrl] = useState<string>("")

  useEffect(() => {
    if (typeof window !== "undefined") {
      setOrigin(window.location.origin)
    }
  }, [])

  const targetUrl =
    useLocalOrigin && origin ? `${origin}${galleryLocalPath}` : `${subdomainUrl}/gallery`

  useEffect(() => {
    let cancelled = false
    QRCode.toDataURL(targetUrl, {
      width: 360,
      margin: 2,
      color: { dark: "#161616", light: "#ffffff" },
    })
      .then((url) => {
        if (!cancelled) setQrDataUrl(url)
      })
      .catch(() => {
        // Ignore QR generation errors
      })
    return () => {
      cancelled = true
    }
  }, [targetUrl])

  const handleDownload = () => {
    if (!qrDataUrl) return
    const link = document.createElement("a")
    link.href = qrDataUrl
    link.download = `${eventName.toLowerCase().replace(/[^a-z0-9]+/g, "-")}-gallery-qr.png`
    link.click()
    onToast?.("QR Code PNG downloaded")
  }

  const handlePrint = () => {
    if (!qrDataUrl) return
    const win = window.open("", "_blank", "width=720,height=900")
    if (!win) {
      onToast?.("Allow pop-ups to print QR card")
      return
    }
    const safeTitle = coupleNames || eventName
    win.document.write(`<!doctype html>
<html>
  <head>
    <meta charset="utf-8" />
    <title>${safeTitle} — Digital Gallery QR</title>
    <style>
      @page { size: A5 portrait; margin: 16mm; }
      body {
        margin: 0;
        font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
        background: #fdf4e8;
        color: #161616;
        display: flex;
        align-items: center;
        justify-content: center;
        min-height: 100vh;
        padding: 24px;
        box-sizing: border-box;
      }
      .card {
        width: 100%;
        max-width: 440px;
        background: #ffffff;
        border: 3px solid #161616;
        border-radius: 28px;
        padding: 36px 28px;
        text-align: center;
        box-shadow: 10px 10px 0 #161616;
      }
      .badge {
        display: inline-block;
        padding: 6px 16px;
        border-radius: 999px;
        background: ${accentColor};
        color: #161616;
        font-size: 11px;
        font-weight: 800;
        text-transform: uppercase;
        letter-spacing: 0.1em;
        margin-bottom: 14px;
      }
      h1 {
        margin: 0;
        font-size: 28px;
        font-weight: 900;
        letter-spacing: -0.02em;
      }
      .date {
        margin-top: 6px;
        font-size: 13px;
        font-weight: 600;
        color: #475467;
      }
      .qr-wrap {
        margin: 24px auto;
        padding: 16px;
        width: 240px;
        height: 240px;
        border: 2px solid #161616;
        border-radius: 20px;
        background: #ffffff;
        display: flex;
        align-items: center;
        justify-content: center;
      }
      .qr-wrap img { width: 100%; height: 100%; display: block; }
      .cta {
        font-size: 16px;
        font-weight: 800;
        margin-bottom: 6px;
      }
      .sub {
        font-size: 12px;
        color: #475467;
        line-height: 1.5;
        max-width: 300px;
        margin: 0 auto 14px;
      }
      .url {
        display: inline-block;
        padding: 6px 12px;
        border-radius: 999px;
        background: #fdf4e8;
        border: 1px solid #161616;
        font-size: 11px;
        font-weight: 700;
        word-break: break-all;
      }
      @media print {
        body { background: #ffffff; padding: 0; }
        .card { box-shadow: none; }
      }
    </style>
  </head>
  <body>
    <div class="card">
      <div class="badge">Digital Photo Gallery</div>
      <h1>${safeTitle}</h1>
      <div class="date">${eventDate}</div>
      <div class="qr-wrap">
        <img src="${qrDataUrl}" alt="Gallery QR Code" />
      </div>
      <div class="cta">Snap &amp; Share Your Moments</div>
      <div class="sub">
        Open your phone camera and scan this QR code to upload photos from today directly to our live digital gallery.
      </div>
      <div class="url">${targetUrl}</div>
    </div>
    <script>
      window.onload = function () { setTimeout(function () { window.print(); }, 250); };
    </script>
  </body>
</html>`)
    win.document.close()
  }

  return (
    <div className="p-4 rounded-2xl bg-[#fdf4e8] border border-[#161616] space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2 font-extrabold text-sm text-[#161616]">
          <QrCode size={17} className="text-[#e0559f]" />
          <span>Occasion Digital Gallery QR Code</span>
        </div>
        <button
          type="button"
          onClick={() => setUseLocalOrigin((v) => !v)}
          className="text-[11px] font-bold px-2.5 py-1 rounded-full border border-[#161616] bg-white cursor-pointer"
        >
          {useLocalOrigin ? "Target: Live App URL" : "Target: Subdomain URL"}
        </button>
      </div>

      <div className="flex flex-col sm:flex-row items-center gap-4">
        <div className="w-32 h-32 rounded-2xl bg-white border-2 border-[#161616] p-2 shrink-0 flex items-center justify-center">
          {qrDataUrl ? (
            <img src={qrDataUrl} alt="Digital Gallery QR Code" className="w-full h-full object-contain" />
          ) : (
            <span className="text-[11px] text-[#475467]">Generating QR...</span>
          )}
        </div>
        <div className="flex-1 min-w-0 space-y-2 text-center sm:text-left">
          <div className="text-xs font-bold text-[#161616]">
            Print &amp; place on tables at your occasion so guests can scan to view and upload photos live.
          </div>
          <div className="text-[11px] text-[#475467] break-all bg-white px-2.5 py-1.5 rounded-lg border border-[#161616]/20">
            {targetUrl}
          </div>
          <div className="flex flex-wrap justify-center sm:justify-start gap-2 pt-1">
            <button
              type="button"
              onClick={handlePrint}
              className="pf-action-dark inline-flex items-center gap-1.5"
            >
              <Printer size={13} /> Print QR Card
            </button>
            <button
              type="button"
              onClick={handleDownload}
              className="pf-action-pink inline-flex items-center gap-1.5"
            >
              <Download size={13} /> Download PNG
            </button>
            <a
              href={galleryLocalPath}
              target="_blank"
              rel="noopener noreferrer"
              className="px-3 py-1.5 rounded-full border border-[#161616] bg-white text-[#161616] text-xs font-extrabold inline-flex items-center gap-1.5"
            >
              <ExternalLink size={12} /> Open Gallery
            </a>
          </div>
        </div>
      </div>
    </div>
  )
}
