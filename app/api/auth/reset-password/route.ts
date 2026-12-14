import crypto from "node:crypto"
import { NextResponse } from "next/server"
import { and, eq, gt } from "drizzle-orm"
import { hashPassword, setSessionCookie } from "@/lib/auth"
import { getDb, isDatabaseConfigured } from "@/lib/db"
import { users } from "@/lib/db/schema"

export const runtime = "nodejs"

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as { token?: string; password?: string }
    const token = (body.token || "").trim()
    const password = body.password || ""

    if (!token || password.length < 6) {
      return NextResponse.json(
        { error: "Please provide a valid reset link and a password of at least 6 characters." },
        { status: 400 }
      )
    }

    if (!isDatabaseConfigured()) {
      return NextResponse.json(
        { error: "Unable to reset password right now. Please try again." },
        { status: 503 }
      )
    }

    const tokenHash = crypto.createHash("sha256").update(token).digest("hex")
    const db = getDb()
    const [found] = await db
      .select()
      .from(users)
      .where(
        and(
          eq(users.resetTokenHash, tokenHash),
          gt(users.resetTokenExpiresAt, new Date())
        )
      )
      .limit(1)

    if (!found) {
      return NextResponse.json(
        { error: "This reset link is invalid or has expired. Please request a new one." },
        { status: 400 }
      )
    }

    await db
      .update(users)
      .set({
        passwordHash: hashPassword(password),
        resetTokenHash: null,
        resetTokenExpiresAt: null,
      })
      .where(eq(users.id, found.id))

    await setSessionCookie(found.id, found.email)
    return NextResponse.json({ ok: true })
  } catch {
    return NextResponse.json(
      { error: "Unable to reset password right now. Please try again." },
      { status: 500 }
    )
  }
}
