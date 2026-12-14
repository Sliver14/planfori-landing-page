import type { Metadata } from "next"
import { redirect } from "next/navigation"
import { getSessionUser } from "@/lib/auth"
import PlanforiWebApp from "@/components/planfori-web-app"

export const dynamic = "force-dynamic"

export const metadata: Metadata = {
  title: "Vendor Sign In or Create Account",
  description:
    "Sign in or create your free Planfori Vendor account to showcase portfolio photos & videos, list souvenirs, and receive client ratings.",
  robots: {
    index: false,
    follow: false,
  },
}

export default async function VendorAuthPage() {
  const user = await getSessionUser()
  if (user) {
    redirect("/app")
  }
  return <PlanforiWebApp mode="vendor-auth" />
}
