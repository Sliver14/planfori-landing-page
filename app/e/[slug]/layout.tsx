import type { Metadata } from "next"
import { eq } from "drizzle-orm"
import { getDb, isDatabaseConfigured } from "@/lib/db"
import { events } from "@/lib/db/schema"

function titleFromSlug(slug: string): string {
  return slug
    .split("-")
    .filter(Boolean)
    .map((w) => (w.toLowerCase() === "and" ? "&" : w.charAt(0).toUpperCase() + w.slice(1)))
    .join(" ")
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>
}): Promise<Metadata> {
  const { slug } = await params
  const fallbackName = titleFromSlug(slug) || "Celebration"

  let title = `${fallbackName} — Event Website & RSVP`
  let description = `Celebrate with ${fallbackName}. View the schedule, venue details, RSVP online, and explore the gift registry.`

  if (isDatabaseConfigured()) {
    try {
      const db = getDb()
      const [row] = await db
        .select({
          name: events.name,
          category: events.category,
          eventDate: events.eventDate,
          location: events.location,
        })
        .from(events)
        .where(eq(events.subdomain, slug.toLowerCase()))
        .limit(1)

      if (row) {
        title = `${row.name} — ${row.category} Website & RSVP`
        description = `Join ${row.name} on ${row.eventDate} at ${row.location}. Confirm your RSVP, view the order of the day, and visit the gift registry.`
      }
    } catch {
      // Use fallback metadata
    }
  }

  return {
    title,
    description,
    alternates: {
      canonical: `/e/${encodeURIComponent(slug)}`,
    },
    openGraph: {
      type: "website",
      title,
      description,
      url: `/e/${encodeURIComponent(slug)}`,
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
    },
  }
}

export default function EventWebsiteLayout({ children }: { children: React.ReactNode }) {
  return children
}
