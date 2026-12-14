import { NextResponse } from "next/server"
import { eq } from "drizzle-orm"
import {
  attachSessionCookie,
  getPublicOrigin,
  getRequestOrigin,
  hashPassword,
  localUserIdFromEmail,
} from "@/lib/auth"
import { getDb, isDatabaseConfigured } from "@/lib/db"
import { users } from "@/lib/db/schema"
import { sendWelcomeEmail } from "@/lib/email/resend"
import { normalizePlanKey, resolvePlanEntitlements } from "@/lib/plans"

export const runtime = "nodejs"

export async function POST(request: Request) {
  try {
    const origin = getRequestOrigin(request)
    const body = (await request.json()) as {
      email?: string
      password?: string
      name?: string
      accountType?: string
      country?: string
      plan?: string
    }

    const email = (body.email || "").trim().toLowerCase()
    const password = body.password || ""
    if (!/^\S+@\S+\.\S+$/.test(email)) {
      return NextResponse.json({ error: "Please enter a valid email address." }, { status: 400 })
    }
    if (password.length < 6) {
      return NextResponse.json(
        { error: "Password must be at least 6 characters." },
        { status: 400 },
      )
    }

    const accountType = body.accountType || "ind"
    const plan = normalizePlanKey(body.plan, accountType)
    const trialEndsAt = new Date(Date.now() + 14 * 24 * 60 * 60 * 1000)

    if (!isDatabaseConfigured()) {
      const uid = localUserIdFromEmail(email)
      const user = {
        id: uid,
        email,
        name: body.name?.trim() || email.split("@")[0],
        avatarUrl: null,
        authProvider: "email",
        accountType,
        country: body.country || "NG",
        plan,
        planStatus: accountType === "vendor" ? "active" : "trialing",
        trialEndsAt: trialEndsAt.toISOString(),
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
    const [existing] = await db
      .select({ id: users.id })
      .from(users)
      .where(eq(users.email, email))
      .limit(1)

    if (existing) {
      return NextResponse.json(
        { error: "An account with this email already exists. Please sign in." },
        { status: 409 },
      )
    }

    const [created] = await db
      .insert(users)
      .values({
        email,
        name: body.name?.trim() || email.split("@")[0],
        passwordHash: hashPassword(password),
        authProvider: "email",
        accountType,
        country: body.country || "NG",
        plan,
        planStatus: accountType === "vendor" ? "active" : "trialing",
        trialEndsAt,
      })
      .returning()

    sendWelcomeEmail({
      to: created.email,
      name: created.name,
      accountType: created.accountType,
      origin: getPublicOrigin(request),
    }).catch(() => {})

    const user = {
      id: created.id,
      email: created.email,
      name: created.name,
      avatarUrl: created.avatarUrl,
      authProvider: created.authProvider,
      accountType: created.accountType,
      country: created.country,
      plan: created.plan,
      planStatus: created.planStatus,
      trialEndsAt: created.trialEndsAt ? created.trialEndsAt.toISOString() : null,
    }

    const response = NextResponse.json({
      ok: true,
      user,
      entitlements: resolvePlanEntitlements(user),
    })
    attachSessionCookie(response, created.id, created.email, origin)
    return response
  } catch (err) {
    console.error("[auth:register]", err)
    return NextResponse.json(
      { error: "Unable to create account right now. Please try again." },
      { status: 500 },
    )
  }
}
