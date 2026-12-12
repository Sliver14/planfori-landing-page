import type { Metadata } from "next"
import { redirect } from "next/navigation"
import { getSessionUser } from "@/lib/auth"
import PlanforiWebApp from "@/components/planfori-web-app"

export const dynamic = "force-dynamic"

export const metadata: Metadata = {
  title: "Workspace — Plan Budgets, Vendors, Websites & Guests",
  description:
    "Your Planfori event workspace: auto-allocate budgets, check off tailored tasks, shortlist vendors, customize your wedding or event website, and manage RSVPs and gifts.",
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

export default async function AppRoutePage({
  searchParams,
}: {
  searchParams: Promise<{ demo?: string; plan?: string }>
}) {
  const params = await searchParams
  const user = await getSessionUser()

  if (!user && params.demo !== "1") {
    const qs = params.plan ? `?plan=${encodeURIComponent(params.plan)}` : ""
    redirect(`/auth${qs}`)
  }

  return <PlanforiWebApp mode="workspace" />
}
