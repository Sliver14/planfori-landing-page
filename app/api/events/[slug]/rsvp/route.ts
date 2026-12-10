import { NextResponse } from "next/server"
import { eq } from "drizzle-orm"
import { getDb, isDatabaseConfigured } from "@/lib/db"
import { events, guests } from "@/lib/db/schema"

export const runtime = "nodejs"

export async function POST(
  request: Request,
  context: { params: Promise<{ slug: string }> }
) {
  if (!isDatabaseConfigured()) {
    return NextResponse.json({ configured: false }, { status: 503 })
  }

  const { slug } = await context.params
  try {
    const body = (await request.json()) as {
      name?: string
      status?: "Yes" | "No" | "Pending"
      email?: string
    }
    const name = (body.name || "").trim()
    if (!name) {
      return NextResponse.json({ error: "Guest name is required." }, { status: 400 })
    }

    const db = getDb()
    const [evt] = await db
      .select({ id: events.id })
      .from(events)
      .where(eq(events.subdomain, slug.toLowerCase()))
      .limit(1)

    if (!evt) {
      return NextResponse.json({ error: "Event not found." }, { status: 404 })
    }

    const status = body.status === "No" ? "No" : body.status === "Pending" ? "Pending" : "Yes"
    const [inserted] = await db
      .insert(guests)
      .values({
        eventId: evt.id,
        name,
        groupName: "Website RSVP",
        email: body.email?.trim() || null,
        rsvp: status,
        invited: true,
      })
      .returning()

    return NextResponse.json({ ok: true, guest: inserted }, { status: 201 })
  } catch {
    return NextResponse.json({ error: "Failed to record RSVP." }, { status: 500 })
  }
}
