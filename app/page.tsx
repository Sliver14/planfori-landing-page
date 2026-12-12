import type { Metadata } from "next"
import LandingPage from "@/components/landing-page"

export const metadata: Metadata = {
  title: "Planfori — Every Event. Planned for You.",
  description:
    "Plan weddings, birthdays, and celebrations in one structured workspace. Smart budget allocation, tailored checklists, vetted vendors, custom event websites, RSVPs, gift registries, and QR digital galleries.",
  alternates: {
    canonical: "/",
  },
}

const APP_URL = (process.env.NEXT_PUBLIC_APP_URL || "https://planfori.com").replace(/\/+$/, "")

const STRUCTURED_DATA = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "Organization",
      "@id": `${APP_URL}/#organization`,
      name: "Planfori",
      url: APP_URL,
      logo: `${APP_URL}/icon.svg`,
    },
    {
      "@type": "SoftwareApplication",
      name: "Planfori",
      applicationCategory: "LifestyleApplication",
      operatingSystem: "Web, iOS, Android",
      url: APP_URL,
      description:
        "All-in-one event planning platform with smart budget allocation, tailored checklists, vetted vendors, custom event websites, RSVPs, gift registries, and QR digital galleries.",
      offers: {
        "@type": "Offer",
        price: "9.00",
        priceCurrency: "USD",
        description: "14-day free trial on all plans starting at $9/mo.",
      },
    },
    {
      "@type": "FAQPage",
      mainEntity: [
        {
          "@type": "Question",
          name: "How does the 14-day free trial work?",
          acceptedAnswer: {
            "@type": "Answer",
            text: "Start any plan free for 14 days with full access. Cancel anytime before day 14 and you won't be charged.",
          },
        },
        {
          "@type": "Question",
          name: "What comes with my custom event website?",
          acceptedAnswer: {
            "@type": "Answer",
            text: "Every event gets a shareable name.planfori.com site with a live countdown, your story, schedule, RSVPs, and gift registry.",
          },
        },
        {
          "@type": "Question",
          name: "How are Gift Registry and Souvenirs different?",
          acceptedAnswer: {
            "@type": "Answer",
            text: "Gift Registry lets guests send cash or wishlist gifts to your account. Souvenirs tracks the party favors you give to guests.",
          },
        },
        {
          "@type": "Question",
          name: "How does the dedicated QR Digital Gallery work?",
          acceptedAnswer: {
            "@type": "Answer",
            text: "Print your occasion QR card for tables. Guests scan it to open your dedicated gallery, snap photos, and view every moment live.",
          },
        },
        {
          "@type": "Question",
          name: "Which currencies and payment methods work?",
          acceptedAnswer: {
            "@type": "Answer",
            text: "Planfori auto-detects your region and currency during sign-up, and supports cards, bank transfers, and mobile money via Paystack.",
          },
        },
        {
          "@type": "Question",
          name: "Can I plan multiple events or client weddings?",
          acceptedAnswer: {
            "@type": "Answer",
            text: "Yes. Manage several personal events from one account, or switch to Pro Planner mode to keep each client separate.",
          },
        },
      ],
    },
  ],
}

export default function Page() {
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(STRUCTURED_DATA) }}
      />
      <LandingPage />
    </>
  )
}
