"use client"

import { useEffect, useState } from "react"
import Link from "next/link"
import {
  ArrowDown,
  ArrowRight,
  ArrowUpRight,
  Check,
  CheckCircle2,
  ChevronDown,
  CircleDollarSign,
  Clock3,
  Compass,
  Gift,
  Heart,
  Layers3,
  ListChecks,
  Menu,
  PieChart,
  Smartphone,
  Sparkles,
  Users,
  X,
} from "lucide-react"
import ChecklistShowcase from "@/components/checklist-showcase"
import { COUNTRIES } from "@/lib/countries"

const features = [
  {
    icon: Sparkles,
    title: "Multiple events, one account",
    description: "Create separate workspaces for weddings, birthdays, burials, or client celebrations without mixing details.",
  },
  {
    icon: CircleDollarSign,
    title: "Automated & manual budgets",
    description: "Auto-split your overall budget across categories or allocate manually—edit anytime and spot overruns early.",
  },
  {
    icon: ListChecks,
    title: "Guided checklists & tasks",
    description: "Start with event-specific checklists, add custom tasks, set deadlines, and track what is done.",
  },
  {
    icon: Compass,
    title: "Vendor discovery & shortlists",
    description: "Explore venues, caterers, photographers, DJs, and souvenir suppliers—then compare quotes side by side.",
  },
  {
    icon: Layers3,
    title: "Bookings & payment tracking",
    description: "Record vendor quotations, track booking statuses, log deposits, and monitor every outstanding balance.",
  },
  {
    icon: Users,
    title: "Guest list & experience",
    description: "Group guests, track invitations, monitor RSVPs, record special requirements, and check attendance.",
  },
  {
    icon: Gift,
    title: "Guest gifts & souvenirs",
    description: "Plan event souvenirs, estimate quantities from your guest count, manage suppliers, and track deliveries.",
  },
  {
    icon: PieChart,
    title: "Combined Event Overview",
    description: "See your event countdown, milestones, deadlines, budget use, and progress report in one unified view.",
  },
]

const steps = [
  ["01", "Create your event", "Choose your event type, date, location, and estimated guest count."],
  ["02", "Set & allocate your budget", "Let Planfori auto-allocate funds across categories, distribute and adjust every penny."],
  ["03", "Coordinate tasks & vendors", "Work through your tailored checklist, shortlist vendors, and record bookings and deposit deadlines."],
  ["04", "Delight guests & track progress", "Organize RSVPs, plan guest souvenirs, and monitor your entire event from one calm overview."],
]

const packages = [
  {
    name: "Starter",
    price: "₦9,900",
    suffix: "per event",
    description: "The essentials for a personal celebration that feels wonderfully under control.",
    features: ["Event creation & workspace", "Basic budget management", "Event checklist & tasks", "Basic progress monitoring"],
    popular: false,
  },
  {
    name: "Premium",
    price: "₦24,900",
    suffix: "per event",
    description: "Full planning control for the details, vendors, guests, and payments behind your day.",
    features: ["Automated & manual budget tools", "Vendor discovery & bookings", "Payment record tracking", "Guest experience & souvenir planning"],
    popular: true,
  },
  {
    name: "Concierge",
    price: "₦49,900",
    suffix: "per event",
    description: "Enhanced coordination tools and dedicated support for major, multi-part celebrations.",
    features: ["Everything in Premium", "Enhanced coordination tools", "Multi-event collaboration", "Dedicated planning support"],
    popular: false,
  },
]

const faqs = [
  [
    "Is the Planfori mobile app available to download yet?",
    "Not yet; we are currently in pre-launch development for Android (Google Play Store) and iOS (Apple App Store). Join the early-access list to be notified first when the app opens for testing.",
  ],
  [
    "Can I manage multiple events or clients from one account?",
    "Yes. Individuals can organize multiple personal events under one account, each in its own separate workspace. Professional event planners also get a dedicated workspace to manage multiple clients, events, and team tasks without mixing data.",
  ],
  [
    "Does joining early access cost anything?",
    "No. Joining the early-access list and sharing your package preference is completely free. We do not collect payments or deposits on this page.",
  ],
  [
    "How does budget allocation and payment tracking work?",
    "Enter your overall budget and let Planfori auto-allocate funds across categories, or allocate manually and adjust anytime.",
  ],
  [
    "Who is Planfori built for?",
    "Both individuals managing one or multiple personal events under a single account, and professional event planners managing multiple clients, events, and teams.",
  ],
]

