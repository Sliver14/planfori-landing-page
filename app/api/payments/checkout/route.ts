import { NextResponse } from "next/server"
import { initializePaystackTransaction, isPaystackConfigured } from "@/lib/payments/paystack"

export const runtime = "nodejs"

const PLAN_PRICES_USD: Record<string, number> = {
  starter: 9,
  premium: 24,
  concierge: 59,
  planners: 49,
}

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as {
      type?: "subscription" | "gift"
      plan?: string
      email?: string
      currency?: "NGN" | "GHS" | "USD"
      amount?: number
      slug?: string
      itemId?: string
      itemName?: string
      giverName?: string
      message?: string
      origin?: string
    }

    const email = (body.email || "guest@planfori.com").trim()
    const currency: "NGN" | "GHS" | "USD" =
      body.currency === "GHS" || body.currency === "NGN" ? body.currency : "USD"
    const origin = (body.origin || "https://planfori.com").replace(/\/+$/, "")
    const reference = `pf_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`

    const isGift = body.type === "gift"
    const planKey = (body.plan || "premium").toLowerCase()
    const amountMajor = isGift
      ? Math.max(1, Number(body.amount) || 0)
      : PLAN_PRICES_USD[planKey] ?? 24

    if (!isPaystackConfigured()) {
      return NextResponse.json(
        {
          ok: true,
          configured: false,
          reference,
          trialDays: isGift ? 0 : 14,
          message: "Paystack keys are not configured yet; running in local demo mode.",
        },
        { status: 200 }
      )
    }

    const callbackUrl = isGift && body.slug
      ? `${origin}/e/${encodeURIComponent(body.slug)}?gift_ref=${reference}#registry`
      : `${origin}/app?plan=${encodeURIComponent(planKey)}&ref=${reference}`

    const init = await initializePaystackTransaction({
      email,
      amountMajor,
      currency,
      reference,
      callbackUrl,
      metadata: {
        type: isGift ? "gift" : "subscription",
        plan: planKey,
        email,
        trialDays: isGift ? 0 : 14,
        slug: body.slug,
        itemId: body.itemId,
        itemName: body.itemName,
        giverName: body.giverName,
        message: body.message,
      },
    })

    return NextResponse.json({ ok: true, configured: true, ...init }, { status: 200 })
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Payment initialization failed." },
      { status: 500 }
    )
  }
}
