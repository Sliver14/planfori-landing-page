export type WebsiteSectionKey =
  | "invitation"
  | "story"
  | "schedule"
  | "countdown"
  | "venue"
  | "dress"
  | "stay"
  | "gallery"
  | "gifts"
  | "rsvp"
  | "faq"

export interface EventWebsiteConfig {
  created?: boolean
  galleryCreated?: boolean
  galleryTitle?: string
  galleryWelcome?: string
  subdomain: string
  coupleNames: string
  headline: string
  welcomeMessage: string
  dressCode: string
  venueAddress: string
  heroImageUrl: string
  storyTitle: string
  storyText: string
  storyImageUrl: string
  galleryUrls: string[]
  primaryColor: string
  accentColor: string
  surfaceColor: string
  inkColor?: string
  schedule: [string, string][]
  showStory: boolean
  showGallery: boolean
  showRsvp: boolean
  showRegistry: boolean
  // Editorial wedding & event site extensions
  heroLayout?: "editorial" | "full" | "split"
  hashtag?: string
  startTime?: string
  scriptFont?: string
  headFont?: string
  bodyFont?: string
  radius?: number
  envelope?: boolean
  showFlorals?: boolean
  families?: string
  inviteText?: string
  storyCards?: { title: string; text: string }[]
  swatches?: { name: string; color: string }[]
  asoebi?: string
  stayOptions?: { name: string; text: string; link?: string }[]
  faqs?: { q: string; a: string }[]
  rsvpBy?: string
  askPlusOne?: boolean
  askAsoebi?: boolean
  askMeal?: boolean
  meals?: string
  sections?: [WebsiteSectionKey, boolean][]
}

export const WEBSITE_THEMES: Record<
  string,
  { primary: string; accent: string; surface: string; ink: string }
> = {
  "Warm Cream & Gold": { primary: "#ad7562", accent: "#c4a05a", surface: "#f6f1e3", ink: "#1f1b18" },
  "Lavender Silk": { primary: "#6b4c7a", accent: "#c9b3dc", surface: "#faf7fc", ink: "#2f2238" },
  "Wine & Gold": { primary: "#5b1a2e", accent: "#c79a52", surface: "#fffaf2", ink: "#33232a" },
  Emerald: { primary: "#12463a", accent: "#cfa85a", surface: "#f8f6ee", ink: "#1f2b27" },
  Terracotta: { primary: "#9c4421", accent: "#e0a458", surface: "#fff6ee", ink: "#3b281f" },
  Navy: { primary: "#17264d", accent: "#c9a96a", surface: "#f7f6f2", ink: "#20242e" },
  Blush: { primary: "#8f4d62", accent: "#d7a7a0", surface: "#fff7f6", ink: "#3a2a30" },
  "Planfori Ink": { primary: "#161616", accent: "#ffadd9", surface: "#fdf4e8", ink: "#161616" },
}

export const WEBSITE_FONTS = {
  script: ["Great Vibes", "Parisienne", "Playfair Display", "DM Serif Display"],
  head: ["Playfair Display", "Cormorant Garamond", "DM Serif Display", "Jost"],
  body: ["DM Sans", "Jost", "Lato", "Manrope"],
}

export const SECTION_LABELS: Record<WebsiteSectionKey, string> = {
  invitation: "Invitation",
  story: "Our Story",
  schedule: "The Day",
  countdown: "Countdown",
  venue: "Venue & Map",
  dress: "Dress Code",
  stay: "Where to Stay",
  gallery: "Gallery",
  gifts: "Gifts",
  rsvp: "RSVP",
  faq: "FAQs",
}

export const DEFAULT_SECTIONS: [WebsiteSectionKey, boolean][] = [
  ["invitation", true],
  ["story", true],
  ["schedule", true],
  ["countdown", true],
  ["venue", true],
  ["dress", true],
  ["stay", true],
  ["gallery", false],
  ["gifts", true],
  ["rsvp", true],
  ["faq", true],
]

