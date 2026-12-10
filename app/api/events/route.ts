import { NextResponse } from "next/server"
import { isDatabaseConfigured } from "@/lib/db"
import {
  listEventsByOwner,
  type SerializedEvent,
  upsertEventFromClient,
} from "@/lib/db/events-repo"

export const runtime = "nodejs"

export async function GET(request: Request) {
  if (!isDatabaseConfigured()) {
    return NextResponse.json(
      { configured: false, events: [] },
      { status: 503 }
    )
  }

  const { searchParams } = new URL(request.url)
  const email = searchParams.get("email") || ""
  if (!email) {
    return NextResponse.json({ error: "Missing email parameter." }, { status: 400 })
  }

  try {
    const events = await listEventsByOwner(email)
    return NextResponse.json({ ok: true, events })
  } catch {
    return NextResponse.json({ error: "Failed to load events." }, { status: 500 })
  }
}

export async function POST(request: Request) {
  if (!isDatabaseConfigured()) {
    return NextResponse.json(
      { configured: false, error: "DATABASE_URL is not configured." },
      { status: 503 }
    )
  }

  try {
    const body = (await request.json()) as {
      ownerEmail?: string
      country?: string
      accountType?: string
      event?: SerializedEvent
    }
    if (!body.event || !body.event.name) {
      return NextResponse.json({ error: "Invalid event payload." }, { status: 400 })
    }
    const result = await upsertEventFromClient({
      ownerEmail: body.ownerEmail || "demo@planfori.com",
      country: body.country || "NG",
      accountType: body.accountType || "ind",
      event: body.event,
    })
    return NextResponse.json({ ok: true, ...result }, { status: 200 })
  } catch {
    return NextResponse.json({ error: "Failed to sync event." }, { status: 500 })
  }
}
