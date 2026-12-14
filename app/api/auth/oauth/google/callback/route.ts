import { cookies } from "next/headers"
import { NextResponse } from "next/server"
import {
  getCookieDomain,
  getPublicOrigin,
  isGoogleOAuthConfigured,
  setSessionCookie,
  upsertOAuthUser,
} from "@/lib/auth"

export const runtime = "nodejs"

export async function GET(request: Request) {
  const origin = getPublicOrigin(request)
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
  const domain = getCookieDomain(origin)
  jar.delete("pf_oauth_state")
  if (domain) {
    jar.set("pf_oauth_state", "", { path: "/", domain, maxAge: 0 })
  }

  let expectedState = ""
  let requestedPlan = "starter"
  let requestedRole: "vendor" | "ind" = "ind"
  try {
    const parsed = JSON.parse(rawState || "{}") as {
      state?: string
      plan?: string
      role?: string
    }
    expectedState = parsed.state || ""
    requestedPlan = parsed.plan || "starter"
    if (parsed.role === "vendor") requestedRole = "vendor"
  } catch {
    expectedState = ""
  }
  const authPath = requestedRole === "vendor" ? "/vendor/auth" : "/auth"

  if (!expectedState || expectedState !== state) {
    return NextResponse.redirect(
      `${origin}${authPath}?auth_error=${encodeURIComponent("Unable to verify sign-in request. Please try again.")}`
    )
  }

  try {
    const redirectUri = `${origin}/auth/google/callback`
    const tokenRes = await fetch("https://oauth2.googleapis.com/token", {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: new URLSearchParams({
        code,
        client_id: process.env.GOOGLE_CLIENT_ID!,
        client_secret: process.env.GOOGLE_CLIENT_SECRET!,
        redirect_uri: redirectUri,
        grant_type: "authorization_code",
      }),
    })

    const tokenJson = (await tokenRes.json()) as { access_token?: string; error_description?: string }
    if (!tokenRes.ok || !tokenJson.access_token) {
      throw new Error(tokenJson.error_description || "Google token exchange failed.")
    }

    const profileRes = await fetch("https://www.googleapis.com/oauth2/v3/userinfo", {
      headers: { Authorization: `Bearer ${tokenJson.access_token}` },
    })
    const profile = (await profileRes.json()) as {
      sub?: string
      email?: string
      name?: string
      picture?: string
    }

    if (!profile.email || !profile.sub) {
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

    await setSessionCookie(user.id, user.email, origin)
    return NextResponse.redirect(`${origin}/app?auth=google`)
  } catch (err) {
    console.error("[oauth:google:callback]", err)
    return NextResponse.redirect(
      `${origin}${authPath}?auth_error=${encodeURIComponent("Unable to complete Google sign-in. Please try again.")}`
    )
  }
}
