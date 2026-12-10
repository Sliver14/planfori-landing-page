export async function uploadImageWithR2Fallback(
  file: File,
  folder = "events"
): Promise<{ url: string; storageKey?: string; source: "r2" | "local" }> {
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
        return { url: data.publicUrl, storageKey: data.key, source: "r2" }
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

  return { url: dataUrl, source: "local" }
}
