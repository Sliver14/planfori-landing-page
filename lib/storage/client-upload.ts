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

export async function uploadMediaWithR2Fallback(
  rawFile: File,
  folder = "events"
): Promise<{ url: string; storageKey?: string; source: "r2" | "local"; mediaType: "image" | "video" }> {
  const isVideo = rawFile.type.startsWith("video/")
  const file = isVideo ? rawFile : await compressImageFile(rawFile)

  try {
    const formData = new FormData()
    formData.append("file", file)
    formData.append("folder", folder)

    const res = await fetch("/api/storage/upload", {
      method: "POST",
      body: formData,
    })

    if (res.ok) {
      const data = (await res.json()) as { publicUrl?: string; key?: string }
      if (data.publicUrl) {
        return {
          url: data.publicUrl,
          storageKey: data.key,
          source: "r2",
          mediaType: isVideo ? "video" : "image",
        }
      }
    }
  } catch {
    // Fall back to local DataURL when R2 is not configured or offline
  }

  const dataUrl = await new Promise<string>((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = () => {
      if (typeof reader.result === "string") resolve(reader.result)
      else reject(new Error("Failed to read file"))
    }
    reader.onerror = () => reject(new Error("Failed to read file"))
    reader.readAsDataURL(file)
  })

  return { url: dataUrl, source: "local", mediaType: isVideo ? "video" : "image" }
}

export async function uploadImageWithR2Fallback(
  file: File,
  folder = "events"
): Promise<{ url: string; storageKey?: string; source: "r2" | "local" }> {
  const res = await uploadMediaWithR2Fallback(file, folder)
  return { url: res.url, storageKey: res.storageKey, source: res.source }
}
