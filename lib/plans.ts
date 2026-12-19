export type PlanKey = "starter" | "premium" | "concierge" | "planners" | "vendor_free"
export type PlanStatus = "trialing" | "active" | "expired"

export type FeatureKey =
  | "budget"
  | "tasks"
  | "guests"
  | "vendors"
  | "website"
  | "gifts"
  | "souvenirs"
  | "gallery"
  | "conciergeSupport"
  | "multiClient"

export interface PlanDefinition {
  key: PlanKey
  name: string
  priceUsd: number
  priceNgn: number
  tagline: string
  maxEvents: number | null
  maxGuestsPerEvent: number | null
  features: FeatureKey[]
  highlights: string[]
}

export const PLAN_ORDER: PlanKey[] = ["premium", "concierge", "planners"]

export const USD_TO_NGN_RATE = 1550

export function formatNgn(amount: number): string {
  return `₦${Math.round(amount).toLocaleString("en-NG")}`
}

export const PLANS: Record<PlanKey, PlanDefinition> = {
  starter: {
    key: "starter",
    name: "Starter",
    priceUsd: 9,
    priceNgn: 9 * USD_TO_NGN_RATE,
    tagline: "14-day free trial · For focused single-event planning",
    maxEvents: 1,
    maxGuestsPerEvent: 100,
    features: ["budget", "tasks", "guests"],
    highlights: [
      "1 active event workspace & countdown",
      "Smart budget & expense tracking",
      "Tailored event checklist & guest list (up to 100)",
    ],
  },
  premium: {
    key: "premium",
    name: "Premium",
    priceUsd: 24,
    priceNgn: 24 * USD_TO_NGN_RATE,
    tagline: "14-day free trial · Most popular",
    maxEvents: 3,
    maxGuestsPerEvent: 500,
    features: [
      "budget",
      "tasks",
      "guests",
      "vendors",
      "website",
      "gifts",
      "souvenirs",
      "gallery",
    ],
    highlights: [
      "Up to 3 active events & 500 guests per event",
      "Vendor & payment tracking",
      "Custom wedding/event website & RSVPs",
      "Gift registry, souvenirs & QR digital gallery",
    ],
  },
  concierge: {
    key: "concierge",
    name: "Concierge",
    priceUsd: 59,
    priceNgn: 59 * USD_TO_NGN_RATE,
    tagline: "14-day free trial · Priority coordination",
    maxEvents: 10,
    maxGuestsPerEvent: null,
    features: [
      "budget",
      "tasks",
      "guests",
      "vendors",
      "website",
      "gifts",
      "souvenirs",
      "gallery",
      "conciergeSupport",
    ],
    highlights: [
      "Up to 10 events & unlimited guests",
      "Everything in Premium",
      "Dedicated planning coordination & priority setup",
    ],
  },
  planners: {
    key: "planners",
    name: "Planners",
    priceUsd: 49,
    priceNgn: 49 * USD_TO_NGN_RATE,
    tagline: "14-day free trial · Built for agencies & pros",
    maxEvents: null,
    maxGuestsPerEvent: null,
    features: [
      "budget",
      "tasks",
      "guests",
      "vendors",
      "website",
      "gifts",
      "souvenirs",
      "gallery",
      "multiClient",
    ],
    highlights: [
      "Unlimited client event workspaces & guests",
      "Everything in Premium",
      "Team tasks & multi-client workspace switching",
    ],
  },
  vendor_free: {
    key: "vendor_free",
    name: "Vendors Free",
    priceUsd: 0,
    priceNgn: 0,
    tagline: "Free forever for event vendors",
    maxEvents: 1,
    maxGuestsPerEvent: 100,
    features: ["budget", "tasks", "guests", "vendors"],
    highlights: [
      "Public vendor portfolio (photos & videos)",
      "Souvenir catalog & client ratings",
      "Direct inquiries from planners & hosts",
    ],
  },
}

export function normalizePlanKey(raw?: string | null, accountType?: string | null): PlanKey {
  if (accountType === "vendor") return "vendor_free"
  const k = (raw || "").toLowerCase().trim()
  if (k === "concierge" || k === "planners" || k === "premium") {
    return k
  }
  return "premium"
}

export interface PlanEntitlements {
  planKey: PlanKey
  definition: PlanDefinition
  status: PlanStatus
  trialDaysLeft: number
  isTrialExpired: boolean
  effectivePlanKey: PlanKey
  effectiveDefinition: PlanDefinition
}

export function resolvePlanEntitlements(input: {
  plan?: string | null
  planStatus?: string | null
  trialEndsAt?: string | Date | null
  accountType?: string | null
}): PlanEntitlements {
  const planKey = normalizePlanKey(input.plan, input.accountType)
  const definition = PLANS[planKey]

  if (planKey === "vendor_free") {
    return {
      planKey,
      definition,
      status: "active",
      trialDaysLeft: 0,
      isTrialExpired: false,
      effectivePlanKey: "vendor_free",
      effectiveDefinition: PLANS.vendor_free,
    }
  }

  const rawStatus = (input.planStatus || "trialing").toLowerCase()
  if (rawStatus === "active") {
    return {
      planKey,
      definition,
      status: "active",
      trialDaysLeft: 0,
      isTrialExpired: false,
      effectivePlanKey: planKey,
      effectiveDefinition: definition,
    }
  }

  const trialEndMs = input.trialEndsAt
    ? new Date(input.trialEndsAt).getTime()
    : Date.now() + 14 * 24 * 60 * 60 * 1000
  const diffMs = trialEndMs - Date.now()
  const trialDaysLeft = Math.max(0, Math.ceil(diffMs / (24 * 60 * 60 * 1000)))
  const isTrialExpired = rawStatus === "expired" || diffMs <= 0

  if (isTrialExpired) {
    return {
      planKey,
      definition,
      status: "expired",
      trialDaysLeft: 0,
      isTrialExpired: true,
      effectivePlanKey: "premium",
      effectiveDefinition: PLANS.premium,
    }
  }

  return {
    planKey,
    definition,
    status: "trialing",
    trialDaysLeft,
    isTrialExpired: false,
    effectivePlanKey: planKey,
    effectiveDefinition: definition,
  }
}

export function canAccessFeature(entitlements: PlanEntitlements, feature: FeatureKey): boolean {
  if (entitlements.isTrialExpired && feature !== "budget" && feature !== "tasks" && feature !== "guests") {
    return false
  }
  return entitlements.effectiveDefinition.features.includes(feature)
}

export function requiredPlanForFeature(feature: FeatureKey): PlanKey {
  if (feature === "conciergeSupport") return "concierge"
  if (feature === "multiClient") return "planners"
  return "premium"
}
