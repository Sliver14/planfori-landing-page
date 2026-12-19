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
  "Minimal Stone": { primary: "#1c1917", accent: "#a8a29e", surface: "#fafaf9", ink: "#1c1917" },
  "Warm Ivory & Gold": { primary: "#8c6d46", accent: "#c4a05a", surface: "#faf8f5", ink: "#1c1917" },
  "Charcoal & Rose": { primary: "#27272a", accent: "#c28e96", surface: "#fafafa", ink: "#18181b" },
  "Emerald & Sand": { primary: "#12463a", accent: "#bfa065", surface: "#f8f7f4", ink: "#1f2b27" },
  "Midnight Navy": { primary: "#17264d", accent: "#b89f6d", surface: "#f8f8f6", ink: "#1e2433" },
  "Wine & Champagne": { primary: "#5b1a2e", accent: "#c79a52", surface: "#fbf9f6", ink: "#2b1f24" },
  "Sage & Linen": { primary: "#435347", accent: "#b8aa92", surface: "#f7f6f2", ink: "#232a24" },
  "Terracotta": { primary: "#8e4a31", accent: "#d49b63", surface: "#faf7f3", ink: "#2e221b" },
}

export const WEBSITE_FONTS = {
  script: ["Great Vibes", "Cormorant Garamond", "Parisienne", "Playfair Display"],
  head: ["Cormorant Garamond", "Playfair Display", "DM Serif Display", "Plus Jakarta Sans"],
  body: ["Plus Jakarta Sans", "Inter", "DM Sans", "Manrope"],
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
  ["story", true],
  ["venue", true],
  ["schedule", true],
  ["countdown", true],
  ["dress", true],
  ["stay", true],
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
    heroImageUrl: raw?.heroImageUrl ?? "",
    storyTitle: raw?.storyTitle || "Our Story",
    storyText:
      raw?.storyText ||
      "From our very first conversation to this unforgettable milestone, we cannot wait to celebrate surrounded by family and friends.",
    storyImageUrl: raw?.storyImageUrl ?? "",
    galleryUrls: raw?.galleryUrls ?? [],
    primaryColor: raw?.primaryColor || fallback.primaryColor || "#1c1917",
    accentColor: raw?.accentColor || fallback.accentColor || "#a8a29e",
    surfaceColor: raw?.surfaceColor || "#fafaf9",
    inkColor: raw?.inkColor || "#1c1917",
    schedule: raw?.schedule ?? fallback.schedule,
    showStory: raw?.showStory ?? true,
    showGallery: false,
    showRsvp: raw?.showRsvp ?? true,
    showRegistry: raw?.showRegistry ?? true,
    heroLayout: raw?.heroLayout || "editorial",
    hashtag: raw?.hashtag || `#${slug.replace(/-/g, "")}`,
    startTime: raw?.startTime || "11:00",
    scriptFont: raw?.scriptFont || "Great Vibes",
    headFont: raw?.headFont || "Cormorant Garamond",
    bodyFont: raw?.bodyFont || "Plus Jakarta Sans",
    radius: raw?.radius ?? 14,
    envelope: false,
    showFlorals: raw?.showFlorals ?? false,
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
