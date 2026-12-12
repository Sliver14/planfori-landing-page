import type { Metadata } from "next"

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
  const name = titleFromSlug(slug) || "Event"
  const title = `${name} — Live Digital Gallery`
  const description = `Upload and view live guest photos from ${name} on Planfori.`

  return {
    title,
    description,
    robots: {
      index: false,
      follow: false,
    },
    openGraph: {
      title,
      description,
      url: `/g/${encodeURIComponent(slug)}`,
    },
  }
}

export default function EventGalleryLayout({ children }: { children: React.ReactNode }) {
  return children
}
