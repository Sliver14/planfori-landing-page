import { NextResponse } from "next/server"
import { eq } from "drizzle-orm"
import {
  getSessionUser,
  isAppleOAuthConfigured,
  isGoogleOAuthConfigured,
} from "@/lib/auth"
import { getDb, isDatabaseConfigured } from "@/lib/db"
import { users } from "@/lib/db/schema"
import { resolvePlanEntitlements } from "@/lib/plans"

export const runtime = "nodejs"

export async function GET() {
  const providers = {
    google: isGoogleOAuthConfigured(),
    apple: isAppleOAuthConfigured(),
  }

  try {
    const user = await getSessionUser()
    if (!user) {
      return NextResponse.json({
        authenticated: false,
        user: null,
        entitlements: resolvePlanEntitlements({ plan: "premium", planStatus: "trialing" }),
        providers,
      })
    }

    return NextResponse.json({
      authenticated: true,
      user,
      entitlements: resolvePlanEntitlements(user),
      providers,
    })
  } catch (err) {
    console.error("[auth:me:GET]", err)
    return NextResponse.json({
      authenticated: false,
      user: null,
      entitlements: resolvePlanEntitlements({ plan: "premium", planStatus: "trialing" }),
      providers,
    })
  }
}

export async function PATCH(request: Request) {
  const user = await getSessionUser()
  if (!user) {
    return NextResponse.json({ error: "Not authenticated." }, { status: 401 })
  }

  const body = (await request.json()) as {
    name?: string
    accountType?: string
    country?: string
  }

  if (isDatabaseConfigured()) {
    const db = getDb()
    const [updated] = await db
      .update(users)
      .set({
        ...(body.name !== undefined ? { name: body.name.trim() || null } : {}),
        ...(body.accountType ? { accountType: body.accountType } : {}),
        ...(body.country ? { country: body.country } : {}),
      })
      .where(eq(users.email, user.email))
      .returning()

    if (updated) {
      const nextUser = {
        id: updated.id,
        email: updated.email,
        name: updated.name,
        avatarUrl: updated.avatarUrl,
        authProvider: updated.authProvider,
        accountType: updated.accountType,
        country: updated.country,
        plan: updated.plan,
        planStatus: updated.planStatus,
        trialEndsAt: updated.trialEndsAt ? new Date(updated.trialEndsAt).toISOString() : null,
      }
      return NextResponse.json({
        ok: true,
        user: nextUser,
        entitlements: resolvePlanEntitlements(nextUser),
      })
    }
  }

  return NextResponse.json({
    ok: true,
    user: {
      ...user,
      name: body.name !== undefined ? body.name.trim() || null : user.name,
      accountType: body.accountType || user.accountType,
      country: body.country || user.country,
    },
    entitlements: resolvePlanEntitlements({
      ...user,
      accountType: body.accountType || user.accountType,
    }),
  })
}
