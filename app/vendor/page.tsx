import type { Metadata } from "next"
import Link from "next/link"
import { ArrowRight, Camera, CheckCircle2, Gift, MessageSquare, ShieldCheck, Star, TrendingUp } from "lucide-react"

export const metadata: Metadata = {
  title: "Planfori for Vendors — Showcase Portfolio, Souvenirs & Get Booked Free",
  description:
    "Join Planfori Vendor Portal for free. Upload portfolio photos and videos, list souvenir packages, receive client ratings, and connect directly with event hosts and planners.",
}

const VENDOR_BENEFITS = [
  {
    icon: Camera,
    title: "Photo & Video Portfolio",
    desc: "Upload high-resolution photos and event highlight reels so hosts and planners can see your craft before reaching out.",
  },
  {
    icon: Gift,
    title: "Souvenir & Package Catalog",
    desc: "List your custom party favors, hampers, and service packages with clear pricing or custom quote options.",
  },
  {
    icon: Star,
    title: "Verified Client Ratings",
    desc: "Build trust fast with real reviews and star ratings from couples, hosts, and professional planners.",
  },
  {
    icon: MessageSquare,
    title: "Direct Inquiries, Zero Commission",
    desc: "Hosts and planners contact you directly from the directory—keep 100% of your booking revenue.",
  },
]

const VENDOR_CATEGORIES = [
  "Photography & Videography",
  "Event Decor & Styling",
  "Catering & Drinks",
  "Cakes & Desserts",
  "MC, DJ & Live Music",
  "Venues & Marquees",
  "Aso-Ebi & Fashion",
  "Souvenirs & Gifting",
]

