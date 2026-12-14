import { cookies } from "next/headers"
import { NextResponse } from "next/server"
import {
  attachSessionCookie,
  clearOauthStateCookie,
  createAppleClientSecret,
  decodeJwtPayload,
  getRequestOrigin,
  isAppleOAuthConfigured,
  upsertOAuthUser,
} from "@/lib/auth"

export const runtime = "nodejs"

export async function POST(request: Request) {
  const origin = getRequestOrigin(request)

  if (!isAppleOAuthConfigured()) {
    return NextResponse.redirect(
      `${origin}/auth?auth_error=${encodeURIComponent("Apple sign-in is temporarily unavailable.")}`
    )
  }

  const formData = await request.formData()
  const code = formData.get("code")?.toString() || ""
  const state = formData.get("state")?.toString() || ""
  const userJson = formData.get("user")?.toString() || ""
  const errParam = formData.get("error")?.toString() || ""

  if (errParam) {
    return NextResponse.redirect(
      `${origin}/auth?auth_error=${encodeURIComponent("Apple sign-in was cancelled.")}`
    )
  }

  const jar = await cookies()
  const rawState = jar.get("pf_oauth_state")?.value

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

  if (!expectedState || expectedState !== state || !code) {
    const failed = NextResponse.redirect(
      `${origin}${authPath}?auth_error=${encodeURIComponent("Unable to complete Apple sign-in. Please try again.")}`
    )
    clearOauthStateCookie(failed, origin)
    return failed
  }

  try {
    const redirectUri = `${origin}/api/auth/oauth/apple/callback`
    const clientSecret = createAppleClientSecret()

    const tokenRes = await fetch("https://appleid.apple.com/auth/token", {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: new URLSearchParams({
        client_id: process.env.APPLE_CLIENT_ID!,
        client_secret: clientSecret,
        code,
        grant_type: "authorization_code",
        redirect_uri: redirectUri,
      }),
    })

    const tokenJson = (await tokenRes.json()) as { id_token?: string; error?: string }
    if (!tokenRes.ok || !tokenJson.id_token) {
      throw new Error(tokenJson.error || "Apple token verification failed.")
    }

    const claims = decodeJwtPayload<{ sub?: string; email?: string }>(tokenJson.id_token)
    if (!claims?.email || !claims?.sub) {
      throw new Error("Apple ID token did not include email or subject.")
    }

    let fullName: string | undefined
    if (userJson) {
      try {
        const parsedUser = JSON.parse(userJson) as {
          name?: { firstName?: string; lastName?: string }
        }
        const first = parsedUser.name?.firstName || ""
        const last = parsedUser.name?.lastName || ""
        fullName = `${first} ${last}`.trim() || undefined
      } catch {
        // Optional user object only sent on first consent
      }
    }

    const user = await upsertOAuthUser({
      email: claims.email,
      name: fullName,
      provider: "apple",
      providerAccountId: claims.sub,
      requestedPlan,
      accountType: requestedRole,
    })

    const response = NextResponse.redirect(`${origin}/app?auth=apple`, { status: 303 })
    clearOauthStateCookie(response, origin)
    attachSessionCookie(response, user.id, user.email, origin)
    return response
  } catch (err) {
    console.error("[oauth:apple:callback]", err)
    const failed = NextResponse.redirect(
      `${origin}${authPath}?auth_error=${encodeURIComponent("Unable to complete Apple sign-in. Please try again.")}`,
      { status: 303 }
    )
    clearOauthStateCookie(failed, origin)
    return failed
  }
}
