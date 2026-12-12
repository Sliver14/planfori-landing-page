import crypto from "node:crypto"
import { cookies } from "next/headers"
import { NextResponse } from "next/server"
import { getPublicOrigin, isAppleOAuthConfigured } from "@/lib/auth"

export const runtime = "nodejs"

export async function GET(request: Request) {
  const origin = getPublicOrigin(request)
  const { searchParams } = new URL(request.url)
  const plan = searchParams.get("plan") || "starter"

  if (!isAppleOAuthConfigured()) {
    return NextResponse.redirect(
      `${origin}/app?auth_notice=${encodeURIComponent(
        "Sign in with Apple is not configured yet. Add APPLE_CLIENT_ID, APPLE_TEAM_ID, APPLE_KEY_ID, and APPLE_PRIVATE_KEY in .env to enable live Apple Sign-In."
      )}`
    )
  }

  const state = crypto.randomBytes(24).toString("hex")
  const jar = await cookies()
  jar.set("pf_oauth_state", JSON.stringify({ state, plan }), {
    httpOnly: true,
    sameSite: "none",
    secure: true,
    path: "/",
    maxAge: 600,
  })

  const redirectUri = `${origin}/api/auth/oauth/apple/callback`
  const params = new URLSearchParams({
    client_id: process.env.APPLE_CLIENT_ID!,
    redirect_uri: redirectUri,
    response_type: "code",
    response_mode: "form_post",
    scope: "name email",
    state,
  })

  return NextResponse.redirect(`https://appleid.apple.com/auth/authorize?${params.toString()}`)
}
