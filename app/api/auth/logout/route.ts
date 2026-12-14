import { NextResponse } from "next/server"
import { attachClearedSessionCookie, getRequestOrigin } from "@/lib/auth"

export const runtime = "nodejs"

export async function POST(request: Request) {
  const response = NextResponse.json({ ok: true })
  attachClearedSessionCookie(response, getRequestOrigin(request))
  return response
}
