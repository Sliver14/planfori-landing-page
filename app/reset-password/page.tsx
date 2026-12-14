"use client"

import Link from "next/link"
import { Suspense, useEffect, useState } from "react"
import { ArrowLeft, ArrowRight, CheckCircle2, Eye, EyeOff, Lock } from "lucide-react"

function ResetPasswordForm() {
  const [token, setToken] = useState("")
  const [password, setPassword] = useState("")
  const [confirm, setConfirm] = useState("")
  const [showPw, setShowPw] = useState(false)
  const [showConfirm, setShowConfirm] = useState(false)
  const [busy, setBusy] = useState(false)
  const [err, setErr] = useState("")
  const [done, setDone] = useState(false)

  useEffect(() => {
    const t = new URLSearchParams(window.location.search).get("token") || ""
    setToken(t)
  }, [])

  const submit = async (e: React.FormEvent) => {
    e.preventDefault()
    setErr("")
    if (!token) {
      setErr("This reset link is invalid or has expired.")
      return
    }
    if (password.length < 6) {
      setErr("Password must be at least 6 characters.")
      return
    }
    if (password !== confirm) {
      setErr("Passwords do not match.")
      return
    }
    setBusy(true)
    try {
      const res = await fetch("/api/auth/reset-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ token, password }),
      })
      const data = (await res.json()) as { ok?: boolean; error?: string }
      if (!res.ok || !data.ok) {
        setErr(data.error || "Unable to reset password right now.")
        return
      }
      setDone(true)
      setTimeout(() => {
        window.location.href = "/app"
      }, 1500)
    } catch {
      setErr("Network error. Please try again.")
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="pf-shell">
      <header className="pf-topbar">
        <div className="pf-topbar-inner">
          <div className="flex items-center gap-3">
            <Link href="/" className="lp-logo" style={{ fontSize: 22 }}>
              PLAN<b>FORI</b>
            </Link>
            <span className="text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-white/10 text-[#ffadd9]">
              Account
            </span>
          </div>
        </div>
      </header>

      <div className="pf-stage">
        <div className="pf-center-card pf-fade-in text-left max-w-md mx-auto">
          <Link
            href="/auth"
            className="text-xs font-semibold text-[#475467] hover:text-[#161616] mb-4 inline-flex items-center gap-1"
          >
            <ArrowLeft size={14} /> Back to Sign In
          </Link>

          <div className="w-11 h-11 rounded-2xl bg-[#161616] text-[#ffadd9] flex items-center justify-center mb-4">
            <Lock size={20} />
          </div>

          <h1 className="text-2xl font-extrabold text-[#161616] mb-1">Choose a new password</h1>
          <p className="text-xs text-[#475467] mb-5">
            Enter a new password for your Planfori account.
          </p>

          {done ? (
            <div className="p-4 rounded-2xl bg-[#ECFDF3] border border-[#36A875] text-xs font-bold text-[#067647] flex items-center gap-2">
              <CheckCircle2 size={16} />
              <span>Password updated! Redirecting to your workspace...</span>
            </div>
          ) : (
            <form onSubmit={submit} className="space-y-3">
              <div>
                <label className="pf-label">New Password</label>
                <div className="relative">
                  <input
                    type={showPw ? "text" : "password"}
                    className="pf-input mb-0"
                    style={{ paddingRight: "42px" }}
                    placeholder="At least 6 characters"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                  />
                  <button
                    type="button"
                    onClick={() => setShowPw((v) => !v)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-[#667085] hover:text-[#161616] cursor-pointer p-1"
                    aria-label={showPw ? "Hide password" : "Show password"}
                  >
                    {showPw ? <EyeOff size={16} /> : <Eye size={16} />}
                  </button>
                </div>
              </div>
              <div>
                <label className="pf-label">Confirm Password</label>
                <div className="relative">
                  <input
                    type={showConfirm ? "text" : "password"}
                    className="pf-input mb-0"
                    style={{ paddingRight: "42px" }}
                    placeholder="Repeat new password"
                    value={confirm}
                    onChange={(e) => setConfirm(e.target.value)}
                  />
                  <button
                    type="button"
                    onClick={() => setShowConfirm((v) => !v)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-[#667085] hover:text-[#161616] cursor-pointer p-1"
                    aria-label={showConfirm ? "Hide password" : "Show password"}
                  >
                    {showConfirm ? <EyeOff size={16} /> : <Eye size={16} />}
                  </button>
                </div>
              </div>
              {err ? <p className="text-xs font-semibold text-[#D92D20]">{err}</p> : null}
              <button
                type="submit"
                disabled={busy}
                className="pf-btn pf-btn-primary w-full disabled:opacity-60"
              >
                {busy ? "Updating..." : "Update Password"} <ArrowRight size={16} />
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  )
}

export default function ResetPasswordPage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-[#fdf4e8]" />}>
      <ResetPasswordForm />
    </Suspense>
  )
}
