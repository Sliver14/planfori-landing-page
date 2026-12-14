import type { MetadataRoute } from "next"

export default function robots(): MetadataRoute.Robots {
  const baseUrl = (process.env.NEXT_PUBLIC_APP_URL || "https://planfori.com").replace(/\/+$/, "")

  return {
    rules: [
      {
        userAgent: "*",
        allow: ["/", "/app", "/e/"],
        disallow: ["/api/", "/g/", "/auth", "/vendor/auth", "/reset-password"],
      },
    ],
    sitemap: `${baseUrl}/sitemap.xml`,
    host: baseUrl,
  }
}
