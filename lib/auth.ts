import crypto from "node:crypto"
import { cookies } from "next/headers"
import { eq } from "drizzle-orm"
import { getDb, isDatabaseConfigured } from "@/lib/db"
import { users } from "@/lib/db/schema"
import { sendWelcomeEmail } from "@/lib/email/resend"
import { normalizePlanKey, type PlanKey } from "@/lib/plans"

export const SESSION_COOKIE_NAME = "pf_session"
const SESSION_TTL_SECONDS = 60 * 60 * 24 * 30 // 30 days

export interface SessionPayload {
  uid: string
  email: string
  exp: number
}

export interface AuthUserRecord {
  id: string
  email: string
  name: string | null
  avatarUrl: string | null
  authProvider: string
  accountType: string
  country: string
  plan: string
  planStatus: string
  trialEndsAt: string | null
}

function getAuthSecret(): string {
  return (
    process.env.AUTH_SECRET ||
    process.env.PAYSTACK_SECRET_KEY ||
    "planfori-dev-session-secret-change-in-production"
  )
}

export function hashPassword(password: string): string {
  const salt = crypto.randomBytes(16).toString("hex")
  const derived = crypto.scryptSync(password, salt, 64).toString("hex")
  return `${salt}:${derived}`
}

export function verifyPassword(password: string, storedHash: string | null): boolean {
  if (!storedHash || !storedHash.includes(":")) return false
  const [salt, expectedHex] = storedHash.split(":")
  if (!salt || !expectedHex) return false
  const derived = crypto.scryptSync(password, salt, 64)
  const expected = Buffer.from(expectedHex, "hex")
  if (derived.length !== expected.length) return false
  return crypto.timingSafeEqual(derived, expected)
}

export function signSessionToken(payload: Omit<SessionPayload, "exp">): string {
  const full: SessionPayload = {
    ...payload,
    exp: Math.floor(Date.now() / 1000) + SESSION_TTL_SECONDS,
  }
  const encoded = Buffer.from(JSON.stringify(full), "utf8").toString("base64url")
  const sig = crypto.createHmac("sha256", getAuthSecret()).update(encoded).digest("base64url")
  return `${encoded}.${sig}`
}

export function verifySessionToken(token: string | undefined): SessionPayload | null {
  if (!token || !token.includes(".")) return null
  const [encoded, sig] = token.split(".")
  if (!encoded || !sig) return null
  const expectedSig = crypto
    .createHmac("sha256", getAuthSecret())
    .update(encoded)
    .digest("base64url")
  const a = Buffer.from(sig)
  const b = Buffer.from(expectedSig)
  if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) return null
  try {
    const parsed = JSON.parse(Buffer.from(encoded, "base64url").toString("utf8")) as SessionPayload
    if (!parsed.uid || !parsed.email || parsed.exp < Math.floor(Date.now() / 1000)) {
      return null
    }
    return parsed
  } catch {
    return null
  }
}

export function getCookieDomain(origin?: string): string | undefined {
  const target = origin || process.env.NEXT_PUBLIC_APP_URL || ""
  try {
    const host = new URL(target).hostname.toLowerCase()
    if (host === "planfori.com" || host.endsWith(".planfori.com")) {
      return ".planfori.com"
    }
  } catch {
    // Localhost / invalid URL
  }
  return undefined
}

export async function setSessionCookie(uid: string, email: string, origin?: string) {
  const token = signSessionToken({ uid, email })
  const jar = await cookies()
  const domain = getCookieDomain(origin)
  jar.set(SESSION_COOKIE_NAME, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: SESSION_TTL_SECONDS,
    ...(domain ? { domain } : {}),
  })
}

export async function clearSessionCookie() {
  const jar = await cookies()
  const domain = getCookieDomain()
  jar.delete(SESSION_COOKIE_NAME)
  if (domain) {
    jar.set(SESSION_COOKIE_NAME, "", { path: "/", domain, maxAge: 0 })
  }
}

export async function getSessionUser(): Promise<AuthUserRecord | null> {
  const jar = await cookies()
  const raw = jar.get(SESSION_COOKIE_NAME)?.value
  const payload = verifySessionToken(raw)
  if (!payload) return null

  if (!isDatabaseConfigured()) {
    return {
      id: payload.uid,
      email: payload.email,
      name: payload.email.split("@")[0] || "Planner",
      avatarUrl: null,
      authProvider: "session",
      accountType: "ind",
      country: "NG",
      plan: "starter",
      planStatus: "trialing",
      trialEndsAt: new Date(Date.now() + 14 * 24 * 60 * 60 * 1000).toISOString(),
    }
  }

  const db = getDb()
  const [user] = await db
    .select()
    .from(users)
    .where(eq(users.email, payload.email.toLowerCase()))
    .limit(1)

  if (!user) return null
  return {
    id: user.id,
    email: user.email,
    name: user.name,
    avatarUrl: user.avatarUrl,
    authProvider: user.authProvider,
    accountType: user.accountType,
    country: user.country,
    plan: user.plan,
    planStatus: user.planStatus,
    trialEndsAt: user.trialEndsAt ? user.trialEndsAt.toISOString() : null,
  }
}