function track(event: string) {
  if (typeof window !== "undefined") {
    window.dispatchEvent(new CustomEvent("gatherly:track", { detail: { event } }))
  }
}

function Brand({ light = false }: { light?: boolean }) {
  return (
    <a className={`brand ${light ? "brand-light" : ""}`} href="#top" aria-label="Planfori home">
      <span className="brand-mark">
        <span />
        <span />
        <span />
      </span>
      <span>Planfori</span>
    </a>
  )
}

function GooglePlayIcon() {
  return (
    <svg width="20" height="22" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path d="M3.6 2.3C3.2 2.7 3 3.3 3 4.1v15.8c0 .8.2 1.4.6 1.8l.1.1 8.8-8.8v-.2L3.7 2.2l-.1.1z" fill="#32BBFF" />
      <path d="M15.4 15.9l-2.9-2.9v-.2l2.9-2.9.1.1 3.5 2c1 .6 1 1.5 0 2.1l-3.5 2-.1-.1z" fill="#FFCE00" />
      <path d="M15.5 15.8L12.5 12.8 3.6 21.7c.3.3.9.4 1.6 0l10.3-5.9z" fill="#F04E37" />
      <path d="M15.5 8.2L5.2 2.3c-.7-.4-1.3-.3-1.6 0l8.9 8.9 3-3z" fill="#36A875" />
    </svg>
  )
}

function AppleIcon() {
  return (
    <svg width="19" height="22" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="M17.05 20.28c-.98.95-2.05.8-3.08.35-1.09-.46-2.09-.48-3.24 0-1.44.62-2.2.44-3.06-.35C2.79 15.25 3.51 7.59 9.05 7.31c1.35.07 2.29.74 3.08.8 1.18-.24 2.31-.93 3.57-.84 1.51.12 2.65.72 3.4 1.8-3.12 1.87-2.38 5.98.48 7.13-.57 1.5-1.31 2.99-2.54 4.09l.01-.01zM12.03 7.25c-.15-2.23 1.66-4.07 3.74-4.25.29 2.58-2.34 4.5-3.74 4.25z" />
    </svg>
  )
}

function StoreBadges({ light = false }: { light?: boolean }) {
  return (
    <div className="store-badges-wrap">
      <div className="store-badges-label">
        <Smartphone size={14} aria-hidden="true" />
        <span>Mobile App</span>
        <span className="store-soon-pill">Coming Soon</span>
      </div>
      <div className="store-badges-row">
        <a
          href="#waitlist"
          className={`store-badge ${light ? "store-badge-light" : ""}`}
          onClick={() => track("store_badge_google_play_click")}
          aria-label="Google Play Store — Coming Soon, join early access"
        >
          <GooglePlayIcon />
          <span className="store-badge-text">
            <small>Coming soon on</small>
            <strong>Google Play</strong>
          </span>
        </a>
        <a
          href="#waitlist"
          className={`store-badge ${light ? "store-badge-light" : ""}`}
          onClick={() => track("store_badge_app_store_click")}
          aria-label="Apple App Store — Coming Soon, join early access"
        >
          <AppleIcon />
          <span className="store-badge-text">
            <small>Coming soon on</small>
            <strong>App Store</strong>
          </span>
        </a>
      </div>
    </div>
  )
}

