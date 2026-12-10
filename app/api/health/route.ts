import { NextResponse } from "next/server"
import { isDatabaseConfigured } from "@/lib/db"
import { isR2Configured } from "@/lib/storage/r2"

export const runtime = "nodejs"

export async function GET() {
  return NextResponse.json({
    ok: true,
    database: isDatabaseConfigured() ? "neon-configured" : "not-configured",
    storage: isR2Configured() ? "cloudflare-r2-configured" : "not-configured",
  })
}
