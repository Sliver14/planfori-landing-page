import { NextResponse } from "next/server"
import { isAppleOAuthConfigured, isGoogleOAuthConfigured } from "@/lib/auth"
import { isDatabaseConfigured } from "@/lib/db"
import { isResendConfigured } from "@/lib/email/resend"
import { isPaystackConfigured } from "@/lib/payments/paystack"
import { isR2Configured } from "@/lib/storage/r2"

export const runtime = "nodejs"

export async function GET() {
  return NextResponse.json({
    ok: true,
    database: isDatabaseConfigured() ? "neon-configured" : "not-configured",
    storage: isR2Configured() ? "cloudflare-r2-configured" : "not-configured",
    payments: isPaystackConfigured() ? "paystack-configured" : "not-configured",
    email: isResendConfigured() ? "resend-configured" : "not-configured",
    auth: {
      emailPassword: true,
      googleOAuth: isGoogleOAuthConfigured() ? "configured" : "not-configured",
      appleOAuth: isAppleOAuthConfigured() ? "configured" : "not-configured",
    },
  })
}