export default function VendorLandingPage() {
  return (
    <div className="min-h-screen flex flex-col">
      {/* Header */}
      <header className="lp-dark border-b border-white/10 sticky top-0 z-30">
        <div className="lp-wrap flex items-center justify-between py-4 gap-4">
          <div className="flex items-center gap-3">
            <Link href="/" className="lp-logo" aria-label="Planfori home">
              PLAN<b>FORI</b>
            </Link>
            <span className="px-2.5 py-1 rounded-full bg-white/10 text-[#ffadd9] text-[11px] font-extrabold uppercase tracking-wider">
              For Vendors
            </span>
          </div>
          <div className="flex items-center gap-2.5">
            <Link href="/vendor/auth?mode=signin" className="lp-btn lp-btn-outline-light" style={{ padding: "10px 18px", fontSize: 13 }}>
              Log in
            </Link>
            <Link href="/vendor/auth" className="lp-btn pf-cta-float" style={{ padding: "10px 18px", fontSize: 13 }}>
              Join Free
            </Link>
          </div>
        </div>
      </header>

      <main className="flex-1">
        {/* Hero */}
        <section className="lp-dark py-16 sm:py-24 px-5 border-b border-white/10">
          <div className="lp-wrap max-w-5xl mx-auto text-center space-y-6">
            <span className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-white/10 border border-white/15 text-[#ffadd9] text-xs font-extrabold uppercase tracking-wider">
              <ShieldCheck size={14} /> Free Forever for Event Vendors
            </span>
            <h1 className="text-4xl sm:text-6xl font-black text-white leading-[1.05] tracking-tight">
              Get discovered by hosts &amp; planners{" "}
              <span className="text-[#ffadd9]">ready to book.</span>
            </h1>
            <p className="text-base sm:text-lg text-[#d5d2d6] max-w-2xl mx-auto leading-relaxed">
              Create your free Planfori Vendor Studio in minutes. Showcase photos and videos of your best work, list souvenir packages, and receive direct inquiries with zero booking commission.
            </p>
            <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
              <Link href="/vendor/auth" className="lp-btn pf-cta-float">
                Create Free Vendor Account <ArrowRight size={16} />
              </Link>
              <Link href="/vendor/auth?mode=signin" className="lp-btn lp-btn-outline-light">
                Sign In to Vendor Studio
              </Link>
            </div>
            <div className="flex flex-wrap items-center justify-center gap-5 pt-4 text-xs text-[#d5d2d6]">
              <span className="inline-flex items-center gap-1.5">
                <CheckCircle2 size={14} className="text-[#ffadd9]" /> 0% commission on bookings
              </span>
              <span className="inline-flex items-center gap-1.5">
                <CheckCircle2 size={14} className="text-[#ffadd9]" /> Photo &amp; video portfolio
              </span>
              <span className="inline-flex items-center gap-1.5">
                <CheckCircle2 size={14} className="text-[#ffadd9]" /> Instant directory listing
              </span>
            </div>
          </div>
        </section>

        {/* Benefits */}
        <section className="lp-section lp-cream">
          <div className="lp-wrap max-w-5xl mx-auto space-y-10">
            <div className="text-center space-y-2">
              <p className="lp-script">Built for event pros</p>
              <h2 className="lp-h2">
                Everything you need to <em>stand out</em>
              </h2>
            </div>
            <div className="grid sm:grid-cols-2 gap-5">
              {VENDOR_BENEFITS.map((item) => {
                const Icon = item.icon
                return (
                  <div
                    key={item.title}
                    className="p-6 rounded-3xl bg-white border-2 border-[#161616] shadow-[6px_6px_0_#161616] space-y-3"
                  >
                    <span className="w-11 h-11 rounded-2xl bg-[#161616] text-[#ffadd9] inline-flex items-center justify-center">
                      <Icon size={20} />
                    </span>
                    <h3 className="text-lg font-extrabold text-[#161616]">{item.title}</h3>
                    <p className="text-sm text-[#475467] leading-relaxed">{item.desc}</p>
                  </div>
                )
              })}
            </div>
          </div>
        </section>

        {/* Categories + How it works */}
        <section className="lp-section bg-white border-t border-[#161616]/10">
          <div className="lp-wrap max-w-5xl mx-auto grid lg:grid-cols-12 gap-8 items-center">
            <div className="lg:col-span-6 space-y-4">
              <span className="pf-chip pf-chip-pink">All Vendor Categories</span>
              <h2 className="text-3xl font-extrabold text-[#161616]">
                Whether you style, cater, capture, or host—you belong here.
              </h2>
              <p className="text-sm text-[#475467] leading-relaxed">
                Planners and couples actively search Planfori while building their budgets and shortlists. List your starting price, city, and past work to appear right where decisions happen.
              </p>
              <div className="flex flex-wrap gap-2 pt-1">
                {VENDOR_CATEGORIES.map((cat) => (
                  <span
                    key={cat}
                    className="px-3 py-1.5 rounded-full bg-[#fdf4e8] border border-[#161616]/20 text-xs font-bold text-[#161616]"
                  >
                    {cat}
                  </span>
                ))}
              </div>
            </div>

            <div className="lg:col-span-6 p-6 rounded-3xl bg-[#161616] text-white space-y-4">
              <div className="flex items-center gap-2 text-[#ffadd9] text-xs font-extrabold uppercase tracking-wider">
                <TrendingUp size={15} /> Get started in 3 steps
              </div>
              <div className="space-y-3">
                {[
                  ["1. Create your free vendor account", "Sign up with Google or email in seconds—no card required."],
                  ["2. Publish your business profile", "Add your category, city, starting price, and portfolio photos or videos."],
                  ["3. Receive inquiries & ratings", "Get shortlisted by hosts and agencies planning weddings, birthdays, and corporate events."],
                ].map(([title, desc]) => (
                  <div key={title} className="p-3.5 rounded-2xl bg-white/10 border border-white/10">
                    <div className="text-sm font-extrabold text-white">{title}</div>
                    <div className="text-xs text-[#d5d2d6] mt-0.5">{desc}</div>
                  </div>
                ))}
              </div>
              <Link href="/vendor/auth" className="lp-btn pf-cta-float w-full">
                Launch Your Vendor Studio Free <ArrowRight size={15} />
              </Link>
            </div>
          </div>
        </section>
      </main>

      <footer className="lp-dark py-8 px-5 border-t border-white/10">
        <div className="lp-wrap max-w-5xl mx-auto flex flex-wrap items-center justify-between gap-4 text-xs text-[#d5d2d6]">
          <Link href="/" className="lp-logo" style={{ fontSize: 18 }}>
            PLAN<b>FORI</b>
          </Link>
          <div className="flex items-center gap-4">
            <Link href="/" className="hover:text-white">
              Main Site
            </Link>
            <Link href="/vendor/auth" className="hover:text-white">
              Vendor Sign Up
            </Link>
            <Link href="/vendor/auth?mode=signin" className="hover:text-white">
              Vendor Sign In
            </Link>
          </div>
        </div>
      </footer>
    </div>
  )
}
