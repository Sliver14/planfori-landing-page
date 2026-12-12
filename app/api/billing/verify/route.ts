import { NextResponse } from "next/server"
import { eq } from "drizzle-orm"
import { getSessionUser } from "@/lib/auth"
import { getDb, isDatabaseConfigured } from "@/lib/db"
import { users } from "@/lib/db/schema"
import { isPaystackConfigured } from "@/lib/payments/paystack"
import { normalizePlanKey, resolvePlanEntitlements } from "@/lib/plans"

export const runtime = "nodejs"

export async function POST(request: Request) {
  try {
    const sessionUser = await getSessionUser()
    if (!sessionUser) {
      return NextResponse.json({ error: "Authentication required." }, { status: 401 })
    }

    const body = (await request.json()) as { reference?: string; plan?: string }
    const reference = (body.reference || "").trim()
    const requestedPlan = normalizePlanKey(body.plan)

    if (!isPaystackConfigured()) {
      return NextResponse.json(
        {
          ok: false,
          configured: false,
          message: "Paystack is not configured in .env; cannot verify live transaction.",
        },
        { status: 400 },
      )
    }

    if (!reference) {
      return NextResponse.json({ error: "Missing payment reference." }, { status: 400 })
    }

    const verifyRes = await fetch(
      `https://api.paystack.co/transaction/verify/${encodeURIComponent(reference)}`,
      {
        headers: {
          Authorization: `Bearer ${process.env.PAYSTACK_SECRET_KEY!}`,
        },
      },
    )

    const verifyJson = (await verifyRes.json()) as {
      status?: boolean
      data?: {
        status?: string
        metadata?: { plan?: string; type?: string }
      }
      message?: string
    }

    if (!verifyRes.ok || !verifyJson.status || verifyJson.data?.status !== "success") {
      return NextResponse.json(
        { error: verifyJson.message || "Payment has not succeeded yet." },
        { status: 402 },
      )
    }

    const confirmedPlan = normalizePlanKey(verifyJson.data.metadata?.plan || requestedPlan)

    if (isDatabaseConfigured()) {
      const db = getDb()
      await db
        .update(users)
        .set({
          plan: confirmedPlan,
          planStatus: "active",
          paystackReference: reference,
          planUpdatedAt: new Date(),
        })
        .where(eq(users.email, sessionUser.email))
    }

    const updatedUser = {
      ...sessionUser,
      plan: confirmedPlan,
      planStatus: "active",
    }

    return NextResponse.json({
      ok: true,
      user: updatedUser,
      entitlements: resolvePlanEntitlements(updatedUser),
    })
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Failed to verify upgrade." },
      { status: 500 },
    )
  }
}
