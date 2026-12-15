import crypto from "node:crypto"
import { cookies } from "next/headers"
import { NextResponse } from "next/server"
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
  const target = origin || ""
  if (!target) return undefined
  try {
    const host = (
      target.includes("://") ? new URL(target).hostname : target.split(":")[0]
    ).toLowerCase()
    if (host === "planfori.com" || host.endsWith(".planfori.com")) {
      return ".planfori.com"
    }
  } catch {
    // Localhost / invalid URL
  }
  return undefined
}

type SessionCookieOptions = {
  httpOnly: true
  sameSite: "lax" | "none"
  secure: boolean
  path: string
  maxAge: number
  domain?: string
}

function sessionCookieOptions(origin?: string, maxAge = SESSION_TTL_SECONDS): SessionCookieOptions {
  const domain = getCookieDomain(origin)
  const isHttps = origin ? origin.startsWith("https://") : process.env.NODE_ENV === "production"
  return {
    httpOnly: true,
    sameSite: "lax",
    secure: isHttps,
    path: "/",
    maxAge,
    ...(domain ? { domain } : {}),
  }
}

/** Next.js 16 route handlers only attach cookies via NextResponse, not cookies().set(). */
export function attachSessionCookie(
  response: NextResponse,
  uid: string,
  email: string,
  origin?: string,
) {
  response.cookies.set(SESSION_COOKIE_NAME, signSessionToken({ uid, email }), sessionCookieOptions(origin))
  return response
}

export function attachClearedSessionCookie(response: NextResponse, origin?: string) {
  const expired = sessionCookieOptions(origin, 0)
  response.cookies.set(SESSION_COOKIE_NAME, "", expired)
  if (expired.domain) {
    response.cookies.set(SESSION_COOKIE_NAME, "", { path: "/", domain: expired.domain, maxAge: 0 })
  }
  return response
}

export function attachOauthStateCookie(
  response: NextResponse,
  value: string,
  origin?: string,
  extra?: { sameSite?: "lax" | "none"; secure?: boolean },
) {
  response.cookies.set("pf_oauth_state", value, {
    ...sessionCookieOptions(origin, 600),
    ...(extra?.sameSite ? { sameSite: extra.sameSite } : {}),
    ...(extra?.secure !== undefined ? { secure: extra.secure } : {}),
  })
  return response
}

export function clearOauthStateCookie(response: NextResponse, origin?: string) {
  const expired = sessionCookieOptions(origin, 0)
  response.cookies.set("pf_oauth_state", "", expired)
  if (expired.domain) {
    response.cookies.set("pf_oauth_state", "", { path: "/", domain: expired.domain, maxAge: 0 })
  }
  return response
}

export function localUserIdFromEmail(email: string): string {
  const hash = crypto.createHash("sha256").update(email.toLowerCase().trim()).digest("hex")
  return `${hash.slice(0, 8)}-${hash.slice(8, 12)}-${hash.slice(12, 16)}-${hash.slice(16, 20)}-${hash.slice(20, 32)}`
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
      plan: "premium",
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
    trialEndsAt: user.trialEndsAt ? new Date(user.trialEndsAt).toISOString() : null,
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
      id: localUserIdFromEmail(cleanEmail),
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
      trialEndsAt: updated.trialEndsAt ? new Date(updated.trialEndsAt).toISOString() : null,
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
    trialEndsAt: inserted.trialEndsAt ? new Date(inserted.trialEndsAt).toISOString() : null,
  }
}

export function isGoogleOAuthConfigured(): boolean {
  return Boolean(process.env.GOOGLE_CLIENT_ID?.trim() && process.env.GOOGLE_CLIENT_SECRET?.trim())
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

/** Host the browser actually used — required for OAuth redirect_uri and cookies. */
export function getRequestOrigin(request: Request): string {
  const forwardedHost = request.headers.get("x-forwarded-host")?.split(",")[0]?.trim()
  const forwardedProto = request.headers.get("x-forwarded-proto")?.split(",")[0]?.trim()
  const host = forwardedHost || request.headers.get("host")?.split(",")[0]?.trim()
  if (host) {
    const hostname = host.split(":")[0].toLowerCase()
    const proto =
      forwardedProto ||
      (hostname === "localhost" || hostname === "127.0.0.1" ? "http" : "https")
    return `${proto}://${host}`.replace(/\/+$/, "")
  }
  const url = new URL(request.url)
  if (url.hostname === "localhost" || url.hostname === "127.0.0.1") {
    return url.origin
  }
  return getPublicOrigin(request)
}

/** Canonical origin for OAuth redirect_uri so www/apex subdomains match Google Console. */
export function getOAuthOrigin(request: Request): string {
  const reqOrigin = getRequestOrigin(request)
  try {
    const reqHost = new URL(reqOrigin).hostname.toLowerCase()
    if (reqHost === "localhost" || reqHost === "127.0.0.1") {
      return reqOrigin
    }
    const publicUrl = process.env.NEXT_PUBLIC_APP_URL?.trim().replace(/\/+$/, "")
    if (publicUrl) {
      const pubHost = new URL(publicUrl).hostname.toLowerCase()
      if (pubHost !== "localhost" && pubHost !== "127.0.0.1") {
        if (reqHost === pubHost || reqHost.endsWith(`.${pubHost}`) || pubHost.endsWith(`.${reqHost}`)) {
          return publicUrl
        }
      }
    }
  } catch {
    // Fall back to reqOrigin
  }
  return reqOrigin
}
