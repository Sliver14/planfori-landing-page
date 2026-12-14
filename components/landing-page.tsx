"use client"

import React, { useEffect, useMemo, useState } from "react"
import Link from "next/link"
import { COUNTRIES } from "@/lib/countries"

const BUDGET_SPLITS = {
  wedding: {
    Venue: 18,
    Catering: 28,
    Decoration: 12,
    "Photography & video": 9,
    Attire: 10,
    Entertainment: 7,
    Transportation: 4,
    Accommodation: 3,
    Invitations: 2,
    "Guest gifts": 4,
    Miscellaneous: 3,
  },
  birthday: {
    Venue: 20,
    Catering: 35,
    Decoration: 12,
    "Photography & video": 8,
    Attire: 6,
    Entertainment: 10,
    "Guest gifts": 5,
    Miscellaneous: 4,
  },
  memorial: {
    Venue: 14,
    Catering: 34,
    "Rentals & canopies": 16,
    "Programmes & printing": 6,
    Attire: 7,
    "Music & MC": 8,
    Transportation: 8,
    "Guest gifts": 3,
    Miscellaneous: 4,
  },
} as const

type BudgetType = keyof typeof BUDGET_SPLITS

const FAQS = [
  [
    "How does the 14-day free trial work?",
    "Start any plan free for 14 days with full access. Cancel anytime before day 14 and you won’t be charged.",
  ],
  [
    "What comes with my custom event website?",
    "Every event gets a shareable name.planfori.com site with a live countdown, your story, schedule, RSVPs, and gift registry.",
  ],
  [
    "How are Gift Registry and Souvenirs different?",
    "Gift Registry lets guests send cash or wishlist gifts to your account. Souvenirs tracks the party favors you give to guests.",
  ],
  [
    "How does the dedicated QR Digital Gallery work?",
    "Print your occasion QR card for tables. Guests scan it to open your dedicated gallery, snap photos, and view every moment live.",
  ],
  [
    "Which currencies and payment methods work?",
    "Planfori auto-detects your region and currency during sign-up, and supports cards, bank transfers, and mobile money via Paystack.",
  ],
  [
    "Can I plan multiple events or client weddings?",
    "Yes. Manage several personal events from one account, or switch to Pro Planner mode to keep each client separate.",
  ],
]

function PolaroidCheers({ caption, className = "" }: { caption: string; className?: string }) {
  return (
    <figure className={`lp-pola ${className}`}>
      <svg viewBox="0 0 120 120" aria-hidden="true">
        <rect width="120" height="120" fill="#5b3f8c" />
        <g fill="#ffe7a8" stroke="#fff" strokeWidth="3">
          <path d="M22 32l32 8-8 26q-6 11-17 8t-11-16z" />
          <path d="M98 32l-32 8 8 26q6 11 17 8t11-16z" />
        </g>
        <g stroke="#fff" strokeWidth="4" fill="none">
          <path d="M33 75l-8 30M13 102l25 7M87 75l8 30M107 102l-25 7" />
        </g>
        <path d="M60 8v18M43 16l8 13M77 16l-8 13" stroke="#ffadd9" strokeWidth="4" />
      </svg>
      <figcaption>{caption}</figcaption>
    </figure>
  )
}

function PolaroidCake({ caption, className = "" }: { caption: string; className?: string }) {
  return (
    <figure className={`lp-pola ${className}`}>
      <svg viewBox="0 0 120 120" aria-hidden="true">
        <rect width="120" height="120" fill="#7a2e4e" />
        <ellipse cx="60" cy="104" rx="46" ry="7" fill="#e9c27b" />
        <rect x="24" y="72" width="72" height="30" rx="4" fill="#fdf4e8" />
        <rect x="35" y="48" width="50" height="26" rx="4" fill="#ffadd9" />
        <rect x="45" y="28" width="30" height="22" rx="4" fill="#fdf4e8" />
        <path d="M24 80q9 10 18 0t18 0 18 0 18 0v-8H24z" fill="#ffadd9" />
        <path d="M35 55q6 8 12 0t13 0 13 0 12 0v-7H35z" fill="#fff" />
        <rect x="58" y="14" width="4" height="15" fill="#e9c27b" />
        <path d="M60 4q7 7 0 11-7-4 0-11" fill="#ffb23e" />
      </svg>
      <figcaption>{caption}</figcaption>
    </figure>
  )
}

