"use client"

import React, { useEffect, useState } from "react"

interface EventCountdownProps {
  dateStr: string
  accentColor?: string
  compact?: boolean
}

function isLightColor(hex: string): boolean {
  const clean = hex.replace("#", "").trim()
  if (clean.length !== 3 && clean.length !== 6) return false
  const full = clean.length === 3 ? clean.split("").map((c) => c + c).join("") : clean
  const r = parseInt(full.slice(0, 2), 16)
  const g = parseInt(full.slice(2, 4), 16)
  const b = parseInt(full.slice(4, 6), 16)
  if ([r, g, b].some((n) => Number.isNaN(n))) return false
  return (0.299 * r + 0.587 * g + 0.114 * b) / 255 > 0.6
}

function getTimeLeft(dateStr: string) {
  const target = new Date(`${dateStr}T00:00:00`).getTime()
  if (Number.isNaN(target)) return null
  const diff = target - Date.now()
  if (diff <= 0) {
    const todayStart = new Date()
    todayStart.setHours(0, 0, 0, 0)
    const isToday = target >= todayStart.getTime() && target < todayStart.getTime() + 864e5
    return { done: true, isToday, days: 0, hours: 0, minutes: 0, seconds: 0 }
  }
  const days = Math.floor(diff / 864e5)
  const hours = Math.floor((diff % 864e5) / 36e5)
  const minutes = Math.floor((diff % 36e5) / 6e4)
  const seconds = Math.floor((diff % 6e4) / 1000)
  return { done: false, isToday: false, days, hours, minutes, seconds }
}

export function EventCountdown({
  dateStr,
  accentColor = "#1c1917",
  compact = false,
}: EventCountdownProps) {
  const [time, setTime] = useState<ReturnType<typeof getTimeLeft>>(() => getTimeLeft(dateStr))

  useEffect(() => {
    setTime(getTimeLeft(dateStr))
    const timer = setInterval(() => {
      setTime(getTimeLeft(dateStr))
    }, 1000)
    return () => clearInterval(timer)
  }, [dateStr])

  if (!time) return null

  const onDarkSurface = isLightColor(accentColor)

  if (time.done) {
    return (
      <div
        className={`inline-flex items-center gap-2 px-4 py-1.5 rounded-full text-xs font-semibold tracking-wide ${
          onDarkSurface
            ? "bg-white/15 border border-white/30 text-white backdrop-blur-sm"
            : "bg-stone-900 text-white"
        }`}
      >
        <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
        <span>{time.isToday ? "Celebrating Today!" : "Event Celebrated"}</span>
      </div>
    )
  }

  const units = [
    [time.days, "Days"],
    [time.hours, "Hours"],
    [time.minutes, "Mins"],
    [time.seconds, "Secs"],
  ] as const

  return (
    <div
      className={`inline-flex items-center flex-wrap justify-center ${
        compact ? "gap-2" : "gap-2.5 sm:gap-3"
      }`}
      aria-label="Event countdown"
    >
      {units.map(([val, label]) => (
        <div
          key={label}
          className={`${
            compact
              ? "min-w-[54px] px-2.5 py-2 rounded-xl"
              : "min-w-[66px] sm:min-w-[78px] px-3.5 py-3 sm:py-3.5 rounded-2xl"
          } text-center transition-all ${
            onDarkSurface
              ? "bg-white/12 backdrop-blur-md border border-white/25"
              : "bg-white border border-stone-200 shadow-xs"
          }`}
        >
          <div
            className={`${
              compact ? "text-lg sm:text-xl" : "text-2xl sm:text-3xl"
            } font-semibold tabular-nums leading-none tracking-tight`}
            style={{ color: onDarkSurface ? "#ffffff" : accentColor }}
          >
            {String(val).padStart(2, "0")}
          </div>
          <div
            className={`text-[9px] sm:text-[10px] font-semibold uppercase tracking-[0.18em] mt-1.5 ${
              onDarkSurface ? "text-white/75" : "text-stone-500"
            }`}
          >
            {label}
          </div>
        </div>
      ))}
    </div>
  )
}
