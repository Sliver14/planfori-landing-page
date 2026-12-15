import crypto from "node:crypto"
import { NextResponse } from "next/server"
import { attachOauthStateCookie, getOAuthOrigin, getRequestOrigin, isGoogleOAuthConfigured } from "@/lib/auth"
import { normalizePlanKey } from "@/lib/plans"

export const runtime = "nodejs"

export async function GET(request: Request) {
  const origin = getRequestOrigin(request)
  const oauthOrigin = getOAuthOrigin(request)
  const { searchParams } = new URL(request.url)
  const plan = normalizePlanKey(searchParams.get("plan") || "premium")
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
  const redirectUri = `${oauthOrigin}/auth/google/callback`
  const params = new URLSearchParams({
    client_id: process.env.GOOGLE_CLIENT_ID!.trim(),
    redirect_uri: redirectUri,
    response_type: "code",
    scope: "openid email profile",
    state,
    access_type: "online",
    prompt: "select_account",
  })

  const response = NextResponse.redirect(`https://accounts.google.com/o/oauth2/v2/auth?${params.toString()}`)
  attachOauthStateCookie(response, JSON.stringify({ state, plan, role }), origin)
  return response
}
