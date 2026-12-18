import { Suspense } from "react"

import { LoginForm } from "@/components/shared/auth-forms"

export const metadata = {
  title: "Login",
  description: "Log in to your KrishiHaat account.",
}

export default function LoginPage() {
  return (
    <Suspense fallback={<div className="min-h-[60dvh]" />}>
      <LoginForm />
    </Suspense>
  )
}
