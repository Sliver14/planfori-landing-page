export async function compressImageFile(
  file: File,
  maxDimension = 1600,
  quality = 0.82
): Promise<File> {
  if (!file.type.startsWith("image/") || file.type === "image/gif" || typeof document === "undefined") {
    return file
  }

  try {
    const objectUrl = URL.createObjectURL(file)
    const img = await new Promise<HTMLImageElement>((resolve, reject) => {
      const el = new Image()
      el.onload = () => resolve(el)
      el.onerror = () => reject(new Error("Image load failed"))
      el.src = objectUrl
    })
    URL.revokeObjectURL(objectUrl)

    let { width, height } = img
    if (width > maxDimension || height > maxDimension) {
      if (width >= height) {
        height = Math.round((height * maxDimension) / width)
        width = maxDimension
      } else {
        width = Math.round((width * maxDimension) / height)
        height = maxDimension
      }
    }

    const canvas = document.createElement("canvas")
    canvas.width = width
    canvas.height = height
    const ctx = canvas.getContext("2d")
    if (!ctx) return file
    ctx.drawImage(img, 0, 0, width, height)

    const targetType = "image/webp"
    const blob = await new Promise<Blob | null>((resolve) =>
      canvas.toBlob(resolve, targetType, quality)
    )
    if (!blob || blob.size >= file.size) {
      return file
    }

    const baseName = file.name.replace(/\.[^.]+$/, "") || "photo"
    return new File([blob], `${baseName}.webp`, { type: targetType })
  } catch {
    return file
  }
}

export interface UploadMediaOptions {
  folder?: string
  onProgress?: (percent: number) => void
}

function xhrUpload(params: {
  method: "PUT" | "POST"
  url: string
  body: XMLHttpRequestBodyInit
  headers?: Record<string, string>
  onProgress?: (percent: number) => void
}): Promise<{ status: number; responseText: string }> {
  return new Promise((resolve, reject) => {
    const xhr = new XMLHttpRequest()
    xhr.open(params.method, params.url, true)
    if (params.headers) {
      for (const [k, v] of Object.entries(params.headers)) {
        xhr.setRequestHeader(k, v)
      }
    }
    xhr.upload.onprogress = (ev) => {
      if (ev.lengthComputable && ev.total > 0 && params.onProgress) {
        params.onProgress(Math.min(99, Math.round((ev.loaded / ev.total) * 100)))
      }
    }
    xhr.onload = () => {
      resolve({ status: xhr.status, responseText: xhr.responseText || "" })
    }
    xhr.onerror = () => reject(new Error("Network error during upload"))
    xhr.onabort = () => reject(new Error("Upload aborted"))
    xhr.send(params.body)
  })
}

export async function uploadMediaWithR2Fallback(
  rawFile: File,
  folderOrOptions: string | UploadMediaOptions = "events",
  maybeOnProgress?: (percent: number) => void
): Promise<{ url: string; storageKey?: string; source: "r2" | "local"; mediaType: "image" | "video" }> {
  const folder = typeof folderOrOptions === "string" ? folderOrOptions : folderOrOptions.folder || "events"
  const onProgress = typeof folderOrOptions === "string" ? maybeOnProgress : folderOrOptions.onProgress
  const isVideo = rawFile.type.startsWith("video/") || /\.(mp4|webm|mov|m4v|3gp|ogg)$/i.test(rawFile.name)
  const file = isVideo ? rawFile : await compressImageFile(rawFile)
  const contentType = file.type || (isVideo ? "video/mp4" : "image/webp")

  onProgress?.(5)

  let serverError = ""

  // 1. Try direct presigned PUT to Cloudflare R2 (bypasses serverless body size limits & gives exact progress)
  try {
    const presignRes = await fetch("/api/storage/upload", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        filename: file.name || (isVideo ? "video.mp4" : "photo.webp"),
        contentType,
        folder,
      }),
    })

    if (presignRes.ok) {
      const signed = (await presignRes.json()) as {
        uploadUrl?: string
        publicUrl?: string
        key?: string
      }
      if (signed.uploadUrl && signed.publicUrl) {
        const putRes = await xhrUpload({
          method: "PUT",
          url: signed.uploadUrl,
          body: file,
          headers: { "Content-Type": contentType },
          onProgress: (p) => onProgress?.(Math.max(10, p)),
        })
        if (putRes.status >= 200 && putRes.status < 300) {
          onProgress?.(100)
          return {
            url: signed.publicUrl,
            storageKey: signed.key,
            source: "r2",
            mediaType: isVideo ? "video" : "image",
          }
        }
      }
    } else if (presignRes.status !== 503) {
      try {
        const errJson = (await presignRes.json()) as { error?: string }
        if (errJson.error) serverError = errJson.error
      } catch {
        // Ignore parse error
      }
    }
  } catch {
    // Fall back to multipart upload
  }

  // 2. Fallback: multipart upload through /api/storage/upload with XHR progress
  try {
    const formData = new FormData()
    formData.append("file", file)
    formData.append("folder", folder)

    const mpRes = await xhrUpload({
      method: "POST",
      url: "/api/storage/upload",
      body: formData,
      onProgress: (p) => onProgress?.(Math.max(10, p)),
    })

    if (mpRes.status >= 200 && mpRes.status < 300) {
      const data = JSON.parse(mpRes.responseText) as { publicUrl?: string; key?: string }
      if (data.publicUrl) {
        onProgress?.(100)
        return {
          url: data.publicUrl,
          storageKey: data.key,
          source: "r2",
          mediaType: isVideo ? "video" : "image",
        }
      }
    } else if (mpRes.status !== 503) {
      try {
        const errJson = JSON.parse(mpRes.responseText) as { error?: string }
        if (errJson.error) serverError = errJson.error
      } catch {
        if (mpRes.status === 413) {
          serverError = "File is too large for server upload. Please configure R2 CORS or use a smaller file."
        }
      }
    }
  } catch {
    // Fall back to local DataURL for small files when R2 is unconfigured
  }

  if (serverError) {
    throw new Error(serverError)
  }

  if (isVideo || file.size > 3 * 1024 * 1024) {
    throw new Error("Unable to upload large media or video. Please check your connection and R2 storage configuration.")
  }

  const dataUrl = await new Promise<string>((resolve, reject) => {
    const reader = new FileReader()
    reader.onprogress = (ev) => {
      if (ev.lengthComputable && ev.total > 0) {
        onProgress?.(Math.min(99, Math.round((ev.loaded / ev.total) * 100)))
      }
    }
    reader.onload = () => {
      if (typeof reader.result === "string") {
        onProgress?.(100)
        resolve(reader.result)
      } else {
        reject(new Error("Failed to read file"))
      }
    }
    reader.onerror = () => reject(new Error("Failed to read file"))
    reader.readAsDataURL(file)
  })

  return { url: dataUrl, source: "local", mediaType: isVideo ? "video" : "image" }
}

export async function uploadImageWithR2Fallback(
  file: File,
  folder = "events",
  onProgress?: (percent: number) => void
): Promise<{ url: string; storageKey?: string; source: "r2" | "local" }> {
  const res = await uploadMediaWithR2Fallback(file, folder, onProgress)
  return { url: res.url, storageKey: res.storageKey, source: res.source }
}