function DashboardPreview() {
  return (
    <div className="dashboard-shell" aria-label="Illustrative preview of the Planfori mobile and event workspace">
      <div className="dash-top">
        <div className="dash-brand">
          <span className="brand-mark mini">
            <span />
            <span />
            <span />
          </span>{" "}
          Planfori
        </div>
        <div className="dash-search">⌕ &nbsp; Search your event workspace</div>
        <div className="dash-avatar">A</div>
      </div>
      <div className="dash-body">
        <aside className="dash-sidebar">
          <span className="side-label">WORKSPACE</span>
          <div className="side-active">▦ &nbsp; Event Overview</div>
          <div>◌ &nbsp; Budget</div>
          <div>☷ &nbsp; Tasks</div>
          <div>◉ &nbsp; Vendors</div>
          <div>◷ &nbsp; Bookings &amp; Pay</div>
          <div>♡ &nbsp; Guest Experience</div>
          <div className="side-label side-lower">MY EVENTS</div>
          <div>✳ &nbsp; Amara’s wedding</div>
          <div>◈ &nbsp; Dad’s 60th</div>
        </aside>
        <div className="dash-content">
          <div className="dash-greeting">
            <div>
              <span className="eyebrow">SATURDAY, 18 OCTOBER 2026</span>
              <h3>
                Good morning, Amara{" "}
                <span>
                  <Sparkles size={12} aria-hidden="true" />
                </span>
              </h3>
              <p>Your celebration is coming together beautifully.</p>
            </div>
            <button className="dash-action" type="button">
              + Add task
            </button>
          </div>
          <div className="dash-event">
            <div className="event-photo">
              <span className="photo-pill">DEDICATED WORKSPACE</span>
              <strong>Amara &amp; Tunde</strong>
              <small>Wedding celebration · Lagos</small>
            </div>
            <div className="event-count">
              <span className="eyebrow">COUNTING DOWN</span>
              <b>
                142 <small>days to go</small>
              </b>
              <div className="count-progress">
                <span />
              </div>
              <small>68% overall progress</small>
            </div>
          </div>
          <div className="dash-stats">
            <div>
              <span>AUTO + MANUAL BUDGET</span>
              <strong>
                ₦4.2m <em>of ₦6m</em>
              </strong>
              <i>
                <b style={{ width: "70%" }} />
              </i>
              <small>₦1.8m remaining</small>
            </div>
            <div>
              <span>GUESTS &amp; RSVPS</span>
              <strong>
                186 <em>/ 220</em>
              </strong>
              <i>
                <b style={{ width: "84%" }} />
              </i>
              <small>84% confirmed</small>
            </div>
            <div>
              <span>SOUVENIRS</span>
              <strong>
                220 <em>pcs</em>
              </strong>
              <i>
                <b style={{ width: "60%" }} />
              </i>
              <small>Order in progress</small>
            </div>
          </div>
          <div className="dash-bottom">
            <div className="dash-tasks">
              <div className="dash-section-title">
                <b>Up next</b>
                <span>View all ↗</span>
              </div>
              <div className="dash-task">
                <span className="task-check">
                  <Check size={10} />
                </span>
                <span>Confirm venue menu tasting</span>
                <time>Today</time>
              </div>
              <div className="dash-task">
                <span className="task-check" />
                <span>Pay caterer deposit balance</span>
                <time>Aug 12</time>
              </div>
              <div className="dash-task">
                <span className="task-check" />
                <span>Finalize guest souvenir packs</span>
                <time>Aug 18</time>
              </div>
            </div>
            <div className="dash-vendors">
              <div className="dash-section-title">
                <b>Bookings &amp; Pay</b>
                <span>3 of 5</span>
              </div>
              <div className="vendor-row">
                <span className="vendor-icon">✿</span>
                <span>
                  <b>Olive &amp; Ivory</b>
                  <small>Deposit recorded</small>
                </span>
                <span className="booked">Booked</span>
              </div>
              <div className="vendor-row">
                <span className="vendor-icon peach">♫</span>
                <span>
                  <b>Sound Society</b>
                  <small>Balance due Aug 20</small>
                </span>
                <span className="pending">Pending</span>
              </div>
            </div>
          </div>
        </div>
      </div>
      <div className="dashboard-caption">
        <span>
          <span className="caption-dot" /> Every event, neatly separated in one place
        </span>
        <span>Illustrative app preview</span>
      </div>
    </div>
  )
}

