import crypto from "node:crypto"
import { NextResponse } from "next/server"
import { eq } from "drizzle-orm"
import { setSessionCookie, verifyPassword } from "@/lib/auth"
import { getDb, isDatabaseConfigured } from "@/lib/db"
import { users } from "@/lib/db/schema"
import { resolvePlanEntitlements } from "@/lib/plans"

export const runtime = "nodejs"

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as { email?: string; password?: string }
    const email = (body.email || "").trim().toLowerCase()
    const password = body.password || ""

    if (!/^\S+@\S+\.\S+$/.test(email) || password.length < 6) {
      return NextResponse.json({ error: "Invalid email or password." }, { status: 400 })
    }

    if (!isDatabaseConfigured()) {
      const uid = `local_${crypto.randomUUID()}`
      await setSessionCookie(uid, email)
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
      return NextResponse.json({
        ok: true,
        user,
        entitlements: resolvePlanEntitlements(user),
      })
    }

    const db = getDb()
    const [found] = await db.select().from(users).where(eq(users.email, email)).limit(1)
    if (!found) {
      return NextResponse.json({ error: "No account found for this email." }, { status: 401 })
    }

    if (!found.passwordHash) {
      return NextResponse.json(
        {
          error: `This account uses ${found.authProvider.toUpperCase()} sign-in. Please continue with ${found.authProvider}.`,
        },
        { status: 400 },
      )
    }

    if (!verifyPassword(password, found.passwordHash)) {
      return NextResponse.json({ error: "Incorrect password." }, { status: 401 })
    }

    await setSessionCookie(found.id, found.email)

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

    return NextResponse.json({
      ok: true,
      user,
      entitlements: resolvePlanEntitlements(user),
    })
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Sign-in failed." },
      { status: 500 },
    )
  }
}
