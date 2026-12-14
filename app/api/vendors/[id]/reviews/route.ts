import { NextResponse } from "next/server"
import { eq } from "drizzle-orm"
import { getDb, isDatabaseConfigured } from "@/lib/db"
import { vendorListings } from "@/lib/db/schema"

export const runtime = "nodejs"

export async function POST(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  if (!isDatabaseConfigured()) {
    return NextResponse.json({ ok: false }, { status: 503 })
  }

  try {
    const { id } = await context.params
    const body = (await request.json()) as {
      author?: string
      rating?: number
      comment?: string
      date?: string
    }

    const db = getDb()
    const [found] = await db
      .select()
      .from(vendorListings)
      .where(eq(vendorListings.id, id))
      .limit(1)

    if (!found) {
      return NextResponse.json({ error: "Vendor not found." }, { status: 404 })
    }

    const existingReviews = Array.isArray(found.reviewsJson) ? found.reviewsJson : []
    const newReview = {
      id: `vr_${Date.now()}`,
      author: (body.author || "Host").trim(),
      rating: Math.min(5, Math.max(1, Math.round(Number(body.rating) || 5))),
      comment: (body.comment || "Great service!").trim(),
      date: body.date || new Date().toISOString().slice(0, 10),
    }

    await db
      .update(vendorListings)
      .set({
        reviewsJson: [newReview, ...existingReviews],
        updatedAt: new Date(),
      })
      .where(eq(vendorListings.id, found.id))

    return NextResponse.json({ ok: true, review: newReview })
  } catch {
    return NextResponse.json({ error: "Unable to submit review." }, { status: 500 })
  }
}