function SignupForm({ initialPackage = "starter" }: { initialPackage?: string }) {
  const [packageChoice, setPackageChoice] = useState(initialPackage)
  const [status, setStatus] = useState<"idle" | "sending" | "success" | "error">("idle")

  useEffect(() => {
    function handlePackageSelection(event: Event) {
      const packageName = (event as CustomEvent<{ package: string }>).detail.package
      if (["starter", "premium", "concierge"].includes(packageName)) setPackageChoice(packageName)
    }
    window.addEventListener("gatherly:select-package", handlePackageSelection)
    return () => window.removeEventListener("gatherly:select-package", handlePackageSelection)
  }, [])

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setStatus("sending")
    const form = new FormData(event.currentTarget)
    try {
      const response = await fetch("/api/early-access", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(Object.fromEntries(form.entries())),
      })
      if (!response.ok) throw new Error("Submission failed")
      setStatus("success")
      track("early_access_signup")
    } catch {
      setStatus("error")
    }
  }

  if (status === "success") {
    return (
      <div className="form-success" role="status">
        <span className="success-icon">
          <CheckCircle2 size={24} />
        </span>
        <h3>You’re on the early-access list.</h3>
        <p>
          Thanks for helping shape Planfori. We’ll notify you as soon as the Android and iOS apps are ready for early
          access.
        </p>
        <button
          className="text-button"
          onClick={() => {
            setStatus("idle")
            setPackageChoice("starter")
          }}
        >
          Add another response <ArrowRight size={15} />
        </button>
      </div>
    )
  }

  return (
    <form className="signup-form" onSubmit={submit}>
      <div className="form-row">
        <label>
          Your name
          <input name="name" placeholder="e.g. Amara Okafor" required minLength={2} autoComplete="name" />
        </label>
        <label>
          Email address
          <input name="email" type="email" placeholder="you@example.com" required autoComplete="email" />
        </label>
      </div>
      <div className="form-row">
        <label>
          I’m planning as
          <select name="audience" defaultValue="individual" required>
            <option value="individual">An individual / host</option>
            <option value="planner">A professional planner</option>
          </select>
        </label>
        <label>
          I’m based in
          <select name="country" defaultValue="Nigeria" required>
            {COUNTRIES.map((country) => (
              <option key={country} value={country}>
                {country}
              </option>
            ))}
          </select>
        </label>
      </div>
      <label>
        What are you planning?
        <select name="event_type" defaultValue="" required>
          <option value="" disabled>
            Choose an event type
          </option>
          <option>Wedding</option>
          <option>Birthday or milestone</option>
          <option>Engagement / Bridal or baby shower</option>
          <option>Memorial celebration</option>
          <option>Client events (Professional planner)</option>
          <option>Something else</option>
        </select>
      </label>
      <fieldset className="choice-field">
        <legend>Which proposed package feels closest to what you’d consider?</legend>
        <div className="choice-options">
          {["starter", "premium", "concierge", "not_sure"].map((option) => (
            <label className={packageChoice === option ? "choice selected" : "choice"} key={option}>
              <input
                type="radio"
                name="package_interest"
                value={option}
                checked={packageChoice === option}
                onChange={() => setPackageChoice(option)}
                required
              />
              <span>{option === "not_sure" ? "Not sure yet" : option.charAt(0).toUpperCase() + option.slice(1)}</span>
            </label>
          ))}
        </div>
      </fieldset>
      <fieldset className="choice-field">
        <legend>At the proposed price, would you consider paying for it?</legend>
        <div className="choice-options intent-options">
          {[
            ["yes", "Yes, likely"],
            ["maybe", "Maybe, depends"],
            ["no", "Not at this price"],
          ].map(([value, label]) => (
            <label className="choice" key={value}>
              <input type="radio" name="price_intent" value={value} required />
              <span>{label}</span>
            </label>
          ))}
        </div>
      </fieldset>
      <label className="consent">
        <input type="checkbox" name="updates_opt_in" value="true" required />
        <span>Notify me when the Planfori mobile app launches on Google Play &amp; Apple App Store.</span>
      </label>
      <div className="honeypot" aria-hidden="true">
        <label>
          Leave this empty
          <input name="website" tabIndex={-1} autoComplete="off" />
        </label>
      </div>
      <button className="button button-primary form-submit" type="submit" disabled={status === "sending"}>
        {status === "sending" ? "Joining…" : "Join the early-access list"}
        <ArrowRight size={17} />
      </button>
      {status === "error" && (
        <p className="form-error" role="alert">
          We couldn’t submit your response. Please try again in a moment.
        </p>
      )}
    </form>
  )
}

