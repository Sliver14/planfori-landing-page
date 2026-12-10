import crypto from "node:crypto"

export function isPaystackConfigured(): boolean {
  return Boolean(process.env.PAYSTACK_SECRET_KEY && process.env.PAYSTACK_SECRET_KEY.trim().length > 0)
}

export function verifyPaystackSignature(rawBody: string, signatureHeader: string | null): boolean {
  const secret = process.env.PAYSTACK_SECRET_KEY
  if (!secret || !signatureHeader) return false
  const expected = crypto.createHmac("sha512", secret).update(rawBody).digest("hex")
  const a = Buffer.from(expected, "utf8")
  const b = Buffer.from(signatureHeader.trim(), "utf8")
  if (a.length !== b.length) return false
  return crypto.timingSafeEqual(a, b)
}

export async function initializePaystackTransaction(params: {
  email: string
  amountMajor: number
  currency: "NGN" | "GHS" | "USD"
  reference: string
  callbackUrl: string
  metadata: Record<string, unknown>
}): Promise<{ authorizationUrl: string; accessCode: string; reference: string }> {
  const secret = process.env.PAYSTACK_SECRET_KEY
  if (!secret) {
    throw new Error("PAYSTACK_SECRET_KEY is not configured.")
  }

  const amountMinor = Math.max(100, Math.round(params.amountMajor * 100))
  const res = await fetch("https://api.paystack.co/transaction/initialize", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${secret}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      email: params.email,
      amount: amountMinor,
      currency: params.currency,
      reference: params.reference,
      callback_url: params.callbackUrl,
      metadata: params.metadata,
    }),
  })

  const payload = (await res.json()) as {
    status?: boolean
    message?: string
    data?: { authorization_url: string; access_code: string; reference: string }
  }

  if (!res.ok || !payload.status || !payload.data) {
    throw new Error(payload.message || "Paystack initialization failed.")
  }

  return {
    authorizationUrl: payload.data.authorization_url,
    accessCode: payload.data.access_code,
    reference: payload.data.reference,
  }
}
