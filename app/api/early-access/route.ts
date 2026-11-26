import { NextResponse } from "next/server"
import { db } from "@/lib/db"
import { earlyAccessSignups } from "@/lib/db/schema"
import { COUNTRIES } from "@/lib/countries"

export const runtime = "nodejs"

const packages = new Set(["starter", "premium", "concierge", "not_sure"])
const countries = new Set<string>(COUNTRIES)
const audiences = new Set(["individual", "planner"])
const intents = new Set(["yes", "maybe", "no"])

export async function POST(request: Request) {
  let data: Record<string, unknown>
  try {
    data = await request.json()
  } catch {
    return NextResponse.json({ error: "Invalid request." }, { status: 400 })
  }

  if (typeof data.website === "string" && data.website.length > 0) {
    return NextResponse.json({ ok: true })
  }

  const name = typeof data.name === "string" ? data.name.trim() : ""
  const email = typeof data.email === "string" ? data.email.trim().toLowerCase() : ""
  const country = data.country
  const audience = data.audience
  const eventType = typeof data.event_type === "string" ? data.event_type.trim().slice(0, 120) : ""
  const packageInterest = data.package_interest
  const priceIntent = data.price_intent

  if (name.length < 2 || name.length > 120 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || email.length > 254) {
    return NextResponse.json({ error: "Please provide a valid name and email." }, { status: 400 })
  }
  if (!eventType || data.updates_opt_in !== "true" || typeof country !== "string" || !countries.has(country) || typeof audience !== "string" || !audiences.has(audience) || typeof packageInterest !== "string" || !packages.has(packageInterest) || typeof priceIntent !== "string" || !intents.has(priceIntent)) {
    return NextResponse.json({ error: "Please complete all required fields and try again." }, { status: 400 })
  }

  try {
    await db.insert(earlyAccessSignups).values({
      name,
      email,
      country,
      audience,
      eventType,
      packageInterest,
      priceIntent,
      updatesOptIn: true,
    })
    return NextResponse.json({ ok: true }, { status: 201 })
  } catch {
    return NextResponse.json({ error: "We couldn’t save your response right now." }, { status: 503 })
  }
}
