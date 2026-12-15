import { cookies } from "next/headers"
import { NextResponse } from "next/server"
import {
  attachSessionCookie,
  clearOauthStateCookie,
  getOAuthOrigin,
  getRequestOrigin,
  isGoogleOAuthConfigured,
  upsertOAuthUser,
} from "@/lib/auth"

export const runtime = "nodejs"

export async function GET(request: Request) {
  const origin = getRequestOrigin(request)
  const oauthOrigin = getOAuthOrigin(request)
  const { searchParams } = new URL(request.url)
  const code = searchParams.get("code")
  const state = searchParams.get("state")
  const errParam = searchParams.get("error")

  if (errParam) {
    return NextResponse.redirect(
      `${origin}/auth?auth_error=${encodeURIComponent("Google sign-in was cancelled.")}`
    )
  }

  if (!isGoogleOAuthConfigured() || !code || !state) {
    return NextResponse.redirect(
      `${origin}/auth?auth_error=${encodeURIComponent("Unable to complete Google sign-in. Please try again.")}`
    )
  }

  const jar = await cookies()
  const rawState = jar.get("pf_oauth_state")?.value

  let expectedState = ""
  let requestedPlan = "premium"
  let requestedRole: "vendor" | "ind" = "ind"
  try {
    const parsed = JSON.parse(rawState || "{}") as {
      state?: string
      plan?: string
      role?: string
    }
    expectedState = parsed.state || ""
    requestedPlan = parsed.plan || "premium"
    if (parsed.role === "vendor") requestedRole = "vendor"
  } catch {
    expectedState = ""
  }
  const authPath = requestedRole === "vendor" ? "/vendor/auth" : "/auth"

  if (!expectedState || expectedState !== state) {
    const failed = NextResponse.redirect(
      `${origin}${authPath}?auth_error=${encodeURIComponent("Unable to verify sign-in request. Please try again.")}`
    )
    clearOauthStateCookie(failed, origin)
    return failed
  }

  try {
    const redirectUri = `${oauthOrigin}/auth/google/callback`
    const tokenRes = await fetch("https://oauth2.googleapis.com/token", {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: new URLSearchParams({
        code,
        client_id: process.env.GOOGLE_CLIENT_ID!.trim(),
        client_secret: process.env.GOOGLE_CLIENT_SECRET!.trim(),
        redirect_uri: redirectUri,
        grant_type: "authorization_code",
      }),
    })

    const tokenRaw = await tokenRes.text()
    let tokenJson: { access_token?: string; error?: string; error_description?: string } = {}
    try {
      tokenJson = JSON.parse(tokenRaw) as typeof tokenJson
    } catch {
      // Non-JSON error response
    }
    if (!tokenRes.ok || !tokenJson.access_token) {
      throw new Error(
        tokenJson.error_description ||
          tokenJson.error ||
          `Google token exchange failed (${tokenRes.status}).`
      )
    }

    const profileRes = await fetch("https://www.googleapis.com/oauth2/v3/userinfo", {
      headers: { Authorization: `Bearer ${tokenJson.access_token}` },
    })
    const profileRaw = await profileRes.text()
    let profile: {
      sub?: string
      email?: string
      name?: string
      picture?: string
    } = {}
    try {
      profile = JSON.parse(profileRaw) as typeof profile
    } catch {
      // Non-JSON error response
    }

    if (!profileRes.ok || !profile.email || !profile.sub) {
      throw new Error("Google account did not provide an email address.")
    }

    const user = await upsertOAuthUser({
      email: profile.email,
      name: profile.name,
      avatarUrl: profile.picture,
      provider: "google",
      providerAccountId: profile.sub,
      requestedPlan,
      accountType: requestedRole,
    })

    const response = NextResponse.redirect(`${origin}/app?auth=google`)
    clearOauthStateCookie(response, origin)
    attachSessionCookie(response, user.id, user.email, origin)
    return response
  } catch (err) {
    console.error("[oauth:google:callback]", err)
    const detail =
      process.env.NODE_ENV !== "production" && err instanceof Error && err.message
        ? ` (${err.message})`
        : ""
    const failed = NextResponse.redirect(
      `${origin}${authPath}?auth_error=${encodeURIComponent(`Unable to complete Google sign-in. Please try again.${detail}`)}`
    )
    clearOauthStateCookie(failed, origin)
    return failed
  }
}
