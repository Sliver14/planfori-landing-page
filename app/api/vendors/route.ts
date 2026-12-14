import { NextResponse } from "next/server"
import { desc, eq } from "drizzle-orm"
import { getSessionUser } from "@/lib/auth"
import { getDb, isDatabaseConfigured } from "@/lib/db"
import { vendorListings } from "@/lib/db/schema"

export const runtime = "nodejs"

export async function GET() {
  if (!isDatabaseConfigured()) {
    return NextResponse.json({ ok: true, vendors: [] })
  }

  try {
    const db = getDb()
    const rows = await db
      .select()
      .from(vendorListings)
      .orderBy(desc(vendorListings.updatedAt))

    const vendors = rows.map((r) => ({
      id: r.id,
      ownerEmail: r.ownerEmail,
      name: r.name,
      cat: r.category,
      loc: r.location,
      basePrice: r.basePrice,
      bio: r.bio,
      phone: r.phone || "",
      works: Array.isArray(r.worksJson) ? r.worksJson : [],
      souvenirs: Array.isArray(r.souvenirsJson) ? r.souvenirsJson : [],
      reviews: Array.isArray(r.reviewsJson) ? r.reviewsJson : [],
    }))

    return NextResponse.json({ ok: true, vendors })
  } catch {
    return NextResponse.json({ ok: true, vendors: [] })
  }
}

export async function POST(request: Request) {
  if (!isDatabaseConfigured()) {
    return NextResponse.json({ ok: false, vendors: [] }, { status: 503 })
  }

  const user = await getSessionUser()
  if (!user) {
    return NextResponse.json({ error: "Authentication required." }, { status: 401 })
  }

  try {
    const body = (await request.json()) as {
      name?: string
      cat?: string
      loc?: string
      basePrice?: number
      bio?: string
      phone?: string
      works?: unknown[]
      souvenirs?: unknown[]
    }

    const email = user.email.toLowerCase()
    const db = getDb()
    const [existing] = await db
      .select()
      .from(vendorListings)
      .where(eq(vendorListings.ownerEmail, email))
      .limit(1)

    const payload = {
      name: (body.name || user.name || "My Event Business").trim(),
      category: (body.cat || "Decoration").trim(),
      location: (body.loc || "Lagos").trim(),
      basePrice: Math.max(0, Math.round(Number(body.basePrice) || 0)),
      bio: (body.bio || "").trim(),
      phone: (body.phone || "").trim(),
      worksJson: Array.isArray(body.works) ? body.works : [],
      souvenirsJson: Array.isArray(body.souvenirs) ? body.souvenirs : [],
      updatedAt: new Date(),
    }

    if (existing) {
      const [updated] = await db
        .update(vendorListings)
        .set(payload)
        .where(eq(vendorListings.id, existing.id))
        .returning()
      return NextResponse.json({ ok: true, vendorId: updated.id })
    }

    const [inserted] = await db
      .insert(vendorListings)
      .values({
        ownerEmail: email,
        ...payload,
        reviewsJson: [],
      })
      .returning()

    return NextResponse.json({ ok: true, vendorId: inserted.id })
  } catch {
    return NextResponse.json({ error: "Unable to save vendor listing." }, { status: 500 })
  }
}
