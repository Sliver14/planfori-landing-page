"use client"

import React, { useRef, useState } from "react"
import { Trash2 } from "lucide-react"

interface SlideToDeleteProps {
  children: React.ReactNode
  onRequestDelete: () => void
  className?: string
  deleteLabel?: string
}

export function SlideToDelete({
  children,
  onRequestDelete,
  className = "",
  deleteLabel = "Delete",
}: SlideToDeleteProps) {
  const [offsetX, setOffsetX] = useState(0)
  const [dragging, setDragging] = useState(false)
  const startXRef = useRef<number | null>(null)
  const baseOffsetRef = useRef(0)
  const movedRef = useRef(false)

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.button !== 0 && e.pointerType === "mouse") return
    if ((e.target as HTMLElement | null)?.closest("input, select, textarea")) return
    startXRef.current = e.clientX
    baseOffsetRef.current = offsetX
    movedRef.current = false
    setDragging(true)
  }

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!dragging || startXRef.current === null) return
    const delta = e.clientX - startXRef.current
    if (Math.abs(delta) > 8) {
      if (!movedRef.current) {
        movedRef.current = true
        try {
          if (!e.currentTarget.hasPointerCapture(e.pointerId)) {
            e.currentTarget.setPointerCapture(e.pointerId)
          }
        } catch {
          // Ignore capture errors
        }
      }
      const next = Math.max(-150, Math.min(0, baseOffsetRef.current + delta))
      setOffsetX(next)
    }
  }

  const finishDrag = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!dragging) return
    setDragging(false)
    startXRef.current = null
    try {
      if (e.currentTarget.hasPointerCapture(e.pointerId)) {
        e.currentTarget.releasePointerCapture(e.pointerId)
      }
    } catch {
      // Ignore capture release errors
    }

    if (movedRef.current) {
      if (offsetX <= -125) {
        setOffsetX(0)
        onRequestDelete()
      } else if (offsetX <= -48) {
        setOffsetX(-92)
      } else {
        setOffsetX(0)
      }
      setTimeout(() => {
        movedRef.current = false
      }, 0)
    }
  }

  return (
    <div className={`relative overflow-hidden rounded-[18px] select-none ${className}`}>
      {/* Revealed Delete Action Strip */}
      <div className="absolute inset-y-0 right-0 w-28 bg-[#d92d20] flex items-center justify-end pr-3 rounded-[18px]">
        <button
          type="button"
          onClick={(ev) => {
            ev.stopPropagation()
            setOffsetX(0)
            onRequestDelete()
          }}
          className="flex flex-col items-center justify-center gap-0.5 px-3 py-2 rounded-xl text-white text-[11px] font-extrabold cursor-pointer hover:bg-black/15"
        >
          <Trash2 size={16} />
          <span>{deleteLabel}</span>
        </button>
      </div>

      {/* Foreground Draggable Content */}
      <div
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={finishDrag}
        onPointerCancel={finishDrag}
        onClickCapture={(e) => {
          if (movedRef.current) {
            e.preventDefault()
            e.stopPropagation()
          }
        }}
        style={{
          transform: `translateX(${offsetX}px)`,
          transition: dragging ? "none" : "transform 0.26s cubic-bezier(0.22, 1, 0.36, 1)",
          touchAction: "pan-y",
        }}
        className="relative z-10 cursor-grab active:cursor-grabbing"
      >
        {children}
      </div>
    </div>
  )
}
