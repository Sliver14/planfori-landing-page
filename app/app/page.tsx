import type { Metadata } from "next"
import PlanforiWebApp from "@/components/planfori-web-app"

export const metadata: Metadata = {
  title: "Planfori Web App — Interactive Event Planning Workspace",
  description:
    "Try the interactive Planfori event planning web app: create events, auto-allocate budgets, check off tasks, shortlist vendors, track payments, and manage guests.",
}

export default function AppRoutePage() {
  return <PlanforiWebApp />
}
