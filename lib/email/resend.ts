export function isResendConfigured(): boolean {
  return Boolean(process.env.RESEND_API_KEY && process.env.RESEND_API_KEY.trim().length > 0)
}

function getFromEmail(): string {
  return process.env.RESEND_FROM_EMAIL?.trim() || "Planfori <onboarding@resend.dev>"
}

export async function sendEmail(input: {
  to: string
  subject: string
  html: string
  text?: string
}): Promise<{ ok: boolean; skipped?: boolean }> {
  if (!isResendConfigured()) {
    return { ok: false, skipped: true }
  }

  try {
    const res = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${process.env.RESEND_API_KEY!}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        from: getFromEmail(),
        to: [input.to],
        subject: input.subject,
        html: input.html,
        ...(input.text ? { text: input.text } : {}),
      }),
    })
    return { ok: res.ok }
  } catch {
    return { ok: false }
  }
}

export async function sendWelcomeEmail(input: {
  to: string
  name?: string | null
  accountType?: string | null
  origin?: string
}) {
  const displayName = input.name?.trim() || "there"
  const appUrl = (input.origin || process.env.NEXT_PUBLIC_APP_URL || "https://planfori.com").replace(
    /\/+$/,
    ""
  )
  const isVendor = input.accountType === "vendor"
  const subject = isVendor
    ? "Welcome to Planfori Vendor Portal"
    : "Welcome to Planfori — Your 14-Day Free Trial Has Started"

  const html = `
    <div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; max-width: 560px; margin: 0 auto; padding: 28px; background: #fdf4e8; color: #161616; border-radius: 16px;">
      <div style="font-size: 22px; font-weight: 900; letter-spacing: 1px; margin-bottom: 16px;">
        PLAN<span style="color: #e0559f;">FORI</span>
      </div>
      <h1 style="font-size: 22px; margin: 0 0 12px;">Welcome, ${displayName}!</h1>
      <p style="font-size: 14px; line-height: 1.6; color: #475467; margin: 0 0 16px;">
        ${
          isVendor
            ? "Your free Vendor Studio is ready. Upload your portfolio photos and videos, list your souvenir packages, and start receiving client ratings."
            : "Your Planfori workspace is ready. Create your first event to auto-allocate your budget, generate a tailored checklist, publish your custom event website, and share your QR digital gallery."
        }
      </p>
      <a href="${appUrl}/app" style="display: inline-block; padding: 12px 24px; background: #161616; color: #ffffff; text-decoration: none; font-weight: 700; font-size: 14px; border-radius: 99px;">
        Open Your Workspace &rarr;
      </a>
      <p style="font-size: 12px; color: #667085; margin-top: 24px;">
        Need help? Reply to this email and our team will be happy to assist.
      </p>
    </div>
  `

  return sendEmail({ to: input.to, subject, html })
}

export async function sendPasswordResetEmail(input: {
  to: string
  resetUrl: string
}) {
  const html = `
    <div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; max-width: 560px; margin: 0 auto; padding: 28px; background: #fdf4e8; color: #161616; border-radius: 16px;">
      <div style="font-size: 22px; font-weight: 900; letter-spacing: 1px; margin-bottom: 16px;">
        PLAN<span style="color: #e0559f;">FORI</span>
      </div>
      <h1 style="font-size: 22px; margin: 0 0 12px;">Reset your password</h1>
      <p style="font-size: 14px; line-height: 1.6; color: #475467; margin: 0 0 16px;">
        We received a request to reset your Planfori password. Click the button below to choose a new password. This link expires in 1 hour.
      </p>
      <a href="${input.resetUrl}" style="display: inline-block; padding: 12px 24px; background: #e0559f; color: #ffffff; text-decoration: none; font-weight: 700; font-size: 14px; border-radius: 99px;">
        Reset Password
      </a>
      <p style="font-size: 12px; color: #667085; margin-top: 24px;">
        If you didn't request this, you can safely ignore this email.
      </p>
    </div>
  `

  return sendEmail({
    to: input.to,
    subject: "Reset your Planfori password",
    html,
  })
}
