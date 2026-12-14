import crypto from "node:crypto"
import { cookies } from "next/headers"
import { NextResponse } from "next/server"
import { getCookieDomain, getPublicOrigin, isGoogleOAuthConfigured } from "@/lib/auth"

export const runtime = "nodejs"

export async function GET(request: Request) {
  const origin = getPublicOrigin(request)
  const { searchParams } = new URL(request.url)
  const plan = searchParams.get("plan") || "starter"
  const role = searchParams.get("role") === "vendor" ? "vendor" : "ind"
  const authPath = role === "vendor" ? "/vendor/auth" : "/auth"

  if (!isGoogleOAuthConfigured()) {
    return NextResponse.redirect(
      `${origin}${authPath}?auth_notice=${encodeURIComponent(
        "Google sign-in is temporarily unavailable. Please use email or another sign-in option."
      )}`
    )
  }

  const state = crypto.randomBytes(24).toString("hex")
  const jar = await cookies()
  const domain = getCookieDomain(origin)
  jar.set("pf_oauth_state", JSON.stringify({ state, plan, role }), {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 600,
    ...(domain ? { domain } : {}),
  })

  const redirectUri = `${origin}/auth/google/callback`
  const params = new URLSearchParams({
    client_id: process.env.GOOGLE_CLIENT_ID!,
    redirect_uri: redirectUri,
    response_type: "code",
    scope: "openid email profile",
    state,
    access_type: "online",
    prompt: "select_account",
  })

  return NextResponse.redirect(`https://accounts.google.com/o/oauth2/v2/auth?${params.toString()}`)
}
