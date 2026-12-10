import { NextResponse } from "next/server"
import { isDatabaseConfigured } from "@/lib/db"
import { findEventBySlug } from "@/lib/db/events-repo"

export const runtime = "nodejs"

export async function GET(
  _request: Request,
  context: { params: Promise<{ slug: string }> }
) {
  if (!isDatabaseConfigured()) {
    return NextResponse.json({ configured: false }, { status: 503 })
  }

  const { slug } = await context.params
  try {
    const event = await findEventBySlug(slug)
    if (!event) {
      return NextResponse.json({ error: "Event website not found." }, { status: 404 })
    }
    return NextResponse.json({ ok: true, event })
  } catch {
    return NextResponse.json({ error: "Failed to load event." }, { status: 500 })
  }
}
