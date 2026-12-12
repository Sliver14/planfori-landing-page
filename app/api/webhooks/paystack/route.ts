import { NextResponse } from "next/server"
import { and, eq } from "drizzle-orm"
import { getDb, isDatabaseConfigured } from "@/lib/db"
import { events, giftContributions, registryItems, users } from "@/lib/db/schema"
import { verifyPaystackSignature } from "@/lib/payments/paystack"
import { normalizePlanKey } from "@/lib/plans"

export const runtime = "nodejs"

export async function POST(request: Request) {
  const rawBody = await request.text()
  const signature = request.headers.get("x-paystack-signature")

  if (!verifyPaystackSignature(rawBody, signature)) {
    return NextResponse.json({ error: "Invalid Paystack webhook signature." }, { status: 401 })
  }

  let payload: {
    event?: string
    data?: {
      reference?: string
      amount?: number
      currency?: string
      status?: string
      customer?: { email?: string }
      metadata?: {
        type?: string
        plan?: string
        email?: string
        slug?: string
        itemId?: string
        itemName?: string
        giverName?: string
        message?: string
      }
    }
  }

  try {
    payload = JSON.parse(rawBody)
  } catch {
    return NextResponse.json({ error: "Invalid JSON payload." }, { status: 400 })
  }

  if (payload.event === "charge.success" && payload.data?.status === "success") {
    const meta = payload.data.metadata
    if (meta?.type === "subscription" && isDatabaseConfigured()) {
      const targetEmail = (meta.email || payload.data.customer?.email || "").trim().toLowerCase()
      if (targetEmail) {
        try {
          const db = getDb()
          await db
            .update(users)
            .set({
              plan: normalizePlanKey(meta.plan),
              planStatus: "active",
              paystackReference: payload.data.reference || null,
              planUpdatedAt: new Date(),
            })
            .where(eq(users.email, targetEmail))
        } catch {
          // Non-fatal
        }
      }
    }
    if (meta?.type === "gift" && meta.slug && isDatabaseConfigured()) {
      try {
        const db = getDb()
        const [evt] = await db
          .select({ id: events.id })
          .from(events)
          .where(eq(events.subdomain, meta.slug.toLowerCase()))
          .limit(1)

        if (evt) {
          let registryItemUuid: string | null = null
          if (meta.itemId) {
            const [reg] = await db
              .select({ id: registryItems.id })
              .from(registryItems)
              .where(
                and(
                  eq(registryItems.eventId, evt.id),
                  eq(registryItems.clientItemId, meta.itemId)
                )
              )
              .limit(1)
            registryItemUuid = reg?.id ?? null
          }

          await db.insert(giftContributions).values({
            eventId: evt.id,
            registryItemId: registryItemUuid,
            clientItemId: meta.itemId || null,
            itemName: meta.itemName || "Cash Gift",
            giverName: meta.giverName || "Guest",
            amount: Math.round((payload.data.amount || 0) / 100),
            message: meta.message || `Paystack Ref: ${payload.data.reference || ""}`,
            method: "Paystack Online",
          })
        }
      } catch {
        // Return 200 to prevent endless retries on non-transient DB errors, or log in production
      }
    }
  }

  return NextResponse.json({ received: true }, { status: 200 })
}
