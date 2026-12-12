import type { MetadataRoute } from "next"
import { desc } from "drizzle-orm"
import { getDb, isDatabaseConfigured } from "@/lib/db"
import { events } from "@/lib/db/schema"

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const baseUrl = (process.env.NEXT_PUBLIC_APP_URL || "https://planfori.com").replace(/\/+$/, "")
  const now = new Date()

  const staticRoutes: MetadataRoute.Sitemap = [
    {
      url: `${baseUrl}/`,
      lastModified: now,
      changeFrequency: "weekly",
      priority: 1.0,
    },
    {
      url: `${baseUrl}/app`,
      lastModified: now,
      changeFrequency: "weekly",
      priority: 0.9,
    },
  ]

  if (!isDatabaseConfigured()) {
    return staticRoutes
  }

  try {
    const db = getDb()
    const rows = await db
      .select({
        subdomain: events.subdomain,
        updatedAt: events.updatedAt,
      })
      .from(events)
      .orderBy(desc(events.updatedAt))
      .limit(200)

    const eventRoutes: MetadataRoute.Sitemap = rows
      .filter((r) => Boolean(r.subdomain))
      .map((r) => ({
        url: `${baseUrl}/e/${encodeURIComponent(r.subdomain)}`,
        lastModified: r.updatedAt || now,
        changeFrequency: "daily",
        priority: 0.7,
      }))

    return [...staticRoutes, ...eventRoutes]
  } catch {
    return staticRoutes
  }
}
