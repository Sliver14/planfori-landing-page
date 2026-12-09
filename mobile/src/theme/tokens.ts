import { CurrencyCode } from "../types/domain";

export const COLORS = {
  navy: "#17243A",
  navySoft: "#1F304D",
  orange: "#F28C45",
  orangeLight: "#FDE8D7",
  cream: "#FFF8F0",
  white: "#FFFFFF",
  green: "#36A875",
  greenLight: "#E6F6EE",
  lightGrey: "#F2F4F7",
  darkGrey: "#475467",
  mutedText: "#667085",
  red: "#D92D20",
  redLight: "#FEE4E2",
  border: "#E4E7EC",
} as const;

export const SPACING = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 20,
  xxl: 24,
} as const;

export const RADII = {
  sm: 8,
  md: 12,
  lg: 16,
  xl: 20,
  pill: 999,
} as const;

export function formatCurrency(amount: number, currency: CurrencyCode): string {
  const symbol = currency === "NGN" ? "₦" : "₵";
  const rounded = Math.round(amount);
  return `${symbol}${rounded.toLocaleString("en-US")}`;
}

export function formatShortDate(isoDate: string): string {
  if (!isoDate) return "TBD";
  const parsed = new Date(isoDate);
  if (Number.isNaN(parsed.getTime())) return isoDate;
  return parsed.toLocaleDateString("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

export function daysUntil(isoDate: string): number {
  const target = new Date(isoDate);
  const now = new Date();
  target.setHours(0, 0, 0, 0);
  now.setHours(0, 0, 0, 0);
  const diff = target.getTime() - now.getTime();
  return Math.max(0, Math.ceil(diff / (1000 * 60 * 60 * 24)));
}
