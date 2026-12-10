import { NextResponse } from "next/server"
import { and, eq } from "drizzle-orm"
import { getDb, isDatabaseConfigured } from "@/lib/db"
import { events, giftContributions, registryItems } from "@/lib/db/schema"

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
      itemId?: string
      itemName?: string
      giverName?: string
      amount?: number
      message?: string
      method?: string
    }

    const giverName = (body.giverName || "").trim()
    const amount = Math.round(Number(body.amount) || 0)
    if (!giverName || amount <= 0) {
      return NextResponse.json(
        { error: "Giver name and positive amount are required." },
        { status: 400 }
      )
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

    let registryItemUuid: string | null = null
    if (body.itemId) {
      const [reg] = await db
        .select({ id: registryItems.id })
        .from(registryItems)
        .where(
          and(
            eq(registryItems.eventId, evt.id),
            eq(registryItems.clientItemId, body.itemId)
          )
        )
        .limit(1)
      registryItemUuid = reg?.id ?? null
    }

    const [inserted] = await db
      .insert(giftContributions)
      .values({
        eventId: evt.id,
        registryItemId: registryItemUuid,
        clientItemId: body.itemId || null,
        itemName: (body.itemName || "Cash Gift").trim(),
        giverName,
        amount,
        message: body.message?.trim() || null,
        method: (body.method || "Bank Transfer").trim(),
      })
      .returning()

    return NextResponse.json({ ok: true, contribution: inserted }, { status: 201 })
  } catch {
    return NextResponse.json({ error: "Failed to record gift contribution." }, { status: 500 })
  }
}
