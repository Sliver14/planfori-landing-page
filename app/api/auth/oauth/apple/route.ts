import crypto from "node:crypto"
import { cookies } from "next/headers"
import { NextResponse } from "next/server"
import { getCookieDomain, getPublicOrigin, isAppleOAuthConfigured } from "@/lib/auth"

export const runtime = "nodejs"

export async function GET(request: Request) {
  const origin = getPublicOrigin(request)
  const { searchParams } = new URL(request.url)
  const plan = searchParams.get("plan") || "starter"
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
  const jar = await cookies()
  const domain = getCookieDomain(origin)
  jar.set("pf_oauth_state", JSON.stringify({ state, plan, role }), {
    httpOnly: true,
    sameSite: "none",
    secure: true,
    path: "/",
    maxAge: 600,
    ...(domain ? { domain } : {}),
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
