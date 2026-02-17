import { STATUS_CONFIG, type AssetStatus } from "@/lib/data"
import { cn } from "@/lib/utils"

export function StatusBadge({ status, size = "default", className }: { status: AssetStatus; size?: "sm" | "default" | "lg"; className?: string }) {
  const config = STATUS_CONFIG[status]
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full border font-medium",
        config.color,
        size === "sm" && "px-2 py-0.5 text-[10px]",
        size === "default" && "px-2.5 py-0.5 text-xs",
        size === "lg" && "px-3 py-1 text-sm",
        className
      )}
    >
      <span className={cn("h-1.5 w-1.5 rounded-full", config.dotColor)} />
      {config.label}
    </span>
  )
}
