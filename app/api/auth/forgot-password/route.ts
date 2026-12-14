import crypto from "node:crypto"
import { NextResponse } from "next/server"
import { eq } from "drizzle-orm"
import { getPublicOrigin } from "@/lib/auth"
import { getDb, isDatabaseConfigured } from "@/lib/db"
import { users } from "@/lib/db/schema"
import { sendPasswordResetEmail } from "@/lib/email/resend"

export const runtime = "nodejs"

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as { email?: string }
    const email = (body.email || "").trim().toLowerCase()

    if (!/^\S+@\S+\.\S+$/.test(email)) {
      return NextResponse.json({ error: "Please enter a valid email address." }, { status: 400 })
    }

    const genericSuccess = NextResponse.json({
      ok: true,
      message: "If an account exists for that email, we have sent a password reset link.",
    })

    if (!isDatabaseConfigured()) {
      return genericSuccess
    }

    const db = getDb()
    const [found] = await db
      .select({ id: users.id, email: users.email })
      .from(users)
      .where(eq(users.email, email))
      .limit(1)

    if (!found) {
      return genericSuccess
    }

    const rawToken = crypto.randomBytes(32).toString("hex")
    const tokenHash = crypto.createHash("sha256").update(rawToken).digest("hex")
    const expiresAt = new Date(Date.now() + 60 * 60 * 1000) // 1 hour

    await db
      .update(users)
      .set({
        resetTokenHash: tokenHash,
        resetTokenExpiresAt: expiresAt,
      })
      .where(eq(users.id, found.id))

    const origin = getPublicOrigin(request)
    const resetUrl = `${origin}/reset-password?token=${encodeURIComponent(rawToken)}`
    await sendPasswordResetEmail({ to: found.email, resetUrl })

    return genericSuccess
  } catch {
    return NextResponse.json(
      { error: "Unable to process request right now. Please try again." },
      { status: 500 }
    )
  }
}
