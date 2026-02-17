import { Laptop, Monitor, Keyboard, Printer, Smartphone, Tablet, Server, Package, type LucideIcon } from "lucide-react"
import { type AssetCategory } from "@/lib/data"
import { cn } from "@/lib/utils"

const iconMap: Record<AssetCategory, LucideIcon> = {
  laptop: Laptop,
  monitor: Monitor,
  keyboard: Keyboard,
  printer: Printer,
  phone: Smartphone,
  tablet: Tablet,
  server: Server,
  other: Package,
}

export function CategoryIcon({ category, className }: { category: AssetCategory; className?: string }) {
  const Icon = iconMap[category]
  return <Icon className={cn("h-4 w-4", className)} />
}
