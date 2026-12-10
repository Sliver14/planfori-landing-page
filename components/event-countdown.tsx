"use client"

import React, { useEffect, useState } from "react"

interface EventCountdownProps {
  dateStr: string
  accentColor?: string
  compact?: boolean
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
  accentColor = "#ffadd9",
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

  if (time.done) {
    return (
      <div
        className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full text-xs font-extrabold"
        style={{ background: accentColor, color: "#161616" }}
      >
        {time.isToday ? "Celebrating Today!" : "Celebrated"}
      </div>
    )
  }

  const units = [
    [time.days, "Days"],
    [time.hours, "Hrs"],
    [time.minutes, "Min"],
    [time.seconds, "Sec"],
  ] as const

  return (
    <div className={`inline-flex items-center ${compact ? "gap-1.5" : "gap-2.5"}`}>
      {units.map(([val, label]) => (
        <div
          key={label}
          className={`${
            compact ? "min-w-[46px] px-2 py-1.5" : "min-w-[58px] px-3 py-2"
          } rounded-2xl bg-black/45 backdrop-blur-sm border border-white/20 text-center`}
        >
          <div
            className={`${compact ? "text-base" : "text-xl sm:text-2xl"} font-extrabold tabular-nums leading-none`}
            style={{ color: accentColor }}
          >
            {String(val).padStart(2, "0")}
          </div>
          <div className="text-[10px] font-bold uppercase tracking-wider text-white/80 mt-1">
            {label}
          </div>
        </div>
      ))}
    </div>
  )
}
