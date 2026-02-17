import { cn } from "@/lib/utils"
import { ROLE_CONFIG, type UserRole } from "@/lib/data"

export function RoleBadge({ role, className }: { role: UserRole; className?: string }) {
  const config = ROLE_CONFIG[role]
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-medium",
        config.color,
        className
      )}
    >
      {config.label}
    </span>
  )
}
