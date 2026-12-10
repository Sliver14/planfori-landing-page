"use client"

import React, { useState } from "react"
import { ChevronRight } from "lucide-react"

export function BotanicalCorner({
  primaryColor,
  accentColor,
  position = "top-left",
  className = "",
}: {
  primaryColor: string
  accentColor: string
  position?: "top-left" | "top-right" | "bottom-left" | "bottom-right"
  className?: string
}) {
  const transformMap = {
    "top-left": "rotate(0deg)",
    "top-right": "scaleX(-1)",
    "bottom-left": "scaleY(-1)",
    "bottom-right": "scale(-1, -1)",
  }

  return (
    <svg
      viewBox="0 0 180 180"
      aria-hidden="true"
      className={`pointer-events-none select-none ${className}`}
      style={{ transform: transformMap[position] }}
    >
      {/* Delicate sage/olive stems */}
      <g fill="none" stroke="#8b9682" strokeWidth="1.4" strokeLinecap="round" opacity="0.72">
        <path d="M12 10 C 32 45, 58 75, 118 92" />
        <path d="M10 22 C 22 65, 34 102, 46 150" />
        <path d="M40 42 C 70 36, 100 32, 136 22" />
      </g>
      {/* Soft watercolor leaves */}
      <g fill="#9aa890" opacity="0.45">
        <ellipse cx="48" cy="36" rx="12" ry="5" transform="rotate(-22 48 36)" />
        <ellipse cx="78" cy="30" rx="14" ry="5.5" transform="rotate(-14 78 30)" />
        <ellipse cx="110" cy="24" rx="11" ry="4.5" transform="rotate(-8 110 24)" />
        <ellipse cx="32" cy="78" rx="13" ry="5" transform="rotate(62 32 78)" />
        <ellipse cx="40" cy="116" rx="12" ry="4.5" transform="rotate(74 40 116)" />
        <ellipse cx="76" cy="72" rx="12" ry="5" transform="rotate(20 76 72)" />
      </g>
      {/* Accent blossoms */}
      <g fill={accentColor} opacity="0.82">
        <circle cx="28" cy="26" r="10" />
        <circle cx="40" cy="20" r="8" />
        <circle cx="20" cy="40" r="8.5" />
        <circle cx="58" cy="54" r="7" />
        <circle cx="92" cy="44" r="6" />
        <circle cx="48" cy="90" r="6.5" />
      </g>
      {/* Primary petal highlights */}
      <g fill={primaryColor} opacity="0.45">
        <circle cx="28" cy="26" r="5" />
        <circle cx="40" cy="20" r="4" />
        <circle cx="20" cy="40" r="4.2" />
        <circle cx="64" cy="48" r="3.5" />
        <circle cx="102" cy="84" r="4" />
        <circle cx="34" cy="60" r="3.5" />
      </g>
      {/* Tiny white bloom centers */}
      <g fill="#ffffff" opacity="0.9">
        <circle cx="28" cy="26" r="2.2" />
        <circle cx="40" cy="20" r="1.8" />
        <circle cx="20" cy="40" r="1.8" />
      </g>
    </svg>
  )
}

export function IntertwinedHeartsCrest({
  color,
}: {
  color: string
}) {
  return (
    <svg viewBox="0 0 80 34" className="w-16 h-7 mx-auto" aria-hidden="true">
      <g fill="none" stroke={color} strokeWidth="1.35" strokeLinecap="round" strokeLinejoin="round" opacity="0.85">
        <path d="M31 25 C22 19, 17 13, 21 8 C24 5, 29 6, 31 10 C33 6, 38 5, 41 8 C45 13, 40 19, 31 25 Z" />
        <path d="M47 25 C38 19, 33 13, 37 8 C40 5, 45 6, 47 10 C49 6, 54 5, 57 8 C61 13, 56 19, 47 25 Z" />
      </g>
    </svg>
  )
}

