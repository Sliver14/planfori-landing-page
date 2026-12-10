import { NextResponse } from "next/server"
import { eq } from "drizzle-orm"
import { getDb, isDatabaseConfigured } from "@/lib/db"
import { events, galleryPhotos } from "@/lib/db/schema"
import { isR2Configured, uploadBufferToR2 } from "@/lib/storage/r2"

export const runtime = "nodejs"

export async function POST(
  request: Request,
  context: { params: Promise<{ slug: string }> }
) {
  if (!isDatabaseConfigured()) {
    return NextResponse.json({ configured: false }, { status: 503 })
  }

  const { slug } = await context.params
  const db = getDb()
  const [evt] = await db
    .select({ id: events.id, subdomain: events.subdomain })
    .from(events)
    .where(eq(events.subdomain, slug.toLowerCase()))
    .limit(1)

  if (!evt) {
    return NextResponse.json({ error: "Event not found." }, { status: 404 })
  }

  const contentTypeHeader = request.headers.get("content-type") || ""

  try {
    let url = ""
    let storageKey: string | null = null
    let uploadedBy = "Guest"
    let caption: string | null = null

    if (contentTypeHeader.includes("multipart/form-data")) {
      const formData = await request.formData()
      const file = formData.get("file")
      uploadedBy = String(formData.get("uploadedBy") || "Guest").trim() || "Guest"
      caption = String(formData.get("caption") || "").trim() || null

      if (!(file instanceof File)) {
        return NextResponse.json({ error: "Missing photo file." }, { status: 400 })
      }
      if (!isR2Configured()) {
        return NextResponse.json(
          { configured: false, error: "Cloudflare R2 storage is not configured." },
          { status: 503 }
        )
      }

      const uploaded = await uploadBufferToR2({
        folder: `galleries/${evt.subdomain}`,
        filename: file.name || "moment.jpg",
        contentType: file.type || "image/jpeg",
        body: Buffer.from(await file.arrayBuffer()),
      })
      url = uploaded.publicUrl
      storageKey = uploaded.key
    } else {
      const body = (await request.json()) as {
        url?: string
        storageKey?: string
        uploadedBy?: string
        caption?: string
      }
      url = (body.url || "").trim()
      storageKey = body.storageKey?.trim() || null
      uploadedBy = (body.uploadedBy || "Guest").trim() || "Guest"
      caption = body.caption?.trim() || null
      if (!url) {
        return NextResponse.json({ error: "Photo URL is required." }, { status: 400 })
      }
    }

    const [inserted] = await db
      .insert(galleryPhotos)
      .values({
        eventId: evt.id,
        url,
        storageKey,
        uploadedBy,
        caption,
      })
      .returning()

    return NextResponse.json({ ok: true, photo: inserted }, { status: 201 })
  } catch {
    return NextResponse.json({ error: "Failed to save gallery photo." }, { status: 500 })
  }
}