export default function LandingPage() {
  const [mobileOpen, setMobileOpen] = useState(false)
  const [openFaq, setOpenFaq] = useState<number | null>(0)

  return (
    <main id="top">
      <div className="announcement">
        <span className="announcement-dot" />
        <span>
          Mobile app coming soon to <b>Android &amp; iOS</b>
        </span>
        <a href="#waitlist">
          Join early access <ArrowRight size={13} />
        </a>
      </div>

      <header className="site-header">
        <div className="nav-wrap">
          <Brand />
          <nav className={mobileOpen ? "nav-links nav-open" : "nav-links"} aria-label="Main navigation">
            <a href="#how-it-works" onClick={() => setMobileOpen(false)}>
              How it works
            </a>
            <a href="#features" onClick={() => setMobileOpen(false)}>
              Features
            </a>
            <a href="#for-you" onClick={() => setMobileOpen(false)}>
              Who it’s for
            </a>
            <a href="#pricing" onClick={() => setMobileOpen(false)}>
              Packages
            </a>
          </nav>
          <div className="nav-actions">
            <Link className="button button-outline nav-cta" href="/app" onClick={() => track("nav_web_app_click")}>
              Get Started
            </Link>
            <a className="button button-dark nav-cta" href="#waitlist" onClick={() => track("nav_early_access_click")}>
              Get early access <ArrowUpRight size={15} />
            </a>
            <button
              className="mobile-toggle"
              aria-label={mobileOpen ? "Close menu" : "Open menu"}
              onClick={() => setMobileOpen(!mobileOpen)}
            >
              {mobileOpen ? <X size={22} /> : <Menu size={22} />}
            </button>
          </div>
        </div>
      </header>

      <section className="hero section-wrap">
        <div className="hero-copy">
          <div className="eyebrow hero-eyebrow">
            <span className="sparkle-mark">
              <Sparkles size={13} aria-hidden="true" />
            </span>{" "}
            Every Event. Planned for You.
          </div>
          <h1>
            Plan every event
            <br />
            on your device.
            <br />
            <span>Zero chaos.</span>
          </h1>
          <p className="hero-description">
            An event planning platform for individuals and professional planners; brings
            budgets, checklists, vendors, payments, guests' experience in one place.
          </p>
          <div className="hero-actions">
            <a className="button button-primary" href="#waitlist" onClick={() => track("hero_primary_cta")}>
              Join early access <ArrowRight size={17} />
            </a>
            <Link className="button button-dark" href="/app" onClick={() => track("hero_web_app_click")}>
              Try Interactive Web App <ArrowUpRight size={16} />
            </Link>
            <a className="button button-quiet" href="#how-it-works">
              See how it works <ArrowDown size={15} />
            </a>
          </div>
          <StoreBadges />

        </div>

        <div className="hero-art">
          <div className="art-blob" />
          <div className="hero-photo">
            <div className="photo-overlay">
              <span>EVERY DETAIL, IN ITS PLACE</span>
              <strong>
                From first idea
                <br />
                to event day.
              </strong>
              <div className="photo-spark">✳</div>
            </div>
          </div>
          <DashboardPreview />
          <div className="floating-note">
            <span className="floating-check">
              <Check size={14} />
            </span>
            <span>
              <b>Budget &amp; tasks on track</b>
              <small>Auto-allocated &amp; editable anytime</small>
            </span>
          </div>
        </div>
      </section>

      <div className="trust-strip">
        <span>BUILT FOR EVERY OCCASION WORTH CELEBRATING</span>
        <div>
          <b>Weddings</b>
          <i aria-hidden="true">
            <Sparkles size={12} />
          </i>
          <b>Birthdays</b>
          <i aria-hidden="true">
            <Sparkles size={12} />
          </i>
          <b>Showers</b>
          <i aria-hidden="true">
            <Sparkles size={12} />
          </i>
          <b>Memorials</b>
          <i aria-hidden="true">
            <Sparkles size={12} />
          </i>
          <b>Lots more</b>
        </div>
      </div>

      <section className="problem-section section-wrap">
        <div className="section-kicker">
          <span>01</span> THE PROBLEM WE’RE SOLVING
        </div>
        <div className="problem-grid">
          <div>
            <h2>
              Planning an event should be <em>exciting.</em>
              <br />
              Not exhausting.
            </h2>
            <p>
              Right now, one vendor quote is buried in WhatsApp, your budget is in an outdated spreadsheet, and task
              reminders live in notebooks and phone calls.
            </p>
            <p>
              For professional planners managing multiple clients at once, that fragmentation multiplies fast. Planfori
              replaces scattered tools with one structured mobile workspace.
            </p>
          </div>
          <div className="chaos-card">
            <div className="chaos-top">
              <span>THE “WHERE DID I SAVE THAT?” SYSTEM</span>
              <span className="chaos-cross">×</span>
            </div>
            <div className="chaos-item chat">
              <span>◉</span>
              <div>
                <b>WhatsApp threads</b>
                <small>“Did we confirm the caterer’s deposit?”</small>
              </div>
              <span className="chaos-badge">27 unread</span>
            </div>
            <div className="chaos-item sheet">
              <span>▦</span>
              <div>
                <b>Budget-final-v7.xlsx</b>
                <small>Updated… sometime last week</small>
              </div>
              <span className="chaos-badge">Out of sync</span>
            </div>
            <div className="chaos-item note">
              <span>✎</span>
              <div>
                <b>Scattered notebooks</b>
                <small>“Souvenir count &amp; guest RSVPs?”</small>
              </div>
              <span className="chaos-badge">Lost</span>
            </div>
            <div className="chaos-arrow">
              <span>All of it.</span>
              <ArrowDown size={16} />
              <b>Finally organized in Planfori.</b>
            </div>
          </div>
        </div>
      </section>

      <section className="platform-section">
        <div className="section-wrap platform-wrap">
          <div className="section-kicker light-kicker">
            <span>02</span> ONE CALM WORKSPACE
          </div>
          <div className="platform-heading">
            <div>
              <h2>
                Less chasing.
                <br />
                <em>Enjoy the build-up.</em>
              </h2>
            </div>

          </div>
          <div className="platform-points">
            <div>
              <CheckCircle2 />
              <span>
                <b>Automated + manual budgets</b>
                <small>Suggested splits, edit anytime</small>
              </span>
            </div>
            <div>
              <CheckCircle2 />
              <span>
                <b>Combined Event Overview</b>
                <small>Timeline, milestones &amp; reports together</small>
              </span>
            </div>
            <div>
              <CheckCircle2 />
              <span>
                <b>Guest Experience &amp; Souvenirs</b>
                <small>RSVPs, gifts, quantities &amp; deliveries</small>
              </span>
            </div>
          </div>
          <div className="platform-preview">
            <DashboardPreview />
          </div>

        </div>
      </section>

      <ChecklistShowcase />


      <section className="steps-section" id="how-it-works">
        <div className="section-wrap">
          <div className="section-kicker">
            <span>04</span> HOW PLANFORI WORKS
          </div>
          <div className="section-heading steps-heading">
            <h2>
              Big occasion.
              <br />
              <em>Clear, doable steps.</em>
            </h2>
            <p>A guided workflow from your first event idea to event day.</p>
          </div>
          <div className="steps-line">
            {steps.map(([number, title, desc]) => (
              <article className="step-card" key={number}>
                <div className="step-number">
                  {number}
                  <span />
                </div>
                <h3>{title}</h3>
                <p>{desc}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="audience-section section-wrap" id="for-you">
        <div className="section-kicker">
          <span>05</span> WE WHO SERVE
        </div>
        <div className="audience-grid">
          <article className="audience-card audience-host">
            <div className="audience-topline">
              <span>01 / INDIVIDUALS &amp; FAMILIES</span>
              <Heart size={18} />
            </div>
            <div className="audience-visual host-visual">
              <div className="host-image" />
              <div className="host-note">
                <span>✳</span> YOUR CELEBRATIONS
                <br />
                <b>Multiple events, one account.</b>
              </div>
            </div>
            <h2>
              Plan your own
              <br />
              kind of unforgettable.
            </h2>
            <p>
              Weddings, traditional ceremonies, birthdays, bridal showers, or family gatherings. Keep budgets, tasks,
              vendors, guests, and souvenirs organized without the overwhelm.
            </p>
            <ul>
              <li>
                <Check /> Automated or manual budget allocation
              </li>
              <li>
                <Check /> Event-specific checklists &amp; reminders
              </li>
              <li>
                <Check /> Guests, RSVPs &amp; souvenir planning
              </li>
            </ul>
            <a
              className="button button-light"
              href="#waitlist"
              onClick={() => track("audience_individual_cta")}
            >
              Join as an individual <ArrowRight size={16} />
            </a>
          </article>

          <article className="audience-card audience-pro">
            <div className="audience-topline">
              <span>02 / PROFESSIONAL EVENT PLANNERS</span>
              <Layers3 size={18} />
            </div>
            <div className="audience-visual pro-visual">
              <div className="mini-board">
                <span>CLIENT &amp; EVENT PORTFOLIO</span>
                <div>
                  <i />
                  <b>Okafor–James Wedding</b>
                  <small>68%</small>
                  <em>
                    <b />
                  </em>
                </div>
                <div>
                  <i />
                  <b>Arise Brand Dinner</b>
                  <small>42%</small>
                  <em>
                    <b />
                  </em>
                </div>
                <div>
                  <i />
                  <b>Chika’s 40th</b>
                  <small>81%</small>
                  <em>
                    <b />
                  </em>
                </div>
              </div>
              <span className="pro-spark">✳</span>
            </div>
            <h2>
              Manage clients.
              <br />
              Not another spreadsheet.
            </h2>
            <p>
              Run your event-planning operations from one structured workspace; tracking client profiles, separate
              budgets, team tasks, vendor bookings, and payment records.
            </p>
            <ul>
              <li>
                <Check /> Multiple clients &amp; active events
              </li>
              <li>
                <Check /> Client-specific budgets &amp; payment logs
              </li>
              <li>
                <Check /> Team task assignments &amp; progress reports
              </li>
            </ul>
            <a className="button button-dark" href="#waitlist" onClick={() => track("audience_planner_cta")}>
              Join as a planner <ArrowRight size={16} />
            </a>
          </article>
        </div>
      </section>

      <section className="pricing-section section-wrap" id="pricing">
        <div className="section-kicker">
          <span>07</span> PROPOSED PACKAGES
        </div>
        <div className="pricing-intro">
          <div>
            <h2>
              Explore our <em>Packages.</em>
            </h2>
          </div>

        </div>
        <div className="pricing-grid">
          {packages.map((pkg) => (
            <article className={`price-card ${pkg.popular ? "price-featured" : ""}`} key={pkg.name}>
              {pkg.popular && <div className="popular-tag">MOST POPULAR</div>}
              <div className="price-name">{pkg.name}</div>
              <p className="price-desc">{pkg.description}</p>
              <div className="price-amount">
                {pkg.price}
                <span> {pkg.suffix}</span>
              </div>
              <div className="price-rule" />
              <ul>
                {pkg.features.map((item) => (
                  <li key={item}>
                    <Check size={15} />
                    {item}
                  </li>
                ))}
              </ul>
              <a
                className={`button ${pkg.popular ? "button-primary" : "button-outline"}`}
                href="#waitlist"
                onClick={() => {
                  track(`pricing_interest_${pkg.name.toLowerCase()}`)
                  window.dispatchEvent(
                    new CustomEvent("gatherly:select-package", { detail: { package: pkg.name.toLowerCase() } })
                  )
                }}
              >
                Express interest <ArrowRight size={16} />
              </a>
            </article>
          ))}
        </div>
      </section>

      <section className="waitlist-section" id="waitlist">
        <div className="section-wrap waitlist-wrap">
          <div className="waitlist-copy">
            <div className="section-kicker light-kicker">
              <span>08</span> EARLY ACCESS
            </div>
            <h2>
              Get notified when
              <br />
              Planfori <em>launches.</em>
            </h2>
            <p>
              Join our early-access list to get first access to the Android and iOS mobile apps
              and help shape our launch features.
            </p>
            <div className="waitlist-perks">
              <div>
                <CheckCircle2 />
                <span>First invite when Google Play &amp; App Store builds go live</span>
              </div>
              <div>
                <CheckCircle2 />
                <span>Share feedback on packages &amp; features</span>
              </div>
              <div>
                <CheckCircle2 />
                <span>Zero payment or commitment required</span>
              </div>
            </div>
            <div className="waitlist-stores">
              <StoreBadges light />
            </div>
          </div>

          <div className="form-card">
            <div className="form-card-heading">
              <span className="form-step">EARLY-ACCESS REGISTRATION</span>

            </div>
            <SignupForm />
          </div>
        </div>
      </section>

      <section className="faq-section section-wrap">
        <div className="section-kicker">
          <span>09</span> FREQUENTLY ASKED QUESTIONS
        </div>
        <div className="faq-grid">
          <div>
            <h2>
              Good questions.
              <br />
              <em>Clear answers.</em>
            </h2>
            <p>Everything you need to know about Planfori’s upcoming mobile app and early-access program.</p>
          </div>
          <div className="faq-list">
            {faqs.map(([question, answer], index) => (
              <div className={`faq-item ${openFaq === index ? "faq-open" : ""}`} key={question}>
                <button aria-expanded={openFaq === index} onClick={() => setOpenFaq(openFaq === index ? null : index)}>
                  <span>{question}</span>
                  <ChevronDown size={18} />
                </button>
                {openFaq === index && <p>{answer}</p>}
              </div>
            ))}
          </div>
        </div>
      </section>

      <footer className="site-footer">
        <div className="footer-main section-wrap">
          <div className="footer-brand">
            <Brand light />
            <p>
              Every Event. Planned for You.
              <br />
              From the first idea to event day, everything in one place.
            </p>
          </div>
          <div className="footer-links">
            <div>
              <span>EXPLORE</span>
              <a href="#how-it-works">How it works</a>
              <a href="#features">Features</a>
              <a href="#pricing">Packages</a>
            </div>
            <div>
              <span>WHO IT’S FOR</span>
              <a href="#for-you">Individuals &amp; families</a>
              <a href="#for-you">Professional planners</a>
              <a href="#waitlist">Early access</a>
            </div>
            <div>
              <span>MOBILE APP (COMING SOON)</span>
              <a href="#waitlist">Google Play Store</a>
              <a href="#waitlist">Apple App Store</a>
              <small>Android &amp; iOS apps in development.</small>
            </div>
          </div>
        </div>
        <div className="footer-bottom section-wrap">
          <span>© 2026 Planfori. Every Event. Planned for You.</span>
          <span>
            Launching in Nigeria &amp; Ghana <span className="footer-heart">✳</span>
          </span>
        </div>
      </footer>
    </main>
  )
}