export function RuleHeading({
  title,
  scriptFont,
  primaryColor,
  kicker,
}: {
  title: string
  scriptFont: string
  primaryColor: string
  kicker?: string
}) {
  return (
    <div className="text-center mb-8">
      <div className="flex items-center justify-center gap-4 max-w-md mx-auto">
        <span className="flex-1 h-px opacity-30" style={{ background: primaryColor }} />
        <h2
          className="text-4xl sm:text-5xl leading-tight shrink-0"
          style={{ fontFamily: `'${scriptFont}', cursive`, color: primaryColor }}
        >
          {title}
        </h2>
        <span className="flex-1 h-px opacity-30" style={{ background: primaryColor }} />
      </div>
      {kicker ? (
        <p className="text-[11px] uppercase tracking-[0.28em] opacity-65 mt-1.5">{kicker}</p>
      ) : null}
    </div>
  )
}

interface WaxSealEnvelopeProps {
  coupleNames: string
  initials: string
  families: string
  inviteText: string
  dateText: string
  venueAddress: string
  guestName?: string
  primaryColor: string
  accentColor: string
  scriptFont: string
  headFont: string
  radiusPx: string
  showFlorals?: boolean
}

export function WaxSealEnvelope({
  coupleNames,
  initials,
  families,
  inviteText,
  dateText,
  venueAddress,
  guestName,
  primaryColor,
  accentColor,
  scriptFont,
  headFont,
  radiusPx,
  showFlorals = true,
}: WaxSealEnvelopeProps) {
  const [opening, setOpening] = useState(false)
  const [opened, setOpened] = useState(false)

  const handleOpen = () => {
    if (opening || opened) return
    setOpening(true)
    setTimeout(() => {
      setOpened(true)
      setOpening(false)
    }, 550)
  }

  if (opened) {
    return (
      <div className="pf-fade-in">
        <div
          className="relative max-w-lg mx-auto bg-white p-8 sm:p-11 shadow-2xl overflow-hidden"
          style={{
            borderRadius: radiusPx,
            border: `1px solid ${accentColor}`,
            outline: `1px solid ${accentColor}`,
            outlineOffset: "7px",
          }}
        >
          {showFlorals ? (
            <>
              <BotanicalCorner
                primaryColor={primaryColor}
                accentColor={accentColor}
                position="top-left"
                className="w-28 h-28 absolute top-0 left-0 opacity-75"
              />
              <BotanicalCorner
                primaryColor={primaryColor}
                accentColor={accentColor}
                position="bottom-right"
                className="w-28 h-28 absolute bottom-0 right-0 opacity-75"
              />
            </>
          ) : null}
          <div className="relative z-10">
            <IntertwinedHeartsCrest color={primaryColor} />
            {guestName ? (
              <p className="text-base font-bold mt-2 mb-1" style={{ fontFamily: headFont, color: primaryColor }}>
                Dear {guestName},
              </p>
            ) : null}
            <p className="text-[11px] uppercase tracking-[0.26em] opacity-75 mt-2">{families}</p>
            <p className="text-sm opacity-85 mt-1.5">{inviteText}</p>
            <div
              className="text-5xl sm:text-6xl my-4 leading-tight"
              style={{ fontFamily: `'${scriptFont}', cursive`, color: primaryColor }}
            >
              {coupleNames}
            </div>
            <div className="text-base font-bold" style={{ fontFamily: headFont, color: primaryColor }}>
              {dateText}
            </div>
            <p className="text-sm opacity-80 mt-1">{venueAddress}</p>
            <button
              type="button"
              onClick={() => setOpened(false)}
              className="mt-6 text-[11px] font-bold uppercase tracking-widest opacity-55 hover:opacity-100 underline cursor-pointer"
            >
              Close envelope
            </button>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="flex flex-col items-center">
      {guestName ? (
        <p className="text-base font-bold mb-3" style={{ fontFamily: headFont, color: primaryColor }}>
          Dear {guestName}, you are invited
        </p>
      ) : null}

      {/* 3D Interactive Envelope */}
      <button
        type="button"
        onClick={handleOpen}
        aria-label="Open wedding invitation envelope"
        className="group relative w-full max-w-[360px] h-[230px] cursor-pointer focus:outline-none"
        style={{ perspective: "1000px" }}
      >
        {/* Envelope Base Body */}
        <div
          className="absolute inset-0 rounded-xl shadow-[0_22px_45px_rgba(0,0,0,0.18)] overflow-hidden transition-transform duration-300 group-hover:-translate-y-1"
          style={{
            background: `linear-gradient(145deg, color-mix(in srgb, ${accentColor} 58%, #ffffff), color-mix(in srgb, ${accentColor} 88%, ${primaryColor}))`,
            border: `1px solid color-mix(in srgb, ${primaryColor} 25%, transparent)`,
          }}
        >
          {/* Side & Bottom Fold Lines */}
          <svg viewBox="0 0 360 230" className="w-full h-full" preserveAspectRatio="none" aria-hidden="true">
            <polygon points="0,230 180,108 360,230" fill="rgba(255,255,255,0.22)" />
            <line x1="0" y1="0" x2="180" y2="122" stroke="rgba(255,255,255,0.45)" strokeWidth="1.2" />
            <line x1="360" y1="0" x2="180" y2="122" stroke="rgba(255,255,255,0.45)" strokeWidth="1.2" />
            <line x1="0" y1="230" x2="180" y2="108" stroke="rgba(0,0,0,0.08)" strokeWidth="1" />
            <line x1="360" y1="230" x2="180" y2="108" stroke="rgba(0,0,0,0.08)" strokeWidth="1" />
          </svg>

          {/* Delicate Horizontal Twine Cord */}
          <div className="absolute inset-x-0 top-[52%] -translate-y-1/2 space-y-1 pointer-events-none">
            <div className="h-[1.5px] bg-white/75 shadow-sm" />
            <div className="h-[1px] bg-black/10" />
          </div>
        </div>

        {/* 3D Animated Top Flap */}
        <div
          className="absolute inset-x-0 top-0 h-[132px] origin-top transition-transform duration-500 ease-out pointer-events-none"
          style={{
            transform: opening ? "rotateX(170deg)" : "rotateX(0deg)",
            transformStyle: "preserve-3d",
          }}
        >
          <svg viewBox="0 0 360 132" className="w-full h-full drop-shadow-md" preserveAspectRatio="none" aria-hidden="true">
            <polygon
              points="0,0 360,0 180,128"
              fill={`color-mix(in srgb, ${accentColor} 65%, #ffffff)`}
              stroke="rgba(255,255,255,0.55)"
              strokeWidth="1.2"
            />
          </svg>
        </div>

        {/* Tiny Floral Sprig Tucked Behind Seal */}
        {showFlorals ? (
          <BotanicalCorner
            primaryColor={primaryColor}
            accentColor={accentColor}
            position="top-left"
            className="w-20 h-20 absolute left-1/2 top-[44%] -translate-x-[58%] -translate-y-[68%] rotate-[22deg] opacity-95 pointer-events-none"
          />
        ) : null}

        {/* 3D Embossed Wax Seal */}
        <div
          className={`absolute left-1/2 top-[52%] -translate-x-1/2 -translate-y-1/2 w-16 h-16 rounded-full flex items-center justify-center transition-all duration-300 ${
            opening ? "scale-110 opacity-0" : "group-hover:scale-105"
          }`}
          style={{
            background: `radial-gradient(circle at 35% 30%, #f3edf7, color-mix(in srgb, ${accentColor} 65%, #b8b0be))`,
            boxShadow:
              "inset 0 2px 4px rgba(255,255,255,0.9), inset 0 -3px 6px rgba(0,0,0,0.22), 0 8px 18px rgba(0,0,0,0.28)",
            border: "2px solid rgba(255,255,255,0.65)",
          }}
        >
          <span className="text-xs font-extrabold tracking-tight" style={{ fontFamily: headFont, color: primaryColor }}>
            {initials}
          </span>
        </div>
      </button>

      {/* Open Invitation Pill CTA */}
      <button
        type="button"
        onClick={handleOpen}
        className="mt-6 px-7 py-2.5 rounded-full text-xs font-extrabold uppercase tracking-[0.2em] border bg-white/85 backdrop-blur-sm cursor-pointer inline-flex items-center gap-1.5 shadow-sm hover:shadow-md hover:-translate-y-0.5 transition-all"
        style={{ borderColor: primaryColor, color: primaryColor }}
      >
        Open Invitation <ChevronRight size={14} />
      </button>
    </div>
  )
}
