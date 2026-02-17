"use client"

import { useAuth } from "@/lib/auth-context"
import { ROLE_CONFIG } from "@/lib/data"

export function DashboardWelcome() {
  const { user } = useAuth()

  if (!user) return null

  return (
    <div>
      <h2 className="text-2xl font-bold tracking-tight text-foreground">
        Welcome back, {user.name.split(" ")[0]}
      </h2>
      <p className="text-sm text-muted-foreground">
        {ROLE_CONFIG[user.role].description}. Here is your asset overview.
      </p>
    </div>
  )
}