export function normalizeWebsiteConfig(
  raw: Partial<EventWebsiteConfig> | undefined,
  fallback: {
    name: string
    loc: string
    headline: string
    welcomeMessage: string
    dressCode: string
    primaryColor: string
    accentColor: string
    schedule: [string, string][]
  }
): Required<EventWebsiteConfig> {
  const slug =
    (raw?.subdomain || fallback.name)
      .toLowerCase()
      .replace(/[^a-z0-9-]+/g, "-")
      .replace(/^-|-$/g, "") || "our-event"

  return {
    created: raw?.created ?? false,
    galleryCreated: raw?.galleryCreated ?? false,
    galleryTitle: raw?.galleryTitle || `${raw?.coupleNames || fallback.name} Digital Gallery`,
    galleryWelcome:
      raw?.galleryWelcome ||
      "Snap and share your favorite photos and videos live with everyone celebrating today.",
    subdomain: slug,
    coupleNames: raw?.coupleNames || fallback.name,
    headline: raw?.headline || fallback.headline,
    welcomeMessage: raw?.welcomeMessage || fallback.welcomeMessage,
    dressCode: raw?.dressCode || fallback.dressCode,
    venueAddress: raw?.venueAddress || fallback.loc,
    heroImageUrl: raw?.heroImageUrl ?? "/celebration-editorial.png",
    storyTitle: raw?.storyTitle || "Our Love Story",
    storyText:
      raw?.storyText ||
      "From our very first conversation to this unforgettable milestone, we cannot wait to celebrate surrounded by family and friends.",
    storyImageUrl: raw?.storyImageUrl || "/partyhub-matching.png",
    galleryUrls: raw?.galleryUrls ?? ["/celebration-editorial.png", "/partyhub-discovery.png"],
    primaryColor: raw?.primaryColor || fallback.primaryColor || "#ad7562",
    accentColor: raw?.accentColor || fallback.accentColor || "#c4a05a",
    surfaceColor: raw?.surfaceColor || "#f6f1e3",
    inkColor: raw?.inkColor || "#1f1b18",
    schedule: raw?.schedule ?? fallback.schedule,
    showStory: raw?.showStory ?? true,
    showGallery: raw?.showGallery ?? false,
    showRsvp: raw?.showRsvp ?? true,
    showRegistry: raw?.showRegistry ?? true,
    heroLayout: raw?.heroLayout || "editorial",
    hashtag: raw?.hashtag || `#${slug.replace(/-/g, "")}`,
    startTime: raw?.startTime || "11:00",
    scriptFont: raw?.scriptFont || "Great Vibes",
    headFont: raw?.headFont || "Playfair Display",
    bodyFont: raw?.bodyFont || "DM Sans",
    radius: raw?.radius ?? 16,
    envelope: raw?.envelope ?? true,
    showFlorals: raw?.showFlorals ?? true,
    families: raw?.families || "Together with our families",
    inviteText: raw?.inviteText || "cordially invite you to celebrate with us",
    storyCards: raw?.storyCards ?? [
      { title: "How we met", text: "A chance meeting that turned into our favourite story." },
      { title: "The proposal", text: "Surrounded by love, laughter, and an easy yes." },
      { title: "What comes next", text: "Celebrating our next chapter with everyone we love." },
    ],
    swatches: raw?.swatches ?? [
      { name: "Wine", color: raw?.primaryColor || "#5b1a2e" },
      { name: "Champagne", color: raw?.accentColor || "#c79a52" },
      { name: "Ivory", color: "#f4ecdd" },
    ],
    asoebi: raw?.asoebi ?? "Details on Aso-ebi / traditional attire fabric and pickup.",
    stayOptions: raw?.stayOptions ?? [
      { name: "Nearby Partner Hotel", text: "10 minutes from the venue · Special guest rate", link: "" },
    ],
    faqs: raw?.faqs ?? [
      { q: "What time should I arrive?", a: "Please arrive at least 15 minutes before the ceremony." },
      { q: "Is there parking at the venue?", a: "Yes, complimentary valet and guest parking are available." },
    ],
    rsvpBy: raw?.rsvpBy || "",
    askPlusOne: raw?.askPlusOne ?? true,
    askAsoebi: raw?.askAsoebi ?? true,
    askMeal: raw?.askMeal ?? false,
    meals: raw?.meals || "Jollof Rice, Pounded Yam, Grilled Fish, Vegetarian",
    sections: raw?.sections ?? DEFAULT_SECTIONS,
  }
}
