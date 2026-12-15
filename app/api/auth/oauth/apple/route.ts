import crypto from "node:crypto"
import { NextResponse } from "next/server"
import { attachOauthStateCookie, getRequestOrigin, isAppleOAuthConfigured } from "@/lib/auth"
import { normalizePlanKey } from "@/lib/plans"

export const runtime = "nodejs"

export async function GET(request: Request) {
  const origin = getRequestOrigin(request)
  const { searchParams } = new URL(request.url)
  const plan = normalizePlanKey(searchParams.get("plan") || "premium")
  const role = searchParams.get("role") === "vendor" ? "vendor" : "ind"
  const authPath = role === "vendor" ? "/vendor/auth" : "/auth"

  if (!isAppleOAuthConfigured()) {
    return NextResponse.redirect(
      `${origin}${authPath}?auth_notice=${encodeURIComponent(
        "Apple sign-in is temporarily unavailable. Please use email or another sign-in option."
      )}`
    )
  }

  const state = crypto.randomBytes(24).toString("hex")
  const redirectUri = `${origin}/api/auth/oauth/apple/callback`
  const params = new URLSearchParams({
    client_id: process.env.APPLE_CLIENT_ID!,
    redirect_uri: redirectUri,
    response_type: "code",
    response_mode: "form_post",
    scope: "name email",
    state,
  })

  const response = NextResponse.redirect(`https://appleid.apple.com/auth/authorize?${params.toString()}`)
  attachOauthStateCookie(response, JSON.stringify({ state, plan, role }), origin, {
    sameSite: "none",
    secure: true,
  })
  return response
}
