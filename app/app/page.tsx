import type { Metadata } from "next"
import PlanforiWebApp from "@/components/planfori-web-app"

export const metadata: Metadata = {
  title: "Workspace — Plan Budgets, Vendors, Websites & Guests",
  description:
    "Launch your Planfori event workspace: auto-allocate budgets, check off tailored tasks, shortlist vendors, customize your wedding or event website, and manage RSVPs and gifts.",
  alternates: {
    canonical: "/app",
  },
  openGraph: {
    title: "Planfori Workspace — Interactive Event Planning",
    description:
      "Create your event, auto-allocate your budget, publish your custom event website, and manage guests in one place.",
    url: "/app",
  },
}

export default function AppRoutePage() {
  return <PlanforiWebApp />
}