function PolaroidRings({ caption, className = "" }: { caption: string; className?: string }) {
  return (
    <figure className={`lp-pola ${className}`}>
      <svg viewBox="0 0 120 120" aria-hidden="true">
        <rect width="120" height="120" fill="#1f4d46" />
        <g fill="none" stroke="#e9c27b" strokeWidth="7">
          <circle cx="47" cy="70" r="26" />
          <circle cx="74" cy="70" r="26" />
        </g>
        <path d="M47 30l11 11-11 11-11-11z" fill="#fff" />
        <path d="M92 22l3 9 9 3-9 3-3 9-3-9-9-3 9-3z" fill="#ffadd9" />
      </svg>
      <figcaption>{caption}</figcaption>
    </figure>
  )
}

function PolaroidGifts({ caption, className = "" }: { caption: string; className?: string }) {
  return (
    <figure className={`lp-pola ${className}`}>
      <svg viewBox="0 0 120 120" aria-hidden="true">
        <rect width="120" height="120" fill="#e8a33d" />
        <rect x="18" y="58" width="48" height="46" fill="#161616" />
        <rect x="38" y="58" width="8" height="46" fill="#ffadd9" />
        <rect x="62" y="74" width="40" height="30" fill="#fdf4e8" />
        <rect x="78" y="74" width="8" height="30" fill="#7a2e4e" />
        <path d="M42 58c-26-4-14-30 0-4 14-26 26 0 0 4" fill="none" stroke="#ffadd9" strokeWidth="6" />
        <circle cx="86" cy="32" r="17" fill="#ffadd9" />
        <path d="M86 49q-8 12 2 24" fill="none" stroke="#161616" strokeWidth="2" />
      </svg>
      <figcaption>{caption}</figcaption>
    </figure>
  )
}

