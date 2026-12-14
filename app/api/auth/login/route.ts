import { NextResponse } from "next/server"
import { eq } from "drizzle-orm"
import {
  attachSessionCookie,
  getRequestOrigin,
  localUserIdFromEmail,
  verifyPassword,
} from "@/lib/auth"
import { getDb, isDatabaseConfigured } from "@/lib/db"
import { users } from "@/lib/db/schema"
import { resolvePlanEntitlements } from "@/lib/plans"

export const runtime = "nodejs"

export async function POST(request: Request) {
  try {
    const origin = getRequestOrigin(request)
    const body = (await request.json()) as { email?: string; password?: string }
    const email = (body.email || "").trim().toLowerCase()
    const password = body.password || ""

    if (!/^\S+@\S+\.\S+$/.test(email) || password.length < 6) {
      return NextResponse.json({ error: "Invalid email or password." }, { status: 400 })
    }

    if (!isDatabaseConfigured()) {
      const uid = localUserIdFromEmail(email)
      const user = {
        id: uid,
        email,
        name: email.split("@")[0],
        avatarUrl: null,
        authProvider: "email",
        accountType: "ind",
        country: "NG",
        plan: "starter",
        planStatus: "trialing",
        trialEndsAt: new Date(Date.now() + 14 * 24 * 60 * 60 * 1000).toISOString(),
      }
      const response = NextResponse.json({
        ok: true,
        user,
        entitlements: resolvePlanEntitlements(user),
      })
      attachSessionCookie(response, uid, email, origin)
      return response
    }

    const db = getDb()
    const [found] = await db.select().from(users).where(eq(users.email, email)).limit(1)
    if (!found || !found.passwordHash || !verifyPassword(password, found.passwordHash)) {
      return NextResponse.json({ error: "Invalid email or password." }, { status: 401 })
    }

    const user = {
      id: found.id,
      email: found.email,
      name: found.name,
      avatarUrl: found.avatarUrl,
      authProvider: found.authProvider,
      accountType: found.accountType,
      country: found.country,
      plan: found.plan,
      planStatus: found.planStatus,
      trialEndsAt: found.trialEndsAt ? found.trialEndsAt.toISOString() : null,
    }

    const response = NextResponse.json({
      ok: true,
      user,
      entitlements: resolvePlanEntitlements(user),
    })
    attachSessionCookie(response, found.id, found.email, origin)
    return response
  } catch (err) {
    console.error("[auth:login]", err)
    return NextResponse.json(
      { error: "Unable to sign in right now. Please try again." },
      { status: 500 },
    )
  }
}
