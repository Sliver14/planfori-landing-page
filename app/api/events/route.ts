import { NextResponse } from "next/server"
import { getSessionUser } from "@/lib/auth"
import { isDatabaseConfigured } from "@/lib/db"
import {
  deleteEventForOwner,
  listEventsByOwner,
  type SerializedEvent,
  upsertEventFromClient,
} from "@/lib/db/events-repo"
import { resolvePlanEntitlements } from "@/lib/plans"

export const runtime = "nodejs"

export async function GET(request: Request) {
  if (!isDatabaseConfigured()) {
    return NextResponse.json({ configured: false, events: [] }, { status: 503 })
  }

  const sessionUser = await getSessionUser()
  const { searchParams } = new URL(request.url)
  const email = sessionUser?.email || searchParams.get("email") || ""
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
      { status: 503 },
    )
  }

  try {
    const sessionUser = await getSessionUser()
    const body = (await request.json()) as {
      ownerEmail?: string
      country?: string
      accountType?: string
      event?: SerializedEvent
    }
    if (!body.event || !body.event.name) {
      return NextResponse.json({ error: "Invalid event payload." }, { status: 400 })
    }

    const ownerEmail = sessionUser?.email || body.ownerEmail || "demo@planfori.com"

    if (sessionUser) {
      const entitlements = resolvePlanEntitlements(sessionUser)
      const maxEvents = entitlements.effectiveDefinition.maxEvents
      if (maxEvents !== null) {
        const existing = await listEventsByOwner(ownerEmail)
        const alreadyExists = existing.some(
          (e) =>
            e.id === body.event!.id ||
            (body.event!.website?.subdomain &&
              e.website?.subdomain === body.event!.website.subdomain),
        )
        if (!alreadyExists && existing.length >= maxEvents) {
          return NextResponse.json(
            {
              error: `Your ${entitlements.effectiveDefinition.name} plan allows up to ${maxEvents} active event(s). Upgrade to Premium or Planners to add more.`,
              code: "PLAN_LIMIT_EVENTS",
              maxEvents,
              requiredPlan: "premium",
            },
            { status: 403 },
          )
        }
      }
    }

    const result = await upsertEventFromClient({
      ownerEmail,
      country: sessionUser?.country || body.country || "NG",
      accountType: sessionUser?.accountType || body.accountType || "ind",
      event: body.event,
    })
    return NextResponse.json({ ok: true, ...result }, { status: 200 })
  } catch (err) {
    console.error("[api/events:POST]", err)
    return NextResponse.json({ error: "Failed to sync event." }, { status: 500 })
  }
}

export async function DELETE(request: Request) {
  if (!isDatabaseConfigured()) {
    return NextResponse.json({ configured: false, ok: true }, { status: 200 })
  }

  try {
    const sessionUser = await getSessionUser()
    if (!sessionUser) {
      return NextResponse.json({ error: "Authentication required." }, { status: 401 })
    }

    const { searchParams } = new URL(request.url)
    let dbId = searchParams.get("dbId") || undefined
    let subdomain = searchParams.get("subdomain") || undefined

    try {
      const body = (await request.json()) as { dbId?: string; subdomain?: string }
      dbId = body.dbId || dbId
      subdomain = body.subdomain || subdomain
    } catch {
      // Query params only
    }

    const deleted = await deleteEventForOwner({
      ownerEmail: sessionUser.email,
      dbId,
      subdomain,
    })

    return NextResponse.json({ ok: true, deleted })
  } catch (err) {
    console.error("[api/events:DELETE]", err)
    return NextResponse.json({ error: "Failed to delete event." }, { status: 500 })
  }
}
