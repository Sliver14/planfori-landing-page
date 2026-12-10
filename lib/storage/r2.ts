import { DeleteObjectCommand, PutObjectCommand, S3Client } from "@aws-sdk/client-s3"
import { getSignedUrl } from "@aws-sdk/s3-request-presigner"

const globalForR2 = globalThis as unknown as { r2Client?: S3Client }

export function isR2Configured(): boolean {
  return Boolean(
    process.env.R2_ACCOUNT_ID &&
      process.env.R2_ACCESS_KEY_ID &&
      process.env.R2_SECRET_ACCESS_KEY &&
      process.env.R2_BUCKET_NAME
  )
}

function getR2Client(): S3Client {
  if (!isR2Configured()) {
    throw new Error("Cloudflare R2 environment variables are not configured.")
  }
  if (!globalForR2.r2Client) {
    globalForR2.r2Client = new S3Client({
      region: "auto",
      endpoint: `https://${process.env.R2_ACCOUNT_ID}.r2.cloudflarestorage.com`,
      credentials: {
        accessKeyId: process.env.R2_ACCESS_KEY_ID!,
        secretAccessKey: process.env.R2_SECRET_ACCESS_KEY!,
      },
    })
  }
  return globalForR2.r2Client
}

export function buildStorageKey(folder: string, filename: string): string {
  const cleanFolder = folder.replace(/[^a-zA-Z0-9/_-]/g, "").replace(/^\/+|\/+$/g, "") || "uploads"
  const cleanName =
    filename
      .toLowerCase()
      .replace(/[^a-z0-9._-]+/g, "-")
      .replace(/^-+|-+$/g, "") || "image.png"
  const suffix = Math.random().toString(36).slice(2, 8)
  return `${cleanFolder}/${Date.now()}-${suffix}-${cleanName}`
}

export function getPublicR2Url(key: string): string {
  const base = (process.env.R2_PUBLIC_URL || "").replace(/\/+$/, "")
  if (base) return `${base}/${key}`
  return `https://${process.env.R2_BUCKET_NAME}.${process.env.R2_ACCOUNT_ID}.r2.dev/${key}`
}

export async function uploadBufferToR2(params: {
  folder: string
  filename: string
  contentType: string
  body: Buffer
}): Promise<{ key: string; publicUrl: string }> {
  const client = getR2Client()
  const key = buildStorageKey(params.folder, params.filename)
  await client.send(
    new PutObjectCommand({
      Bucket: process.env.R2_BUCKET_NAME!,
      Key: key,
      Body: params.body,
      ContentType: params.contentType || "application/octet-stream",
    })
  )
  return { key, publicUrl: getPublicR2Url(key) }
}

export async function createPresignedUploadUrl(params: {
  folder: string
  filename: string
  contentType: string
}): Promise<{ uploadUrl: string; key: string; publicUrl: string }> {
  const client = getR2Client()
  const key = buildStorageKey(params.folder, params.filename)
  const command = new PutObjectCommand({
    Bucket: process.env.R2_BUCKET_NAME!,
    Key: key,
    ContentType: params.contentType || "application/octet-stream",
  })
  const uploadUrl = await getSignedUrl(client, command, { expiresIn: 300 })
  return { uploadUrl, key, publicUrl: getPublicR2Url(key) }
}

export async function deleteFromR2(key: string): Promise<void> {
  if (!isR2Configured() || !key) return
  const client = getR2Client()
  await client.send(
    new DeleteObjectCommand({
      Bucket: process.env.R2_BUCKET_NAME!,
      Key: key,
    })
  )
}