export async function upsertOAuthUser(input: {
  email: string
  name?: string | null
  avatarUrl?: string | null
  provider: "google" | "apple"
  providerAccountId: string
  requestedPlan?: string | null
  accountType?: string | null
}): Promise<AuthUserRecord> {
  const cleanEmail = input.email.toLowerCase().trim()
  const trialEnds = new Date(Date.now() + 14 * 24 * 60 * 60 * 1000)

  if (!isDatabaseConfigured()) {
    return {
      id: `local_${crypto.randomUUID()}`,
      email: cleanEmail,
      name: input.name || cleanEmail.split("@")[0],
      avatarUrl: input.avatarUrl || null,
      authProvider: input.provider,
      accountType: "ind",
      country: "NG",
      plan: normalizePlanKey(input.requestedPlan),
      planStatus: "trialing",
      trialEndsAt: trialEnds.toISOString(),
    }
  }

  const db = getDb()
  const [existing] = await db
    .select()
    .from(users)
    .where(eq(users.email, cleanEmail))
    .limit(1)

  if (existing) {
    const [updated] = await db
      .update(users)
      .set({
        name: existing.name || input.name || null,
        avatarUrl: input.avatarUrl || existing.avatarUrl || null,
        authProvider: input.provider,
        providerAccountId: input.providerAccountId,
      })
      .where(eq(users.id, existing.id))
      .returning()

    return {
      id: updated.id,
      email: updated.email,
      name: updated.name,
      avatarUrl: updated.avatarUrl,
      authProvider: updated.authProvider,
      accountType: updated.accountType,
      country: updated.country,
      plan: updated.plan,
      planStatus: updated.planStatus,
      trialEndsAt: updated.trialEndsAt ? updated.trialEndsAt.toISOString() : null,
    }
  }

  const accountType = input.accountType === "vendor" ? "vendor" : "ind"
  const plan: PlanKey = normalizePlanKey(input.requestedPlan, accountType)
  const [inserted] = await db
    .insert(users)
    .values({
      email: cleanEmail,
      name: input.name || cleanEmail.split("@")[0],
      avatarUrl: input.avatarUrl || null,
      authProvider: input.provider,
      providerAccountId: input.providerAccountId,
      accountType,
      plan,
      planStatus: accountType === "vendor" ? "active" : "trialing",
      trialEndsAt: trialEnds,
    })
    .returning()

  sendWelcomeEmail({
    to: inserted.email,
    name: inserted.name,
    accountType: inserted.accountType,
  }).catch(() => {})

  return {
    id: inserted.id,
    email: inserted.email,
    name: inserted.name,
    avatarUrl: inserted.avatarUrl,
    authProvider: inserted.authProvider,
    accountType: inserted.accountType,
    country: inserted.country,
    plan: inserted.plan,
    planStatus: inserted.planStatus,
    trialEndsAt: inserted.trialEndsAt ? inserted.trialEndsAt.toISOString() : null,
  }
}

export function isGoogleOAuthConfigured(): boolean {
  return Boolean(process.env.GOOGLE_CLIENT_ID && process.env.GOOGLE_CLIENT_SECRET)
}

export function isAppleOAuthConfigured(): boolean {
  return Boolean(
    process.env.APPLE_CLIENT_ID &&
      process.env.APPLE_TEAM_ID &&
      process.env.APPLE_KEY_ID &&
      process.env.APPLE_PRIVATE_KEY,
  )
}

export function createAppleClientSecret(): string {
  const teamId = process.env.APPLE_TEAM_ID!
  const clientId = process.env.APPLE_CLIENT_ID!
  const keyId = process.env.APPLE_KEY_ID!
  const privateKey = process.env.APPLE_PRIVATE_KEY!.replace(/\\n/g, "\n")

  const now = Math.floor(Date.now() / 1000)
  const header = Buffer.from(JSON.stringify({ alg: "ES256", kid: keyId })).toString("base64url")
  const payload = Buffer.from(
    JSON.stringify({
      iss: teamId,
      iat: now,
      exp: now + 300,
      aud: "https://appleid.apple.com",
      sub: clientId,
    }),
  ).toString("base64url")

  const unsigned = `${header}.${payload}`
  const sig = crypto
    .createSign("SHA256")
    .update(unsigned)
    .sign({ key: privateKey, dsaEncoding: "ieee-p1363" })
    .toString("base64url")

  return `${unsigned}.${sig}`
}

export function decodeJwtPayload<T = Record<string, unknown>>(jwt: string): T | null {
  try {
    const parts = jwt.split(".")
    if (parts.length < 2) return null
    return JSON.parse(Buffer.from(parts[1], "base64url").toString("utf8")) as T
  } catch {
    return null
  }
}

export function getPublicOrigin(request: Request): string {
  if (process.env.NEXT_PUBLIC_APP_URL) {
    return process.env.NEXT_PUBLIC_APP_URL.replace(/\/+$/, "")
  }
  const url = new URL(request.url)
  return url.origin
}
