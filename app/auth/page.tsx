import type { Metadata } from "next"
import { redirect } from "next/navigation"
import { getSessionUser } from "@/lib/auth"
import PlanforiWebApp from "@/components/planfori-web-app"

export const dynamic = "force-dynamic"

export const metadata: Metadata = {
  title: "Sign In or Create Account",
  description:
    "Sign in or create your Planfori account with Google, Apple, or email to start your 14-day free trial.",
  robots: {
    index: false,
    follow: false,
  },
}

export default async function AuthPage() {
  const user = await getSessionUser()
  if (user) {
    redirect("/app")
  }
  return <PlanforiWebApp mode="auth" />
}
