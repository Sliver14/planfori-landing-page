import { NextResponse } from "next/server"
import { createPresignedUploadUrl, isR2Configured, uploadBufferToR2 } from "@/lib/storage/r2"

export const runtime = "nodejs"

const MAX_IMAGE_BYTES = 10 * 1024 * 1024 // 10 MB
const MAX_VIDEO_BYTES = 25 * 1024 * 1024 // 25 MB
const ALLOWED_MEDIA_TYPES = new Set([
  "image/jpeg",
  "image/png",
  "image/webp",
  "image/gif",
  "image/heic",
  "image/heif",
  "video/mp4",
  "video/webm",
  "video/quicktime",
])

export async function POST(request: Request) {
  if (!isR2Configured()) {
    return NextResponse.json(
      { configured: false, error: "Cloudflare R2 storage is not configured." },
      { status: 503 }
    )
  }

  const contentTypeHeader = request.headers.get("content-type") || ""

  // Mode 1: Direct multipart/form-data upload from browser
  if (contentTypeHeader.includes("multipart/form-data")) {
    try {
      const formData = await request.formData()
      const file = formData.get("file")
      const folder = String(formData.get("folder") || "events")

      if (!(file instanceof File)) {
        return NextResponse.json({ error: "Missing file." }, { status: 400 })
      }
      if (file.type && !ALLOWED_MEDIA_TYPES.has(file.type)) {
        return NextResponse.json({ error: "Unsupported media format." }, { status: 400 })
      }
      const isVideo = file.type.startsWith("video/")
      const maxBytes = isVideo ? MAX_VIDEO_BYTES : MAX_IMAGE_BYTES
      if (file.size > maxBytes) {
        return NextResponse.json(
          { error: `File exceeds ${isVideo ? 25 : 10} MB limit.` },
          { status: 400 }
        )
      }

      const arrayBuffer = await file.arrayBuffer()
      const uploaded = await uploadBufferToR2({
        folder,
        filename: file.name || (isVideo ? "video.mp4" : "photo.webp"),
        contentType: file.type || "image/webp",
        body: Buffer.from(arrayBuffer),
      })

      return NextResponse.json({ ok: true, ...uploaded }, { status: 201 })
    } catch {
      return NextResponse.json({ error: "Failed to upload file to Cloudflare R2." }, { status: 500 })
    }
  }

  // Mode 2: Presigned PUT URL request
  try {
    const body = (await request.json()) as {
      filename?: string
      contentType?: string
      folder?: string
    }
    const filename = (body.filename || "photo.webp").trim()
    const contentType = (body.contentType || "image/webp").trim()
    const folder = (body.folder || "events").trim()

    if (!ALLOWED_MEDIA_TYPES.has(contentType)) {
      return NextResponse.json({ error: "Unsupported media format." }, { status: 400 })
    }

    const signed = await createPresignedUploadUrl({ folder, filename, contentType })
    return NextResponse.json({ ok: true, ...signed }, { status: 200 })
  } catch {
    return NextResponse.json({ error: "Invalid upload request." }, { status: 400 })
  }
}
