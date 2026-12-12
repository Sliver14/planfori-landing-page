import { Analytics } from "@vercel/analytics/next"
import type { Metadata, Viewport } from "next"
import "./globals.css"

const APP_URL = process.env.NEXT_PUBLIC_APP_URL || "https://planfori.com"

export const metadata: Metadata = {
  metadataBase: new URL(APP_URL),
  title: {
    default: "Planfori — Every Event. Planned for You.",
    template: "%s | Planfori",
  },
  description:
    "Plan weddings, birthdays, and celebrations in one structured workspace. Smart budget allocation, tailored checklists, vetted vendors, custom event websites, RSVPs, gift registries, and QR digital galleries.",
  applicationName: "Planfori",
  keywords: [
    "event planning platform",
    "wedding planning software",
    "custom wedding website",
    "event budget planner",
    "RSVP and gift registry",
    "QR digital event gallery",
    "event vendor marketplace",
    "event planner workspace",
    "Planfori",
  ],
  authors: [{ name: "Planfori", url: APP_URL }],
  creator: "Planfori",
  publisher: "Planfori",
  category: "Event Planning",
  alternates: {
    canonical: "/",
  },
  openGraph: {
    type: "website",
    locale: "en_US",
    url: "/",
    siteName: "Planfori",
    title: "Planfori — Every Event. Planned for You.",
    description:
      "Organize event budgets, checklists, vendors, custom websites, RSVPs, gift registries, and QR digital galleries in one place. Start your 14-day free trial.",
  },
  twitter: {
    card: "summary_large_image",
    title: "Planfori — Every Event. Planned for You.",
    description:
      "Smart budgets, tailored checklists, custom event websites, gift registries, and QR digital galleries. Start your 14-day free trial.",
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-image-preview": "large",
      "max-snippet": -1,
      "max-video-preview": -1,
    },
  },
  icons: {
    icon: [
      {
        url: "/icon.svg",
        type: "image/svg+xml",
      },
      {
        url: "/icon-light-32x32.png",
        sizes: "32x32",
        type: "image/png",
        media: "(prefers-color-scheme: light)",
      },
      {
        url: "/icon-dark-32x32.png",
        sizes: "32x32",
        type: "image/png",
        media: "(prefers-color-scheme: dark)",
      },
    ],
    shortcut: "/icon.svg",
    apple: "/apple-icon.png",
  },
}

export const viewport: Viewport = {
  colorScheme: "light",
  themeColor: "#161616",
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="en">
      <body className="antialiased">
        {children}
        {process.env.NODE_ENV === "production" && <Analytics />}
      </body>
    </html>
  )
}