export default function LandingPage() {
  const [menuOpen, setMenuOpen] = useState(false)
  const [budgetType, setBudgetType] = useState<BudgetType>("wedding")
  const [currency, setCurrency] = useState("₦")
  const [rawAmount, setRawAmount] = useState("5000000")
  const [howTab, setHowTab] = useState<"ind" | "pro">("ind")
  const [openFaq, setOpenFaq] = useState<number | null>(0)

  // Early access form state
  const [name, setName] = useState("")
  const [email, setEmail] = useState("")
  const [audience, setAudience] = useState("individual")
  const [country, setCountry] = useState("Nigeria")
  const [eventType, setEventType] = useState("")
  const [selectedPlan, setSelectedPlan] = useState("starter")
  const [requestDetails, setRequestDetails] = useState("")
  const [formStatus, setFormStatus] = useState<"idle" | "sending" | "success" | "error">("idle")
  const [formMessage, setFormMessage] = useState("")
  const [showFloatingDock, setShowFloatingDock] = useState(false)

  useEffect(() => {
    const onScroll = () => setShowFloatingDock(window.scrollY > 440)
    onScroll()
    window.addEventListener("scroll", onScroll, { passive: true })

    const sections = Array.from(document.querySelectorAll("main section.lp-section"))
    sections.forEach((el) => el.classList.add("lp-reveal"))
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("lp-revealed")
            observer.unobserve(entry.target)
          }
        })
      },
      { threshold: 0.12, rootMargin: "0px 0px -40px 0px" }
    )
    sections.forEach((el) => observer.observe(el))

    return () => {
      window.removeEventListener("scroll", onScroll)
      observer.disconnect()
    }
  }, [])

  const numericBudget = useMemo(() => Number(rawAmount.replace(/\D/g, "").slice(0, 12)) || 0, [rawAmount])

  const budgetRows = useMemo(() => {
    const entries = Object.entries(BUDGET_SPLITS[budgetType])
    let remaining = numericBudget
    return entries.map(([label, pct], idx) => {
      const value = idx === entries.length - 1 ? remaining : Math.floor((numericBudget * pct) / 100)
      remaining -= value
      return { label, pct, value }
    })
  }, [budgetType, numericBudget])

  const handleFormSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    setFormStatus("sending")
    setFormMessage("")
    try {
      const res = await fetch("/api/early-access", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name,
          email,
          audience,
          country,
          event_type: `${eventType || "Custom event request"}${requestDetails.trim() ? ` — ${requestDetails.trim()}` : ""}`.slice(0, 120),
          package_interest: selectedPlan,
          price_intent: "yes",
          updates_opt_in: "true",
          website: "",
        }),
      })
      if (!res.ok) throw new Error("Failed")
      setFormStatus("success")
      setFormMessage("Request received! Our planning team will reach out shortly.")
      setName("")
      setEmail("")
      setRequestDetails("")
    } catch {
      setFormStatus("error")
      setFormMessage("That didn't go through. Please check your details and try again.")
    }
  }

  return (
    <>
      <header className="lp-header lp-dark">
        <nav className="lp-wrap lp-nav" aria-label="Main">
          <a className="lp-logo" href="#top">
            PLAN<b>FORI</b>
          </a>
          <button
            id="menu"
            type="button"
            className="lp-menu-btn"
            aria-expanded={menuOpen}
            aria-controls="links"
            onClick={() => setMenuOpen(!menuOpen)}
          >
            {menuOpen ? "Close" : "Menu"}
          </button>
          <div className={`lp-links ${menuOpen ? "open" : ""}`} id="links">
            <a href="#about" onClick={() => setMenuOpen(false)}>
              About
            </a>
            <a href="#features" onClick={() => setMenuOpen(false)}>
              Features
            </a>
            <a href="#budget" onClick={() => setMenuOpen(false)}>
              Budget
            </a>
            <a href="#how" onClick={() => setMenuOpen(false)}>
              How it works
            </a>
            <a href="#packages" onClick={() => setMenuOpen(false)}>
              Packages
            </a>
            <a href="#faq" onClick={() => setMenuOpen(false)}>
              FAQs
            </a>
            <a href="#contact" onClick={() => setMenuOpen(false)}>
              Contact
            </a>
            <Link
              className="lp-btn lp-btn-outline-light"
              href="/auth?mode=signin"
              onClick={() => setMenuOpen(false)}
            >
              Log in
            </Link>
            <a className="lp-btn" href="#packages" onClick={() => setMenuOpen(false)}>
              Get started
            </a>
          </div>
        </nav>
      </header>

      <main id="top">
        {/* HERO */}
        <div className="lp-hero lp-dark">
          <div className="lp-wrap">
            <div className="lp-toprow">
              <h1>
                <span className="a">Every Event.</span> <span className="b">Planned for You</span>
              </h1>
            </div>
            <div className="lp-stage">
              <div className="lp-giant" aria-hidden="true">
                PLANFORI
              </div>
              <PolaroidCheers caption="cheers!" className="lp-p1" />
              <PolaroidCake caption="the cake" className="lp-p2" />
              <PolaroidRings caption="i do" className="lp-p3" />
              <PolaroidGifts caption="souvenirs" className="lp-p4" />

              <div className="lp-phone" role="img" aria-label="Sample Planfori app screen showing a wedding dashboard">
                <div className="lp-screen">
                  <span className="lp-chip">My events</span>
                  <h3>
                    Ada &amp; Tobi&apos;s
                    <br />
                    Wedding
                  </h3>
                  <span>86 days to go · Lagos</span>
                  <div className="lp-mini-card">
                    <div className="lp-row">
                      <b>Progress</b>
                      <b>64%</b>
                    </div>
                    <div className="lp-bar">
                      <i style={{ width: "64%" }} />
                    </div>
                  </div>
                  <div className="lp-mini-card">
                    <div className="lp-row">
                      <b>Budget used</b>
                      <b>₦2.1m / ₦5m</b>
                    </div>
                    <div className="lp-bar">
                      <i style={{ width: "42%" }} />
                    </div>
                  </div>
                  <div className="lp-mini-card">
                    <b>Next up</b>
                    <div className="lp-row">
                      <span>Pay caterer balance</span>
                      <span>Fri</span>
                    </div>
                    <div className="lp-row">
                      <span>Send invitations</span>
                      <span>Mon</span>
                    </div>
                  </div>
                </div>
              </div>

              <div className="lp-disco" aria-hidden="true">
                <svg viewBox="-64 -64 128 128">
                  <circle r="61" fill="#55505f" />
                  <g stroke="#4a4553" strokeWidth=".8">
                    <circle r="54" fill="none" stroke="#ffd1ea" strokeOpacity=".45" />
                    <circle r="40" fill="none" stroke="#fff" strokeOpacity=".35" />
                    <circle r="24" fill="none" stroke="#ffd1ea" strokeOpacity=".4" />
                    <line x1="-60" y1="0" x2="60" y2="0" stroke="#fff" strokeOpacity=".35" />
                    <line x1="0" y1="-60" x2="0" y2="60" stroke="#fff" strokeOpacity=".35" />
                    <line x1="-42" y1="-42" x2="42" y2="42" stroke="#ffd1ea" strokeOpacity=".35" />
                    <line x1="42" y1="-42" x2="-42" y2="42" stroke="#ffd1ea" strokeOpacity=".35" />
                  </g>
                  <path d="M30-44l3 11 11 3-11 3-3 11-3-11-11-3 11-3z" fill="#fff" />
                </svg>
              </div>

              <div className="lp-hero-cta">
                <a className="lp-btn pf-cta-float" href="#packages">
                  Get started free
                </a>
                <a className="lp-btn lp-btn-black" href="#packages">
                  See plans
                </a>
              </div>
            </div>
          </div>
        </div>

        {/* ABOUT */}
        <section className="lp-section lp-cream" id="about">
          <div className="lp-wrap lp-split">
            <div className="lp-arch">
              <svg
                viewBox="0 0 300 400"
                preserveAspectRatio="xMidYMid slice"
                role="img"
                aria-label="Illustration of balloons and a celebration cake"
              >
                <rect width="300" height="400" fill="#ffadd9" />
                <g stroke="#161616" strokeWidth="1.5" fill="none">
                  <path d="M85 160q20 70 55 130M160 125q-18 80-15 165M225 175q-45 50-75 115" />
                </g>
                <ellipse cx="85" cy="115" rx="40" ry="48" fill="#7a2e4e" />
                <ellipse cx="164" cy="80" rx="42" ry="50" fill="#fdf4e8" />
                <ellipse cx="226" cy="132" rx="38" ry="46" fill="#161616" />
                <g fill="#fff" opacity=".45">
                  <ellipse cx="71" cy="98" rx="8" ry="14" />
                  <ellipse cx="211" cy="115" rx="7" ry="13" />
                </g>
                <rect y="360" width="300" height="40" fill="#161616" />
                <rect x="70" y="300" width="160" height="60" rx="8" fill="#fdf4e8" />
                <rect x="100" y="252" width="100" height="50" rx="8" fill="#e8a33d" />
                <path d="M70 316q16 22 32 0t32 0 32 0 32 0 32 0v-12H70z" fill="#7a2e4e" />
                <g fill="#161616">
                  <rect x="124" y="228" width="5" height="25" />
                  <rect x="147" y="224" width="5" height="29" />
                  <rect x="170" y="228" width="5" height="25" />
                </g>
                <g fill="#fff">
                  <circle cx="126" cy="221" r="6" />
                  <circle cx="149" cy="217" r="6" />
                  <circle cx="172" cy="221" r="6" />
                </g>
                <path
                  d="M40 220l5 14 14 5-14 5-5 14-5-14-14-5 14-5zM262 240l4 11 11 4-11 4-4 11-4-11-11-4 11-4z"
                  fill="#fff"
                />
              </svg>
            </div>
            <div>
              <h2 className="lp-h2">
                Big days. <em>Zero chaos.</em>
              </h2>
              <p className="lp-sub">Every budget, vendor, RSVP, gift, and photo—unified in one calm workspace.</p>
              <p>
                Stop juggling group chats and scattered spreadsheets. Planfori gives every celebration its own home:
                tailored budgets, checklists, vendor payments, guest RSVPs, a gift registry, a live countdown website,
                and a dedicated QR photo gallery.
              </p>
              <ul className="lp-checks">
                <li>Weddings</li>
                <li>Traditional weddings</li>
                <li>Engagements</li>
                <li>Birthdays</li>
                <li>Bridal &amp; baby showers</li>
                <li>Anniversaries</li>
                <li>Graduations</li>
                <li>Burials &amp; memorials</li>
                <li>Religious celebrations</li>
                <li>Family gatherings</li>
              </ul>
            </div>
          </div>
        </section>

        {/* FEATURES */}
        <section className="lp-section lp-dark" id="features">
          <div className="lp-wrap">
            <p className="lp-script">all-in-one</p>
            <h2 className="lp-h2">
              Built for every <em>milestone</em>
            </h2>
            <div className="lp-grid">
              <article className="lp-feat">
                <h3>Tailored budgets</h3>
                <p>Auto-splits matched to your event type. Adjust any line item and track real spend.</p>
              </article>
              <article className="lp-feat">
                <h3>Custom website &amp; countdown</h3>
                <p>
                  Launch a live <b>name.planfori.com</b> page with a ticking countdown, story, and schedule.
                </p>
              </article>
              <article className="lp-feat">
                <h3>RSVPs &amp; souvenirs</h3>
                <p>Send digital invites, track attendance, and budget takeaway favors for guests.</p>
              </article>
              <article className="lp-feat">
                <h3>Gift registry</h3>
                <p>Share wishlist items and payout details so guests gift or contribute via Paystack.</p>
              </article>
              <article className="lp-feat">
                <h3>Dedicated QR gallery</h3>
                <p>Print table QR cards so guests scan and upload photos live to a dedicated album.</p>
              </article>
              <article className="lp-feat">
                <h3>Vendors &amp; payments</h3>
                <p>Compare quotes, log deposits, and never miss a vendor balance deadline.</p>
              </article>
            </div>
            <div className="lp-strip">
              <PolaroidRings caption="the ceremony" />
              <PolaroidCake caption="the sweet bit" />
              <PolaroidCheers caption="the toast" />
              <PolaroidGifts caption="the gifts" />
            </div>
          </div>
        </section>

        {/* INTERACTIVE BUDGET CALCULATOR */}
        <section className="lp-section lp-cream" id="budget">
          <div className="lp-wrap">
            <p className="lp-script">try it now</p>
            <h2 className="lp-h2">
              See where the <em>money goes</em>
            </h2>
            <p className="lp-lead">
              Enter a budget and see a sample starting split. In the app, you can change every figure.
            </p>
            <div className="lp-planner">
              <div>
                <label className="lp-label" htmlFor="type">
                  Event type
                </label>
                <select
                  id="type"
                  className="lp-field"
                  value={budgetType}
                  onChange={(e) => setBudgetType(e.target.value as BudgetType)}
                >
                  <option value="wedding">Wedding</option>
                  <option value="birthday">Birthday</option>
                  <option value="memorial">Burial / memorial</option>
                </select>
                <label className="lp-label" htmlFor="cur">
                  Currency
                </label>
                <select
                  id="cur"
                  className="lp-field"
                  value={currency}
                  onChange={(e) => setCurrency(e.target.value)}
                >
                  <option value="₦">Nigerian naira (₦)</option>
                  <option value="GH₵">Ghanaian cedi (GH₵)</option>
                </select>
                <label className="lp-label" htmlFor="amt">
                  Total budget
                </label>
                <input
                  id="amt"
                  className="lp-field"
                  inputMode="numeric"
                  value={numericBudget ? numericBudget.toLocaleString("en-US") : ""}
                  onChange={(e) => setRawAmount(e.target.value)}
                />
                <p className="lp-small">
                  These percentages are illustrations, not market prices. Real costs vary by city, season and guest
                  count.
                </p>
              </div>
              <div className="lp-alloc">
                <p className="lp-small">Total budget</p>
                <p className="lp-total" aria-live="polite">
                  {currency}
                  {numericBudget.toLocaleString("en-US")}
                </p>
                <ul>
                  {budgetRows.map((row) => (
                    <li key={row.label}>
                      <div className="lp-row">
                        <span>
                          {row.label} · {row.pct}%
                        </span>
                        <b>
                          {currency}
                          {row.value.toLocaleString("en-US")}
                        </b>
                      </div>
                      <div className="lp-bar">
                        <i style={{ width: `${(row.pct / 35) * 100}%` }} />
                      </div>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        </section>

        {/* HOW IT WORKS */}
        <section className="lp-section lp-dark" id="how">
          <div className="lp-wrap">
            <p className="lp-script">how it works</p>
            <h2 className="lp-h2">
              Planning for yourself, <em>or for clients?</em>
            </h2>
            <div className="lp-tabs" role="tablist">
              <button
                type="button"
                role="tab"
                aria-selected={howTab === "ind"}
                onClick={() => setHowTab("ind")}
              >
                Individuals &amp; families
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={howTab === "pro"}
                onClick={() => setHowTab("pro")}
              >
                Professional planners
              </button>
            </div>
            {howTab === "ind" ? (
              <ol className="lp-steps" role="tabpanel">
                <li>
                  <b>Create your event</b>Add the date, location, guest count and budget.
                </li>
                <li>
                  <b>Split the budget</b>Use the automatic split or set it yourself.
                </li>
                <li>
                  <b>Work the checklist</b>Organise tasks, vendors and bookings.
                </li>
                <li>
                  <b>Share your event site</b>Send RSVP invites, open your gift registry, and print your QR gallery.
                </li>
                <li>
                  <b>Track and celebrate</b>Follow payments, souvenirs, and live guest photos up to event day.
                </li>
              </ol>
            ) : (
              <ol className="lp-steps" role="tabpanel">
                <li>
                  <b>Open your workspace</b>Register as a professional planner.
                </li>
                <li>
                  <b>Add clients</b>Keep each client&apos;s events and budgets separate.
                </li>
                <li>
                  <b>Brief your team</b>Set timelines and assign tasks.
                </li>
                <li>
                  <b>Manage delivery</b>Coordinate vendors, bookings and payments.
                </li>
                <li>
                  <b>Report progress</b>Watch all events and share updates with clients.
                </li>
              </ol>
            )}
          </div>
        </section>

        {/* PACKAGES */}
        <section className="lp-section lp-cream" id="packages">
          <div className="lp-wrap">
            <p className="lp-script">14-day free trial on all plans</p>
            <h2 className="lp-h2">
              Simple pricing for <em>every event</em>
            </h2>
            <p className="lp-lead">
              Start any plan free for 14 days. Zero commission on vendor bookings—cancel anytime.
            </p>
            <div className="lp-grid plans">
              <div className="lp-plan">
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", gap: 8 }}>
                  <h3>Starter</h3>
                  <strong style={{ fontSize: 24, fontWeight: 900 }}>$9<span style={{ fontSize: 13, fontWeight: 600 }}>/mo</span></strong>
                </div>
                <p>14-day free trial · For focused planning</p>
                <ul>
                  <li>Event workspace &amp; countdown</li>
                  <li>Smart budget &amp; expense tracking</li>
                  <li>Tailored event checklist</li>
                  <li>Progress dashboard</li>
                </ul>
                <Link className="lp-btn lp-btn-black" href="/auth?plan=starter">
                  Start 14-day free trial
                </Link>
              </div>
              <div className="lp-plan hot">
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", gap: 8 }}>
                  <h3>Premium</h3>
                  <strong style={{ fontSize: 24, fontWeight: 900 }}>$24<span style={{ fontSize: 13, fontWeight: 600 }}>/mo</span></strong>
                </div>
                <p>14-day free trial · Most popular</p>
                <ul>
                  <li>Everything in Starter</li>
                  <li>Vendor &amp; payment tracking</li>
                  <li>Custom event website &amp; RSVPs</li>
                  <li>Gift registry &amp; souvenirs</li>
                  <li>Dedicated QR digital gallery</li>
                </ul>
                <Link className="lp-btn pf-cta-float" href="/auth?plan=premium">
                  Start 14-day free trial
                </Link>
              </div>
              <div className="lp-plan">
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", gap: 8 }}>
                  <h3>Concierge</h3>
                  <strong style={{ fontSize: 24, fontWeight: 900 }}>$59<span style={{ fontSize: 13, fontWeight: 600 }}>/mo</span></strong>
                </div>
                <p>14-day free trial · Priority support</p>
                <ul>
                  <li>Everything in Premium</li>
                  <li>Dedicated planning coordination</li>
                  <li>Priority onboarding &amp; setup</li>
                </ul>
                <Link className="lp-btn lp-btn-black" href="/auth?plan=concierge">
                  Start 14-day free trial
                </Link>
              </div>
            </div>
            <div className="lp-duo">
              <div className="lp-plan">
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", gap: 8 }}>
                  <h3>Planners</h3>
                  <strong style={{ fontSize: 22, fontWeight: 900 }}>$49<span style={{ fontSize: 13, fontWeight: 600 }}>/mo</span></strong>
                </div>
                <ul>
                  <li>14-day free trial included</li>
                  <li>Unlimited client workspaces</li>
                  <li>Team tasks &amp; client reporting</li>
                </ul>
                <Link className="lp-btn lp-btn-black" href="/auth?plan=planners">
                  Start 14-day free trial
                </Link>
              </div>
              <div className="lp-plan">
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", gap: 8 }}>
                  <h3>Vendors</h3>
                  <strong style={{ fontSize: 22, fontWeight: 900 }}>Free</strong>
                </div>
                <ul>
                  <li>Business profile &amp; portfolio</li>
                  <li>Direct enquiry &amp; quote tools</li>
                  <li>Optional promoted listings</li>
                </ul>
                <Link className="lp-btn lp-btn-black" href="/vendor/auth">
                  Get started free
                </Link>
              </div>
            </div>
          </div>
        </section>

        {/* FAQ */}
        <section className="lp-section lp-dark" id="faq">
          <div className="lp-wrap lp-split">
            <div>
              <p className="lp-script">good to know</p>
              <h2 className="lp-h2">
                Questions, <em>answered</em>
              </h2>
              <p className="lp-lead">Everything you need to know before starting your 14-day free trial.</p>
            </div>
            <div>
              {FAQS.map(([q, a], idx) => (
                <div className="lp-faq-item" key={q}>
                  <button
                    type="button"
                    className="lp-faq-btn"
                    aria-expanded={openFaq === idx}
                    onClick={() => setOpenFaq(openFaq === idx ? null : idx)}
                  >
                    <span>{q}</span>
                    <span>{openFaq === idx ? "–" : "+"}</span>
                  </button>
                  {openFaq === idx ? <p>{a}</p> : null}
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* CONTACT & CUSTOM EVENT REQUEST */}
        <section className="lp-section lp-pink" id="contact">
          <div className="lp-wrap lp-split">
            <div>
              <h2 className="lp-h2">
                Need our team <em>to plan it with you?</em>
              </h2>
              <p className="lp-lead">
                Looking for hands-on event coordination, a custom corporate package, or have a question? Send us a
                message and our team will reach right out.
              </p>
              <div style={{ marginTop: 22 }}>
                <p className="lp-label" style={{ marginBottom: 8 }}>
                  Mobile Apps Coming Soon
                </p>
                <div className="lp-stores" style={{ marginTop: 0 }}>
                  <span className="lp-store">
                    <small>Coming soon to</small>Google Play
                  </span>
                  <span className="lp-store">
                    <small>Coming soon to the</small>App Store
                  </span>
                </div>
              </div>
            </div>

            <form className="lp-form" onSubmit={handleFormSubmit}>
              <div className="lp-two">
                <div>
                  <label className="lp-label" htmlFor="name">
                    Name
                  </label>
                  <input
                    id="name"
                    className="lp-field"
                    placeholder="Your full name"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    required
                    minLength={2}
                    autoComplete="name"
                  />
                </div>
                <div>
                  <label className="lp-label" htmlFor="email">
                    Email
                  </label>
                  <input
                    id="email"
                    className="lp-field"
                    type="email"
                    placeholder="you@example.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    required
                    autoComplete="email"
                  />
                </div>
                <div>
                  <label className="lp-label" htmlFor="role">
                    I am a
                  </label>
                  <select
                    id="role"
                    className="lp-field"
                    value={audience}
                    onChange={(e) => setAudience(e.target.value)}
                    required
                  >
                    <option value="individual">Host / Individual</option>
                    <option value="planner">Professional Planner / Team</option>
                  </select>
                </div>
                <div>
                  <label className="lp-label" htmlFor="country">
                    Country
                  </label>
                  <select
                    id="country"
                    className="lp-field"
                    value={country}
                    onChange={(e) => setCountry(e.target.value)}
                    required
                  >
                    {COUNTRIES.map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="lp-two">
                <div>
                  <label className="lp-label" htmlFor="event_type">
                    How can we help?
                  </label>
                  <select
                    id="event_type"
                    className="lp-field"
                    value={eventType}
                    onChange={(e) => setEventType(e.target.value)}
                    required
                  >
                    <option value="" disabled>
                      Choose a topic
                    </option>
                    <option>Full-service / Concierge event planning</option>
                    <option>Wedding / Traditional celebration</option>
                    <option>Corporate / Custom enterprise request</option>
                    <option>Birthday / Private milestone</option>
                    <option>Vendor partnership or question</option>
                  </select>
                </div>
                <div>
                  <label className="lp-label" htmlFor="pkg">
                    Plan interest (optional)
                  </label>
                  <select
                    id="pkg"
                    className="lp-field"
                    value={selectedPlan}
                    onChange={(e) => setSelectedPlan(e.target.value)}
                  >
                    <option value="concierge">Concierge ($59/mo)</option>
                    <option value="premium">Premium ($24/mo)</option>
                    <option value="starter">Starter ($9/mo)</option>
                    <option value="not_sure">Custom / Not sure</option>
                  </select>
                </div>
              </div>

              <label className="lp-label" htmlFor="details">
                Tell us about your event or request
              </label>
              <textarea
                id="details"
                className="lp-field"
                style={{ height: 92, padding: "10px 14px", resize: "vertical" }}
                placeholder="Share your event date, guest count, or what you'd like our team to help organize..."
                value={requestDetails}
                onChange={(e) => setRequestDetails(e.target.value)}
              />

              <button
                type="submit"
                className="lp-btn lp-btn-black pf-cta-float"
                style={{ width: "100%" }}
                disabled={formStatus === "sending"}
              >
                {formStatus === "sending" ? "Sending..." : "Send request to our team"}
              </button>
              <p className="lp-small" style={{ marginTop: 10 }}>
                Prefer to plan it yourself?{" "}
                <a href="#packages" style={{ fontWeight: 800, textDecoration: "underline" }}>
                  Get started free
                </a>{" "}
                with a 14-day trial.
              </p>
              {formMessage ? (
                <p role="status" style={{ marginTop: 12, fontWeight: 800, fontSize: 14 }}>
                  {formMessage}
                </p>
              ) : null}
            </form>
          </div>
        </section>
      </main>

      <div
        className={`pf-floating-dock ${showFloatingDock ? "pf-floating-dock-visible" : "pf-floating-dock-hidden"
          }`}
        aria-label="Quick actions"
      >
        <a
          className="lp-btn"
          href="#packages"
          style={{ padding: "10px 18px", fontSize: 13 }}
        >
          Get Started Free
        </a>
        <a
          className="lp-btn lp-btn-black"
          href="#contact"
          style={{ padding: "10px 18px", fontSize: 13, borderColor: "rgba(255,255,255,0.22)" }}
        >
          Contact Team
        </a>
      </div>

      <footer className="lp-dark lp-footer">
        <div className="lp-wrap">
          <p className="lp-script" style={{ textAlign: "center" }}>
            every event, planned for you
          </p>
          <div className="lp-big" aria-hidden="true">
            PLANFORI
          </div>
          <div className="lp-foot">
            <span>© 2026 Planfori</span>
            <span>Events · Websites · Registries</span>
            <a href="#top">Back to top ↑</a>
          </div>
        </div>
      </footer>
    </>
  )
}
